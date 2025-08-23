import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getIndicatorSeries, getIndicatorsIndex } from "@/lib/macro";
import type { MacroIndicator as MacroIndex, MacroSeriesPoint } from "@/lib/macro";

interface MacroChartProps {
  indicatorId: string;
  className?: string;
}

export default function MacroChart({ indicatorId, className = "" }: MacroChartProps) {
  const [selectedCountry, setSelectedCountry] = useState("All Countries");

  // Fetch indicators list
  const { data: indicators = [] } = useQuery<MacroIndex[]>({
    queryKey: ['macro_index'],
    queryFn: getIndicatorsIndex
  });

  // Fetch series data for this indicator
  const { data: seriesByCountry = {}, isLoading, error } = useQuery({
    queryKey: ['macro_series', indicatorId],
    queryFn: () => getIndicatorSeries(indicatorId),
    retry: 1
  });

  const currentIndicator = indicators.find((ind: MacroIndex) => ind.indicator_id === indicatorId);
  const countries = ["All Countries", ...Object.keys(seriesByCountry).sort()];

  // Calculate multi-country chart data
  const { chartData, allCountryData } = useMemo(() => {
    const allData: MacroSeriesPoint[] = [];
    const multiCountryData: Record<string, MacroSeriesPoint[]> = {};
    
    // Collect all data points
    Object.entries(seriesByCountry).forEach(([country, series]) => {
      const filtered = series.filter(p => p.value !== null);
      multiCountryData[country] = filtered;
      allData.push(...filtered);
    });
    
    // For single country view
    const singleCountryData = selectedCountry === "All Countries" 
      ? allData.sort((a, b) => a.year - b.year)
      : (seriesByCountry[selectedCountry] || []).filter(p => p.value !== null);

    return { 
      chartData: singleCountryData, 
      allCountryData: multiCountryData 
    };
  }, [seriesByCountry, selectedCountry]);

  // Calculate stats
  const stats = useMemo(() => {
    const values = chartData.map(p => p.value ?? 0);
    return {
      min: values.length ? Math.min(...values) : 0,
      max: values.length ? Math.max(...values) : 0,
      avg: values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0,
      latest: values[values.length - 1] ?? null,
      change: values.length > 1 ? values[values.length - 1] - values[values.length - 2] : 0
    };
  }, [chartData]);

  // Loading and error states
  if (isLoading) {
    return (
      <div className={`marx-panel ${className} flex items-center justify-center`}>
        <div className="text-terminal-text-muted text-sm">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`marx-panel ${className} flex items-center justify-center`}>
        <div className="text-terminal-red text-sm">Error loading data</div>
      </div>
    );
  }

  if (chartData.length === 0) {
    return (
      <div className={`marx-panel ${className} flex items-center justify-center`}>
        <div className="text-terminal-text-muted text-sm">No data available</div>
      </div>
    );
  }

  return (
    <div className={`marx-panel ${className} flex flex-col`}>
      {/* Header */}
      <div className="marx-header justify-between items-center p-3 border-b border-terminal-border">
        <div className="flex-1 min-w-0">
          <div className="text-marx-green font-bold text-sm font-bloomberg truncate">
            {currentIndicator?.indicator_name || indicatorId}
          </div>
          <div className="text-terminal-text-muted text-xs mt-1">
            {Object.keys(seriesByCountry).length} countries • {chartData.length} data points
          </div>
        </div>
        <div className="text-terminal-cyan text-lg ml-2">📊</div>
      </div>
      
      <div className="flex-1 p-3 space-y-3">
        {/* Main Chart Area - Much Larger */}
        <div className="bg-terminal-bg border border-terminal-border rounded-lg p-3 flex-1">
          {selectedCountry === "All Countries" ? (
            // Multi-line chart visualization
            <div className="h-40 relative">
              <svg className="w-full h-full">
                {Object.entries(allCountryData).slice(0, 8).map(([country, data], idx) => {
                  const color = `hsl(${idx * 45}, 70%, 60%)`;
                  const maxVal = Math.max(...Object.values(allCountryData).flat().map(p => Math.abs(p.value ?? 0)));
                  const points = data.map((p, i) => ({
                    x: (i / (data.length - 1 || 1)) * 100,
                    y: 90 - ((p.value ?? 0) / (maxVal || 1)) * 80
                  }));
                  
                  return (
                    <polyline
                      key={country}
                      points={points.map(p => `${p.x},${p.y}`).join(' ')}
                      fill="none"
                      stroke={color}
                      strokeWidth="2"
                      className="opacity-80"
                    />
                  );
                })}
              </svg>
              <div className="absolute bottom-0 left-0 text-xs text-terminal-text-muted">
                {Object.keys(allCountryData).length > 8 && `+${Object.keys(allCountryData).length - 8} more countries`}
              </div>
            </div>
          ) : (
            // Single country bar chart
            <div className="h-40 flex items-end gap-1">
              {chartData.slice(-20).map((point: MacroSeriesPoint, index: number) => {
                const maxValue = Math.max(...chartData.map((p: MacroSeriesPoint) => Math.abs((p.value ?? 0))));
                const height = Math.abs((point.value ?? 0)) / (maxValue || 1) * 100;
                const isPositive = (point.value ?? 0) >= 0;
                
                return (
                  <div key={point.year} className="flex-1 flex flex-col items-center group relative">
                    <div 
                      className={`w-full rounded-sm transition-opacity hover:opacity-80 ${
                        isPositive ? 'bg-marx-green' : 'bg-terminal-red'
                      }`}
                      style={{ height: `${height}%` }}
                    ></div>
                    <div className="text-[10px] text-terminal-text-muted mt-1">
                      '{point.year.toString().slice(-2)}
                    </div>
                    
                    {/* Tooltip */}
                    <div className="absolute bottom-full mb-2 bg-terminal-panel border border-terminal-border rounded px-2 py-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      {point.year}: {(point.value ?? 0).toFixed(2)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Stats Row */}
        <div className="grid grid-cols-4 gap-2 text-xs">
          <div className="bg-terminal-bg border border-terminal-border rounded-lg p-2 text-center">
            <div className="text-terminal-text-muted">Latest</div>
            <div className="text-terminal-text font-bold">
              {stats.latest?.toFixed(1) ?? 'N/A'}
            </div>
          </div>
          <div className="bg-terminal-bg border border-terminal-border rounded-lg p-2 text-center">
            <div className="text-terminal-text-muted">Min</div>
            <div className="text-terminal-text font-medium">
              {stats.min.toFixed(1)}
            </div>
          </div>
          <div className="bg-terminal-bg border border-terminal-border rounded-lg p-2 text-center">
            <div className="text-terminal-text-muted">Max</div>
            <div className="text-terminal-text font-medium">
              {stats.max.toFixed(1)}
            </div>
          </div>
          <div className="bg-terminal-bg border border-terminal-border rounded-lg p-2 text-center">
            <div className="text-terminal-text-muted">Avg</div>
            <div className="text-terminal-text font-medium">
              {stats.avg.toFixed(1)}
            </div>
          </div>
        </div>

        {/* Country Selector */}
        <select
          value={selectedCountry}
          onChange={(e) => setSelectedCountry(e.target.value)}
          className="w-full bg-terminal-bg border border-terminal-border rounded-lg text-sm p-2 text-terminal-text focus:border-marx-green focus:outline-none"
        >
          {countries.map(country => (
            <option key={country} value={country}>
              {country} {country !== "All Countries" && allCountryData[country] ? `(${allCountryData[country].length} pts)` : ""}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

/* 
=== INTEGRATION NOTES ===

To fully integrate EntellectData:

1. Enable the useQuery calls to real endpoints
2. Import ReactECharts for full chart functionality
3. Add the actual ChartData type from @shared/schema
4. Implement CSV parsing for wb_indicators and imf_indicators
5. Add more sophisticated chart visualizations

This component provides the Marx Terminal interface for macro data
with the same Bloomberg aesthetic as the financial components.
*/
