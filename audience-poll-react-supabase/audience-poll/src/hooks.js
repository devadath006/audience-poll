import { useEffect, useRef, useState } from "react";
import { supabase } from "./supabase.js";

const OPTIONS = ["A", "B", "C", "D"];
export { OPTIONS };

// Current round number, kept live.
export function useRound() {
  const [round, setRound] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data, error } = await supabase.from("poll_state").select("round").eq("id", 1).single();
      if (!alive) return;
      if (error) { console.error("poll_state error:", error); setError(error.message); return; }
      setError("");
      if (data) setRound(data.round);
    };
    load();
    const ch = supabase
      .channel("poll_state_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "poll_state" }, (p) => {
        if (p.new && p.new.round != null) setRound(p.new.round);
      })
      .subscribe();
    const t = setInterval(load, 8000); // safety net if realtime drops
    return () => { alive = false; clearInterval(t); supabase.removeChannel(ch); };
  }, []);
  return { round, error };
}

// Live tally for the current round.
export function useResults() {
  const [counts, setCounts] = useState({ A: 0, B: 0, C: 0, D: 0 });
  const [error, setError] = useState("");
  const timer = useRef(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      const { data, error } = await supabase.rpc("get_results");
      if (!alive) return;
      if (error) { setError(error.message); return; }
      setError("");
      const c = { A: 0, B: 0, C: 0, D: 0 };
      data.forEach((r) => { c[r.choice] = Number(r.votes); });
      setCounts(c);
    };
    const schedule = () => {            // throttle bursts of events
      if (timer.current) return;
      timer.current = setTimeout(() => { timer.current = null; load(); }, 400);
    };
    load();
    const ch = supabase
      .channel("results_changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "votes" }, schedule)
      .on("postgres_changes", { event: "*", schema: "public", table: "poll_state" }, schedule)
      .subscribe();
    const t = setInterval(load, 5000);  // safety net
    return () => { alive = false; clearInterval(t); clearTimeout(timer.current); supabase.removeChannel(ch); };
  }, []);

  return { counts, error };
}
