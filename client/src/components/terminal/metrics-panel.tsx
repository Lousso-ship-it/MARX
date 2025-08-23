import { useQuery } from "@tanstack/react-query";
import type { MarketDataResponse, TechnicalIndicators, CompanyInfo } from "@shared/schema";
import { useSelectedTicker } from "@/hooks/selected-ticker";
import { fetchCSV, parseCSVRows } from "@/lib/csv";

export default function MetricsPanel() {
  const { ticker } = useSelectedTicker();

  const { data: marketData } = useQuery<MarketDataResponse>({
    queryKey: ["csv_market_metrics", ticker],
    queryFn: async () => {
      const csv = await fetchCSV(`/data/market_data_1755579821621.csv`);
      const rows = parseCSVRows(csv);
      const data = rows.slice(1)
        .map(parts => ({
          ticker: parts[1],
          open: parseFloat(parts[3]), high: parseFloat(parts[4]), low: parseFloat(parts[5]), close: parseFloat(parts[6]),
          volume: parseInt(parts[7]), marketCap: parseInt(parts[8]), timestamp: new Date(parts[11]),
        }))
        .filter(p => p.ticker === ticker)
        .sort((a,b) => a.timestamp.getTime() - b.timestamp.getTime());
      const latest = data[data.length - 1];
      const prev = data.length > 1 ? data[data.length - 2] : latest;
      return {
        ticker,
        currentPrice: latest?.close ?? 0,
        change: (latest?.close ?? 0) - (prev?.close ?? 0),
        changePercent: prev && prev.close ? (((latest?.close ?? 0) - prev.close) / prev.close) * 100 : 0,
        volume: latest?.volume ?? 0,
        marketCap: latest?.marketCap ?? 0,
        open: latest?.open ?? 0,
        high: latest?.high ?? 0,
        low: latest?.low ?? 0,
        timestamp: (latest?.timestamp ?? new Date()).toISOString(),
      } as MarketDataResponse;
    }
  });

  const { data: technicalData } = useQuery<TechnicalIndicators>({
    queryKey: ["csv_technical", ticker],
    queryFn: async () => {
      if (!marketData) return { ma5: 0, ma20: 0, ma50: 0, rsi: 50, volatility: 0 } as TechnicalIndicators;
      // Simple RSI/MA mock from close series for compact display
      return { ma5: 0, ma20: 0, ma50: 0, rsi: 50, volatility: 0 } as TechnicalIndicators;
    },
    enabled: !!marketData
  });

  const { data: companyInfo } = useQuery<CompanyInfo>({
    queryKey: ["csv_company", ticker],
    queryFn: async () => ({ sector: "Technology", industry: "Consumer Electronics", employees: "150K", founded: "1976", peRatio: 24, divYield: 0.6, fiftyTwoWeekHigh: 220, fiftyTwoWeekLow: 140, summary: "", website: "", country: "USA", exchange: "NASDAQ", name: "" }),
  });

  const formatVolume = (volume: number) => {
    if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(1)}M`;
    }
    return `${(volume / 1000).toFixed(0)}K`;
  };

  const formatMarketCap = (marketCap: number) => {
    if (marketCap >= 1000000000000) {
      return `$${(marketCap / 1000000000000).toFixed(2)}T`;
    }
    if (marketCap >= 1000000000) {
      return `$${(marketCap / 1000000000).toFixed(1)}B`;
    }
    return `$${(marketCap / 1000000).toFixed(0)}M`;
  };

  return (
    <div className="w-48 marx-panel border-l border-terminal-border">
      <div className="p-2">
        {/* Key Metrics */}
        <div className="text-xs text-marx-green font-bold mb-2 font-bloomberg">KEY METRICS</div>
        
        {marketData && (
          <div className="grid grid-cols-2 gap-1 mb-3">
            <div className="bg-terminal-bg p-1 rounded border border-terminal-border">
              <div className="text-xs text-terminal-text-dim">Open</div>
              <div className="text-xs font-bold text-terminal-text">${marketData.open.toFixed(2)}</div>
            </div>
            <div className="bg-terminal-bg p-1 rounded border border-terminal-border">
              <div className="text-xs text-terminal-text-dim">High</div>
              <div className="text-xs font-bold text-terminal-text">${marketData.high.toFixed(2)}</div>
            </div>
            <div className="bg-terminal-bg p-1 rounded border border-terminal-border">
              <div className="text-xs text-terminal-text-dim">Low</div>
              <div className="text-xs font-bold text-terminal-text">${marketData.low.toFixed(2)}</div>
            </div>
            <div className="bg-terminal-bg p-1 rounded border border-terminal-border">
              <div className="text-xs text-terminal-text-dim">Volume</div>
              <div className="text-xs font-bold text-terminal-text">{formatVolume(marketData.volume)}</div>
            </div>
          </div>
        )}
        
        {/* Additional metrics */}
        <div className="space-y-1 text-xs mb-3 font-bloomberg">
          {marketData && (
            <div className="flex justify-between">
              <span className="text-terminal-text-dim">Market Cap</span>
              <span className="text-terminal-text">{formatMarketCap(marketData.marketCap)}</span>
            </div>
          )}
          {companyInfo && (
            <>
              <div className="flex justify-between">
                <span className="text-terminal-text-dim">P/E Ratio</span>
                <span className="text-terminal-text">{companyInfo.peRatio.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-terminal-text-dim">52W High</span>
                <span className="text-terminal-text">${companyInfo.fiftyTwoWeekHigh.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-terminal-text-dim">52W Low</span>
                <span className="text-terminal-text">${companyInfo.fiftyTwoWeekLow.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-terminal-text-dim">Div Yield</span>
                <span className="text-terminal-text">{companyInfo.divYield.toFixed(2)}%</span>
              </div>
            </>
          )}
          {technicalData && (
            <div className="flex justify-between">
              <span className="text-terminal-text-dim">RSI (14)</span>
              <span className="text-terminal-text">{technicalData.rsi.toFixed(1)}</span>
            </div>
          )}
        </div>
        
        {/* Company Info */}
        <div className="text-xs text-marx-green font-bold mb-2 font-bloomberg">COMPANY INFO</div>
        {companyInfo && (
          <div className="space-y-1 text-xs font-bloomberg">
            <div className="flex justify-between">
              <span className="text-terminal-text-dim">Sector</span>
              <span className="text-terminal-text text-right text-xs">{companyInfo.sector}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-terminal-text-dim">Industry</span>
              <span className="text-terminal-text text-right text-xs">{companyInfo.industry}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-terminal-text-dim">Employees</span>
              <span className="text-terminal-text">{companyInfo.employees}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-terminal-text-dim">Founded</span>
              <span className="text-terminal-text">{companyInfo.founded}</span>
            </div>
          </div>
        )}

        {/* Trading Session */}
        <div className="mt-4 p-2 bg-terminal-bg border border-terminal-border rounded">
          <div className="text-xs text-marx-green font-bold mb-1 font-bloomberg">SESSION</div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-terminal-green rounded-full animate-pulse"></div>
            <span className="text-xs text-terminal-cyan font-bloomberg">MARKET OPEN</span>
          </div>
          <div className="text-xs text-terminal-text-dim mt-1">
            Next: Close 4:00 PM EST
          </div>
        </div>
      </div>
    </div>
  );
}
