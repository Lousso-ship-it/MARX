import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSelectedTicker } from "@/hooks/selected-ticker";
import { createChart, ColorType, LineStyle, IChartApi, ISeriesApi } from "lightweight-charts";
import { fetchCSV, parseCSVRows } from "@/lib/csv";

export default function MainChart() {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<ISeriesApi<"Area"> | null>(null);

  const { ticker, timeframe } = useSelectedTicker();

  // Load CSV series for current ticker
  const { data: series = [] } = useQuery<{ time: number; value: number }[]>({
    queryKey: ['lw_series', ticker, timeframe],
    queryFn: async () => {
      const csv = await fetchCSV(`/data/market_data_1755579821621.csv`);
      const rows = parseCSVRows(csv);
      const all = rows.slice(1)
        .map(parts => ({
          ticker: parts[1],
          time: Math.floor(new Date(parts[11]).getTime() / 1000),
          value: parseFloat(parts[6])
        }))
        .filter(p => p.ticker === ticker && Number.isFinite(p.value))
        .sort((a,b) => a.time - b.time);
      const now = all.at(-1)?.time ?? Math.floor(Date.now() / 1000);
      const oneDay = 60*60*24;
      const cutoff = timeframe === '1D' ? now - oneDay :
        timeframe === '1W' ? now - oneDay*7 :
        timeframe === '1M' ? now - oneDay*30 :
        timeframe === '3M' ? now - oneDay*90 :
        timeframe === '6M' ? now - oneDay*180 :
        timeframe === '1Y' ? now - oneDay*365 : 0;
      return all.filter(p => p.time >= cutoff);
    }
  });

  useEffect(() => {
    if (!containerRef.current) return;
    if (chartRef.current) {
      chartRef.current.remove();
      chartRef.current = null;
      seriesRef.current = null;
    }
    const chart = createChart(containerRef.current, {
      layout: { background: { type: ColorType.Solid, color: '#0a0a0a' }, textColor: '#aaa' },
      grid: { horzLines: { color: '#222' }, vertLines: { color: '#222' } },
      rightPriceScale: { borderColor: '#333' },
      timeScale: { borderColor: '#333' },
      autoSize: true,
    });
    const series = chart.addAreaSeries({
      lineColor: '#00e659', topColor: 'rgba(0,230,89,0.25)', bottomColor: 'rgba(0,230,89,0.02)',
      lineWidth: 2,
    });
    chartRef.current = chart;
    seriesRef.current = series;
    const onResize = () => chart.applyOptions({});
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [ticker]);

  useEffect(() => {
    if (!seriesRef.current) return;
    // Lightweight expects seconds or businessDay; we used seconds
    seriesRef.current.setData(series.map(p => ({ time: p.time as any, value: p.value })) as any);
    chartRef.current?.timeScale().fitContent();
  }, [series]);

  return (
    <div className="flex-1 p-2">
      <div className="h-full marx-panel p-1 flex flex-col">
        <div className="flex-1 min-h-0">
          <div ref={containerRef} className="h-full w-full" />
        </div>
      </div>
    </div>
  );
}
