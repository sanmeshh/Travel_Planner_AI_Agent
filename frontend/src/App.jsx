import { useState } from "react";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export default function App() {
  const [sessionId, setSessionId] = useState("trip1");
  const [userId, setUserId] = useState("u1");

  const [form, setForm] = useState({
    budget_min: "",
    budget_max: "",
    preferred_location: "",
    activities: "",
    trip_type: "",
    startdate: "",
    enddate: ""
  });

  const [status, setStatus] = useState("");
  const [finalDecision, setFinalDecision] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [itinerary, setItinerary] = useState(null);

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submit = async () => {
    try {
      await axios.post(
        `${API_BASE_URL}/submit_preferences`,
        {
          budget: {
            min_budget: form.budget_min ? Number(form.budget_min) : null,
            max_budget: form.budget_max ? Number(form.budget_max) : null
          },
          preferred_location: form.preferred_location || null,
          activities: form.activities.split(",").map((a) => a.trim()).filter(Boolean),
          trip_type: form.trip_type || null,
          startdate: form.startdate || null,
          enddate: form.enddate || null,
        },
        { params: { session_id: sessionId, user_id: userId } }
      );
      setStatus("Preferences saved successfully.");
    } catch (err) {
      console.error("Error details:", err.response?.data || err.message);
      setStatus(`Error: ${err.response?.status || "Check Console"}`);
    }
  };

  const lockGroup = async () => {
    const res = await axios.post(
      `${API_BASE_URL}/lock_group`,
      null,
      { params: { session_id: sessionId } }
    );
    if (res.data.status === "locked") {
      setStatus(`Group locked — ${res.data.expected_users} users`);
    } else if (res.data.status === "already_locked") {
      setStatus("Group already locked.");
    }
  };

  const markReady = async () => {
    setStatus("Checking group status...");
    try {
      const res = await axios.post(
        `${API_BASE_URL}/ready`,
        null,
        { params: { session_id: sessionId, user_id: userId } }
      );
      if (res.data.status === "final") {
        setFinalDecision(res.data.result);
        setExplanation(res.data.explanation);
        setItinerary(res.data.itinerary);
        setStatus("Final decision ready!");
      } else if (res.data.status === "waiting") {
        const readyCount = res.data.ready.length;
        const totalCount = res.data.expected_users || "?";
        setStatus(`Waiting for others — ${readyCount}/${totalCount} ready`);
        setTimeout(markReady, 3000);
      } else {
        setStatus(res.data.message || "An error occurred.");
      }
    } catch (err) {
      console.error("Error in markReady:", err);
      setStatus("Connection error. Retrying in 5s...");
      setTimeout(markReady, 5000);
    }
  };

  const sectionMeta = [
    { key: "location", data: explanation?.location, icon: "📍", tone: "coral" },
    { key: "dates", data: explanation?.dates, icon: "🗓", tone: "teal" },
    { key: "trip_type", data: explanation?.trip_type, icon: "🧭", tone: "gold" },
    { key: "budget", data: explanation?.budget, icon: "💳", tone: "teal" },
    { key: "activities", data: explanation?.activities, icon: "🎒", tone: "coral" },
  ].filter((s) => s.data);

  return (
    <div className="tp-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,500;1,9..144,600&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap');

        .tp-page {
          --deep: #0c1420;
          --deep2: #16202f;
          --card: #131d2e;
          --card-line: rgba(255,255,255,0.08);
          --coral: #f2895e;
          --coral-soft: rgba(242,137,94,0.16);
          --teal: #3fb6a8;
          --teal-soft: rgba(63,182,168,0.16);
          --gold: #e8b464;
          --paper: #faf3e6;
          --ink: #26221c;
          --ink-soft: #6b6355;
          --text: #d9e2ef;
          --text-soft: #8592a8;
          --text-faint: #4d5a70;

          min-height: 100vh;
          padding: 56px 20px 80px;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
          color: var(--text);
          position: relative;
          overflow-x: hidden;
          background:
            radial-gradient(ellipse 900px 500px at 50% -10%, rgba(242,137,94,0.14), transparent 60%),
            radial-gradient(ellipse 700px 500px at 90% 10%, rgba(63,182,168,0.10), transparent 60%),
            linear-gradient(180deg, #0a1119 0%, #0c1420 40%, #0d1626 100%);
        }

        .tp-page::before {
          content: "";
          position: fixed;
          inset: 0;
          pointer-events: none;
          opacity: 0.35;
          background-image:
            radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px);
          background-size: 26px 26px;
          mask-image: radial-gradient(ellipse 80% 60% at 50% 15%, black, transparent 70%);
          z-index: 0;
        }

        .tp-scene {
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          width: 100%;
          height: 100%;
        }
        .tp-scene svg { width: 100%; height: 100%; display: block; }

        .tp-plane-fly {
          animation: tp-drift 14s ease-in-out infinite;
          transform-origin: center;
        }
        @keyframes tp-drift {
          0%   { transform: translate(0px, 0px); }
          50%  { transform: translate(-10px, 6px); }
          100% { transform: translate(0px, 0px); }
        }

        .tp-container {
          max-width: 700px;
          margin: 0 auto;
          position: relative;
          z-index: 1;
        }

        .tp-hero {
          text-align: center;
          margin-bottom: 44px;
        }

        .tp-eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--coral);
          background: var(--coral-soft);
          border: 1px dashed rgba(242,137,94,0.45);
          padding: 7px 16px;
          border-radius: 100px;
          margin-bottom: 22px;
        }

        .tp-h1 {
          font-family: 'Fraunces', serif;
          font-size: 44px;
          font-weight: 600;
          line-height: 1.08;
          letter-spacing: -0.01em;
          color: #f3ede1;
          margin: 0 0 14px;
        }
        .tp-h1 em {
          font-style: italic;
          font-weight: 500;
          background: linear-gradient(120deg, var(--coral), var(--gold));
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .tp-subtitle {
          font-size: 15px;
          color: var(--text-soft);
          margin: 0;
        }

        .tp-card {
          background: var(--card);
          border: 1px solid var(--card-line);
          border-radius: 18px;
          padding: 26px 30px;
          margin-bottom: 18px;
          box-shadow: 0 20px 40px -24px rgba(0,0,0,0.6);
        }

        .tp-card-title {
          display: flex;
          align-items: center;
          gap: 9px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--teal);
          margin-bottom: 20px;
        }
        .tp-card-title .tp-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: var(--teal);
          box-shadow: 0 0 0 4px var(--teal-soft);
        }

        .tp-input-row { display: flex; gap: 14px; margin-bottom: 14px; flex-wrap: wrap; }
        .tp-input-wrap { flex: 1; min-width: 140px; display: flex; flex-direction: column; gap: 7px; }
        .tp-label {
          font-size: 11px; font-weight: 600; color: var(--text-faint);
          letter-spacing: 0.06em; text-transform: uppercase;
        }
        .tp-input {
          width: 100%;
          padding: 11px 14px;
          border-radius: 10px;
          border: 1px solid var(--card-line);
          font-size: 14px;
          background: #0c1420;
          color: var(--text);
          outline: none;
          box-sizing: border-box;
          font-family: inherit;
          transition: border-color 0.2s, box-shadow 0.2s;
          color-scheme: dark;
        }
        .tp-input::placeholder { color: var(--text-faint); }
        .tp-input:focus {
          border-color: var(--teal);
          box-shadow: 0 0 0 3px var(--teal-soft);
        }

        .tp-field { margin-bottom: 14px; }

        .tp-btn-row { display: flex; gap: 10px; margin-top: 22px; flex-wrap: wrap; }
        .tp-btn {
          padding: 12px 20px;
          border-radius: 10px;
          border: none;
          cursor: pointer;
          font-weight: 600;
          font-size: 13px;
          letter-spacing: 0.02em;
          font-family: inherit;
          transition: transform 0.12s ease, filter 0.2s ease;
        }
        .tp-btn:active { transform: translateY(1px); }
        .tp-btn:hover { filter: brightness(1.08); }
        .tp-btn-primary {
          background: linear-gradient(135deg, var(--coral), #e2734a);
          color: #1a0f0a;
        }
        .tp-btn-secondary {
          background: transparent;
          border: 1px solid var(--card-line);
          color: var(--text-soft);
        }
        .tp-btn-secondary:hover { border-color: var(--teal); color: var(--teal); }
        .tp-btn-success {
          background: linear-gradient(135deg, var(--teal), #2c8f83);
          color: #06201c;
        }

        .tp-status {
          margin-top: 18px;
          font-size: 13px;
          color: var(--text-soft);
          display: flex;
          align-items: center;
          gap: 9px;
          font-family: 'JetBrains Mono', monospace;
        }
        .tp-status-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: var(--coral);
          flex-shrink: 0;
        }

        /* --- Boarding pass (final decision) --- */
        .tp-ticket {
          position: relative;
          display: flex;
          background: var(--paper);
          border-radius: 18px;
          margin-bottom: 20px;
          box-shadow: 0 24px 50px -20px rgba(0,0,0,0.55);
          color: var(--ink);
          overflow: hidden;
        }
        .tp-ticket-main {
          flex: 1;
          padding: 26px 28px;
        }
        .tp-ticket-stub {
          width: 108px;
          flex-shrink: 0;
          background: var(--teal);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }
        .tp-ticket-stub span {
          writing-mode: vertical-rl;
          transform: rotate(180deg);
          font-family: 'JetBrains Mono', monospace;
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: #ecfffb;
        }
        .tp-ticket::before, .tp-ticket::after {
          content: "";
          position: absolute;
          width: 22px; height: 22px;
          background: #0c1420;
          border-radius: 50%;
          right: 96px;
          z-index: 2;
        }
        .tp-ticket::before { top: -11px; }
        .tp-ticket::after { bottom: -11px; }
        .tp-ticket-perf {
          position: absolute;
          top: 0; bottom: 0;
          right: 108px;
          width: 0;
          border-right: 2px dashed rgba(38,34,28,0.25);
        }

        .tp-ticket-eyebrow {
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--teal);
          display: flex;
          align-items: center;
          gap: 7px;
          margin-bottom: 18px;
        }

        .tp-ticket-dest {
          font-family: 'Fraunces', serif;
          font-size: 28px;
          font-weight: 600;
          margin: 0 0 18px;
          color: var(--ink);
        }

        .tp-ticket-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 14px 20px;
        }
        .tp-ticket-item { display: flex; flex-direction: column; gap: 3px; }
        .tp-ticket-item-label {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--ink-soft);
        }
        .tp-ticket-item-value {
          font-size: 14px;
          font-weight: 600;
          color: var(--ink);
        }

        /* --- Explanation --- */
        .tp-explain-head { margin-bottom: 8px; }
        .tp-explain-overview {
          font-size: 14px;
          color: var(--text-soft);
          line-height: 1.7;
          margin: 0 0 4px;
        }
        .tp-section {
          display: flex;
          gap: 15px;
          align-items: flex-start;
          padding: 16px 0;
          border-top: 1px solid var(--card-line);
        }
        .tp-section:first-of-type { border-top: none; padding-top: 18px; }
        .tp-section-icon {
          width: 32px; height: 32px;
          border-radius: 9px;
          display: flex; align-items: center; justify-content: center;
          font-size: 14px;
          flex-shrink: 0;
        }
        .tp-section-icon.coral { background: var(--coral-soft); }
        .tp-section-icon.teal { background: var(--teal-soft); }
        .tp-section-icon.gold { background: rgba(232,180,100,0.16); }
        .tp-section-title {
          font-size: 13px; font-weight: 600; color: #eef2f8;
          margin-bottom: 4px; letter-spacing: -0.01em;
        }
        .tp-section-text { font-size: 13px; color: var(--text-soft); line-height: 1.65; margin: 0; }

        /* --- Itinerary --- */
        .tp-day { margin-bottom: 26px; }
        .tp-day:last-child { margin-bottom: 0; }
        .tp-day-header { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
        .tp-day-badge {
          font-family: 'JetBrains Mono', monospace;
          background: var(--coral-soft);
          border: 1px solid rgba(242,137,94,0.35);
          color: var(--coral);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          padding: 5px 12px;
          border-radius: 100px;
          white-space: nowrap;
        }
        .tp-day-theme { font-family: 'Fraunces', serif; font-size: 17px; font-weight: 600; color: #eef2f8; margin: 0; font-style: italic; }

        .tp-timeline-row { display: flex; gap: 12px; }
        .tp-timeline-track {
          display: flex; flex-direction: column; align-items: center;
          width: 20px; flex-shrink: 0;
        }
        .tp-plane {
          font-size: 13px;
          transform: rotate(90deg);
          margin-top: 4px;
        }
        .tp-timeline-line {
          width: 0; flex: 1; min-height: 22px; margin-top: 4px;
          border-left: 2px dashed rgba(63,182,168,0.35);
        }
        .tp-activity {
          flex: 1;
          padding: 13px 16px;
          background: #0c1420;
          border: 1px solid var(--card-line);
          border-radius: 12px;
          margin-bottom: 14px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
        }
        .tp-activity-time {
          display: inline-flex;
          font-family: 'JetBrains Mono', monospace;
          background: var(--teal-soft);
          color: var(--teal);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          padding: 3px 9px;
          border-radius: 6px;
          margin-bottom: 8px;
        }
        .tp-activity-desc { font-size: 13px; color: #cfd9e6; margin: 0; line-height: 1.55; }
        .tp-booklink {
          padding: 6px 11px;
          background: var(--coral-soft);
          border: 1px solid rgba(242,137,94,0.35);
          color: var(--coral);
          border-radius: 7px;
          font-size: 11px;
          font-weight: 700;
          text-decoration: none;
          white-space: nowrap;
          letter-spacing: 0.03em;
        }

        @media (max-width: 480px) {
          .tp-h1 { font-size: 32px; }
          .tp-ticket { flex-direction: column; }
          .tp-ticket-stub { width: 100%; height: 44px; }
          .tp-ticket-stub span { writing-mode: horizontal-tb; transform: none; }
          .tp-ticket::before, .tp-ticket::after { display: none; }
          .tp-ticket-perf { display: none; }
        }
      `}</style>

      <div className="tp-scene" aria-hidden="true">
        <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
          <defs>
            <radialGradient id="tpSun" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f2c88a" stopOpacity="0.9" />
              <stop offset="45%" stopColor="#f2895e" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#f2895e" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="tpFar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#233246" />
              <stop offset="100%" stopColor="#1b283c" />
            </linearGradient>
            <linearGradient id="tpMid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#182136" />
              <stop offset="100%" stopColor="#131b2c" />
            </linearGradient>
            <linearGradient id="tpNear" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#101724" />
              <stop offset="100%" stopColor="#0a0f18" />
            </linearGradient>
          </defs>

          {/* sun glow */}
          <circle cx="1180" cy="150" r="170" fill="url(#tpSun)" />
          <circle cx="1180" cy="150" r="46" fill="#f6d9ab" opacity="0.85" />

          {/* stars, scattered */}
          <g fill="#ffffff" opacity="0.5">
            <circle cx="120" cy="90" r="1.6" />
            <circle cx="260" cy="160" r="1.2" />
            <circle cx="360" cy="70" r="1.8" />
            <circle cx="70" cy="220" r="1.3" />
            <circle cx="480" cy="130" r="1.2" />
            <circle cx="620" cy="60" r="1.6" />
            <circle cx="820" cy="100" r="1.3" />
            <circle cx="960" cy="50" r="1.8" />
            <circle cx="1340" cy="260" r="1.4" />
            <circle cx="1400" cy="90" r="1.2" />
          </g>

          {/* dashed flight route with plane */}
          <path
            d="M 90 260 Q 480 60 760 190 T 1300 250"
            fill="none"
            stroke="#f2c88a"
            strokeWidth="2"
            strokeDasharray="1 14"
            strokeLinecap="round"
            opacity="0.55"
          />
          <circle cx="90" cy="260" r="4" fill="#f2895e" opacity="0.8" />
          <circle cx="1300" cy="250" r="4" fill="#3fb6a8" opacity="0.8" />
          <g className="tp-plane-fly" transform="translate(760,178) rotate(18)">
            <text x="0" y="0" fontSize="22" fill="#f6ecdd" opacity="0.9">✈</text>
          </g>

          {/* far mountains */}
          <polygon
            fill="url(#tpFar)"
            opacity="0.55"
            points="0,620 140,500 260,580 420,460 560,560 720,470 900,570 1080,480 1240,570 1440,500 1440,900 0,900"
          />
          {/* mid mountains */}
          <polygon
            fill="url(#tpMid)"
            opacity="0.75"
            points="0,700 180,560 340,660 520,540 700,650 900,550 1100,660 1280,560 1440,650 1440,900 0,900"
          />
          {/* near mountains, with faint snow caps */}
          <polygon
            fill="url(#tpNear)"
            points="0,780 220,620 420,760 640,600 860,760 1080,610 1300,760 1440,700 1440,900 0,900"
          />
          <polygon fill="#e9eef5" opacity="0.12" points="220,620 250,650 190,652" />
          <polygon fill="#e9eef5" opacity="0.12" points="640,600 670,632 610,634" />
          <polygon fill="#e9eef5" opacity="0.1" points="1080,610 1108,640 1052,642" />
        </svg>
      </div>

      <div className="tp-container">

        {/* Hero */}
        <div className="tp-hero">
          <div className="tp-eyebrow">✈ &nbsp;Group Itinerary Agent</div>
          <h1 className="tp-h1">Where To <em>Next?</em></h1>
          <p className="tp-subtitle">Every voice gets a say. One trip everyone actually wants.</p>
        </div>

        {/* Session */}
        <div className="tp-card">
          <div className="tp-card-title"><span className="tp-dot" />Trip Session</div>
          <div className="tp-input-row">
            <div className="tp-input-wrap">
              <label className="tp-label">Session ID</label>
              <input
                className="tp-input"
                value={sessionId}
                placeholder="e.g. trip1"
                onChange={(e) => setSessionId(e.target.value)}
              />
            </div>
            <div className="tp-input-wrap">
              <label className="tp-label">User ID</label>
              <input
                className="tp-input"
                value={userId}
                placeholder="e.g. u1"
                onChange={(e) => setUserId(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="tp-card">
          <div className="tp-card-title"><span className="tp-dot" />My Preferences</div>

          <div className="tp-input-row">
            <div className="tp-input-wrap">
              <label className="tp-label">Min Budget (₹)</label>
              <input className="tp-input" name="budget_min" type="number" placeholder="0" onChange={update} />
            </div>
            <div className="tp-input-wrap">
              <label className="tp-label">Max Budget (₹)</label>
              <input className="tp-input" name="budget_max" type="number" placeholder="50000" onChange={update} />
            </div>
          </div>

          <div className="tp-field">
            <label className="tp-label">Preferred Location</label>
            <input
              className="tp-input"
              style={{ marginTop: 6 }}
              name="preferred_location"
              placeholder="e.g. Lonavala, Goa, Manali"
              onChange={update}
            />
          </div>

          <div className="tp-field">
            <label className="tp-label">Activities (comma-separated)</label>
            <input
              className="tp-input"
              style={{ marginTop: 6 }}
              name="activities"
              placeholder="e.g. Water park, chikki shopping, hiking"
              onChange={update}
            />
          </div>

          <div className="tp-field">
            <label className="tp-label">Trip Type</label>
            <input
              className="tp-input"
              style={{ marginTop: 6 }}
              name="trip_type"
              placeholder="e.g. Road trip, Weekend getaway, Adventure"
              value={form.trip_type}
              onChange={update}
            />
          </div>

          <div className="tp-input-row">
            <div className="tp-input-wrap">
              <label className="tp-label">Start Date</label>
              <input
                type="date"
                className="tp-input"
                style={{ marginTop: 6 }}
                name="startdate"
                value={form.startdate}
                onChange={update}
              />
            </div>
            <div className="tp-input-wrap">
              <label className="tp-label">End Date</label>
              <input
                type="date"
                className="tp-input"
                style={{ marginTop: 6 }}
                name="enddate"
                value={form.enddate}
                onChange={update}
              />
            </div>
          </div>

          <div className="tp-btn-row">
            <button className="tp-btn tp-btn-primary" onClick={submit}>Save Preferences</button>
            <button className="tp-btn tp-btn-secondary" onClick={lockGroup}>Lock Group</button>
            <button className="tp-btn tp-btn-success" onClick={markReady}>Mark Ready</button>
          </div>

          {status && (
            <div className="tp-status">
              <span className="tp-status-dot" />
              {status}
            </div>
          )}
        </div>

        {/* Final Decision — boarding pass */}
        {finalDecision && (
          <div className="tp-ticket">
            <div className="tp-ticket-perf" />
            <div className="tp-ticket-main">
              <div className="tp-ticket-eyebrow">🎫 Boarding Pass · Final Trip Plan</div>
              <h2 className="tp-ticket-dest">{finalDecision.final_location}</h2>

              <div className="tp-ticket-grid">
                {finalDecision.final_budget && (
                  <div className="tp-ticket-item">
                    <span className="tp-ticket-item-label">Budget</span>
                    <span className="tp-ticket-item-value">
                      ₹{finalDecision.final_budget.min_budget} – ₹{finalDecision.final_budget.max_budget}
                    </span>
                  </div>
                )}
                {finalDecision.trip_type && (
                  <div className="tp-ticket-item">
                    <span className="tp-ticket-item-label">Trip Type</span>
                    <span className="tp-ticket-item-value">{finalDecision.trip_type}</span>
                  </div>
                )}
                <div className="tp-ticket-item" style={{ gridColumn: "1 / -1" }}>
                  <span className="tp-ticket-item-label">Activities</span>
                  <span className="tp-ticket-item-value">
                    {finalDecision.activities?.map((a) => (typeof a === 'string' ? a : a.name)).join(", ")}
                  </span>
                </div>
              </div>
            </div>
            <div className="tp-ticket-stub">
              <span>Confirmed</span>
            </div>
          </div>
        )}

        {/* Explanation */}
        {explanation && (
          <div className="tp-card">
            <div className="tp-explain-head">
              <div className="tp-card-title"><span className="tp-dot" style={{ background: "var(--coral)", boxShadow: "0 0 0 4px var(--coral-soft)" }} />Why This Trip?</div>
              <p className="tp-explain-overview">{explanation.overview}</p>
            </div>
            {sectionMeta.map(({ key, data, icon, tone }) => (
              <div className="tp-section" key={key}>
                <div className={`tp-section-icon ${tone}`}>{icon}</div>
                <div>
                  <div className="tp-section-title">{data.title}</div>
                  <p className="tp-section-text">{data.summary}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Itinerary */}
        {itinerary && (
          <div className="tp-card">
            <div className="tp-card-title"><span className="tp-dot" style={{ background: "var(--gold)", boxShadow: "0 0 0 4px rgba(232,180,100,0.16)" }} />Your Itinerary</div>

            {itinerary.map((day, idx) => (
              <div key={idx} className="tp-day">
                <div className="tp-day-header">
                  <span className="tp-day-badge">Day {day.day_number}</span>
                  <p className="tp-day-theme">{day.theme}</p>
                </div>

                {day.activities.map((act, i) => (
                  <div key={i} className="tp-timeline-row">
                    <div className="tp-timeline-track">
                      <span className="tp-plane">✈</span>
                      {i < day.activities.length - 1 && <div className="tp-timeline-line" />}
                    </div>
                    <div className="tp-activity">
                      <div style={{ flex: 1 }}>
                        <div className="tp-activity-time">{act.time}</div>
                        <p className="tp-activity-desc">{act.desc}</p>
                      </div>
                      {act.link && (
                        <a href={act.link} target="_blank" rel="noreferrer" className="tp-booklink">
                          View / Book
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
