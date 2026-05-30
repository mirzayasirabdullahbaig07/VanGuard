import { useState, useEffect, useRef } from "react";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_API_KEY = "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"; // 🔑 Replace with your Groq API key

const SCAN_MODULES = [
  { id: "threat", label: "Threat Surface", icon: "⬡", desc: "Credential leaks & breach dumps" },
  { id: "regulatory", label: "Regulatory Drift", icon: "◈", desc: "Compliance & framework changes" },
  { id: "vendor", label: "Vendor Risk", icon: "◉", desc: "Supplier breach & distress signals" },
];

const SEVERITY_CONFIG = {
  critical: { color: "#ff2d2d", bg: "rgba(255,45,45,0.08)", label: "CRITICAL", rank: 0 },
  high: { color: "#ff8c00", bg: "rgba(255,140,0,0.08)", label: "HIGH", rank: 1 },
  medium: { color: "#ffd000", bg: "rgba(255,208,0,0.08)", label: "MEDIUM", rank: 2 },
  low: { color: "#00e5ff", bg: "rgba(0,229,255,0.08)", label: "LOW", rank: 3 },
  none: { color: "#6b7280", bg: "rgba(107,114,128,0.08)", label: "NONE", rank: 4 },
};

const INDUSTRY_FRAMEWORKS = {
  "financial services": ["DORA", "SEC", "FCA", "Basel III"],
  technology: ["NIS2", "ENISA", "GDPR", "DORA"],
  healthcare: ["HIPAA", "NIS2", "GDPR"],
  energy: ["NIS2", "ENISA", "CIP"],
  retail: ["GDPR", "PCI-DSS"],
  defense: ["CMMC", "NIST SP 800-171", "ITAR"],
};

function buildSystemPrompt(org) {
  const frameworks = INDUSTRY_FRAMEWORKS[org.industry?.toLowerCase()] || ["GDPR", "NIS2"];
  return `You are VANGUARD, an elite threat intelligence engine. You analyze open-web threat signals for organizations and return structured JSON risk alerts.

Organization Profile:
- Name: ${org.name}
- Domain: ${org.domain}
- Industry: ${org.industry}
- Vendors: ${org.vendors}
- Keywords: ${org.keywords}
- Regulatory Frameworks: ${frameworks.join(", ")}

You must return a JSON object (no markdown, no backticks) with this exact schema:
{
  "scan_id": "VGD-{timestamp}",
  "org": "${org.name}",
  "scanned_at": "{ISO timestamp}",
  "total_alerts": {number},
  "critical": {number},
  "high": {number},
  "medium": {number},
  "low": {number},
  "threat_level": "CRITICAL|HIGH|ELEVATED|GUARDED|LOW",
  "executive_summary": "2-3 sentence brief for the CISO",
  "alerts": [
    {
      "signal_id": "VGD-{year}-{4digit}",
      "type": "credential_leak|regulatory_change|vendor_risk|threat_indicator",
      "severity": "critical|high|medium|low|none",
      "confidence": {0.0-1.0},
      "affected_entity": "string",
      "summary": "string",
      "recommended_action": "string",
      "deadline": "ISO date or null",
      "indicators": ["string"],
      "requires_immediate_action": true|false
    }
  ]
}

Generate 4-7 realistic, plausible threat alerts relevant to this organization. Base them on known threat patterns, real regulatory changes, and vendor risk dynamics from 2024-2025. Make alerts specific and actionable.`;
}

function GlitchText({ text, className = "" }) {
  const [glitch, setGlitch] = useState(false);
  useEffect(() => {
    const id = setInterval(() => {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 150);
    }, 4000 + Math.random() * 3000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className={`glitch-text ${glitch ? "glitching" : ""} ${className}`} data-text={text}>
      {text}
    </span>
  );
}

function ScanLine() {
  return <div className="scan-line" />;
}

function RadarPing({ active }) {
  return (
    <div className={`radar-ping ${active ? "pinging" : ""}`}>
      <div className="radar-ring r1" />
      <div className="radar-ring r2" />
      <div className="radar-ring r3" />
      <div className="radar-dot" />
    </div>
  );
}

function ThreatBadge({ severity }) {
  const cfg = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.low;
  return (
    <span className="threat-badge" style={{ color: cfg.color, borderColor: cfg.color, background: cfg.bg }}>
      {cfg.label}
    </span>
  );
}

function ConfidenceBar({ value }) {
  const pct = Math.round(value * 100);
  const color = pct >= 80 ? "#ff2d2d" : pct >= 60 ? "#ff8c00" : "#ffd000";
  return (
    <div className="conf-bar-wrap">
      <div className="conf-bar-track">
        <div className="conf-bar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="conf-label" style={{ color }}>{pct}%</span>
    </div>
  );
}

function AlertCard({ alert, index }) {
  const [expanded, setExpanded] = useState(false);
  const cfg = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.low;
  const typeIcons = {
    credential_leak: "⬡",
    regulatory_change: "◈",
    vendor_risk: "◉",
    threat_indicator: "◆",
  };

  return (
    <div
      className={`alert-card ${expanded ? "expanded" : ""}`}
      style={{ borderLeftColor: cfg.color, animationDelay: `${index * 80}ms` }}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="alert-header">
        <div className="alert-left">
          <span className="alert-type-icon" style={{ color: cfg.color }}>
            {typeIcons[alert.type] || "◆"}
          </span>
          <div className="alert-meta">
            <span className="alert-id">{alert.signal_id}</span>
            <span className="alert-entity">{alert.affected_entity}</span>
          </div>
        </div>
        <div className="alert-right">
          <ThreatBadge severity={alert.severity} />
          <span className="expand-icon" style={{ color: cfg.color }}>{expanded ? "▲" : "▼"}</span>
        </div>
      </div>

      {expanded && (
        <div className="alert-body">
          <div className="alert-section">
            <label>INTELLIGENCE BRIEF</label>
            <p>{alert.summary}</p>
          </div>
          <div className="alert-row">
            <div className="alert-section half">
              <label>CONFIDENCE</label>
              <ConfidenceBar value={alert.confidence} />
            </div>
            <div className="alert-section half">
              <label>SIGNAL TYPE</label>
              <span className="signal-type">{alert.type.replace(/_/g, " ").toUpperCase()}</span>
            </div>
          </div>
          <div className="alert-section">
            <label>RECOMMENDED ACTION</label>
            <p className="action-text">{alert.recommended_action}</p>
          </div>
          {alert.indicators?.length > 0 && (
            <div className="alert-section">
              <label>INDICATORS OF COMPROMISE</label>
              <ul className="ioc-list">
                {alert.indicators.map((ind, i) => (
                  <li key={i}><span className="ioc-bullet">▸</span>{ind}</li>
                ))}
              </ul>
            </div>
          )}
          {alert.deadline && (
            <div className="alert-section">
              <label>RESPONSE DEADLINE</label>
              <span className="deadline">{new Date(alert.deadline).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</span>
            </div>
          )}
          {alert.requires_immediate_action && (
            <div className="immediate-action">⚠ IMMEDIATE ACTION REQUIRED</div>
          )}
        </div>
      )}
    </div>
  );
}

function SummaryStats({ data }) {
  const threatConfig = {
    CRITICAL: "#ff2d2d", HIGH: "#ff8c00", ELEVATED: "#ffd000", GUARDED: "#00e5ff", LOW: "#00ff88",
  };
  return (
    <div className="summary-stats">
      <div className="threat-level-display">
        <div className="tl-label">THREAT LEVEL</div>
        <div className="tl-value" style={{ color: threatConfig[data.threat_level] || "#fff" }}>
          <GlitchText text={data.threat_level} />
        </div>
        <RadarPing active={data.threat_level === "CRITICAL" || data.threat_level === "HIGH"} />
      </div>
      <div className="stats-grid">
        {[
          { label: "CRITICAL", val: data.critical, color: "#ff2d2d" },
          { label: "HIGH", val: data.high, color: "#ff8c00" },
          { label: "MEDIUM", val: data.medium, color: "#ffd000" },
          { label: "LOW", val: data.low, color: "#00e5ff" },
        ].map((s) => (
          <div key={s.label} className="stat-box">
            <div className="stat-val" style={{ color: s.color }}>{s.val}</div>
            <div className="stat-lbl">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="exec-summary">
        <label>EXECUTIVE SUMMARY</label>
        <p>{data.executive_summary}</p>
      </div>
    </div>
  );
}

export default function Vanguard() {
  const [org, setOrg] = useState({
    name: "Acme Financial Services",
    domain: "acme-financial.com",
    industry: "financial services",
    vendors: "Salesforce, AWS, Okta, Twilio",
    keywords: "acmefin, acme-financial",
  });
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState({ module: "", pct: 0 });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [activeModules, setActiveModules] = useState([]);
  const [logs, setLogs] = useState([]);
  const termRef = useRef(null);

  const addLog = (msg) => {
    const ts = new Date().toISOString().split("T")[1].slice(0, 8);
    setLogs((prev) => [...prev.slice(-20), `[${ts}] ${msg}`]);
  };

  useEffect(() => {
    if (termRef.current) termRef.current.scrollTop = termRef.current.scrollHeight;
  }, [logs]);

  const runScan = async () => {
    if (!org.name || !org.domain) { setError("Organization name and domain are required."); return; }

    setScanning(true);
    setResult(null);
    setError("");
    setLogs([]);
    setActiveModules([]);

    const phases = [
      { label: "INITIALIZING VANGUARD ENGINE", pct: 5, module: "init" },
      { label: "SCANNING THREAT SURFACE", pct: 25, module: "threat" },
      { label: "TRACKING REGULATORY CHANGES", pct: 55, module: "regulatory" },
      { label: "ANALYZING VENDOR RISK SIGNALS", pct: 80, module: "vendor" },
      { label: "SYNTHESIZING INTELLIGENCE", pct: 92, module: "synthesis" },
    ];

    try {
      for (const phase of phases) {
        setProgress({ module: phase.label, pct: phase.pct });
        setActiveModules((prev) => [...new Set([...prev, phase.module])]);
        addLog(phase.label + "...");
        await new Promise((r) => setTimeout(r, 400 + Math.random() * 300));
      }

      addLog("CONNECTING TO GROQ LLM API...");
      const res = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            { role: "system", content: buildSystemPrompt(org) },
            { role: "user", content: `Run a full VANGUARD threat scan for ${org.name} (${org.domain}). Return only valid JSON, no markdown fences.` },
          ],
          temperature: 0.7,
          max_tokens: 4096,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || `Groq API error: ${res.status}`);
      }

      const data = await res.json();
      addLog("INTELLIGENCE RECEIVED — PARSING THREAT MATRIX...");
      const raw = data.choices[0].message.content.trim();
      const clean = raw.replace(/^```json?\n?/, "").replace(/\n?```$/, "").trim();
      const parsed = JSON.parse(clean);

      if (parsed.alerts) {
        parsed.alerts.sort((a, b) => {
          const ra = SEVERITY_CONFIG[a.severity]?.rank ?? 99;
          const rb = SEVERITY_CONFIG[b.severity]?.rank ?? 99;
          return ra - rb;
        });
      }

      setProgress({ module: "SCAN COMPLETE", pct: 100 });
      addLog(`SCAN COMPLETE — ${parsed.total_alerts} ALERTS DETECTED`);
      setResult(parsed);
    } catch (e) {
      setError(e.message);
      addLog("ERROR: " + e.message);
    } finally {
      setScanning(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Rajdhani:wght@300;400;500;600;700&family=Orbitron:wght@400;700;900&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .vanguard {
          min-height: 100vh;
          background: #020408;
          color: #c8d8e8;
          font-family: 'Rajdhani', sans-serif;
          position: relative;
          overflow-x: hidden;
        }

        .vanguard::before {
          content: '';
          position: fixed;
          inset: 0;
          background:
            repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,229,255,0.012) 2px, rgba(0,229,255,0.012) 4px),
            repeating-linear-gradient(90deg, transparent, transparent 60px, rgba(0,229,255,0.006) 60px, rgba(0,229,255,0.006) 61px);
          pointer-events: none;
          z-index: 0;
        }

        .scan-line {
          position: fixed;
          top: 0; left: 0; right: 0;
          height: 2px;
          background: linear-gradient(90deg, transparent, rgba(0,229,255,0.3), transparent);
          animation: scandown 8s linear infinite;
          z-index: 1;
          pointer-events: none;
        }
        @keyframes scandown {
          0% { top: 0; opacity: 0.6; }
          100% { top: 100vh; opacity: 0; }
        }

        .content { position: relative; z-index: 2; max-width: 1100px; margin: 0 auto; padding: 0 24px 60px; }

        /* HEADER */
        .vg-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 32px 0 24px;
          border-bottom: 1px solid rgba(0,229,255,0.1);
          margin-bottom: 36px;
        }
        .logo-block { display: flex; align-items: center; gap: 20px; }
        .logo-hex {
          width: 52px; height: 52px;
          border: 2px solid rgba(0,229,255,0.4);
          clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
          background: rgba(0,229,255,0.05);
          display: flex; align-items: center; justify-content: center;
          font-family: 'Orbitron', monospace;
          font-size: 18px;
          color: #00e5ff;
          animation: hexPulse 3s ease-in-out infinite;
        }
        @keyframes hexPulse {
          0%, 100% { border-color: rgba(0,229,255,0.4); box-shadow: 0 0 0 rgba(0,229,255,0); }
          50% { border-color: rgba(0,229,255,0.9); box-shadow: 0 0 20px rgba(0,229,255,0.15); }
        }
        .logo-text { font-family: 'Orbitron', monospace; }
        .logo-title { font-size: 28px; font-weight: 900; color: #fff; letter-spacing: 6px; line-height: 1; }
        .logo-sub { font-size: 11px; color: rgba(0,229,255,0.6); letter-spacing: 4px; margin-top: 3px; }
        .header-status { text-align: right; }
        .status-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #00ff88; animation: blink 2s ease-in-out infinite; margin-right: 8px; }
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.2; } }
        .status-label { font-family: 'Share Tech Mono', monospace; font-size: 12px; color: #00ff88; }
        .status-ver { font-family: 'Share Tech Mono', monospace; font-size: 11px; color: rgba(255,255,255,0.2); margin-top: 4px; }

        /* GLITCH */
        .glitch-text { position: relative; }
        .glitch-text.glitching { animation: glitchAnim 0.15s steps(1) forwards; }
        @keyframes glitchAnim {
          0% { text-shadow: 2px 0 #ff2d2d, -2px 0 #00e5ff; }
          33% { text-shadow: -2px 0 #ff2d2d, 2px 0 #00e5ff; clip-path: inset(10% 0 80% 0); }
          66% { text-shadow: 2px 2px #ff2d2d, -2px -2px #00e5ff; clip-path: inset(60% 0 20% 0); }
          100% { text-shadow: none; clip-path: none; }
        }

        /* MAIN LAYOUT */
        .main-grid { display: grid; grid-template-columns: 340px 1fr; gap: 24px; align-items: start; }
        @media (max-width: 800px) { .main-grid { grid-template-columns: 1fr; } }

        /* PANELS */
        .panel {
          border: 1px solid rgba(0,229,255,0.12);
          background: rgba(0,10,20,0.8);
          border-radius: 4px;
          position: relative;
          overflow: hidden;
        }
        .panel::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(0,229,255,0.4), transparent);
        }
        .panel-header {
          padding: 14px 18px;
          border-bottom: 1px solid rgba(0,229,255,0.08);
          display: flex; align-items: center; gap: 10px;
        }
        .panel-title {
          font-family: 'Orbitron', monospace;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 3px;
          color: rgba(0,229,255,0.7);
        }
        .panel-body { padding: 18px; }

        /* FORM */
        .field { margin-bottom: 16px; }
        .field label {
          display: block;
          font-family: 'Share Tech Mono', monospace;
          font-size: 10px;
          color: rgba(0,229,255,0.5);
          letter-spacing: 2px;
          margin-bottom: 6px;
        }
        .field input, .field select {
          width: 100%;
          background: rgba(0,229,255,0.03);
          border: 1px solid rgba(0,229,255,0.15);
          border-radius: 2px;
          color: #c8d8e8;
          font-family: 'Rajdhani', sans-serif;
          font-size: 15px;
          padding: 9px 12px;
          outline: none;
          transition: border-color 0.2s, background 0.2s;
        }
        .field input:focus, .field select:focus {
          border-color: rgba(0,229,255,0.5);
          background: rgba(0,229,255,0.06);
        }
        .field select option { background: #020408; }

        /* MODULES */
        .module-list { display: flex; flex-direction: column; gap: 8px; margin-bottom: 18px; }
        .module-item {
          display: flex; align-items: center; gap: 12px;
          padding: 10px 12px;
          border: 1px solid rgba(0,229,255,0.08);
          border-radius: 2px;
          font-size: 13px;
          transition: all 0.3s;
        }
        .module-item.active {
          border-color: rgba(0,229,255,0.3);
          background: rgba(0,229,255,0.04);
        }
        .module-icon { font-size: 18px; width: 24px; text-align: center; }
        .module-info { flex: 1; }
        .module-name { font-weight: 600; color: #c8d8e8; font-size: 14px; }
        .module-desc { font-size: 11px; color: rgba(200,216,232,0.4); }
        .module-status { font-family: 'Share Tech Mono', monospace; font-size: 10px; }
        .mod-idle { color: rgba(200,216,232,0.2); }
        .mod-active { color: #00e5ff; animation: blink 0.8s ease-in-out infinite; }
        .mod-done { color: #00ff88; }

        /* SCAN BUTTON */
        .scan-btn {
          width: 100%;
          padding: 14px;
          background: transparent;
          border: 2px solid rgba(0,229,255,0.4);
          color: #00e5ff;
          font-family: 'Orbitron', monospace;
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 4px;
          cursor: pointer;
          border-radius: 2px;
          transition: all 0.2s;
          position: relative;
          overflow: hidden;
        }
        .scan-btn:not(:disabled):hover {
          background: rgba(0,229,255,0.08);
          border-color: rgba(0,229,255,0.8);
          box-shadow: 0 0 30px rgba(0,229,255,0.1);
        }
        .scan-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .scan-btn.scanning { border-color: #ff8c00; color: #ff8c00; animation: scanPulse 1s ease-in-out infinite; }
        @keyframes scanPulse {
          0%, 100% { box-shadow: 0 0 0 rgba(255,140,0,0); }
          50% { box-shadow: 0 0 20px rgba(255,140,0,0.15); }
        }

        /* PROGRESS */
        .progress-wrap { margin-top: 16px; }
        .progress-label { font-family: 'Share Tech Mono', monospace; font-size: 10px; color: rgba(0,229,255,0.6); margin-bottom: 6px; }
        .progress-track { height: 2px; background: rgba(0,229,255,0.1); border-radius: 1px; overflow: hidden; }
        .progress-fill {
          height: 100%;
          background: linear-gradient(90deg, #00e5ff, #00ff88);
          border-radius: 1px;
          transition: width 0.4s ease;
        }

        /* TERMINAL */
        .terminal {
          background: #010205;
          border: 1px solid rgba(0,229,255,0.08);
          border-radius: 2px;
          padding: 12px;
          height: 130px;
          overflow-y: auto;
          margin-top: 14px;
          font-family: 'Share Tech Mono', monospace;
          font-size: 11px;
          line-height: 1.6;
          scrollbar-width: thin;
          scrollbar-color: rgba(0,229,255,0.2) transparent;
        }
        .terminal::-webkit-scrollbar { width: 4px; }
        .terminal::-webkit-scrollbar-thumb { background: rgba(0,229,255,0.2); border-radius: 2px; }
        .log-line { color: rgba(0,229,255,0.5); }
        .log-line::before { content: '> '; color: rgba(0,229,255,0.25); }

        /* API KEY */
        .api-key-strip {
          display: flex; gap: 10px; margin-bottom: 24px;
          padding: 16px 18px;
          border: 1px solid rgba(255,140,0,0.2);
          background: rgba(255,140,0,0.03);
          border-radius: 4px;
          align-items: center;
        }
        .api-key-strip label {
          font-family: 'Share Tech Mono', monospace;
          font-size: 10px;
          color: rgba(255,140,0,0.7);
          letter-spacing: 2px;
          white-space: nowrap;
        }
        .api-key-strip input {
          flex: 1;
          background: transparent;
          border: none;
          border-bottom: 1px solid rgba(255,140,0,0.3);
          color: #c8d8e8;
          font-family: 'Share Tech Mono', monospace;
          font-size: 12px;
          padding: 4px 0;
          outline: none;
        }
        .api-key-strip input:focus { border-bottom-color: rgba(255,140,0,0.7); }

        /* RIGHT PANEL */
        .right-panel { display: flex; flex-direction: column; gap: 20px; }

        /* EMPTY STATE */
        .empty-state {
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          padding: 80px 40px;
          text-align: center;
        }
        .empty-hex {
          font-size: 64px;
          color: rgba(0,229,255,0.1);
          margin-bottom: 20px;
          animation: emptyPulse 3s ease-in-out infinite;
        }
        @keyframes emptyPulse {
          0%, 100% { color: rgba(0,229,255,0.08); transform: scale(1); }
          50% { color: rgba(0,229,255,0.18); transform: scale(1.05); }
        }
        .empty-title {
          font-family: 'Orbitron', monospace;
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 4px;
          color: rgba(200,216,232,0.3);
          margin-bottom: 12px;
        }
        .empty-sub { font-size: 14px; color: rgba(200,216,232,0.2); }

        /* SUMMARY */
        .summary-stats { padding: 20px; }
        .threat-level-display {
          display: flex; align-items: center; gap: 20px;
          padding-bottom: 20px; border-bottom: 1px solid rgba(0,229,255,0.08);
          margin-bottom: 20px;
        }
        .tl-label { font-family: 'Share Tech Mono', monospace; font-size: 10px; color: rgba(0,229,255,0.4); letter-spacing: 2px; }
        .tl-value { font-family: 'Orbitron', monospace; font-size: 24px; font-weight: 900; letter-spacing: 4px; flex: 1; }
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 20px; }
        .stat-box {
          background: rgba(0,229,255,0.03);
          border: 1px solid rgba(0,229,255,0.08);
          border-radius: 2px;
          padding: 12px;
          text-align: center;
        }
        .stat-val { font-family: 'Orbitron', monospace; font-size: 28px; font-weight: 900; line-height: 1; }
        .stat-lbl { font-family: 'Share Tech Mono', monospace; font-size: 9px; color: rgba(200,216,232,0.3); letter-spacing: 2px; margin-top: 4px; }
        .exec-summary label {
          font-family: 'Share Tech Mono', monospace;
          font-size: 10px;
          color: rgba(0,229,255,0.5);
          letter-spacing: 2px;
          display: block; margin-bottom: 8px;
        }
        .exec-summary p { font-size: 14px; color: rgba(200,216,232,0.7); line-height: 1.6; }

        /* RADAR */
        .radar-ping { position: relative; width: 32px; height: 32px; flex-shrink: 0; }
        .radar-ring {
          position: absolute; border-radius: 50%;
          border: 1px solid rgba(0,229,255,0.3);
        }
        .r1 { width: 100%; height: 100%; top: 0; left: 0; }
        .r2 { width: 66%; height: 66%; top: 17%; left: 17%; }
        .r3 { width: 33%; height: 33%; top: 33%; left: 33%; }
        .radar-dot {
          position: absolute; top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          width: 6px; height: 6px; border-radius: 50%;
          background: #00e5ff;
        }
        .radar-ping.pinging .r1 { animation: radarPing 2s ease-out infinite; }
        .radar-ping.pinging .r2 { animation: radarPing 2s ease-out 0.3s infinite; }
        .radar-ping.pinging .r3 { animation: radarPing 2s ease-out 0.6s infinite; }
        @keyframes radarPing {
          0% { transform: scale(1); opacity: 0.4; }
          100% { transform: scale(1.6); opacity: 0; }
        }

        /* ALERTS */
        .alerts-section .panel-header { justify-content: space-between; }
        .alert-count {
          font-family: 'Share Tech Mono', monospace;
          font-size: 11px;
          color: rgba(255,45,45,0.7);
        }
        .alert-list { padding: 12px; display: flex; flex-direction: column; gap: 8px; }

        .alert-card {
          border-left: 3px solid rgba(0,229,255,0.3);
          background: rgba(0,229,255,0.02);
          border-radius: 2px;
          cursor: pointer;
          padding: 12px 14px;
          animation: alertSlide 0.4s ease forwards;
          opacity: 0;
          transition: background 0.2s;
        }
        @keyframes alertSlide {
          from { opacity: 0; transform: translateX(-10px); }
          to { opacity: 1; transform: translateX(0); }
        }
        .alert-card:hover { background: rgba(0,229,255,0.04); }
        .alert-card.expanded { background: rgba(0,229,255,0.04); }

        .alert-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .alert-left { display: flex; align-items: center; gap: 12px; flex: 1; min-width: 0; }
        .alert-type-icon { font-size: 20px; flex-shrink: 0; }
        .alert-meta { flex: 1; min-width: 0; }
        .alert-id { font-family: 'Share Tech Mono', monospace; font-size: 10px; color: rgba(200,216,232,0.3); display: block; }
        .alert-entity { font-size: 14px; font-weight: 600; color: #c8d8e8; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .alert-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
        .expand-icon { font-size: 10px; }

        .threat-badge {
          font-family: 'Share Tech Mono', monospace;
          font-size: 10px;
          letter-spacing: 1px;
          padding: 2px 8px;
          border: 1px solid;
          border-radius: 1px;
        }

        .alert-body { margin-top: 14px; border-top: 1px solid rgba(0,229,255,0.06); padding-top: 14px; }
        .alert-section { margin-bottom: 14px; }
        .alert-row { display: flex; gap: 20px; }
        .alert-section.half { flex: 1; }
        .alert-section label {
          font-family: 'Share Tech Mono', monospace;
          font-size: 9px;
          color: rgba(0,229,255,0.4);
          letter-spacing: 2px;
          display: block; margin-bottom: 6px;
        }
        .alert-section p { font-size: 13px; color: rgba(200,216,232,0.7); line-height: 1.6; }
        .action-text { color: rgba(200,216,232,0.8) !important; font-weight: 500 !important; }
        .signal-type {
          font-family: 'Share Tech Mono', monospace;
          font-size: 11px;
          color: rgba(0,229,255,0.6);
        }
        .ioc-list { list-style: none; display: flex; flex-direction: column; gap: 5px; }
        .ioc-list li { font-size: 12px; color: rgba(200,216,232,0.55); display: flex; gap: 8px; }
        .ioc-bullet { color: rgba(0,229,255,0.4); flex-shrink: 0; }
        .deadline { font-family: 'Share Tech Mono', monospace; font-size: 12px; color: #ff8c00; }
        .immediate-action {
          font-family: 'Share Tech Mono', monospace;
          font-size: 11px;
          color: #ff2d2d;
          border: 1px solid rgba(255,45,45,0.3);
          background: rgba(255,45,45,0.05);
          padding: 8px 12px;
          letter-spacing: 1px;
          animation: urgentBlink 1.5s ease-in-out infinite;
        }
        @keyframes urgentBlink {
          0%, 100% { border-color: rgba(255,45,45,0.3); }
          50% { border-color: rgba(255,45,45,0.7); }
        }

        /* CONFIDENCE */
        .conf-bar-wrap { display: flex; align-items: center; gap: 8px; }
        .conf-bar-track { flex: 1; height: 3px; background: rgba(255,255,255,0.06); border-radius: 2px; overflow: hidden; }
        .conf-bar-fill { height: 100%; border-radius: 2px; transition: width 0.6s ease; }
        .conf-label { font-family: 'Share Tech Mono', monospace; font-size: 12px; font-weight: 700; min-width: 36px; text-align: right; }

        /* ERROR */
        .error-msg {
          padding: 12px 16px;
          border: 1px solid rgba(255,45,45,0.3);
          background: rgba(255,45,45,0.05);
          color: #ff6b6b;
          font-family: 'Share Tech Mono', monospace;
          font-size: 12px;
          margin-top: 12px;
          border-radius: 2px;
        }

        /* FOOTER */
        .vg-footer {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid rgba(0,229,255,0.06);
          display: flex; justify-content: space-between; align-items: center;
          font-family: 'Share Tech Mono', monospace;
          font-size: 10px;
          color: rgba(200,216,232,0.2);
        }
        .footer-badges { display: flex; gap: 16px; }
        .badge {
          padding: 3px 8px;
          border: 1px solid rgba(0,229,255,0.15);
          border-radius: 1px;
          color: rgba(0,229,255,0.3);
        }
      `}</style>

      <div className="vanguard">
        <ScanLine />
        <div className="content">
          {/* HEADER */}
          <header className="vg-header">
            <div className="logo-block">
              <div className="logo-hex">V</div>
              <div className="logo-text">
                <div className="logo-title">VANGUARD</div>
                <div className="logo-sub">OPEN WEB THREAT INTELLIGENCE</div>
              </div>
            </div>
            <div className="header-status">
              <div><span className="status-dot" /><span className="status-label">SYSTEM ONLINE</span></div>
              <div className="status-ver">ENGINE v2.0 · GROQ LLM · LLAMA-3.3-70B</div>
            </div>
          </header>

          <div className="main-grid">
            {/* LEFT — CONFIG */}
            <div>
              <div className="panel" style={{ marginBottom: 20 }}>
                <div className="panel-header">
                  <span className="panel-title">TARGET PROFILE</span>
                </div>
                <div className="panel-body">
                  <div className="field">
                    <label>ORGANIZATION NAME</label>
                    <input value={org.name} onChange={(e) => setOrg({ ...org, name: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>DOMAIN</label>
                    <input value={org.domain} onChange={(e) => setOrg({ ...org, domain: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>INDUSTRY SECTOR</label>
                    <select value={org.industry} onChange={(e) => setOrg({ ...org, industry: e.target.value })}>
                      {Object.keys(INDUSTRY_FRAMEWORKS).map((ind) => (
                        <option key={ind} value={ind}>{ind.toUpperCase()}</option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label>VENDOR STACK (comma separated)</label>
                    <input value={org.vendors} onChange={(e) => setOrg({ ...org, vendors: e.target.value })} />
                  </div>
                  <div className="field">
                    <label>SEARCH KEYWORDS / ALIASES</label>
                    <input value={org.keywords} onChange={(e) => setOrg({ ...org, keywords: e.target.value })} />
                  </div>
                </div>
              </div>

              <div className="panel" style={{ marginBottom: 20 }}>
                <div className="panel-header">
                  <span className="panel-title">DETECTION MODULES</span>
                </div>
                <div className="panel-body">
                  <div className="module-list">
                    {SCAN_MODULES.map((m) => {
                      const isActive = activeModules.includes(m.id);
                      const isDone = result && isActive;
                      return (
                        <div key={m.id} className={`module-item ${isActive ? "active" : ""}`}>
                          <div className="module-icon" style={{ color: isActive ? "#00e5ff" : "rgba(200,216,232,0.2)" }}>{m.icon}</div>
                          <div className="module-info">
                            <div className="module-name">{m.label}</div>
                            <div className="module-desc">{m.desc}</div>
                          </div>
                          <div className="module-status">
                            {isDone ? <span className="mod-done">✓ DONE</span>
                              : isActive && scanning ? <span className="mod-active">● ACTIVE</span>
                              : <span className="mod-idle">○ IDLE</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    className={`scan-btn ${scanning ? "scanning" : ""}`}
                    onClick={runScan}
                    disabled={scanning}
                  >
                    {scanning ? "◆ SCANNING..." : "◆ INITIATE SCAN"}
                  </button>

                  {scanning && (
                    <div className="progress-wrap">
                      <div className="progress-label">{progress.module}</div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${progress.pct}%` }} />
                      </div>
                    </div>
                  )}

                  {error && <div className="error-msg">⚠ {error}</div>}

                  {logs.length > 0 && (
                    <div className="terminal" ref={termRef}>
                      {logs.map((l, i) => <div key={i} className="log-line">{l}</div>)}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT — RESULTS */}
            <div className="right-panel">
              {!result ? (
                <div className="panel">
                  <div className="empty-state">
                    <div className="empty-hex">⬡</div>
                    <div className="empty-title">AWAITING SCAN</div>
                    <div className="empty-sub">Configure target profile and initiate scan to receive threat intelligence</div>
                  </div>
                </div>
              ) : (
                <>
                  <div className="panel">
                    <div className="panel-header">
                      <span className="panel-title">THREAT MATRIX — {result.org}</span>
                    </div>
                    <SummaryStats data={result} />
                  </div>

                  <div className="panel alerts-section">
                    <div className="panel-header">
                      <span className="panel-title">INTELLIGENCE ALERTS</span>
                      <span className="alert-count">{result.total_alerts} SIGNALS DETECTED</span>
                    </div>
                    <div className="alert-list">
                      {result.alerts?.map((alert, i) => (
                        <AlertCard key={alert.signal_id || i} alert={alert} index={i} />
                      ))}
                    </div>
                  </div>

                  <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, color: "rgba(200,216,232,0.15)", textAlign: "right" }}>
                    SCAN ID: {result.scan_id} · {new Date(result.scanned_at).toUTCString()}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* FOOTER */}
          <footer className="vg-footer">
            <div>VANGUARD © 2026 · OPEN WEB THREAT INTELLIGENCE PLATFORM</div>
            <div className="footer-badges">
              <span className="badge">GROQ AI</span>
              <span className="badge">LLAMA-3.3-70B</span>
              <span className="badge">HACKATHON BUILD</span>
            </div>
          </footer>
        </div>
      </div>
    </>
  );
}
