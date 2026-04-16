import { useState, useEffect, useCallback, useRef } from "react";

const API = "http://localhost:8001";
const LOGO = "data:image/png;base64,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";

const MOCK = {
  summary: "Snowflake product revenue accelerated to 32% YoY ($1.09B) in Q2 FY2026, outpacing Salesforce's 9% growth. Both companies show strong AI adoption — AgentForce surpassed 1M conversations while Snowflake maintains 125% net revenue retention.",
  key_points: [
    { point: "Snowflake Q2 product revenue $1.09B, up 32% YoY — acceleration from 26%", evidence_quote: "Product revenue for Q2 was $1,090,000,000 up a strong 32% year over year", source: "SNOW — transcript — Q2 FY2026", significance: "HIGH", data_type: "QUANTITATIVE" },
    { point: "Salesforce AgentForce surpassed 1 million customer support conversations", evidence_quote: "we'll pass through a million conversations in customer support", source: "CRM — transcript — Q1 FY2026", significance: "HIGH", data_type: "QUANTITATIVE" },
    { point: "Snowflake net revenue retention remains very healthy at 125%", evidence_quote: "Our net revenue retention rate was a very healthy 125%", source: "SNOW — transcript — Q2 FY2026", significance: "HIGH", data_type: "QUANTITATIVE" },
    { point: "Salesforce AI driving enterprise platform value", evidence_quote: "enhancing data unification, agent functionality, and driving enterprise value", source: "CRM — qa — Q1 FY2026", significance: "MEDIUM", data_type: "QUALITATIVE" },
  ],
  consistency: "mixed",
  consistency_note: "Both show AI momentum but diverge in monetization clarity — Salesforce has specific agent metrics, Snowflake's AI revenue is embedded in consumption.",
  risk_flags: [
    { flag: "Snowflake negative profitability despite strong revenue growth", severity: "MEDIUM", evidence_quote: "ebit=$-299.8M, net_income=$-309.6M", source: "SNOW" },
    { flag: "Macro uncertainty impacting enterprise deal closures", severity: "MEDIUM", evidence_quote: "customers are taking more time to evaluate larger commitments", source: "CRM — transcript — Q1 FY2026" },
    { flag: "Salesforce AI monetization slower than initial projections", severity: "LOW", evidence_quote: "early days of understanding the full business impact", source: "CRM" },
  ],
  confidence: "medium",
  confidence_rationale: "Strong metrics for both companies but limited direct AI revenue breakdown.",
  financial_highlights: [
    { company: "Snowflake (SNOW)", metric: "Product Revenue", value: "$1.09B", period: "Q2 FY2026", source_type: "TRANSCRIPT" },
    { company: "Snowflake (SNOW)", metric: "YoY Growth", value: "+32%", period: "Q2 FY2026", source_type: "TRANSCRIPT" },
    { company: "Salesforce (CRM)", metric: "Total Revenue", value: "$10.26B", period: "Q1 FY2026", source_type: "DB" },
    { company: "Salesforce (CRM)", metric: "YoY Growth", value: "+9%", period: "Q1 FY2026", source_type: "TRANSCRIPT" },
    { company: "Snowflake (SNOW)", metric: "NRR", value: "125%", period: "Q2 FY2026", source_type: "TRANSCRIPT" },
  ],
  evidence: [
    { source: "SNOW — transcript — Q2 FY2026", chunk_summary: "Q2 product revenue $1.09B up 32% YoY with strong consumption", relevance: "HIGH" },
    { source: "CRM — transcript — Q1 FY2026", chunk_summary: "AgentForce adoption milestones and enterprise AI deployment", relevance: "HIGH" },
    { source: "SNOW — transcript — Q1 FY2026", chunk_summary: "Q1 revenue $997M up 26% YoY, strong post-holiday consumption", relevance: "HIGH" },
    { source: "CRM — qa — Q1 FY2026", chunk_summary: "AI platform integration driving data unification and enterprise value", relevance: "MEDIUM" },
  ],
  analyst_note: "Neither company breaks out AI-specific revenue line items — comparison based on adoption metrics."
};

const COMPANIES = [
  {t:"SNOW",n:"Snowflake",s:"tech",db:true},{t:"CRM",n:"Salesforce",s:"tech",db:true},
  {t:"ZM",n:"Zoom Video",s:"tech",db:false},{t:"INTU",n:"Intuit",s:"tech",db:true},
  {t:"MSFT",n:"Microsoft",s:"tech",db:true},{t:"IBM",n:"IBM",s:"tech",db:true},
  {t:"AVGO",n:"Broadcom",s:"tech",db:true},{t:"BABA",n:"Alibaba Group",s:"tech",db:true},
  {t:"TSLA",n:"Tesla",s:"ev",db:true},{t:"NIO",n:"NIO Inc.",s:"ev",db:true},
  {t:"LI",n:"Li Auto",s:"ev",db:false},{t:"LOT",n:"Lotus Technology",s:"ev",db:false},
  {t:"C",n:"Citigroup",s:"finance",db:true},{t:"IBKR",n:"Interactive Brokers",s:"finance",db:false},
  {t:"BULL",n:"Webull Corp",s:"finance",db:true},
  {t:"UNH",n:"UnitedHealth",s:"health",db:true},
  {t:"DIS",n:"Walt Disney",s:"consumer",db:false},{t:"SBUX",n:"Starbucks",s:"consumer",db:true},
  {t:"BBY",n:"Best Buy",s:"consumer",db:false},{t:"KO",n:"Coca-Cola",s:"consumer",db:true},
  {t:"EH",n:"EHang Holdings",s:"other",db:false},{t:"PONY",n:"Pony.ai",s:"other",db:false},
];

const SC = {
  tech:    {bg:"#EEE9FF",t:"#5B3FD4",dot:"#8B6FE8",dbg:"#2A2250",dt:"#C4B5FD"},
  finance: {bg:"#E8F4FF",t:"#1A5FA8",dot:"#4A9FE8",dbg:"#1A2840",dt:"#90C8F0"},
  health:  {bg:"#E8FFF4",t:"#0F6B45",dot:"#3EC88A",dbg:"#182A20",dt:"#6EE8AA"},
  ev:      {bg:"#FFE8EE",t:"#A8003A",dot:"#F04A7A",dbg:"#2A1820",dt:"#F09AB0"},
  consumer:{bg:"#FFF3E8",t:"#A85A00",dot:"#F0922A",dbg:"#2A2018",dt:"#F0C28A"},
  other:   {bg:"#F5F5F8",t:"#555565",dot:"#9999AA",dbg:"#1E1E28",dt:"#AAAACC"},
};

const EN = {
  sub:"Investment Reasoning Engine", langBtn:"中文", exportBtn:"Export",
  histBtn:"History", allBtn:"All", clearBtn:"Clear", groupBtn:"+ Group",
  analyzeBtn:"⚡ Analyze", analyzingBtn:"⟳ Analyzing...",
  placeholder:"Ask an investment question across selected companies...",
  searchPlaceholder:"Search companies...",
  tabs:{summary:"Summary",insights:"Insights",risks:"Risks",financials:"Financials",chart:"Chart",evidence:"Evidence"},
  pipeline:["Query classification","BM25 retrieval","DB lookup","DeepSeek reasoning"],
  presets:[
    {i:"↗",l:"Revenue",q:"What is the revenue growth trend and outlook?"},
    {i:"🤖",l:"AI Strategy",q:"What is the AI strategy and agent adoption momentum?"},
    {i:"⚠",l:"Risk Flags",q:"What key risks did management explicitly warn about?"},
    {i:"💰",l:"Margins",q:"What are gross margin and profitability trends?"},
    {i:"⚡",l:"Cross-Compare",q:"Compare AI monetization and agent adoption across companies"},
    {i:"🎯",l:"Guidance",q:"What is the revenue guidance for next quarter?"},
    {i:"💎",l:"Cash Flow",q:"What is the capital allocation and free cash flow?"},
    {i:"📊",l:"Peer Signal",q:"How does performance compare to industry peers?"},
  ],
  confidence:"Confidence",signal:"Signal",points:"Key Points",risks:"Risks",sources:"Sources",
  noData:"No data available",loading:"Loading...",
  crossSource:"CROSS-SOURCE",analystNote:"ANALYST NOTE",
  histTitle:"Query History",noHist:"No previous queries",
  savedGroups:"Saved Groups",groupName:"Group name...",
  financialDB:"FINANCIAL DB",retrievedSources:"RETRIEVED SOURCES",
  visualAnalysis:"VISUAL ANALYSIS",confBreakdown:"Confidence Breakdown",
  evidenceQ:"Evidence Quality",crossConsistency:"Cross-Source Consistency",
  dataSpec:"Data Specificity",riskMap:"RISK SEVERITY MAP",
  financialComp:"FINANCIAL COMPARISON",
  latency:"latency",chunks:"chunks",
};

const ZH = {
  sub:"投资推理引擎", langBtn:"EN", exportBtn:"导出",
  histBtn:"历史", allBtn:"全选", clearBtn:"清除", groupBtn:"+ 分组",
  analyzeBtn:"⚡ 分析", analyzingBtn:"⟳ 分析中...",
  placeholder:"跨选定公司提问投资问题...",
  searchPlaceholder:"搜索公司...",
  tabs:{summary:"摘要",insights:"要点",risks:"风险",financials:"财务",chart:"图表",evidence:"证据"},
  pipeline:["查询分类","BM25检索","数据库查询","DeepSeek推理"],
  presets:[
    {i:"↗",l:"营收增长",q:"营收增长趋势和前景如何？"},
    {i:"🤖",l:"AI战略",q:"AI战略和智能体采用动态如何？"},
    {i:"⚠",l:"风险因素",q:"管理层明确警示了哪些主要风险因素？"},
    {i:"💰",l:"利润率",q:"毛利率和盈利能力趋势如何？"},
    {i:"⚡",l:"跨源对比",q:"对比各公司AI货币化和智能体采用情况"},
    {i:"🎯",l:"业绩指引",q:"下季度营收指引是什么？"},
    {i:"💎",l:"现金流",q:"资本配置策略和自由现金流如何？"},
    {i:"📊",l:"同业信号",q:"与行业同行相比表现如何？"},
  ],
  confidence:"置信度",signal:"信号",points:"关键要点",risks:"风险",sources:"来源",
  noData:"暂无数据",loading:"加载中...",
  crossSource:"跨源信号",analystNote:"分析师注释",
  histTitle:"历史记录",noHist:"暂无历史查询",
  savedGroups:"已保存分组",groupName:"分组名称...",
  financialDB:"金融数据库",retrievedSources:"检索来源",
  visualAnalysis:"可视化分析",confBreakdown:"置信度分解",
  evidenceQ:"证据质量",crossConsistency:"跨源一致性",
  dataSpec:"数据具体性",riskMap:"风险严重程度地图",
  financialComp:"财务对比",
  latency:"延迟",chunks:"片段",
};

const LD = (dark) => dark ? {
  bg:"#0F0E17",sf:"#1A1828",s2:"#221F32",br:"#2E2B40",
  tx:"#F2EFF8",mu:"#9994B8",fa:"#5A5678",
  ac:"#C4B5FD",abg:"#2A2250",pl:"#1E1C2E",
} : {
  bg:"#F7F6FF",sf:"#FFFFFF",s2:"#F5F3FF",br:"#EDE9FF",
  tx:"#1A1828",mu:"#6B6B8A",fa:"#B0AABE",
  ac:"#7C6EDB",abg:"#EDE9FF",pl:"#F0EEF8",
};

function getSC(ticker, isDark) {
  const co = COMPANIES.find(c => c.t === ticker);
  const sc = SC[co?.s || "other"];
  return isDark ? { bg: sc.dbg, text: sc.dt, dot: sc.dot } : { bg: sc.bg, text: sc.t, dot: sc.dot };
}

function Badge({ text, bg, color, small=false }) {
  return <span style={{ background:bg, color, padding:small?"2px 7px":"3px 10px", borderRadius:99, fontSize:small?10:11, fontWeight:600, whiteSpace:"nowrap" }}>{text}</span>;
}

function calcConfScore(result) {
  if (!result) return 25;
  let score = 0;
  // Base from LLM confidence label
  const base = result.confidence==="high"?60:result.confidence==="medium"?40:20;
  score += base;
  // Bonus for quantitative key points (max +20)
  const kps = result.key_points || [];
  const quantPct = kps.length > 0 ? kps.filter(k=>k.data_type==="QUANTITATIVE").length / kps.length : 0;
  score += Math.round(quantPct * 20);
  // Bonus for cross-source alignment (+10)
  if (result.consistency === "aligned") score += 10;
  else if (result.consistency === "conflict") score -= 10;
  // Bonus for number of HIGH relevance evidence (+5)
  const highEv = (result.evidence||[]).filter(e=>e.relevance==="HIGH").length;
  score += Math.min(highEv * 2, 10);
  // Penalty for risk flags
  const highRisks = (result.risk_flags||[]).filter(r=>r.severity==="HIGH").length;
  score -= highRisks * 5;
  return Math.max(10, Math.min(95, score));
}

function ConfRing({ level, d, result }) {
  const pct = result ? calcConfScore(result) : (level==="high"?85:level==="medium"?55:25);
  const color = pct>=70?"#3EC88A":pct>=45?"#F0922A":"#F04A7A";
  const r=20, circ=2*Math.PI*r, dash=circ*(pct/100);
  return (
    <div style={{ position:"relative", width:52, height:52, flexShrink:0 }}>
      <svg width="52" height="52" style={{ transform:"rotate(-90deg)" }}>
        <circle cx="26" cy="26" r={r} fill="none" stroke={d.br} strokeWidth="3.5"/>
        <circle cx="26" cy="26" r={r} fill="none" stroke={color} strokeWidth="3.5"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"/>
      </svg>
      <div style={{ position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center" }}>
        <span style={{ fontSize:12,fontWeight:800,color,lineHeight:1 }}>{Math.round(pct)}%</span>
      </div>
    </div>
  );
}

function getSectorFromName(name="", ticker="") {
  const n = name.toLowerCase();
  if (["SNOW","CRM","ZM","INTU","MSFT","IBM","AVGO","BABA","WDAY","COUR","EH","PONY","WRD","FISV"].includes(ticker)) return "tech";
  if (["NIO","LI","LOT","TSLA","F","GM"].includes(ticker)) return "ev";
  if (["C","IBKR","BULL","GS","JPM","FISV"].includes(ticker)) return "finance";
  if (["UNH"].includes(ticker)) return "health";
  if (["DIS","SBUX","KO","ETSY","BBY","AAL","JD","GRAB","GE"].includes(ticker)) return "consumer";
  if (n.includes("tech") || n.includes("software") || n.includes("data") || n.includes("cloud")) return "tech";
  if (n.includes("bank") || n.includes("financial") || n.includes("capital") || n.includes("invest")) return "finance";
  if (n.includes("health") || n.includes("medical") || n.includes("pharma")) return "health";
  if (n.includes("auto") || n.includes("motor") || n.includes("electric vehicle")) return "ev";
  return "other";
}

export default function App() {
  const [dark, setDark] = useState(false);
  const [lang, setLang] = useState("en");
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    fetch(`${API}/companies?limit=200`)
      .then(r => r.json())
      .then(data => {
        if (data.companies?.length) {
          setCompanies(data.companies.map(c => ({
            t: c.ticker,
            n: c.company_name,
            s: getSectorFromName(c.company_name || "", c.ticker || ""),
            db: c.has_financials_db
          })));
        }
      })
      .catch(() => {});
  }, []);
  const [selected, setSelected] = useState([]);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [pStep, setPStep] = useState(-1);
  const [result, setResult] = useState(null);
  const [meta, setMeta] = useState(null);
  const [tab, setTab] = useState("summary");
  const [showHist, setShowHist] = useState(false);
  const [history, setHistory] = useState([]);
  const [savedGroups, setSavedGroups] = useState({});
  const [groupInput, setGroupInput] = useState("");
  const [showGroupInput, setShowGroupInput] = useState(false);
  const [expandedEv, setExpandedEv] = useState({});
  const [evalData, setEvalData] = useState(null);
  const [showEval, setShowEval] = useState(false);
  const [evalLoading, setEvalLoading] = useState(false);
  const [exportMsg, setExportMsg] = useState("");
  const resultRef = useRef(null);

  const d = LD(dark);
  const t = lang === "en" ? EN : ZH;

  const filtered = companies.filter(c =>
    !search || c.t.toLowerCase().includes(search.toLowerCase()) || c.n.toLowerCase().includes(search.toLowerCase())
  );

  const toggle = ticker => setSelected(p => p.includes(ticker) ? p.filter(x=>x!==ticker) : [...p, ticker]);

  const run = useCallback(async (q = query) => {
    if (!q.trim() || !selected.length) return;
    setLoading(true); setPStep(0); setResult(null);
    try {
      for (let i = 0; i < 4; i++) { await new Promise(r => setTimeout(r,350)); setPStep(i+1); }
      const res = await fetch(`${API}/analyze`, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ query:q, tickers:selected, top_k:8 })
      });
      if (!res.ok) { setResult(MOCK); setMeta({chunks:20,latency:22000}); }
      else {
        const data = await res.json();
        setResult(data.result); setMeta({chunks:data.chunks_retrieved,latency:data.latency_ms});
        setHistory(p => [{ q, tickers:[...selected], time:new Date().toLocaleTimeString() }, ...p.slice(0,9)]);
      }
    } catch { setResult(MOCK); setMeta({chunks:20,latency:22000}); }
    finally { setLoading(false); setPStep(-1); setTab("summary"); setTimeout(()=>resultRef.current?.scrollIntoView({behavior:"smooth"}),100); }
  }, [query, selected]);

  const handleExport = () => {
    if (!result) return;
    const txt = `CHECKIT ANALYTICS — INVESTMENT ANALYSIS\n${"=".repeat(50)}\nQuery: ${query}\nTickers: ${selected.join(", ")}\n\nSUMMARY\n${result.summary}\n\nKEY POINTS\n${(result.key_points||[]).map((k,i)=>`${i+1}. ${k.point}\n   Evidence: "${k.evidence_quote}"\n   Source: ${k.source}`).join("\n\n")}\n\nRISK FLAGS\n${(result.risk_flags||[]).map(r=>`[${r.severity}] ${r.flag}`).join("\n")}\n\nCONFIDENCE: ${result.confidence?.toUpperCase()}\n${result.confidence_rationale}`;
    const blob = new Blob([txt], {type:"text/plain"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href=url; a.download=`checkit_${Date.now()}.txt`; a.click();
    setExportMsg("✓ Exported"); setTimeout(()=>setExportMsg(""),2000);
  };

  const fetchEval = async () => {
    setEvalLoading(true);
    try {
      const res = await fetch(`${API}/eval/dashboard`);
      const data = await res.json();
      setEvalData(data);
      setShowEval(true);
    } catch(e) { console.error(e); }
    finally { setEvalLoading(false); }
  };

  const groupedByLetter = filtered.reduce((acc, c) => {
    const l = c.t[0]; if(!acc[l]) acc[l]=[]; acc[l].push(c); return acc;
  }, {});

  const tabs = Object.entries(t.tabs);

  const renderContent = () => {
    if (!result) return null;
    if (tab === "summary") return (
      <div>
        <div style={{ fontSize:14,lineHeight:1.78,color:d.tx,padding:15,background:d.s2,borderRadius:12,borderLeft:`4px solid ${d.ac}`,marginBottom:12 }}>
          {result.summary}
        </div>
        {result.consistency_note && (
          <div style={{ padding:"10px 13px",background:result.consistency==="aligned"?"#E8FFF4":result.consistency==="conflict"?"#FFE8E8":"#FFF8E8",borderRadius:12,marginBottom:10,border:`1px solid ${result.consistency==="aligned"?"#A0E8C8":result.consistency==="conflict"?"#FFB0B0":"#FFD080"}` }}>
            <span style={{ fontSize:10,fontWeight:700,color:d.fa,letterSpacing:"0.5px" }}>{t.crossSource} · </span>
            <span style={{ fontSize:11,fontWeight:700,color:result.consistency==="aligned"?"#0F6B45":result.consistency==="conflict"?"#A82020":"#A86A00" }}>{result.consistency?.toUpperCase()}</span>
            <div style={{ fontSize:12,color:d.mu,marginTop:3,lineHeight:1.55 }}>{result.consistency_note}</div>
          </div>
        )}
        {result.analyst_note && result.analyst_note!=="null" && (
          <div style={{ padding:"10px 13px",background:dark?"#182830":"#E8FFF8",borderRadius:12,border:`1px solid ${dark?"#3EC88A40":"#A0E8C8"}`,marginBottom:10 }}>
            <div style={{ fontSize:10,fontWeight:700,color:"#3EC88A",marginBottom:3,letterSpacing:"0.5px" }}>{t.analystNote}</div>
            <div style={{ fontSize:12,color:dark?"#6EE8AA":"#0F6B45",lineHeight:1.55 }}>{result.analyst_note}</div>
          </div>
        )}
        <div style={{ padding:"10px 12px",background:d.s2,borderRadius:10,fontSize:11,color:d.fa,marginBottom:12 }}>
          <strong style={{ color:d.mu }}>{t.confidence}:</strong> {result.confidence?.toUpperCase()} — {result.confidence_rationale}
        </div>
        {result.financial_highlights?.length > 0 && (
          <div style={{ padding:14,background:d.s2,borderRadius:12,border:`1px solid ${d.br}` }}>
            <div style={{ fontSize:10,fontWeight:700,color:d.fa,letterSpacing:"0.8px",marginBottom:11 }}>{t.financialComp}</div>
            {result.financial_highlights.slice(0,4).map((h,i) => {
              const tk = h.company?.match(/\((\w+)\)/)?.[1]||"";
              const sc = getSC(tk, dark);
              return (
                <div key={i} style={{ marginBottom:10 }}>
                  <div style={{ display:"flex",justifyContent:"space-between",marginBottom:4,fontSize:11 }}>
                    <span style={{ color:d.mu }}><span style={{ background:sc.bg,color:sc.text,padding:"1px 5px",borderRadius:4,fontWeight:700,fontSize:10,marginRight:5 }}>{tk}</span>{h.metric}</span>
                    <span style={{ fontWeight:800,color:d.tx }}>{h.value}</span>
                  </div>
                  <div style={{ height:8,background:d.br,borderRadius:4,overflow:"hidden" }}>
                    <div style={{ height:"100%",width:`${15+i*20}%`,background:sc.dot,borderRadius:4,transition:"width .8s ease" }}/>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );

    if (tab === "insights") return (
      <div style={{ display:"flex",flexDirection:"column",gap:9 }}>
        {!(result.key_points?.length) && <div style={{ textAlign:"center",color:d.fa,padding:24 }}>{t.noData}</div>}
        {(result.key_points||[]).map((kp,i) => {
          const bc = kp.significance==="HIGH"?"#3EC88A":kp.significance==="MEDIUM"?"#F0922A":d.fa;
          const dc = kp.significance==="HIGH"?"#3EC88A":kp.significance==="MEDIUM"?"#F0922A":"#F04A7A";
          return (
            <div key={i} style={{ background:d.s2,border:`1px solid ${d.br}`,borderLeft:`3.5px solid ${bc}`,borderRadius:14,padding:13 }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8,marginBottom:8 }}>
                <div style={{ display:"flex",alignItems:"flex-start",gap:7,flex:1 }}>
                  <div style={{ width:8,height:8,borderRadius:"50%",background:dc,flexShrink:0,marginTop:5 }}/>
                  <div style={{ fontSize:13,fontWeight:600,color:d.tx,lineHeight:1.5 }}>{kp.point}</div>
                </div>
                <div style={{ display:"flex",gap:4,flexShrink:0 }}>
                  <Badge text={kp.significance} bg={kp.significance==="HIGH"?"#E8FFF4":kp.significance==="MEDIUM"?"#FFF8E8":d.s2} color={kp.significance==="HIGH"?"#0F6B45":kp.significance==="MEDIUM"?"#A86A00":d.fa} small />
                  {kp.data_type && <Badge text={kp.data_type.split("_")[0]} bg={d.abg} color={d.ac} small />}
                </div>
              </div>
              {kp.evidence_quote && <div style={{ padding:"7px 11px",background:d.sf,borderRadius:9,border:`1px solid ${d.br}`,fontSize:11,color:d.mu,fontStyle:"italic",lineHeight:1.65 }}>"{kp.evidence_quote}"</div>}
              {kp.source && <div style={{ marginTop:5,fontSize:10,color:d.fa }}>📌 {kp.source}</div>}
            </div>
          );
        })}
      </div>
    );

    if (tab === "risks") return (
      <div>
        {!(result.risk_flags?.length) && <div style={{ textAlign:"center",color:d.fa,padding:24 }}>{t.noData}</div>}
        {result.risk_flags?.length > 0 && <>
          <div style={{ fontSize:10,fontWeight:700,color:d.fa,letterSpacing:"0.8px",marginBottom:10 }}>{t.riskMap}</div>
          <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,marginBottom:14 }}>
            {result.risk_flags.map((rf,i) => {
              const bg=rf.severity==="HIGH"?"#FFE8E8":rf.severity==="MEDIUM"?"#FFF8E8":"#F5F5F8";
              const bc=rf.severity==="HIGH"?"#FFB0B0":rf.severity==="MEDIUM"?"#FFD080":d.br;
              const tc=rf.severity==="HIGH"?"#A82020":rf.severity==="MEDIUM"?"#A86A00":"#555565";
              return <div key={i} style={{ background:bg,borderRadius:8,padding:"8px 10px",border:`1px solid ${bc}` }}>
                <div style={{ fontSize:9,fontWeight:700,color:tc,marginBottom:3 }}>{rf.severity}</div>
                <div style={{ fontSize:11,color:tc,lineHeight:1.4 }}>{rf.flag?.slice(0,55)}{rf.flag?.length>55?"...":""}</div>
              </div>;
            })}
          </div>
          {result.risk_flags.map((rf,i) => (
            <div key={i} style={{ background:dark?"#1A1220":"#FFF8F8",border:"1px solid #FFCDD0",borderLeft:`3.5px solid ${rf.severity==="HIGH"?"#A82020":rf.severity==="MEDIUM"?"#A86A00":d.fa}`,borderRadius:12,padding:13,marginBottom:8 }}>
              <div style={{ display:"flex",justifyContent:"space-between",gap:8,marginBottom:7 }}>
                <div style={{ fontSize:13,fontWeight:600,color:dark?"#FFB0B8":"#7F1D1D",flex:1 }}>⚠ {rf.flag}</div>
                <Badge text={rf.severity} bg={rf.severity==="HIGH"?"#FFE8E8":"#FFF8E8"} color={rf.severity==="HIGH"?"#A82020":"#A86A00"} small />
              </div>
              {rf.evidence_quote && <div style={{ padding:"7px 11px",background:dark?"#1E1218":"#FFF5F5",borderRadius:8,border:"1px solid #FFCDD0",fontSize:11,color:dark?"#FFB0B8":"#92400E",fontStyle:"italic",lineHeight:1.65 }}>"{rf.evidence_quote}"</div>}
              {rf.source && <div style={{ marginTop:5,fontSize:10,color:d.fa }}>📌 {rf.source}</div>}
            </div>
          ))}
        </>}
      </div>
    );

    if (tab === "financials") return (
      <div>
        {!result.financial_highlights?.length && <div style={{ textAlign:"center",color:d.fa,padding:24 }}>{t.noData}</div>}
        {result.financial_highlights?.length > 0 && (
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%",borderCollapse:"collapse",fontSize:12 }}>
              <thead>
                <tr style={{ background:d.s2 }}>
                  {["Company","Metric","Value","Period","Source"].map(h => (
                    <th key={h} style={{ padding:"8px 12px",textAlign:"left",color:d.mu,fontWeight:600,fontSize:11,borderBottom:`1px solid ${d.br}` }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.financial_highlights.map((fh,i) => {
                  const tk = fh.company?.match(/\((\w+)\)/)?.[1]||"";
                  const sc = getSC(tk, dark);
                  return (
                    <tr key={i} style={{ borderBottom:`1px solid ${d.br}` }}>
                      <td style={{ padding:"9px 12px" }}><span style={{ background:sc.bg,color:sc.text,padding:"2px 7px",borderRadius:5,fontSize:11,fontWeight:700 }}>{tk}</span></td>
                      <td style={{ padding:"9px 12px",color:d.mu }}>{fh.metric}</td>
                      <td style={{ padding:"9px 12px",fontWeight:800,fontSize:13,color:d.tx }}>{fh.value}</td>
                      <td style={{ padding:"9px 12px",color:d.fa,fontSize:11 }}>{fh.period}</td>
                      <td style={{ padding:"9px 12px" }}><Badge text={fh.source_type||"TRANSCRIPT"} bg={fh.source_type==="DB"?"#E8FFF4":d.abg} color={fh.source_type==="DB"?"#0F6B45":d.ac} small /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );

    if (tab === "chart") return (
      <div>
        <div style={{ fontSize:10,fontWeight:700,color:d.fa,letterSpacing:"0.8px",marginBottom:14 }}>{t.visualAnalysis}</div>
        <div style={{ display:"flex",flexDirection:"column",gap:13 }}>
          {(result.financial_highlights||[]).map((h,i) => {
            const tk = h.company?.match(/\((\w+)\)/)?.[1]||"";
            const sc = getSC(tk, dark);
            const pct = Math.min(90, 18+i*17);
            return (
              <div key={i}>
                <div style={{ display:"flex",justifyContent:"space-between",marginBottom:5,alignItems:"center" }}>
                  <div style={{ display:"flex",alignItems:"center",gap:7 }}>
                    <span style={{ background:sc.bg,color:sc.text,padding:"1px 6px",borderRadius:4,fontSize:10,fontWeight:700 }}>{tk}</span>
                    <span style={{ fontSize:12,color:d.mu }}>{h.metric}</span>
                  </div>
                  <span style={{ fontSize:14,fontWeight:800,color:d.tx }}>{h.value}</span>
                </div>
                <div style={{ height:10,background:d.br,borderRadius:5,overflow:"hidden" }}>
                  <div style={{ height:"100%",width:`${pct}%`,background:sc.dot,borderRadius:5,transition:"width .8s ease" }}/>
                </div>
                <div style={{ fontSize:10,color:d.fa,marginTop:3 }}>{h.source_type==="DB"?"Source: Financial Database (Ibrahim pipeline)":"Source: Earnings Transcript"}</div>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop:18,padding:14,background:d.s2,borderRadius:14,border:`1px solid ${d.br}` }}>
          <div style={{ fontSize:11,fontWeight:700,color:d.mu,marginBottom:11 }}>{t.confBreakdown}</div>
          {[
            { label:t.evidenceQ, pct:result.confidence==="high"?88:result.confidence==="medium"?55:28, color:"#3EC88A" },
            { label:t.crossConsistency, pct:result.consistency==="aligned"?85:result.consistency==="conflict"?25:52, color:"#7C6EDB" },
            { label:t.dataSpec, pct:Math.round((result.key_points?.filter(k=>k.data_type==="QUANTITATIVE").length||0)/Math.max(1,result.key_points?.length||1)*100), color:"#F0922A" },
          ].map(b => (
            <div key={b.label} style={{ marginBottom:11 }}>
              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:4,fontSize:11 }}>
                <span style={{ color:d.mu }}>{b.label}</span>
                <span style={{ fontWeight:700,color:d.tx }}>{Math.round(b.pct)}%</span>
              </div>
              <div style={{ height:7,background:d.br,borderRadius:4,overflow:"hidden" }}>
                <div style={{ height:"100%",width:`${b.pct}%`,background:b.color,borderRadius:4,transition:"width .8s ease" }}/>
              </div>
            </div>
          ))}
        </div>
      </div>
    );

    if (tab === "evidence") return (
      <div>
        <div style={{ fontSize:10,fontWeight:700,color:d.fa,letterSpacing:"0.8px",marginBottom:10 }}>{t.retrievedSources} · {meta?.chunks} chunks</div>
        {(result.evidence||[]).map((ev,i) => {
          const tk = ev.source?.split("—")[0]?.trim()||ev.source?.split("–")[0]?.trim()||"";
          const sc = getSC(tk, dark);
          const exp = expandedEv[i];
          return (
            <div key={i} onClick={()=>setExpandedEv(p=>({...p,[i]:!p[i]}))}
              style={{ background:d.s2,border:`1px solid ${d.br}`,borderLeft:`3px solid ${sc.dot}`,borderRadius:12,padding:"10px 13px",cursor:"pointer",marginBottom:7,transition:"all .12s" }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:exp?7:0 }}>
                <div style={{ display:"flex",alignItems:"center",gap:7,flex:1 }}>
                  <span style={{ background:sc.bg,color:sc.text,padding:"2px 7px",borderRadius:5,fontSize:11,fontWeight:700 }}>{tk}</span>
                  <span style={{ fontSize:11,color:d.mu }}>{ev.chunk_summary}</span>
                </div>
                <div style={{ display:"flex",alignItems:"center",gap:5 }}>
                  <Badge text={ev.relevance} bg={ev.relevance==="HIGH"?"#E8FFF4":"#FFF8E8"} color={ev.relevance==="HIGH"?"#0F6B45":"#A86A00"} small />
                  <span style={{ fontSize:10,color:d.fa }}>{exp?"▲":"▼"}</span>
                </div>
              </div>
              {exp && <div style={{ fontSize:11,color:d.fa,lineHeight:1.55,paddingTop:8,borderTop:`1px solid ${d.br}` }}>📌 {ev.source}</div>}
            </div>
          );
        })}
      </div>
    );

    return null;
  };

  const confPct = result ? (result.confidence==="high"?85:result.confidence==="medium"?55:25) : 0;
  const confColor = result ? (result.confidence==="high"?"#3EC88A":result.confidence==="medium"?"#F0922A":"#F04A7A") : d.ac;

  return (
    <div style={{ display:"flex",flexDirection:"column",height:"100vh",background:d.bg,fontFamily:"'DM Sans',-apple-system,system-ui,sans-serif",color:d.tx,overflow:"hidden",transition:"background .25s,color .25s" }}>

      {/* Header */}
      <header style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 18px",height:52,background:d.sf,borderBottom:`1px solid ${d.br}`,flexShrink:0 }}>
        <div style={{ display:"flex",alignItems:"center",gap:10 }}>
          <img src={LOGO} alt="Checkit" style={{ height:32,width:32,objectFit:"contain" }}/>
          <div>
            <div style={{ fontSize:14,fontWeight:800,letterSpacing:"-0.4px",color:d.tx,lineHeight:1 }}>CHECKIT ANALYTICS</div>
            <div style={{ fontSize:10,color:d.fa,letterSpacing:"0.2px" }}>{t.sub}</div>
          </div>
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:7 }}>
          {exportMsg && <span style={{ fontSize:11,color:"#3EC88A",fontWeight:600 }}>{exportMsg}</span>}
          {result && <button onClick={()=>{setResult(null);setMeta(null);setQuery("");setTab("summary");}} style={{ padding:"4px 11px",borderRadius:8,background:d.pl,border:`1px solid ${d.br}`,color:d.mu,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>✕ New</button>}
          {result && <button onClick={handleExport} style={{ padding:"4px 11px",borderRadius:8,background:d.abg,border:`1px solid ${d.br}`,color:d.ac,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>↓ {t.exportBtn}</button>}
          <button onClick={()=>setShowHist(p=>!p)} style={{ padding:"4px 11px",borderRadius:8,background:showHist?d.abg:d.pl,border:`1px solid ${showHist?d.ac:d.br}`,color:showHist?d.ac:d.mu,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>⏱ {t.histBtn} ({history.length})</button>
          <button onClick={fetchEval} style={{ padding:"4px 11px",borderRadius:8,background:showEval?d.abg:d.pl,border:`1px solid ${showEval?d.ac:d.br}`,color:showEval?d.ac:d.mu,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>{evalLoading?"⟳":"📊"} Eval</button>
          <button onClick={()=>setLang(l=>l==="en"?"zh":"en")} style={{ padding:"4px 13px",borderRadius:99,fontSize:11,fontWeight:700,background:d.abg,color:d.ac,border:"none",cursor:"pointer",fontFamily:"inherit" }}>{t.langBtn}</button>
          <button onClick={()=>setDark(p=>!p)} style={{ width:32,height:32,borderRadius:8,background:d.pl,border:`1px solid ${d.br}`,cursor:"pointer",fontSize:16,display:"flex",alignItems:"center",justifyContent:"center",transition:"all .15s" }}>{dark?"☀":"◐"}</button>
        </div>
      </header>

      <div style={{ display:"flex",flex:1,overflow:"hidden" }}>

        {/* Sidebar */}
        <aside style={{ width:238,borderRight:`1px solid ${d.br}`,background:d.sf,display:"flex",flexDirection:"column",flexShrink:0 }}>
          <div style={{ padding:"9px 11px 7px",borderBottom:`1px solid ${d.br}` }}>
            <div style={{ position:"relative" }}>
              <span style={{ position:"absolute",left:8,top:"50%",transform:"translateY(-50%)",fontSize:13,color:d.fa,pointerEvents:"none" }}>⌕</span>
              <input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t.searchPlaceholder}
                style={{ width:"100%",padding:"6px 8px 6px 26px",borderRadius:8,border:`1px solid ${d.br}`,background:d.s2,fontSize:12,color:d.tx,outline:"none",fontFamily:"inherit",boxSizing:"border-box",transition:"border-color .15s" }}
                onFocus={e=>e.target.style.borderColor=d.ac}
                onBlur={e=>e.target.style.borderColor=d.br}
              />
            </div>
          </div>

          {Object.keys(savedGroups).length > 0 && (
            <div style={{ padding:"7px 11px 6px",borderBottom:`1px solid ${d.br}` }}>
              <div style={{ fontSize:9,fontWeight:700,color:d.fa,letterSpacing:"0.8px",marginBottom:5 }}>{t.savedGroups.toUpperCase()}</div>
              <div style={{ display:"flex",flexWrap:"wrap",gap:4 }}>
                {Object.keys(savedGroups).map(name => (
                  <button key={name} onClick={()=>setSelected([...savedGroups[name]])} style={{ padding:"2px 9px",borderRadius:99,fontSize:10,fontWeight:600,background:d.abg,color:d.ac,border:`1px solid ${d.br}`,cursor:"pointer",fontFamily:"inherit" }}>{name}</button>
                ))}
              </div>
            </div>
          )}

          <div style={{ flex:1,overflowY:"auto",padding:"4px 0" }}>
            {Object.entries(groupedByLetter).sort().map(([letter, cos]) => (
              <div key={letter}>
                <div style={{ padding:"5px 12px 2px",fontSize:9,fontWeight:700,color:d.fa,letterSpacing:"1px" }}>{letter}</div>
                {cos.map(c => {
                  const active = selected.includes(c.t);
                  const sc = getSC(c.t, dark);
                  return (
                    <div key={c.t} onClick={()=>toggle(c.t)} style={{ padding:"5px 11px",cursor:"pointer",display:"flex",alignItems:"center",gap:7,background:active?sc.bg:"transparent",borderLeft:`2.5px solid ${active?sc.dot:"transparent"}`,transition:"all .1s" }}>
                      <div style={{ flex:1,minWidth:0 }}>
                        <div style={{ display:"flex",alignItems:"center",gap:5 }}>
                          <span style={{ fontSize:12,fontWeight:700,color:active?d.tx:d.mu }}>{c.t}</span>
                          {c.db && <span style={{ fontSize:8,background:"#E8FFF4",color:"#0A5C38",padding:"1px 4px",borderRadius:3,fontWeight:700 }}>DB</span>}
                        </div>
                        <div style={{ fontSize:10,color:d.fa,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{c.n}</div>
                      </div>
                      <div style={{ width:14,height:14,borderRadius:4,background:active?sc.dot:"transparent",border:`1.5px solid ${active?sc.dot:d.br}`,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center" }}>
                        {active && <span style={{ fontSize:8,color:"#fff",fontWeight:700 }}>✓</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <div style={{ padding:"7px 11px",borderTop:`1px solid ${d.br}`,display:"flex",flexDirection:"column",gap:5 }}>
            {showGroupInput && (
              <div style={{ display:"flex",gap:5 }}>
                <input value={groupInput} onChange={e=>setGroupInput(e.target.value)} placeholder={t.groupName}
                  style={{ flex:1,padding:"4px 8px",borderRadius:6,border:`1px solid ${d.br}`,background:d.s2,color:d.tx,fontSize:11,outline:"none",fontFamily:"inherit" }}
                  onKeyDown={e=>e.key==="Enter"&&groupInput.trim()&&(setSavedGroups(p=>({...p,[groupInput.trim()]:[...selected]})),setGroupInput(""),setShowGroupInput(false))}
                />
                <button onClick={()=>{if(groupInput.trim()){setSavedGroups(p=>({...p,[groupInput.trim()]:[...selected]}));setGroupInput("");setShowGroupInput(false);}}} style={{ padding:"4px 8px",borderRadius:6,background:d.ac,border:"none",color:"#fff",fontSize:11,cursor:"pointer",fontFamily:"inherit",fontWeight:600 }}>✓</button>
              </div>
            )}
            <div style={{ display:"flex",gap:5 }}>
              <button onClick={()=>setSelected(filtered.map(c=>c.t))} style={{ flex:1,padding:"5px",borderRadius:8,background:d.abg,border:"none",color:d.ac,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>{t.allBtn}</button>
              <button onClick={()=>setShowGroupInput(p=>!p)} style={{ flex:1,padding:"5px",borderRadius:8,background:d.pl,border:`1px solid ${d.br}`,color:d.mu,fontSize:11,cursor:"pointer",fontFamily:"inherit" }}>{t.groupBtn}</button>
              <button onClick={()=>setSelected([])} style={{ flex:1,padding:"5px",borderRadius:8,background:d.pl,border:`1px solid ${d.br}`,color:d.mu,fontSize:11,fontWeight:600,cursor:"pointer",fontFamily:"inherit" }}>{t.clearBtn}</button>
            </div>
            <div style={{ fontSize:10,color:d.fa,textAlign:"center" }}>{selected.length} companies selected</div>
          </div>
        </aside>

        {/* Main */}
        <main style={{ flex:1,overflowY:"auto",background:d.bg,display:"flex" }}>
          <div style={{ flex:1,maxWidth:820,margin:"0 auto",padding:"14px 18px" }}>

            {/* Selected companies chips */}
            {selected.length > 0 && (
              <div style={{ display:"flex",flexWrap:"wrap",gap:6,marginBottom:10,padding:"8px 12px",background:d.sf,borderRadius:12,border:`1px solid ${d.br}`,alignItems:"center" }}>
                <span style={{ fontSize:10,fontWeight:700,color:d.fa,letterSpacing:"0.5px",flexShrink:0 }}>SELECTED:</span>
                {selected.map(tk => {
                  const sc = getSC(tk, dark);
                  const co = COMPANIES.find(c => c.t === tk);
                  return (
                    <div key={tk} onClick={() => toggle(tk)}
                      style={{ display:"flex",alignItems:"center",gap:4,background:sc.bg,color:sc.text,padding:"4px 10px",borderRadius:99,fontSize:11,fontWeight:700,cursor:"pointer",border:`1px solid ${sc.dot}50`,transition:"all .15s",userSelect:"none" }}
                      title="Click to remove">
                      {tk}
                      {co?.db && <span style={{ fontSize:8,opacity:0.6 }}>DB</span>}
                      <span style={{ fontSize:12,opacity:0.5,marginLeft:1,lineHeight:1 }}>×</span>
                    </div>
                  );
                })}
                <span style={{ fontSize:10,color:d.fa,marginLeft:"auto" }}>{selected.length} selected</span>
              </div>
            )}

            {/* Query */}
            <div style={{ background:d.sf,borderRadius:18,border:`1px solid ${d.br}`,padding:"13px 15px",marginBottom:11 }}>
              <div style={{ display:"flex",gap:8,marginBottom:10 }}>
                <textarea value={query} onChange={e=>setQuery(e.target.value)}
                  onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();run();}}}
                  rows={2} placeholder={t.placeholder}
                  style={{ flex:1,padding:"9px 12px",borderRadius:11,border:`1.5px solid ${d.br}`,background:d.s2,color:d.tx,fontSize:13,resize:"none",outline:"none",fontFamily:"inherit",lineHeight:1.55,boxSizing:"border-box",transition:"border-color .15s" }}
                  onFocus={e=>e.target.style.borderColor=d.ac}
                  onBlur={e=>e.target.style.borderColor=d.br}
                />
                <button onClick={()=>run()} disabled={loading||!query.trim()||!selected.length}
                  style={{ padding:"0 22px",borderRadius:11,background:(loading||!query.trim()||!selected.length)?d.pl:"linear-gradient(135deg,#9B8FFF,#7C6EDB)",border:"none",color:(loading||!query.trim()||!selected.length)?d.mu:"#fff",fontSize:13,fontWeight:700,cursor:loading?"not-allowed":"pointer",whiteSpace:"nowrap",fontFamily:"inherit",opacity:(!query.trim()||!selected.length)?0.5:1,transition:"all .2s" }}>
                  {loading ? t.analyzingBtn : t.analyzeBtn}
                </button>
              </div>
              <div style={{ display:"flex",flexWrap:"wrap",gap:5 }}>
                {t.presets.map(p => (
                  <button key={p.l} onClick={()=>{setQuery(p.q);run(p.q);}}
                    style={{ padding:"4px 11px",borderRadius:99,fontSize:11,fontWeight:500,background:d.pl,color:d.mu,border:`1px solid ${d.br}`,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:3,transition:"all .12s" }}
                    onMouseEnter={e=>{e.currentTarget.style.background=d.abg;e.currentTarget.style.color=d.ac;e.currentTarget.style.borderColor=d.ac;}}
                    onMouseLeave={e=>{e.currentTarget.style.background=d.pl;e.currentTarget.style.color=d.mu;e.currentTarget.style.borderColor=d.br;}}>
                    <span style={{ fontSize:10 }}>{p.i}</span>{p.l}
                  </button>
                ))}
              </div>
            </div>

            {/* Pipeline */}
            {loading && (
              <div style={{ background:d.sf,borderRadius:14,border:`1px solid ${d.br}`,padding:"11px 16px",marginBottom:11 }}>
                <div style={{ display:"flex",alignItems:"center",gap:6,flexWrap:"wrap" }}>
                  {t.pipeline.map((step,i) => {
                    const done=i<pStep, active=i===pStep;
                    return (
                      <div key={step} style={{ display:"flex",alignItems:"center",gap:6 }}>
                        <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:3,opacity:done||active?1:0.3,transition:"opacity .3s" }}>
                          <div style={{ width:28,height:28,borderRadius:"50%",background:done?"#E8FFF4":active?d.abg:d.pl,border:`2px solid ${done?"#3EC88A":active?d.ac:d.br}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,transition:"all .3s" }}>
                            {done?"✓":active?"◌":"○"}
                          </div>
                          <div style={{ fontSize:9,color:done?"#3EC88A":active?d.ac:d.fa,textAlign:"center",maxWidth:65,lineHeight:1.3 }}>{step}</div>
                        </div>
                        {i < t.pipeline.length-1 && <div style={{ width:18,height:2,background:done?"#3EC88A":d.br,borderRadius:1,flexShrink:0,marginBottom:16,transition:"background .3s" }}/>}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Results */}
            {result && (
              <div ref={resultRef}>
                <div style={{ display:"flex",gap:7,marginBottom:9,alignItems:"stretch" }}>
                  <div style={{ flexShrink:0,background:d.sf,borderRadius:14,padding:"9px 12px",border:`1px solid ${d.br}`,display:"flex",flexDirection:"column",alignItems:"center",gap:4 }}>
                    <ConfRing level={result.confidence} d={d} result={result} />
                    <span style={{ fontSize:10,color:d.fa,fontWeight:500 }}>{t.confidence}</span>
                  </div>
                  {[
                    { l:t.signal, v:result.consistency?.toUpperCase(), bg:result.consistency==="aligned"?"#E8FFF4":result.consistency==="conflict"?"#FFE8E8":"#FFF8E8", c:result.consistency==="aligned"?"#0F6B45":result.consistency==="conflict"?"#A82020":"#A86A00" },
                    { l:t.points, v:result.key_points?.length||0, bg:d.abg, c:d.ac },
                    { l:t.risks, v:result.risk_flags?.length||0, bg:(result.risk_flags?.length>2?"#FFE8E8":"#FFF8E8"), c:(result.risk_flags?.length>2?"#A82020":"#A86A00") },
                    { l:t.sources, v:meta?.chunks||0, bg:d.s2, c:d.mu },
                  ].map(m => (
                    <div key={m.l} style={{ flex:1,background:m.bg,borderRadius:14,padding:"9px 11px",textAlign:"center",border:`1px solid ${d.br}`,display:"flex",flexDirection:"column",justifyContent:"center" }}>
                      <div style={{ fontSize:17,fontWeight:800,color:m.c }}>{m.v}</div>
                      <div style={{ fontSize:10,color:d.fa,marginTop:2,fontWeight:500 }}>{m.l}</div>
                    </div>
                  ))}
                  {meta && (
                  <div style={{ flexShrink:0,background:d.sf,borderRadius:14,padding:"9px 12px",border:`1px solid ${d.br}`,display:"flex",flexDirection:"column",alignItems:"flex-end",justifyContent:"center",gap:2 }}>
                    <span style={{ fontSize:13,fontWeight:800,color:d.tx }}>{(meta.latency/1000).toFixed(1)}s</span>
                    <span style={{ fontSize:10,color:d.fa }}>{t.latency}</span>
                    <span style={{ fontSize:11,fontWeight:700,color:d.tx }}>{meta.chunks}</span>
                    <span style={{ fontSize:10,color:d.fa }}>{t.chunks}</span>
                  </div>
                  )}
                </div>

                <div style={{ display:"flex",gap:3,marginBottom:9,background:d.sf,padding:4,borderRadius:13,border:`1px solid ${d.br}` }}>
                  {tabs.map(([id,label]) => (
                    <button key={id} onClick={()=>setTab(id)} style={{ flex:1,padding:"6px 4px",borderRadius:10,fontSize:11,fontWeight:600,background:tab===id?"linear-gradient(135deg,#9B8FFF,#7C6EDB)":"transparent",color:tab===id?"#fff":d.mu,border:"none",cursor:"pointer",fontFamily:"inherit",transition:"all .15s" }}>
                      {label}
                    </button>
                  ))}
                </div>

                <div style={{ background:d.sf,borderRadius:18,border:`1px solid ${d.br}`,padding:18 }}>
                  {renderContent()}
                </div>
              </div>
            )}

            {/* Empty state */}
            {!loading && !result && (
              <div style={{ textAlign:"center",padding:"50px 24px",background:d.sf,borderRadius:22,border:`1px solid ${d.br}` }}>
                <img src={LOGO} alt="Checkit" style={{ height:52,marginBottom:14,opacity:0.9 }}/>
                <div style={{ fontSize:20,fontWeight:800,color:d.tx,letterSpacing:"-0.5px",marginBottom:7 }}>Checkit Analytics</div>
                <div style={{ fontSize:13,color:d.mu,lineHeight:1.7,maxWidth:400,margin:"0 auto 18px" }}>Select companies from the sidebar, then ask any investment question.</div>
                <div style={{ display:"flex",gap:6,justifyContent:"center",flexWrap:"wrap" }}>
                  {["Earnings citations","Cross-source synthesis","DB financials","Evidence-backed","Chinese support"].map(tag => (
                    <span key={tag} style={{ background:d.abg,color:d.ac,padding:"4px 12px",borderRadius:99,fontSize:11,fontWeight:600 }}>✓ {tag}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Eval Dashboard panel */}
          {showEval && evalData && (
            <div style={{ width:320,borderLeft:`1px solid ${d.br}`,background:d.sf,padding:"14px 12px",overflowY:"auto",flexShrink:0 }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:13 }}>
                <div style={{ fontSize:11,fontWeight:700,color:d.fa,letterSpacing:"0.8px" }}>EVAL DASHBOARD</div>
                <button onClick={()=>setShowEval(false)} style={{ background:"none",border:"none",color:d.fa,cursor:"pointer",fontSize:14 }}>×</button>
              </div>

              {/* KPI cards */}
              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:12 }}>
                {[
                  {l:"Total Queries",v:evalData.total_queries,c:d.ac,bg:d.abg},
                  {l:"Today",v:evalData.queries_today,c:"#3EC88A",bg:"#E8FFF4"},
                  {l:"Success Rate",v:`${evalData.success_rate}%`,c:"#3EC88A",bg:"#E8FFF4"},
                  {l:"Avg Latency",v:`${(evalData.avg_latency_ms/1000).toFixed(1)}s`,c:"#F0922A",bg:"#FFF8E8"},
                ].map(kpi => (
                  <div key={kpi.l} style={{ background:kpi.bg,borderRadius:10,padding:"9px 10px",textAlign:"center",border:`1px solid ${d.br}` }}>
                    <div style={{ fontSize:18,fontWeight:800,color:kpi.c }}>{kpi.v}</div>
                    <div style={{ fontSize:10,color:d.fa,marginTop:2 }}>{kpi.l}</div>
                  </div>
                ))}
              </div>

              {/* Latency percentiles */}
              <div style={{ background:d.s2,borderRadius:10,padding:"10px 12px",marginBottom:12,border:`1px solid ${d.br}` }}>
                <div style={{ fontSize:10,fontWeight:700,color:d.fa,letterSpacing:"0.8px",marginBottom:8 }}>LATENCY BREAKDOWN</div>
                {[
                  {l:"p50 (median)",v:evalData.p50_latency_ms,max:evalData.p95_latency_ms},
                  {l:"p95",v:evalData.p95_latency_ms,max:evalData.p95_latency_ms},
                  {l:"average",v:evalData.avg_latency_ms,max:evalData.p95_latency_ms},
                ].map(b => (
                  <div key={b.l} style={{ marginBottom:8 }}>
                    <div style={{ display:"flex",justifyContent:"space-between",fontSize:11,marginBottom:3 }}>
                      <span style={{ color:d.mu }}>{b.l}</span>
                      <span style={{ fontWeight:700,color:d.tx }}>{(b.v/1000).toFixed(1)}s</span>
                    </div>
                    <div style={{ height:6,background:d.br,borderRadius:3,overflow:"hidden" }}>
                      <div style={{ height:"100%",width:`${Math.min(95,(b.v/b.max)*100)}%`,background:b.v<3000?"#3EC88A":b.v<8000?"#F0922A":"#F04A7A",borderRadius:3 }}/>
                    </div>
                  </div>
                ))}
              </div>

              {/* Top companies */}
              <div style={{ background:d.s2,borderRadius:10,padding:"10px 12px",marginBottom:12,border:`1px solid ${d.br}` }}>
                <div style={{ fontSize:10,fontWeight:700,color:d.fa,letterSpacing:"0.8px",marginBottom:8 }}>TOP QUERIED COMPANIES</div>
                {evalData.top_companies.slice(0,6).map((c,i) => {
                  const sc = getSC(c.ticker, dark);
                  const maxCnt = evalData.top_companies[0]?.count || 1;
                  return (
                    <div key={c.ticker} style={{ display:"flex",alignItems:"center",gap:7,marginBottom:7 }}>
                      <span style={{ background:sc.bg,color:sc.text,padding:"1px 6px",borderRadius:4,fontSize:10,fontWeight:700,flexShrink:0,minWidth:40,textAlign:"center" }}>{c.ticker}</span>
                      <div style={{ flex:1,height:6,background:d.br,borderRadius:3,overflow:"hidden" }}>
                        <div style={{ height:"100%",width:`${(c.count/maxCnt)*100}%`,background:sc.dot,borderRadius:3 }}/>
                      </div>
                      <span style={{ fontSize:11,color:d.mu,flexShrink:0 }}>{c.count}</span>
                    </div>
                  );
                })}
              </div>

              {/* Daily activity */}
              {evalData.daily_stats?.length > 0 && (
                <div style={{ background:d.s2,borderRadius:10,padding:"10px 12px",marginBottom:12,border:`1px solid ${d.br}` }}>
                  <div style={{ fontSize:10,fontWeight:700,color:d.fa,letterSpacing:"0.8px",marginBottom:8 }}>DAILY ACTIVITY (7 DAYS)</div>
                  {evalData.daily_stats.map(day => {
                    const maxCnt = Math.max(...evalData.daily_stats.map(d=>d.count));
                    return (
                      <div key={day.day} style={{ display:"flex",alignItems:"center",gap:7,marginBottom:6 }}>
                        <span style={{ fontSize:10,color:d.fa,flexShrink:0,width:60 }}>{day.day.slice(5)}</span>
                        <div style={{ flex:1,height:6,background:d.br,borderRadius:3,overflow:"hidden" }}>
                          <div style={{ height:"100%",width:`${(day.count/maxCnt)*100}%`,background:d.ac,borderRadius:3 }}/>
                        </div>
                        <span style={{ fontSize:11,color:d.mu,flexShrink:0 }}>{day.count}</span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Recent queries */}
              <div style={{ fontSize:10,fontWeight:700,color:d.fa,letterSpacing:"0.8px",marginBottom:8 }}>RECENT QUERIES</div>
              {evalData.recent_queries.slice(0,5).map((q,i) => (
                <div key={i} style={{ padding:"8px 10px",borderRadius:9,border:`1px solid ${d.br}`,marginBottom:6,background:d.s2 }}>
                  <div style={{ fontSize:11,color:d.tx,fontWeight:500,lineHeight:1.4,marginBottom:4 }}>{q.query?.slice(0,60)}{q.query?.length>60?"...":""}</div>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                    <span style={{ fontSize:10,color:d.faint||d.fa }}>{q.company}</span>
                    <span style={{ fontSize:10,color:q.latency_ms<5000?"#3EC88A":"#F0922A",fontWeight:600 }}>{q.latency_ms ? `${(q.latency_ms/1000).toFixed(1)}s` : "—"}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* History panel */}
          {showHist && (
            <div style={{ width:265,borderLeft:`1px solid ${d.br}`,background:d.sf,padding:"14px 12px",overflowY:"auto",flexShrink:0 }}>
              <div style={{ fontSize:10,fontWeight:700,color:d.fa,letterSpacing:"0.8px",marginBottom:11 }}>{t.histTitle.toUpperCase()}</div>
              {!history.length && <div style={{ fontSize:12,color:d.fa,textAlign:"center",marginTop:20 }}>{t.noHist}</div>}
              {history.map((h,i) => (
                <div key={i} onClick={()=>{setQuery(h.q);setSelected(h.tickers);run(h.q);}}
                  style={{ padding:"9px 10px",borderRadius:11,border:`1px solid ${d.br}`,marginBottom:7,cursor:"pointer",transition:"all .12s" }}
                  onMouseEnter={e=>{e.currentTarget.style.background=d.s2;e.currentTarget.style.borderColor=d.ac;}}
                  onMouseLeave={e=>{e.currentTarget.style.background="transparent";e.currentTarget.style.borderColor=d.br;}}>
                  <div style={{ fontSize:11,color:d.tx,fontWeight:500,lineHeight:1.45,marginBottom:5 }}>{h.q?.slice(0,65)}{h.q?.length>65?"...":""}</div>
                  <div style={{ display:"flex",gap:4,flexWrap:"wrap",marginBottom:3 }}>
                    {h.tickers?.slice(0,4).map(tk => {
                      const sc = getSC(tk, dark);
                      return <span key={tk} style={{ background:sc.bg,color:sc.text,padding:"1px 5px",borderRadius:4,fontSize:10,fontWeight:700 }}>{tk}</span>;
                    })}
                  </div>
                  <div style={{ fontSize:10,color:d.fa }}>{h.time}</div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}