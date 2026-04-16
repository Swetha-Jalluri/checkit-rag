"""
test_checkit.py — Comprehensive test suite for Checkit RAG backend
Run: python3 test_checkit.py
Requires backend running on localhost:8001
"""
import asyncio, httpx, json, time

BASE = "http://localhost:8001"
PASS = "✅"
FAIL = "❌"
WARN = "⚠️ "

results = []

def log(name, passed, detail=""):
    status = PASS if passed else FAIL
    print(f"{status} {name}")
    if detail:
        print(f"   → {detail}")
    results.append((name, passed))

async def run():
    async with httpx.AsyncClient(timeout=60) as c:

        print("\n" + "="*55)
        print("  CHECKIT RAG BACKEND — COMPREHENSIVE TEST SUITE")
        print("="*55 + "\n")

        # ── 1. Health check ──────────────────────────────────────
        print("── 1. Health & Status ──")
        try:
            r = await c.get(f"{BASE}/health")
            d = r.json()
            log("Health endpoint returns 200", r.status_code == 200)
            log("Status is ok", d.get("status") == "ok")
            log("Mode includes BM25 + FlashRank", "BM25" in d.get("mode","") and "FlashRank" in d.get("mode",""), d.get("mode"))
            log("Transcript chunks > 20000", d.get("transcript_chunks",0) > 20000, f"{d.get('transcript_chunks')} chunks")
            log("Companies with transcripts >= 194", d.get("companies_with_transcripts",0) >= 194, f"{d.get('companies_with_transcripts')} companies")
            log("Companies with financials > 3000", d.get("companies_with_financials",0) > 3000, f"{d.get('companies_with_financials')} tickers")
            log("Reasoning model is Groq", "llama" in d.get("reasoning_model","").lower() or "groq" in d.get("llm_provider","").lower(), d.get("reasoning_model"))
        except Exception as e:
            log("Health endpoint reachable", False, str(e))

        print()

        # ── 2. Companies endpoint ────────────────────────────────
        print("── 2. Companies Endpoint ──")
        try:
            r = await c.get(f"{BASE}/companies?limit=200")
            d = r.json()
            companies = d.get("companies", [])
            log("Companies endpoint returns 200", r.status_code == 200)
            log("Returns >= 100 companies", len(companies) >= 100, f"{len(companies)} returned")
            log("SNOW in companies", any(c["ticker"] == "SNOW" for c in companies))
            log("CRM in companies", any(c["ticker"] == "CRM" for c in companies))
            log("NIO in companies", any(c["ticker"] == "NIO" for c in companies))
            log("Companies have has_financials_db field", all("has_financials_db" in c for c in companies[:5]))
            snow = next((c for c in companies if c["ticker"] == "SNOW"), None)
            log("SNOW has chunk_count > 0", snow and snow.get("chunk_count", 0) > 0, f"{snow.get('chunk_count') if snow else 'N/A'} chunks")
        except Exception as e:
            log("Companies endpoint reachable", False, str(e))

        print()

        # ── 3. Financials endpoint ────────────────────────────────
        print("── 3. Financials Endpoint ──")
        for ticker, expected_range in [("SNOW", (0.5, 5.0)), ("CRM", (5.0, 20.0)), ("AMZN", (100.0, 500.0))]:
            try:
                r = await c.get(f"{BASE}/financials/{ticker}")
                d = r.json()
                log(f"GET /financials/{ticker} returns 200", r.status_code == 200)
                if d.get("data"):
                    row = d["data"][0]
                    rev = row.get("q_revenue")
                    if rev:
                        v = float(rev)
                        # Check unit detection works
                        if v >= 1000000:
                            b = v / 1000000
                        elif v >= 1000:
                            b = v / 1000
                        else:
                            b = v / 1000  # millions to B
                        in_range = expected_range[0] <= b <= expected_range[1]
                        log(f"{ticker} revenue in expected range ${expected_range[0]}B-${expected_range[1]}B", in_range, f"raw={rev}, ~${b:.1f}B")
                    log(f"{ticker} has fiscal_year", row.get("fiscal_year") is not None, str(row.get("fiscal_year")))
            except Exception as e:
                log(f"Financials/{ticker}", False, str(e))

        print()

        # ── 4. Single company RAG ─────────────────────────────────
        print("── 4. Single Company RAG — SNOW ──")
        try:
            t0 = time.time()
            r = await c.post(f"{BASE}/analyze", json={
                "query": "What is Snowflake revenue growth and AI adoption?",
                "tickers": ["SNOW"], "top_k": 8
            })
            latency = (time.time() - t0) * 1000
            log("POST /analyze SNOW returns 200", r.status_code == 200)
            if r.status_code == 200:
                d = r.json()
                result = d.get("result", {})
                log("Latency under 15s", latency < 15000, f"{latency/1000:.1f}s")
                log("chunks_retrieved > 0", d.get("chunks_retrieved", 0) > 0, f"{d.get('chunks_retrieved')} chunks")
                log("Summary not empty", bool(result.get("summary")))
                log("Summary mentions SNOW or Snowflake", "snow" in result.get("summary","").lower() or "snowflake" in result.get("summary","").lower())
                log("key_points present", len(result.get("key_points",[])) > 0, f"{len(result.get('key_points',[]))} points")
                log("confidence field present", result.get("confidence") in ["high","medium","low"], result.get("confidence"))
                log("evidence field present", len(result.get("evidence",[])) > 0)
                log("No hallucinated trillions in summary", "trillion" not in result.get("summary","").lower())
        except Exception as e:
            log("Single company RAG", False, str(e))

        print()

        # ── 5. Cross-company RAG ──────────────────────────────────
        print("── 5. Cross-Company RAG — SNOW + CRM ──")
        try:
            t0 = time.time()
            r = await c.post(f"{BASE}/analyze", json={
                "query": "Compare AI monetization and agent adoption across companies",
                "tickers": ["SNOW", "CRM"], "top_k": 8
            })
            latency = (time.time() - t0) * 1000
            log("POST /analyze SNOW+CRM returns 200", r.status_code == 200)
            if r.status_code == 200:
                d = r.json()
                result = d.get("result", {})
                log("Cross-company latency under 20s", latency < 20000, f"{latency/1000:.1f}s")
                log("Both tickers in response", "SNOW" in json.dumps(result) and "CRM" in json.dumps(result))
                log("financial_highlights present", len(result.get("financial_highlights",[])) > 0, f"{len(result.get('financial_highlights',[]))} highlights")
                log("consistency field valid", result.get("consistency") in ["aligned","mixed","conflict"], result.get("consistency"))
                log("risk_flags field present", "risk_flags" in result)
                log("analyst_note field present", "analyst_note" in result)
        except Exception as e:
            log("Cross-company RAG", False, str(e))

        print()

        # ── 6. Financial formatting ───────────────────────────────
        print("── 6. Financial Unit Formatting ──")
        try:
            # CRM should show ~$11B not $11,000B
            r_crm = await c.post(f"{BASE}/analyze", json={
                "query": "What is the revenue?", "tickers": ["CRM"], "top_k": 3
            })
            if r_crm.status_code == 200:
                txt = r_crm.text
                log("CRM revenue not showing as trillions", "trillion" not in txt.lower() and "11201" not in txt)
                log("CRM revenue shows as billions", "$11" in txt or "$10" in txt or "$12" in txt)

            r_snow = await c.post(f"{BASE}/analyze", json={
                "query": "What is the revenue?", "tickers": ["SNOW"], "top_k": 3
            })
            if r_snow.status_code == 200:
                txt = r_snow.text
                log("SNOW revenue not showing as millions incorrectly", "$1.3M" not in txt and "$1283" not in txt)
        except Exception as e:
            log("Financial formatting", False, str(e))

        print()

        # ── 7. Invalid inputs ─────────────────────────────────────
        print("── 7. Edge Cases & Error Handling ──")
        try:
            r = await c.post(f"{BASE}/analyze", json={"query": "", "tickers": ["SNOW"]})
            log("Empty query returns 400", r.status_code == 400)

            r = await c.post(f"{BASE}/analyze", json={"query": "test", "tickers": []})
            log("Empty tickers returns 400", r.status_code == 400)

            r = await c.post(f"{BASE}/analyze", json={"query": "revenue growth", "tickers": ["XXXNOTREAL"]})
            log("Unknown ticker returns 404", r.status_code == 404)

            r = await c.get(f"{BASE}/financials/XXXNOTREAL")
            log("Unknown ticker financials returns 404", r.status_code == 404)
        except Exception as e:
            log("Error handling", False, str(e))

        print()

        # ── 8. Recent searches log ────────────────────────────────
        print("── 8. Query Logging ──")
        try:
            r = await c.get(f"{BASE}/recent-searches?limit=5")
            d = r.json()
            log("Recent searches endpoint returns 200", r.status_code == 200)
            log("Returns list of searches", isinstance(d.get("searches"), list))
            if d.get("searches"):
                s = d["searches"][0]
                log("Search has query field", "query" in s)
                log("Search has created_at field", "created_at" in s)
        except Exception as e:
            log("Query logging", False, str(e))

        print()

        # ── Summary ───────────────────────────────────────────────
        total = len(results)
        passed = sum(1 for _, p in results if p)
        failed = total - passed
        pct = round(passed/total*100) if total else 0

        print("="*55)
        print(f"  RESULTS: {passed}/{total} passed ({pct}%)")
        if failed:
            print(f"\n  Failed tests:")
            for name, p in results:
                if not p:
                    print(f"    {FAIL} {name}")
        print("="*55 + "\n")

asyncio.run(run())