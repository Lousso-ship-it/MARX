import { useQuery } from "@tanstack/react-query";
import type { MarketDataResponse, TechnicalIndicators, CompanyInfo } from "@shared/schema";

export default function MarxDataTables() {
  const ticker = "AAPL"; // Keeping existing data source

  const { data: marketData } = useQuery<MarketDataResponse>({
    queryKey: [`/api/market/${ticker}`],
  });

  const { data: technicalData } = useQuery<TechnicalIndicators>({
    queryKey: [`/api/technical/${ticker}`],
  });

  const { data: companyInfo } = useQuery<CompanyInfo>({
    queryKey: [`/api/company/${ticker}`],
  });

  // Mock enhanced data for demo
  const mockAnalystData = {
    targetPrice: 165.00,
    rating: "BUY",
    analysts: 28,
    highTarget: 180.00,
    lowTarget: 145.00
  };

  const mockESGData = {
    overall: "A-",
    environmental: "B+", 
    social: "A",
    governance: "A-"
  };

  return (
    <div className="h-32 bg-terminal-bg border-t border-terminal-border p-2">
      <div className="grid grid-cols-5 gap-2 h-full">
        
        {/* Market Data Table */}
        <div className="marx-panel overflow-hidden">
          <div className="marx-header justify-between">
            <h3 className="text-xs font-bold text-marx-green font-bloomberg">MARKET DATA</h3>
            <span className="text-xs text-terminal-cyan cursor-pointer hover:text-marx-green">🔄</span>
          </div>
          <div className="p-1 overflow-y-auto scrollbar-bloomberg flex-1">
            <table className="w-full table-dense text-xs font-bloomberg">
              <tbody>
                {marketData && (
                  <>
                    <tr>
                      <td className="text-terminal-text-dim">Price</td>
                      <td className="text-right text-terminal-text font-medium">
                        ${marketData.currentPrice.toFixed(2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="text-terminal-text-dim">Change</td>
                      <td className={`text-right font-medium ${
                        marketData.changePercent >= 0 ? 'marx-positive' : 'marx-negative'
                      }`}>
                        {marketData.changePercent >= 0 ? '+' : ''}{marketData.changePercent.toFixed(2)}%
                      </td>
                    </tr>
                    <tr>
                      <td className="text-terminal-text-dim">Volume</td>
                      <td className="text-right text-terminal-text">
                        {(marketData.volume / 1000000).toFixed(1)}M
                      </td>
                    </tr>
                    <tr>
                      <td className="text-terminal-text-dim">Market Cap</td>
                      <td className="text-right text-terminal-text">
                        ${(marketData.marketCap / 1000000000).toFixed(1)}B
                      </td>
                    </tr>
                  </>
                )}
                <tr>
                  <td className="text-terminal-text-dim">52W High</td>
                  <td className="text-right text-terminal-text">$179.61</td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">52W Low</td>
                  <td className="text-right text-terminal-text">$124.17</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Technical Indicators */}
        <div className="marx-panel overflow-hidden">
          <div className="marx-header justify-between">
            <h3 className="text-xs font-bold text-marx-green font-bloomberg">TECHNICAL</h3>
            <span className="text-xs text-terminal-yellow">📊</span>
          </div>
          <div className="p-1 overflow-y-auto scrollbar-bloomberg flex-1">
            <table className="w-full table-dense text-xs font-bloomberg">
              <tbody>
                {technicalData && (
                  <>
                    <tr>
                      <td className="text-terminal-text-dim">RSI (14)</td>
                      <td className="text-right text-terminal-text font-medium">
                        {technicalData.rsi.toFixed(1)}
                      </td>
                    </tr>
                    <tr>
                      <td className="text-terminal-text-dim">MA (5)</td>
                      <td className="text-right text-terminal-text">
                        ${technicalData.ma5.toFixed(2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="text-terminal-text-dim">MA (20)</td>
                      <td className="text-right text-terminal-text">
                        ${technicalData.ma20.toFixed(2)}
                      </td>
                    </tr>
                    <tr>
                      <td className="text-terminal-text-dim">MA (50)</td>
                      <td className="text-right text-terminal-text">
                        ${technicalData.ma50.toFixed(2)}
                      </td>
                    </tr>
                  </>
                )}
                <tr>
                  <td className="text-terminal-text-dim">Volatility</td>
                  <td className="text-right text-terminal-text">24.5%</td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">Beta</td>
                  <td className="text-right text-terminal-text">1.23</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* P&L Fundamentals */}
        <div className="marx-panel overflow-hidden">
          <div className="marx-header justify-between">
            <h3 className="text-xs font-bold text-marx-green font-bloomberg">P&L (TTM)</h3>
            <span className="text-xs text-terminal-blue">💰</span>
          </div>
          <div className="p-1 overflow-y-auto scrollbar-bloomberg flex-1">
            <table className="w-full table-dense text-xs font-bloomberg">
              <tbody>
                <tr>
                  <td className="text-terminal-text-dim">Revenue</td>
                  <td className="text-right text-terminal-text">$394.3B</td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">Gross Margin</td>
                  <td className="text-right text-marx-positive">43.3%</td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">Op Margin</td>
                  <td className="text-right text-marx-positive">30.7%</td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">Net Income</td>
                  <td className="text-right text-terminal-text">$99.8B</td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">EPS</td>
                  <td className="text-right text-terminal-text">$6.43</td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">P/E Ratio</td>
                  <td className="text-right text-terminal-text">23.4x</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Analyst Coverage */}
        <div className="marx-panel overflow-hidden">
          <div className="marx-header justify-between">
            <h3 className="text-xs font-bold text-marx-green font-bloomberg">ANALYSTS</h3>
            <span className="text-xs text-terminal-cyan">👥</span>
          </div>
          <div className="p-1 overflow-y-auto scrollbar-bloomberg flex-1">
            <table className="w-full table-dense text-xs font-bloomberg">
              <tbody>
                <tr>
                  <td className="text-terminal-text-dim">Target Price</td>
                  <td className="text-right text-marx-green font-medium">
                    ${mockAnalystData.targetPrice.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">Rating</td>
                  <td className="text-right">
                    <span className="marx-positive font-medium">{mockAnalystData.rating}</span>
                  </td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">Analysts</td>
                  <td className="text-right text-terminal-text">{mockAnalystData.analysts}</td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">High Target</td>
                  <td className="text-right text-terminal-text">
                    ${mockAnalystData.highTarget.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">Low Target</td>
                  <td className="text-right text-terminal-text">
                    ${mockAnalystData.lowTarget.toFixed(2)}
                  </td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">Upside</td>
                  <td className="text-right text-marx-positive">+9.8%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ESG Score */}
        <div className="marx-panel overflow-hidden">
          <div className="marx-header justify-between">
            <h3 className="text-xs font-bold text-marx-green font-bloomberg">ESG SCORE</h3>
            <span className="text-xs text-terminal-green">🌱</span>
          </div>
          <div className="p-1 overflow-y-auto scrollbar-bloomberg flex-1">
            <table className="w-full table-dense text-xs font-bloomberg">
              <tbody>
                <tr>
                  <td className="text-terminal-text-dim">Overall</td>
                  <td className="text-right text-marx-green font-bold">
                    {mockESGData.overall}
                  </td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">Environmental</td>
                  <td className="text-right text-marx-positive">
                    {mockESGData.environmental}
                  </td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">Social</td>
                  <td className="text-right text-marx-positive">
                    {mockESGData.social}
                  </td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">Governance</td>
                  <td className="text-right text-marx-positive">
                    {mockESGData.governance}
                  </td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">Sector Rank</td>
                  <td className="text-right text-terminal-text">12/67</td>
                </tr>
                <tr>
                  <td className="text-terminal-text-dim">Trend</td>
                  <td className="text-right text-marx-positive">↗ Improving</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
