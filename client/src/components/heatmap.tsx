import clsx from "clsx";

interface HeatmapItem {
  symbol: string;
  change: number;
}

const sampleData: HeatmapItem[] = [
  { symbol: "AAPL", change: 1.2 },
  { symbol: "MSFT", change: -0.5 },
  { symbol: "GOOG", change: 0.8 },
  { symbol: "AMZN", change: -1.1 },
  { symbol: "META", change: 2.4 },
  { symbol: "TSLA", change: -3.2 },
];

export default function Heatmap() {
  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1 h-full">
      {sampleData.map((item) => (
        <div
          key={item.symbol}
          className={clsx(
            "flex items-center justify-center text-xs font-bold",
            item.change >= 0
              ? "bg-terminal-green/40 text-terminal-green"
              : "bg-terminal-red/40 text-terminal-red"
          )}
        >
          {item.symbol} {item.change}%
        </div>
      ))}
    </div>
  );
}
