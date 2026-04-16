"""
checkit_rag_backend.py — BM25 + FlashRank reranker
Reasoning: Groq (Llama 3.3 70B) → DeepSeek-V3 → Perplexity fallback
"""
import os, json, time, asyncio
from typing import Optional
from contextlib import asynccontextmanager
import asyncpg, httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from flashrank import Ranker, RerankRequest

load_dotenv()

DATABASE_URL       = os.environ["DATABASE_URL"]
GROQ_API_KEY       = os.environ.get("GROQ_API_KEY", "")
DEEPSEEK_API_KEY   = os.environ.get("DEEPSEEK_API_KEY", "")
PERPLEXITY_API_KEY = os.environ.get("PERPLEXITY_API_KEY", "")

GROQ_MODEL      = "llama-3.3-70b-versatile"
GROQ_BASE_URL   = "https://api.groq.com/openai/v1"
DEEPSEEK_MODEL  = "deepseek-chat"
DEEPSEEK_BASE_URL = "https://api.deepseek.com"

REASONING_MODEL = GROQ_MODEL if GROQ_API_KEY else DEEPSEEK_MODEL

reranker = Ranker(model_name="ms-marco-MiniLM-L-12-v2", cache_dir="/tmp/flashrank")

pool = None

@asynccontextmanager
async def lifespan(app):
    global pool
    pool = await asyncpg.create_pool(DATABASE_URL, min_size=2, max_size=10)
    print("[DB] Pool ready")
    print(f"[LLM] Primary: {'Groq/' + GROQ_MODEL if GROQ_API_KEY else 'DeepSeek (Groq key missing)'}")
    try:
        reranker.rerank(RerankRequest(query="warmup", passages=[{"id": 0, "text": "warmup"}]))
        print("[Reranker] FlashRank warmed up")
    except Exception as e:
        print(f"[Reranker] Warmup failed: {e}")
    yield
    await pool.close()

app = FastAPI(title="Checkit Investment Reasoning Engine", version="1.0.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

class AnalyzeRequest(BaseModel):
    query: str
    tickers: list[str]
    doc_types: Optional[list[str]] = None
    lang: Optional[str] = "en"
    top_k: Optional[int] = 8
    fiscal_year: Optional[int] = None
    fiscal_quarter: Optional[str] = None

class AnalyzeResponse(BaseModel):
    query: str
    tickers: list[str]
    result: dict
    chunks_retrieved: int
    latency_ms: int

async def bm25_search(query, tickers, doc_types, lang, fiscal_year, fiscal_quarter, top_k=20):
    ticker_upper = [t.upper() for t in tickers]
    conditions = ["UPPER(t.ticker) = ANY($2::text[])"]
    params = [query, ticker_upper]
    idx = 3
    if lang:
        conditions.append(f"t.lang = ${idx}"); params.append(lang); idx += 1
    if doc_types:
        conditions.append(f"t.doc_type = ANY(${idx}::text[])"); params.append(doc_types); idx += 1
    if fiscal_year:
        conditions.append(f"t.fiscal_year = ${idx}"); params.append(fiscal_year); idx += 1
    if fiscal_quarter:
        conditions.append(f"t.fiscal_quarter = ${idx}"); params.append(fiscal_quarter); idx += 1
    where = " AND ".join(conditions)
    params.append(top_k)
    sql = f"""
        SELECT tc.id::text, tc.text, tc.chunk_index,
               t.ticker, t.company_name, t.fiscal_quarter, t.fiscal_year, t.doc_type, t.lang,
               ts_rank_cd(to_tsvector('english', tc.text), plainto_tsquery('english', $1)) AS score
        FROM public.transcript_chunks tc
        JOIN public.transcripts t ON tc.transcript_id = t.id
        WHERE {where}
          AND to_tsvector('english', tc.text) @@ plainto_tsquery('english', $1)
        ORDER BY score DESC LIMIT ${idx}
    """
    async with pool.acquire() as conn:
        rows = await conn.fetch(sql, *params)
    if not rows:
        word = next((w for w in query.split() if len(w) > 3), query.split()[0])
        sql2 = """
            SELECT tc.id::text, tc.text, tc.chunk_index,
                   t.ticker, t.company_name, t.fiscal_quarter, t.fiscal_year, t.doc_type, t.lang,
                   1.0 AS score
            FROM public.transcript_chunks tc
            JOIN public.transcripts t ON tc.transcript_id = t.id
            WHERE UPPER(t.ticker) = ANY($1::text[])
              AND tc.text ILIKE $2
              AND t.lang = $3
            LIMIT $4
        """
        async with pool.acquire() as conn:
            rows = await conn.fetch(sql2, ticker_upper, f"%{word}%", lang or "en", top_k)

    results = []
    for row in rows:
        d = dict(row)
        d["rrf_score"] = float(d.pop("score", 0))
        results.append(d)

    # FlashRank reranking
    if results:
        try:
            passages = [{"id": i, "text": r["text"]} for i, r in enumerate(results)]
            rerank_req = RerankRequest(query=query, passages=passages)
            reranked = reranker.rerank(rerank_req)
            reranked_results = []
            for item in reranked:
                orig = results[item["id"]]
                orig["rrf_score"] = float(item.get("score", orig["rrf_score"]))
                reranked_results.append(orig)
            results = reranked_results
            print(f"[Reranker] FlashRank reranked {len(results)} chunks")
        except Exception as e:
            print(f"[Reranker] Failed, using BM25 order: {e}")

    return results

async def fetch_financial_data(tickers):
    ticker_upper = [t.upper() for t in tickers]
    sql = """
        WITH ranked AS (
            SELECT *, ROW_NUMBER() OVER (
                PARTITION BY UPPER(ticker)
                ORDER BY fiscal_year DESC NULLS LAST,
                         CAST(REPLACE(UPPER(COALESCE(fiscal_quarter::text,'Q0')),'Q','') AS INTEGER) DESC
            ) AS rn
            FROM "8-kfiles".sec_8k_ai_extracted
            WHERE UPPER(ticker) = ANY($1::text[]) AND fiscal_year IS NOT NULL
        )
        SELECT ticker, fiscal_year, fiscal_quarter,
               q_revenue, q_ebit, q_net_income, q_operating_cash_flow, q_free_cash_flow
        FROM ranked WHERE rn = 1
    """
    async with pool.acquire() as conn:
        rows = await conn.fetch(sql, ticker_upper)
    results = []
    for row in rows:
        d = dict(row)
        def fmt(val):
            if val is None:
                return None
            v = float(val)
            # Values > 1,000,000 stored in thousands (CRM/ATHS/LNG style)
            # Values <= 1,000,000 stored in millions (SNOW/AMZN/AAPL/MSFT style)
            if abs(v) >= 1000000:
                return f"${v/1000000:.1f}B"
            elif abs(v) >= 1000:
                return f"${v/1000:.1f}B"
            elif abs(v) >= 1:
                return f"${v:.1f}M"
            else:
                return f"${v*1000:.1f}K"
        period = f"Q{d['fiscal_quarter']} {d['fiscal_year']}" if d['fiscal_quarter'] else str(d['fiscal_year'])
        results.append({
            "ticker": d["ticker"], "period": period,
            "revenue": fmt(d["q_revenue"]), "ebit": fmt(d["q_ebit"]),
            "net_income": fmt(d["q_net_income"]),
            "operating_cash_flow": fmt(d["q_operating_cash_flow"]),
            "free_cash_flow": fmt(d["q_free_cash_flow"])
        })
    return results

SYSTEM_PROMPT = """You are the Checkit Investment Reasoning Engine for equity research.
RULES: Every claim must cite retrieved evidence. Never hallucinate numbers. Return ONLY valid JSON.
SCHEMA:
{"summary":"2-3 sentence analyst summary with metrics","key_points":[{"point":"finding","evidence_quote":"exact quote under 20 words","source":"TICKER — type — Period","significance":"HIGH|MEDIUM|LOW","data_type":"QUANTITATIVE|QUALITATIVE|FORWARD_LOOKING|RISK"}],"consistency":"aligned|mixed|conflict","consistency_note":"one sentence","risk_flags":[{"flag":"risk","severity":"HIGH|MEDIUM|LOW","evidence_quote":"quote","source":"TICKER"}],"confidence":"high|medium|low","confidence_rationale":"reason","financial_highlights":[{"company":"Name (TICKER)","metric":"name","value":"value","period":"period","source_type":"DB|TRANSCRIPT"}],"evidence":[{"source":"TICKER — type — Period","chunk_summary":"one sentence","relevance":"HIGH|MEDIUM"}],"analyst_note":"caveat or null"}
If no evidence: return {"summary":"Insufficient evidence.","key_points":[],"consistency":"mixed","consistency_note":"No evidence found.","risk_flags":[],"confidence":"low","confidence_rationale":"No evidence.","financial_highlights":[],"evidence":[],"analyst_note":"Try different tickers."}"""

def build_prompt(query, chunks, financials):
    parts = [f'QUERY: "{query}"']
    if financials:
        parts.append("\n[FINANCIAL DB]")
        for f in financials:
            m = ", ".join(f"{k}={v}" for k, v in f.items() if k not in ("ticker", "period") and v)
            parts.append(f"  {f['ticker']} {f['period']}: {m}")
    parts.append(f"\n[TRANSCRIPT EVIDENCE — {len(chunks)} chunks]")
    for i, c in enumerate(chunks, 1):
        period = f"Q{c.get('fiscal_quarter')} {c.get('fiscal_year')}" if c.get('fiscal_quarter') else str(c.get('fiscal_year', ''))
        parts.append(f"\n[SOURCE {i}] {c['ticker']} — {c['doc_type']} — {period}\n{c['text'][:800]}\n---")
    parts.append("\nReturn ONLY valid JSON.")
    return "\n".join(parts)

async def run_reasoning(query, chunks, financials):
    user_msg = build_prompt(query, chunks, financials)
    raw = None

    # 1. Groq — primary
    if GROQ_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=30) as client:
                resp = await client.post(
                    f"{GROQ_BASE_URL}/chat/completions",
                    headers={"Authorization": f"Bearer {GROQ_API_KEY}", "Content-Type": "application/json"},
                    json={"model": GROQ_MODEL, "max_tokens": 2000, "temperature": 0.1,
                          "response_format": {"type": "json_object"},
                          "messages": [{"role": "system", "content": SYSTEM_PROMPT},
                                       {"role": "user", "content": user_msg}]}
                )
                resp.raise_for_status()
                raw = resp.json()["choices"][0]["message"]["content"].strip()
                print(f"[LLM] Groq/{GROQ_MODEL} responded")
        except Exception as e:
            print(f"[Groq] Failed: {e}")

    # 2. DeepSeek — fallback
    if raw is None and DEEPSEEK_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=60) as client:
                resp = await client.post(
                    f"{DEEPSEEK_BASE_URL}/chat/completions",
                    headers={"Authorization": f"Bearer {DEEPSEEK_API_KEY}", "Content-Type": "application/json"},
                    json={"model": DEEPSEEK_MODEL, "max_tokens": 2000,
                          "messages": [{"role": "system", "content": SYSTEM_PROMPT},
                                       {"role": "user", "content": user_msg}]}
                )
                resp.raise_for_status()
                raw = resp.json()["choices"][0]["message"]["content"].strip()
                print(f"[LLM] DeepSeek fallback responded")
        except Exception as e:
            print(f"[DeepSeek] Failed: {e}")

    # 3. Perplexity — last resort
    if raw is None and PERPLEXITY_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=60) as client:
                resp = await client.post(
                    "https://api.perplexity.ai/chat/completions",
                    headers={"Authorization": f"Bearer {PERPLEXITY_API_KEY}", "Content-Type": "application/json"},
                    json={"model": "llama-3.1-sonar-large-128k-online", "max_tokens": 2000,
                          "messages": [{"role": "system", "content": SYSTEM_PROMPT},
                                       {"role": "user", "content": user_msg}]}
                )
                resp.raise_for_status()
                raw = resp.json()["choices"][0]["message"]["content"].strip()
                print(f"[LLM] Perplexity fallback responded")
        except Exception as e:
            print(f"[Perplexity] Failed: {e}")

    if raw is None:
        raise HTTPException(500, "All reasoning providers failed. Check GROQ_API_KEY in .env")

    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"): raw = raw[4:]
    if raw.endswith("```"): raw = raw[:-3]

    try:
        return json.loads(raw.strip())
    except:
        return {"summary": "Parse error.", "key_points": [], "consistency": "mixed",
                "consistency_note": "Error.", "risk_flags": [], "confidence": "low",
                "confidence_rationale": "Error.", "financial_highlights": [], "evidence": [],
                "analyst_note": raw[:300]}

async def log_search(query, tickers, result, latency_ms):
    try:
        async with pool.acquire() as conn:
            await conn.execute(
                """INSERT INTO smartnews.rag_searches (session_id,query,company,results,created_at) VALUES ($1,$2,$3,$4::json,NOW())""",
                "rag_api_v2", query, ",".join(tickers),
                json.dumps({"response": result.get("summary", ""), "latency_ms": latency_ms})
            )
    except Exception as e:
        print(f"[LOG] {e}")

@app.get("/health")
async def health():
    async with pool.acquire() as conn:
        chunks = await conn.fetchval("SELECT COUNT(*) FROM public.transcript_chunks")
        companies = await conn.fetchval("SELECT COUNT(DISTINCT ticker) FROM public.transcripts")
        financials = await conn.fetchval('SELECT COUNT(DISTINCT ticker) FROM "8-kfiles".sec_8k_ai_extracted WHERE fiscal_year IS NOT NULL')
    return {"status": "ok", "mode": "BM25 + FlashRank reranker",
            "transcript_chunks": chunks, "companies_with_transcripts": companies,
            "companies_with_financials": financials,
            "reasoning_model": GROQ_MODEL if GROQ_API_KEY else DEEPSEEK_MODEL,
            "llm_provider": "Groq (free)" if GROQ_API_KEY else "DeepSeek (fallback)"}

@app.get("/companies")
async def list_companies(search: Optional[str]=Query(None), limit: int=Query(50, le=200)):
    async with pool.acquire() as conn:
        if search:
            rows = await conn.fetch("""
                SELECT DISTINCT t.ticker, t.company_name, COUNT(tc.id) as chunk_count, MAX(t.fiscal_year) as latest_year,
                    EXISTS(SELECT 1 FROM "8-kfiles".sec_8k_ai_extracted f WHERE UPPER(f.ticker)=UPPER(t.ticker) AND f.fiscal_year IS NOT NULL) as has_financials_db
                FROM public.transcripts t JOIN public.transcript_chunks tc ON tc.transcript_id=t.id
                WHERE t.lang='en' AND (UPPER(t.ticker) LIKE UPPER($1) OR LOWER(t.company_name) LIKE LOWER($2))
                GROUP BY t.ticker,t.company_name ORDER BY chunk_count DESC LIMIT $3
            """, f"{search.upper()}%", f"%{search.lower()}%", limit)
        else:
            rows = await conn.fetch("""
                SELECT DISTINCT t.ticker, t.company_name, COUNT(tc.id) as chunk_count, MAX(t.fiscal_year) as latest_year,
                    EXISTS(SELECT 1 FROM "8-kfiles".sec_8k_ai_extracted f WHERE UPPER(f.ticker)=UPPER(t.ticker) AND f.fiscal_year IS NOT NULL) as has_financials_db
                FROM public.transcripts t JOIN public.transcript_chunks tc ON tc.transcript_id=t.id
                WHERE t.lang='en' GROUP BY t.ticker,t.company_name ORDER BY chunk_count DESC LIMIT $1
            """, limit)
    return {"companies": [dict(r) for r in rows], "total": len(rows)}

@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze(req: AnalyzeRequest):
    if not req.query.strip(): raise HTTPException(400, "Query cannot be empty")
    if not req.tickers: raise HTTPException(400, "At least one ticker required")
    t0 = time.time()
    chunks = await bm25_search(req.query, req.tickers, req.doc_types, req.lang or "en", req.fiscal_year, req.fiscal_quarter, 20)
    if not chunks: raise HTTPException(404, f"No transcript data found for: {req.tickers}")
    financials = await fetch_financial_data(req.tickers)
    result = await run_reasoning(req.query, chunks[:req.top_k or 8], financials)
    latency_ms = int((time.time() - t0) * 1000)
    asyncio.create_task(log_search(req.query, req.tickers, result, latency_ms))
    return AnalyzeResponse(query=req.query, tickers=req.tickers, result=result,
                           chunks_retrieved=len(chunks), latency_ms=latency_ms)

@app.get("/financials/{ticker}")
async def get_financials(ticker: str, quarters: int=Query(4, le=8)):
    async with pool.acquire() as conn:
        rows = await conn.fetch("""
            SELECT ticker,fiscal_year,fiscal_quarter,q_revenue,q_ebit,q_net_income,q_operating_cash_flow,q_free_cash_flow
            FROM "8-kfiles".sec_8k_ai_extracted WHERE UPPER(ticker)=UPPER($1) AND fiscal_year IS NOT NULL
            ORDER BY fiscal_year DESC, CAST(REPLACE(UPPER(COALESCE(fiscal_quarter::text,'Q0')),'Q','') AS INTEGER) DESC LIMIT $2
        """, ticker.upper(), quarters)
    if not rows: raise HTTPException(404, f"No financial data for {ticker}")
    return {"ticker": ticker.upper(), "data": [dict(r) for r in rows]}

@app.get("/recent-searches")
async def recent_searches(limit: int=Query(10, le=50)):
    async with pool.acquire() as conn:
        rows = await conn.fetch("SELECT id,query,company,created_at FROM smartnews.rag_searches ORDER BY created_at DESC LIMIT $1", limit)
    return {"searches": [dict(r) for r in rows]}

@app.get("/eval/dashboard")
async def eval_dashboard():
    async with pool.acquire() as conn:
        # Total queries
        total = await conn.fetchval(
            "SELECT COUNT(*) FROM smartnews.rag_searches WHERE session_id='rag_api_v2'"
        )
        # Queries today
        today = await conn.fetchval(
            "SELECT COUNT(*) FROM smartnews.rag_searches WHERE session_id='rag_api_v2' AND created_at >= CURRENT_DATE"
        )
        # Average latency
        avg_lat = await conn.fetchval(
            "SELECT AVG((results->>'latency_ms')::float) FROM smartnews.rag_searches WHERE session_id='rag_api_v2' AND results->>'latency_ms' IS NOT NULL"
        )
        # Latency percentiles
        p50 = await conn.fetchval(
            "SELECT PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY (results->>'latency_ms')::float) FROM smartnews.rag_searches WHERE session_id='rag_api_v2' AND results->>'latency_ms' IS NOT NULL"
        )
        p95 = await conn.fetchval(
            "SELECT PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY (results->>'latency_ms')::float) FROM smartnews.rag_searches WHERE session_id='rag_api_v2' AND results->>'latency_ms' IS NOT NULL"
        )
        # Top companies queried
        top_cos = await conn.fetch(
            """SELECT unnest(string_to_array(company, ',')) as ticker, COUNT(*) as cnt
               FROM smartnews.rag_searches WHERE session_id='rag_api_v2'
               GROUP BY ticker ORDER BY cnt DESC LIMIT 8"""
        )
        # Queries per day last 7 days
        daily = await conn.fetch(
            """SELECT DATE(created_at) as day, COUNT(*) as cnt,
                      AVG((results->>'latency_ms')::float) as avg_lat
               FROM smartnews.rag_searches
               WHERE session_id='rag_api_v2' AND created_at >= NOW() - INTERVAL '7 days'
               GROUP BY DATE(created_at) ORDER BY day ASC"""
        )
        # Recent queries
        recent = await conn.fetch(
            """SELECT query, company, results, created_at
               FROM smartnews.rag_searches
               WHERE session_id='rag_api_v2'
               ORDER BY created_at DESC LIMIT 10"""
        )
        # Success rate (has response vs empty)
        success = await conn.fetchval(
            """SELECT COUNT(*) FROM smartnews.rag_searches
               WHERE session_id='rag_api_v2'
               AND results->>'response' IS NOT NULL
               AND results->>'response' != ''
               AND results->>'response' != 'Insufficient evidence.'"""
        )

    return {
        "total_queries": total,
        "queries_today": today,
        "success_rate": round((success / total * 100) if total else 0, 1),
        "avg_latency_ms": round(avg_lat or 0),
        "p50_latency_ms": round(p50 or 0),
        "p95_latency_ms": round(p95 or 0),
        "top_companies": [{"ticker": r["ticker"].strip(), "count": r["cnt"]} for r in top_cos],
        "daily_stats": [{"day": str(r["day"]), "count": r["cnt"], "avg_latency_ms": round(r["avg_lat"] or 0)} for r in daily],
        "recent_queries": [
            {
                "query": r["query"],
                "company": r["company"],
                "latency_ms": json.loads(r["results"] or "{}").get("latency_ms"),
                "created_at": str(r["created_at"])
            }
            for r in recent
        ]
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("checkit_rag_backend:app", host="0.0.0.0", port=8001, reload=True)