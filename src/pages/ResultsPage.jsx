import { useState } from "react";
import { Link } from "react-router-dom";
import Banner from "../components/Banner.jsx";
import { supabase } from "../supabase.js";
import { OPTIONS, useResults, useRound } from "../hooks.js";

export default function ResultsPage() {
  const { counts, error } = useResults();
  const { round } = useRound();
  const total = OPTIONS.reduce((s, o) => s + counts[o], 0);

  const [showAdmin, setShowAdmin] = useState(false);
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [msg, setMsg] = useState("");

  async function reset() {
    setMsg("Resetting…");
    const { error } = await supabase.rpc("reset_poll", { p_pin: pin });
    if (error) {
      setMsg(error.message.includes("Invalid PIN") ? "Wrong PIN." : "Reset failed. Try again.");
    } else {
      setMsg("Poll reset. Ready for a new round.");
      setPin(""); setShowAdmin(false);
    }
    setConfirm(false);
  }

  return (
    <>
      <Banner sub={round ? `Live results · Round ${round}` : "Live results"} />
      <main>
        <div className="card">
          <div className="total">
            {error ? "Live results unavailable. Check your Supabase setup." : `${total} vote${total === 1 ? "" : "s"} so far`}
          </div>
          {OPTIONS.map((o) => {
            const pct = total ? Math.round((counts[o] / total) * 100) : 0;
            return (
              <div key={o} className="row">
                <div className="lab"><span>{o}</span><span>{counts[o]} · {pct}%</span></div>
                <div className="track"><div className="fill" style={{ width: pct + "%" }} /></div>
              </div>
            );
          })}
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          {!showAdmin ? (
            <button className="btn danger" onClick={() => { setMsg(""); setShowAdmin(true); }}>Reset poll</button>
          ) : (
            <>
              <input className="pin" type="password" placeholder="Admin PIN" value={pin} onChange={(e) => setPin(e.target.value)} />
              {!confirm ? (
                <button className="btn danger" disabled={!pin} onClick={() => setConfirm(true)}>Reset poll</button>
              ) : (
                <>
                  <div className="total">Clear all {total} votes and start a new round?</div>
                  <button className="btn danger" onClick={reset}>Yes, reset poll</button>
                  <button className="btn grey" onClick={() => setConfirm(false)}>Cancel</button>
                </>
              )}
              <button className="btn grey" onClick={() => { setShowAdmin(false); setConfirm(false); setPin(""); }}>Close</button>
            </>
          )}
          {msg && <div className="msg">{msg}</div>}
        </div>

        <div className="nav"><Link to="/">← Back to poll</Link></div>
      </main>
    </>
  );
}
