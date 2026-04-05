import { useState } from "react";
import axios from "axios";

const API_BASE_URL = 'https://squabbier-semipermeable-moises.ngrok-free.dev';

const styles = {
  page: {
    minHeight: "100vh",
    background: "#0a0f1e",
    padding: "40px 20px",
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
  },
  container: {
    maxWidth: 680,
    margin: "0 auto",
  },
  header: {
    textAlign: "center",
    marginBottom: 48,
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    background: "rgba(99,102,241,0.15)",
    border: "1px solid rgba(99,102,241,0.3)",
    color: "#a5b4fc",
    fontSize: 11,
    fontWeight: 600,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    padding: "5px 12px",
    borderRadius: 100,
    marginBottom: 16,
  },
  h1: {
    fontSize: 36,
    fontWeight: 700,
    color: "#f1f5f9",
    margin: "0 0 10px",
    letterSpacing: "-0.02em",
    lineHeight: 1.2,
  },
  subtitle: {
    fontSize: 15,
    color: "#64748b",
    margin: 0,
  },
  card: {
    background: "#111827",
    border: "1px solid #1e293b",
    borderRadius: 16,
    padding: "28px 32px",
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: "#6366f1",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    marginBottom: 20,
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: "50%",
    background: "#6366f1",
  },
  inputRow: {
    display: "flex",
    gap: 12,
    marginBottom: 12,
  },
  inputWrap: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: 500,
    color: "#475569",
    letterSpacing: "0.04em",
  },
  input: {
    width: "100%",
    padding: "11px 14px",
    borderRadius: 10,
    border: "1px solid #1e293b",
    fontSize: 14,
    backgroundColor: "#0d1525",
    color: "#e2e8f0",
    outline: "none",
    transition: "border-color 0.2s, box-shadow 0.2s",
    boxSizing: "border-box",
    fontFamily: "inherit",
  },
  btnRow: {
    display: "flex",
    gap: 10,
    marginTop: 24,
    flexWrap: "wrap",
  },
  btnPrimary: {
    padding: "11px 20px",
    borderRadius: 10,
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 13,
    background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    color: "#fff",
    letterSpacing: "0.02em",
    transition: "opacity 0.2s, transform 0.1s",
    fontFamily: "inherit",
  },
  btnSecondary: {
    padding: "11px 20px",
    borderRadius: 10,
    border: "1px solid #1e293b",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 13,
    background: "#0d1525",
    color: "#94a3b8",
    letterSpacing: "0.02em",
    transition: "border-color 0.2s, color 0.2s",
    fontFamily: "inherit",
  },
  btnSuccess: {
    padding: "11px 20px",
    borderRadius: 10,
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: 13,
    background: "linear-gradient(135deg, #10b981, #059669)",
    color: "#fff",
    letterSpacing: "0.02em",
    transition: "opacity 0.2s, transform 0.1s",
    fontFamily: "inherit",
  },
  status: {
    marginTop: 16,
    fontSize: 13,
    color: "#64748b",
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  resultCard: {
    background: "#111827",
    border: "1px solid #1e293b",
    borderRadius: 16,
    padding: "28px 32px",
    marginBottom: 16,
    borderTop: "2px solid #10b981",
  },
  resultTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: "#10b981",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    marginBottom: 20,
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  chip: {
    display: "inline-flex",
    alignItems: "center",
    background: "#0d1525",
    border: "1px solid #1e293b",
    borderRadius: 8,
    padding: "6px 12px",
    fontSize: 13,
    color: "#e2e8f0",
    marginBottom: 10,
  },
  chipLabel: {
    fontSize: 11,
    fontWeight: 600,
    color: "#475569",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    marginRight: 8,
  },
  explainCard: {
    background: "#111827",
    border: "1px solid #1e293b",
    borderTop: "2px solid #6366f1",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 16,
  },
  explainHeader: {
    padding: "24px 32px 20px",
    borderBottom: "1px solid #1e293b",
  },
  explainTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: "#6366f1",
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    marginBottom: 10,
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  explainOverview: {
    fontSize: 14,
    color: "#94a3b8",
    lineHeight: 1.7,
    margin: 0,
  },
  sectionList: {
    padding: "0 0 8px 0",
  },
  section: {
    padding: "18px 32px",
    borderBottom: "1px solid #1e293b",
    display: "flex",
    gap: 16,
    alignItems: "flex-start",
    transition: "background 0.15s",
  },
  sectionIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 14,
    flexShrink: 0,
    marginTop: 1,
  },
  sectionBody: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 600,
    color: "#e2e8f0",
    marginBottom: 5,
    letterSpacing: "-0.01em",
  },
  sectionText: {
    fontSize: 13,
    color: "#64748b",
    lineHeight: 1.65,
    margin: 0,
  },
  itinCard: {
    background: "#111827",
    border: "1px solid #1e293b",
    borderTop: "2px solid #8b5cf6",
    borderRadius: 16,
    padding: "28px 32px",
    marginBottom: 16,
  },
  dayHeader: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginBottom: 14,
  },
  dayBadge: {
    background: "rgba(139,92,246,0.15)",
    border: "1px solid rgba(139,92,246,0.3)",
    color: "#a78bfa",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    padding: "4px 10px",
    borderRadius: 100,
    whiteSpace: "nowrap",
  },
  dayTheme: {
    fontSize: 15,
    fontWeight: 600,
    color: "#e2e8f0",
    margin: 0,
  },
  timelineWrap: {
    display: "flex",
    gap: 12,
    marginBottom: 4,
  },
  timelineLeft: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: 20,
    flexShrink: 0,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
    background: "#6366f1",
    border: "2px solid #111827",
    outline: "2px solid #6366f1",
    flexShrink: 0,
    marginTop: 5,
    zIndex: 1,
  },
  timelineLine: {
    width: 1,
    flex: 1,
    background: "linear-gradient(to bottom, #6366f1 0%, #1e293b 100%)",
    minHeight: 20,
    marginTop: 6,
  },
  actItem: {
    flex: 1,
    padding: "12px 16px",
    background: "#0d1525",
    border: "1px solid #1e293b",
    borderRadius: 10,
    marginBottom: 12,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  actTime: {
    display: "inline-flex",
    alignItems: "center",
    background: "rgba(99,102,241,0.12)",
    border: "1px solid rgba(99,102,241,0.25)",
    color: "#a5b4fc",
    fontSize: 10,
    fontWeight: 700,
    letterSpacing: "0.07em",
    textTransform: "uppercase",
    padding: "3px 8px",
    borderRadius: 6,
    marginBottom: 7,
  },
  actDesc: {
    fontSize: 13,
    color: "#cbd5e1",
    margin: 0,
    lineHeight: 1.55,
  },
  bookLink: {
    padding: "5px 10px",
    background: "rgba(99,102,241,0.15)",
    border: "1px solid rgba(99,102,241,0.3)",
    color: "#a5b4fc",
    borderRadius: 7,
    fontSize: 11,
    fontWeight: 700,
    textDecoration: "none",
    whiteSpace: "nowrap",
    letterSpacing: "0.04em",
  },
  divider: {
    height: 1,
    background: "#1e293b",
    margin: "24px 0",
  },
};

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

  const focusStyle = (e) => {
    e.target.style.borderColor = "#6366f1";
    e.target.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.15)";
  };
  const blurStyle = (e) => {
    e.target.style.borderColor = "#1e293b";
    e.target.style.boxShadow = "none";
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>

        {/* Header */}
        <div style={styles.header}>
          <div style={styles.badge}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#818cf8", display: "inline-block" }} />
            AI-Powered
          </div>
          <h1 style={styles.h1}>Group Travel Planner</h1>
          <p style={styles.subtitle}>Coordinate preferences. Let AI find the perfect trip for everyone.</p>
        </div>

        {/* Session Card */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <div style={styles.dot} />
            Session
          </div>
          <div style={styles.inputRow}>
            <div style={styles.inputWrap}>
              <label style={styles.label}>Session ID</label>
              <input
                style={styles.input}
                value={sessionId}
                placeholder="e.g. trip1"
                onChange={(e) => setSessionId(e.target.value)}
                onFocus={focusStyle}
                onBlur={blurStyle}
              />
            </div>
            <div style={styles.inputWrap}>
              <label style={styles.label}>User ID</label>
              <input
                style={styles.input}
                value={userId}
                placeholder="e.g. u1"
                onChange={(e) => setUserId(e.target.value)}
                onFocus={focusStyle}
                onBlur={blurStyle}
              />
            </div>
          </div>
        </div>

        {/* Preferences Card */}
        <div style={styles.card}>
          <div style={styles.cardTitle}>
            <div style={styles.dot} />
            My Preferences
          </div>

          <div style={styles.inputRow}>
            <div style={styles.inputWrap}>
              <label style={styles.label}>Min Budget (₹)</label>
              <input
                style={styles.input}
                name="budget_min"
                type="number"
                placeholder="0"
                onChange={update}
                onFocus={focusStyle}
                onBlur={blurStyle}
              />
            </div>
            <div style={styles.inputWrap}>
              <label style={styles.label}>Max Budget (₹)</label>
              <input
                style={styles.input}
                name="budget_max"
                type="number"
                placeholder="50000"
                onChange={update}
                onFocus={focusStyle}
                onBlur={blurStyle}
              />
            </div>
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={styles.label}>Preferred Location</label>
            <input
              style={{ ...styles.input, marginTop: 6 }}
              name="preferred_location"
              placeholder="e.g. Lonavala, Goa, Manali"
              onChange={update}
              onFocus={focusStyle}
              onBlur={blurStyle}
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={styles.label}>Activities (comma-separated)</label>
            <input
              style={{ ...styles.input, marginTop: 6 }}
              name="activities"
              placeholder="e.g. Water park, chikki shopping, hiking"
              onChange={update}
              onFocus={focusStyle}
              onBlur={blurStyle}
            />
          </div>

          <div style={{ marginBottom: 12 }}>
            <label style={styles.label}>Trip Type</label>
            <input
              style={{ ...styles.input, marginTop: 6 }}
              name="trip_type"
              placeholder="e.g. Road trip, Weekend getaway, Adventure"
              value={form.trip_type}
              onChange={update}
              onFocus={focusStyle}
              onBlur={blurStyle}
            />
          </div>

          <div style={styles.inputRow}>
            <div style={styles.inputWrap}>
              <label style={styles.label}>Start Date</label>
              <input
                type="date"
                style={{ ...styles.input, marginTop: 6, colorScheme: "dark" }}
                name="startdate"
                value={form.startdate}
                onChange={update}
                onFocus={focusStyle}
                onBlur={blurStyle}
              />
            </div>
            <div style={styles.inputWrap}>
              <label style={styles.label}>End Date</label>
              <input
                type="date"
                style={{ ...styles.input, marginTop: 6, colorScheme: "dark" }}
                name="enddate"
                value={form.enddate}
                onChange={update}
                onFocus={focusStyle}
                onBlur={blurStyle}
              />
            </div>
          </div>

          <div style={styles.btnRow}>
            <button style={styles.btnPrimary} onClick={submit}>Save Preferences</button>
            <button style={styles.btnSecondary} onClick={lockGroup}>Lock Group</button>
            <button style={styles.btnSuccess} onClick={markReady}>Mark Ready</button>
          </div>

          {status && (
            <div style={styles.status}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#6366f1", display: "inline-block", flexShrink: 0 }} />
              {status}
            </div>
          )}
        </div>

        {/* Final Decision */}
        {finalDecision && (
          <div style={styles.resultCard}>
            <div style={styles.resultTitle}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#10b981", display: "inline-block" }} />
              Final Trip Plan
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={styles.chip}>
                <span style={styles.chipLabel}>Location</span>
                {finalDecision.final_location}
              </div>

              {finalDecision.final_budget && (
                <div style={styles.chip}>
                  <span style={styles.chipLabel}>Budget</span>
                  ₹{finalDecision.final_budget.min_budget} – ₹{finalDecision.final_budget.max_budget}
                </div>
              )}

              <div style={styles.chip}>
                <span style={styles.chipLabel}>Activities</span>
                {finalDecision.activities?.map((a) => (typeof a === 'string' ? a : a.name)).join(", ")}
              </div>

              {finalDecision.trip_type && (
                <div style={styles.chip}>
                  <span style={styles.chipLabel}>Type</span>
                  {finalDecision.trip_type}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Explanation */}
        {explanation && (
          <div style={styles.explainCard}>
            <div style={styles.explainHeader}>
              <div style={styles.explainTitle}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#6366f1", display: "inline-block" }} />
                Why this decision?
              </div>
              <p style={styles.explainOverview}>{explanation.overview}</p>
            </div>

            <div style={styles.sectionList}>
              {[
                {
                  key: "location",
                  data: explanation.location,
                  icon: "📍",
                  iconBg: "rgba(99,102,241,0.12)",
                },
                {
                  key: "dates",
                  data: explanation.dates,
                  icon: "🗓",
                  iconBg: "rgba(16,185,129,0.12)",
                },
                {
                  key: "trip_type",
                  data: explanation.trip_type,
                  icon: "🚗",
                  iconBg: "rgba(245,158,11,0.12)",
                },
                {
                  key: "budget",
                  data: explanation.budget,
                  icon: "💰",
                  iconBg: "rgba(59,130,246,0.12)",
                },
                {
                  key: "activities",
                  data: explanation.activities,
                  icon: "🎯",
                  iconBg: "rgba(139,92,246,0.12)",
                },
              ]
                .filter(({ data }) => data)
                .map(({ key, data, icon, iconBg }, idx, arr) => (
                  <div
                    key={key}
                    style={{
                      ...styles.section,
                      borderBottom: idx === arr.length - 1 ? "none" : "1px solid #1e293b",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#0d1525")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <div style={{ ...styles.sectionIcon, background: iconBg }}>
                      <span style={{ fontSize: 15 }}>{icon}</span>
                    </div>
                    <div style={styles.sectionBody}>
                      <div style={styles.sectionTitle}>{data.title}</div>
                      <p style={styles.sectionText}>{data.summary}</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Itinerary */}
        {itinerary && (
          <div style={styles.itinCard}>
            <div style={{ ...styles.resultTitle, color: "#a78bfa", marginBottom: 24 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#8b5cf6", display: "inline-block" }} />
              Your Itinerary
            </div>

            {itinerary.map((day, idx) => (
              <div key={idx} style={{ marginBottom: 28 }}>
                <div style={styles.dayHeader}>
                  <span style={styles.dayBadge}>Day {day.day_number}</span>
                  <p style={styles.dayTheme}>{day.theme}</p>
                </div>

                {day.activities.map((act, i) => (
                  <div key={i} style={styles.timelineWrap}>
                    <div style={styles.timelineLeft}>
                      <div style={styles.timelineDot} />
                      {i < day.activities.length - 1 && <div style={styles.timelineLine} />}
                    </div>
                    <div style={styles.actItem}>
                      <div style={{ flex: 1 }}>
                        <div style={styles.actTime}>{act.time}</div>
                        <p style={styles.actDesc}>{act.desc}</p>
                      </div>
                      {act.link && (
                        <a href={act.link} target="_blank" rel="noreferrer" style={styles.bookLink}>
                          View / Book
                        </a>
                      )}
                    </div>
                  </div>
                ))}

                {idx < itinerary.length - 1 && <div style={styles.divider} />}
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}