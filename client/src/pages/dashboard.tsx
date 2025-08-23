import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import MacroChart from "@/components/macro/macro-chart";
import { getIndicatorsIndex } from "@/lib/macro";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: indicators = [], isLoading, error } = useQuery({ 
    queryKey: ['macro_index'], 
    queryFn: getIndicatorsIndex,
    retry: 2,
    staleTime: 5 * 60 * 1000 // 5 minutes
  });

  const filteredIndicators = useMemo(() => {
    if (!searchQuery.trim()) return indicators;
    
    const query = searchQuery.toLowerCase();
    return indicators.filter(ind =>
      ind.indicator_name.toLowerCase().includes(query) ||
      ind.indicator_id.toLowerCase().includes(query)
    );
  }, [indicators, searchQuery]);

  return (
    <div className="h-screen w-screen bg-terminal-bg text-terminal-text font-bloomberg overflow-hidden flex flex-col">
      {/* Header */}
      <div className="marx-header">
        <div className="flex items-center gap-3">
          <div className="text-marx-green font-bold text-sm font-bloomberg">
            📊 MARX — Explorer
          </div>
        </div>
        
        <div className="flex items-center gap-3 text-xs">
          <nav className="flex items-center gap-2">
            <a href="/" className="px-2 py-1 rounded hover:bg-terminal-panel hover:text-marx-green">Home</a>
            <a href="/terminal" className="px-2 py-1 rounded hover:bg-terminal-panel hover:text-marx-green">Terminal</a>
            <a href="/dashboard" className="px-2 py-1 rounded hover:bg-terminal-panel hover:text-marx-green">Explorer</a>
          </nav>
        </div>
      </div>
      
      {/* Search Bar */}
      <div className="px-4 py-3 border-b border-terminal-border">
        <div className="max-w-2xl mx-auto">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search World Bank/IMF indicators (e.g., GDP, inflation, unemployment)..."
            className="w-full bg-terminal-bg border border-terminal-border rounded-lg text-sm px-4 py-2 text-terminal-text focus:border-marx-green focus:outline-none"
          />
          <div className="mt-1 text-xs text-terminal-text-muted">
            {isLoading ? "Loading..." : `${filteredIndicators.length} of ${indicators.length} indicators`}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 overflow-y-auto">
        {error && (
          <div className="text-center text-terminal-red mb-4">
            Error loading indicators: {error.message}
          </div>
        )}
        
        {isLoading ? (
          <div className="text-center text-terminal-text-muted">
            Loading macro indicators...
          </div>
        ) : filteredIndicators.length === 0 ? (
          <div className="text-center text-terminal-text-muted">
            {searchQuery ? "No indicators found matching your search." : "No indicators available."}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredIndicators.map(ind => (
              <div key={ind.indicator_id} className="w-full">
                <MacroChart indicatorId={ind.indicator_id} className="w-full h-80" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
