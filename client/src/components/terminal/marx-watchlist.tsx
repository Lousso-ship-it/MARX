import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { WatchlistItem, MarketDataResponse } from "@shared/schema";
import { useSelectedTicker } from "@/hooks/selected-ticker";

export default function MarxWatchlist() {
  const [selectedSector, setSelectedSector] = useState("All Sectors");
  const [selectedCountry, setSelectedCountry] = useState("All Countries");
  const { ticker, setTicker } = useSelectedTicker();

  const { data: watchlist = [] } = useQuery<WatchlistItem[]>({
    queryKey: ["/api/watchlist"],
  });

  const { data: tickers = [] } = useQuery<string[]>({
    queryKey: ["/api/tickers"],
  });

  // Get market data for main tickers (AAPL is in our dataset)
  const mainTickers = ["AAPL"];
  const { data: marketData = [] } = useQuery<MarketDataResponse[]>({
    queryKey: ["/api/movers"],
  });

  // Enhanced mock data with more Bloomberg-style tickers
  const mockTickers = [
    { ticker: "AAPL", name: "Apple Inc", price: 150.23, change: 2.45, changePercent: 1.65, volume: "45.2M" },
    { ticker: "MSFT", name: "Microsoft Corp", price: 295.67, change: -1.42, changePercent: -0.48, volume: "28.1M" },
    { ticker: "GOOGL", name: "Alphabet Inc", price: 2245.89, change: 8.92, changePercent: 0.40, volume: "12.3M" },
    { ticker: "AMZN", name: "Amazon.com Inc", price: 3180.74, change: -15.23, changePercent: -0.48, volume: "18.7M" },
    { ticker: "TSLA", name: "Tesla Inc", price: 245.67, change: 12.34, changePercent: 5.28, volume: "89.2M" },
    { ticker: "NVDA", name: "NVIDIA Corp", price: 478.23, change: 23.45, changePercent: 5.15, volume: "67.8M" },
    { ticker: "META", name: "Meta Platforms", price: 298.45, change: -5.67, changePercent: -1.86, volume: "34.5M" },
    { ticker: "BRK.A", name: "Berkshire Hathaway", price: 485672.00, change: 1234.56, changePercent: 0.25, volume: "1.2K" },
  ];

  const allTickers = [...mockTickers];

  const sectors = ["All Sectors", "Technology", "Finance", "Healthcare", "Energy"];
  const countries = ["All Countries", "United States", "Canada", "Europe"];

  return (
    <div className="w-48 marx-panel h-full flex flex-col">
      {/* Header */}
      <div className="marx-header justify-between">
        <span className="text-marx-green font-bold text-xs font-bloomberg">WATCHLIST</span>
        <button className="text-marx-green hover:text-marx-accent text-sm font-bold">
          +
        </button>
      </div>
      
      <div className="flex-1 overflow-hidden flex flex-col p-2">
        {/* Filters */}
        <div className="space-y-2 mb-3">
          <select
            value={selectedSector}
            onChange={(e) => setSelectedSector(e.target.value)}
            className="w-full bg-terminal-bg border border-terminal-border rounded text-xs p-1 text-terminal-text"
          >
            {sectors.map(sector => (
              <option key={sector} value={sector}>{sector}</option>
            ))}
          </select>
          
          <select
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
            className="w-full bg-terminal-bg border border-terminal-border rounded text-xs p-1 text-terminal-text"
          >
            {countries.map(country => (
              <option key={country} value={country}>{country}</option>
            ))}
          </select>
        </div>

        {/* Market Summary */}
        <div className="mb-3 p-2 bg-terminal-bg border border-terminal-border rounded">
          <div className="text-xs text-terminal-text-dim mb-1">MARKET OVERVIEW</div>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span className="text-terminal-text-dim">S&P 500</span>
              <span className="text-marx-green">+0.45%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-terminal-text-dim">NASDAQ</span>
              <span className="text-marx-green">+0.72%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-terminal-text-dim">DOW</span>
              <span className="text-terminal-red">-0.12%</span>
            </div>
          </div>
        </div>

        {/* Watchlist Items */}
        <div className="flex-1 overflow-y-auto scrollbar-bloomberg">
          <div className="space-y-1">
            {allTickers.map((item, index) => (
              <div 
                key={item.ticker}
                onClick={() => setTicker(item.ticker)}
                className={`marx-data-cell hover:bg-terminal-panel group cursor-pointer border-l-2 transition-all ${ticker === item.ticker ? 'border-marx-green' : 'border-transparent'}`}
              >
                <div className="w-full">
                  {/* Ticker Row */}
                  <div className="flex justify-between items-center">
                    <span className="marx-ticker text-xs font-bold">{item.ticker}</span>
                    <span className={`text-xs font-medium ${
                      item.changePercent >= 0 ? 'marx-positive' : 'marx-negative'
                    }`}>
                      {item.changePercent >= 0 ? '+' : ''}{item.changePercent.toFixed(2)}%
                    </span>
                  </div>
                  
                  {/* Price Row */}
                  <div className="flex justify-between items-center">
                    <span className="text-terminal-text-dim text-xs">
                      {item.name.length > 12 ? item.name.substring(0, 12) + '...' : item.name}
                    </span>
                    <span className="text-terminal-text text-xs font-medium">
                      ${item.price.toLocaleString()}
                    </span>
                  </div>
                  
                  {/* Change & Volume Row */}
                  <div className="flex justify-between items-center">
                    <span className="text-terminal-text-muted text-xs">
                      Vol: {item.volume}
                    </span>
                    <span className={`text-xs ${
                      item.change >= 0 ? 'marx-positive' : 'marx-negative'
                    }`}>
                      {item.change >= 0 ? '+' : ''}{item.change.toFixed(2)}
                    </span>
                  </div>
                  
                  {/* Mini Chart Line (Visual only) */}
                  <div className="h-px bg-gradient-to-r from-transparent via-marx-green to-transparent mt-1 opacity-50 group-hover:opacity-100"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Quick Actions */}
        <div className="mt-3 pt-2 border-t border-terminal-border">
          <div className="grid grid-cols-2 gap-1">
            <button className="text-xs bg-terminal-panel hover:bg-marx-green hover:text-terminal-bg border border-terminal-border rounded p-1 transition-colors">
              TOP MOVERS
            </button>
            <button className="text-xs bg-terminal-panel hover:bg-marx-green hover:text-terminal-bg border border-terminal-border rounded p-1 transition-colors">
              SECTORS
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
