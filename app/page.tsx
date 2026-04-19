"use client";
import { useState } from "react";

export default function Home() {
  const [holdings, setHoldings] = useState("");
  const [targetAllocation, setTargetAllocation] = useState("");
  const [riskTolerance, setRiskTolerance] = useState("moderate");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    if (!holdings) { setError("Please enter your current portfolio holdings."); return; }
    setLoading(true);
    setError("");
    setResult("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inputs: { holdings, targetAllocation, riskTolerance } }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong."); return; }
      setResult(data.result || "");
    } catch { setError("Failed to connect to the portfolio service."); }
    finally { setLoading(false); }
  };

  const copyResult = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-gray-100">
      <header className="border-b border-indigo-500/20 bg-gray-900/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">📊</span>
          <div>
            <h1 className="text-xl font-bold text-indigo-400">AI Portfolio Rebalancer</h1>
            <p className="text-xs text-gray-400">Smart rebalancing powered by DeepSeek AI</p>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="text-center mb-10">
          <h2 className="text-4xl font-extrabold text-white">Rebalance your portfolio like a pro 📈</h2>
          <p className="text-gray-400 text-sm max-w-lg mx-auto mt-2">
            Enter your holdings and target allocation — get actionable rebalancing suggestions.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-gray-800/60 border border-indigo-500/20 rounded-2xl p-6 space-y-5">
            <h3 className="font-bold text-indigo-400 text-sm uppercase tracking-wide">Your Portfolio</h3>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">📋 Current Holdings *</label>
              <textarea value={holdings} onChange={(e) => setHoldings(e.target.value)}
                placeholder="e.g. VTI 60%, BND 20%, VXUS 10%, Cash 10%&#10;or: AAPL $50k, GOOGL $30k, Bond ETF $20k"
                rows={4}
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">🎯 Target Allocation</label>
              <input type="text" value={targetAllocation} onChange={(e) => setTargetAllocation(e.target.value)}
                placeholder="e.g. Stocks 70%, Bonds 20%, Cash 10%"
                className="w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 mb-1.5">⚡ Risk Tolerance</label>
              <div className="flex gap-2">
                {["conservative","moderate","aggressive"].map(r => (
                  <button key={r} onClick={() => setRiskTolerance(r)}
                    className={`flex-1 py-2 rounded-lg text-xs font-medium capitalize transition-all ${riskTolerance === r ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/25" : "bg-gray-700 text-gray-300 hover:bg-gray-600"}`}>
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={generate} disabled={loading}
              className="w-full py-3.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white font-bold text-sm shadow-lg hover:shadow-indigo-500/25 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
              {loading ? <><span className="animate-spin">⚙️</span> Analyzing portfolio...</> : <>📊 Rebalance Portfolio</>}
            </button>
            {error && <div className="bg-red-900/30 border border-red-700 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>}
          </div>

          <div>
            {result ? (
              <div className="bg-gray-800/60 border border-indigo-500/20 rounded-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4 flex items-center justify-between">
                  <h3 className="text-white font-bold text-sm">📊 Rebalancing Report</h3>
                  <button onClick={copyResult}
                    className="text-xs text-white/90 hover:text-white bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-all">
                    {copied ? "✅ Copied!" : "📋 Copy"}
                  </button>
                </div>
                <div className="px-6 py-5">
                  <pre className="text-gray-300 text-sm whitespace-pre-wrap font-sans leading-relaxed">{result}</pre>
                </div>
              </div>
            ) : (
              <div className="bg-gray-800/60 border border-gray-700 rounded-2xl p-8 text-center h-full flex flex-col justify-center items-center">
                <span className="text-5xl mb-4">📊</span>
                <p className="text-base font-medium text-gray-400">No analysis yet</p>
                <p className="text-xs text-gray-500 mt-1">Enter your holdings and click Rebalance</p>
              </div>
            )}
          </div>
        </div>
        <p className="text-center text-xs text-gray-600 mt-10 pb-4">AI Portfolio Rebalancer · {new Date().getFullYear()} · For educational purposes only</p>
      </div>
    </main>
  );
}
