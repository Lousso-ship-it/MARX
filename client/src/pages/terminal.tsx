import { useEffect } from "react";
import MarxHeader from "@/components/terminal/marx-header";
import MarxWatchlist from "@/components/terminal/marx-watchlist";
import MainChart from "@/components/terminal/main-chart";
import MetricsPanel from "@/components/terminal/metrics-panel";
import MarxDataTables from "@/components/terminal/marx-data-tables";

export default function Terminal() {
  useEffect(() => {
    document.title = "MARX TERMINAL - Financial Bloomberg";
  }, []);

  return (
    <div className="h-screen w-screen bg-terminal-bg text-terminal-text font-bloomberg overflow-hidden flex flex-col p-2">
      {/* Marx Header - 32px height */}
      <MarxHeader />
      
      {/* Main content area */}
      <div className="flex-1 flex min-h-0 gap-2">
        {/* Left sidebar - Marx Watchlist */}
        <div className="w-60 min-w-60">
          <MarxWatchlist />
        </div>
        
        {/* Main chart area - flexible width */}
        <div className="flex-1 flex flex-col min-w-0">
          <MainChart />
        </div>
        
        {/* Right sidebar - Bloomberg Metrics */}
        <div className="w-56 min-w-56">
          <MetricsPanel />
        </div>
      </div>
      
      {/* Bottom tables - Marx Data Tables */}
      <div className="mt-2">
        <MarxDataTables />
      </div>
    </div>
  );
}
