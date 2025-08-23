import { useState } from "react";
import { useSelectedTicker } from "@/hooks/selected-ticker";

// Marx Terminal Header - Bloomberg Style
// TODO: Uncomment Blueprint imports when installed
// import { 
//   Navbar, 
//   NavbarGroup, 
//   NavbarHeading,
//   InputGroup,
//   ButtonGroup,
//   Button,
//   Tag
// } from "@blueprintjs/core";

const timeFrames = ["1D", "1W", "1M", "3M", "6M", "1Y", "MAX"];

export default function MarxHeader() {
  const { timeframe, setTimeframe } = useSelectedTicker();
  const [searchQuery, setSearchQuery] = useState("");
  
  // Get current time in EST
  const currentTime = new Date().toLocaleTimeString("en-US", {
    timeZone: "America/New_York",
    hour12: false,
    hour: "2-digit",
    minute: "2-digit"
  });

  return (
    <div className="marx-header">
      {/* Logo Section */}
      <div className="flex items-center gap-3">
        <div className="text-marx-green font-bold text-sm font-bloomberg">
          📊 MARX
        </div>
        <div className="h-4 w-px bg-terminal-border"></div>
        {/* Global navigation */}
        <nav className="flex items-center gap-2 text-xs">
          <a href="/" className="px-2 py-1 rounded hover:bg-terminal-panel hover:text-marx-green">Home</a>
          <a href="/terminal" className="px-2 py-1 rounded hover:bg-terminal-panel hover:text-marx-green">Terminal</a>
          <a href="/dashboard" className="px-2 py-1 rounded hover:bg-terminal-panel hover:text-marx-green">Explorer</a>
        </nav>
        
        {/* Search Bar */}
        <div className="flex-1 max-w-sm">
          <input
            type="text"
            placeholder="Enter ticker symbol, company..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-terminal-bg text-xs px-2 py-1 border border-terminal-border rounded focus:border-marx-green outline-none text-terminal-text"
          />
        </div>
      </div>
      
      {/* Controls & Clock */}
      <div className="flex items-center gap-3 text-xs">
        {/* Time Frame Selector */}
        <div className="flex gap-1">
          {timeFrames.map((timeFrame) => (
            <button
              key={timeFrame}
              onClick={() => setTimeframe(timeFrame as any)}
              className={`px-2 py-1 rounded text-xs transition-colors font-bloomberg ${
                timeframe === timeFrame
                  ? "bg-marx-green text-terminal-bg font-medium"
                  : "text-terminal-text-dim hover:bg-terminal-panel hover:text-marx-green cursor-pointer"
              }`}
            >
              {timeFrame}
            </button>
          ))}
        </div>
        
        <div className="h-4 w-px bg-terminal-border"></div>
        
        {/* Quick Actions */}
        <button className="text-terminal-blue hover:text-marx-green cursor-pointer text-xs font-bloomberg">
          COMPARE
        </button>
        
        <button className="text-terminal-blue hover:text-marx-green cursor-pointer text-xs font-bloomberg">
          ALERTS
        </button>
        
        <div className="h-4 w-px bg-terminal-border"></div>
        
        {/* Market Status & Clock */}
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-terminal-green rounded-full animate-pulse"></div>
          <span className="text-terminal-cyan text-xs font-bloomberg font-medium">
            MARKET OPEN
          </span>
          <div className="text-terminal-cyan text-xs font-bloomberg font-medium">
            {currentTime} EST
          </div>
        </div>
      </div>
    </div>
  );
}
