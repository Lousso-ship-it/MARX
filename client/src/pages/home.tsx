import MarxHeader from "@/components/terminal/marx-header";

export default function Home() {
  return (
    <div className="h-screen w-screen bg-terminal-bg text-terminal-text font-bloomberg overflow-hidden flex flex-col">
      <MarxHeader />
      <div className="flex-1 p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <a href="/terminal" className="marx-panel p-6 hover:border-marx-green transition-colors">
          <div className="text-marx-green font-bold text-lg mb-2">Financial Terminal</div>
          <div className="text-terminal-text-dim text-sm">Bloomberg-style workspace: watchlist, live chart, metrics and tables.</div>
        </a>
        <a href="/dashboard" className="marx-panel p-6 hover:border-marx-green transition-colors">
          <div className="text-marx-green font-bold text-lg mb-2">Macro Dashboard</div>
          <div className="text-terminal-text-dim text-sm">World Bank and IMF indicators explorer with country switching.</div>
        </a>
      </div>
    </div>
  );
}


