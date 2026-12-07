import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Banner from "../components/Banner.jsx";
import { supabase, getVoterId } from "../supabase.js";
import { OPTIONS, useRound } from "../hooks.js";

export default function PollPage() {
  const { round, error: setupError } = useRound();
  const [started, setStarted] = useState(false);
  const [choice, setChoice] = useState(null);
  const [votedRound, setVotedRound] = useState(() => Number(localStorage.getItem("poll_voted_round")) || null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // When the admin resets the poll (round changes), send everyone back to Start.
  useEffect(() => {
    if (round == null) return;
    if (votedRound != null && votedRound !== round) {
      localStorage.removeItem("poll_voted_round");
      setVotedRound(null); setChoice(null); setStarted(false); setError("");
    }
  }, [round, votedRound]);

  const hasVoted = votedRound != null && votedRound === round;

  async function submit() {
    if (!choice) return;
    setBusy(true); setError("");
    const { error } = await supabase.rpc("cast_vote", { p_voter: getVoterId(), p_choice: choice });
    setBusy(false);
    if (error) { console.error(error); setError("Could not record your vote: " + error.message); return; }
    localStorage.setItem("poll_voted_round", String(round));
    setVotedRound(round);
  }

  let body;
  if (!started && !hasVoted) {
    body = (
      <div className="card">
        <button className="btn" onClick={() => setStarted(true)}>Start</button>
        {setupError && <div className="msg">Database problem: {setupError}. Check that schema.sql was run and the .env keys are correct.</div>}
      </div>
    );
  } else if (hasVoted) {
    body = (
      <div className="card center">
        <h2>Thank you! Your vote for {choice ?? "your option"} is in.</h2>
        <button className="btn" onClick={() => { localStorage.removeItem("poll_voted_round"); setVotedRound(null); setStarted(true); }}>
          Change my vote
        </button>
      </div>
    );
  } else {
    body = (
      <div className="card">
        {OPTIONS.map((o) => (
          <label key={o} className={"opt" + (choice === o ? " sel" : "")}>
            <input type="radio" name="poll" value={o} checked={choice === o} onChange={() => setChoice(o)} />
            {o}
          </label>
        ))}
        <button className="btn" disabled={!choice || busy} onClick={submit}>
          {busy ? "Submitting…" : "Submit vote"}
        </button>
        {error && <div className="msg">{error}</div>}
      </div>
    );
  }

  return (
    <>
      <Banner sub="Pick one option" />
      <main>
        {body}
        <div className="nav"><Link to="/results">View live results →</Link></div>
      </main>
    </>
  );
}
