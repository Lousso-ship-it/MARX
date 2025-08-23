import clsx from "clsx";

interface Performance {
  symbol: string;
  price: number;
  change: number;
}

const sampleData: Performance[] = [
  { symbol: "AAPL", price: 190.2, change: 1.2 },
  { symbol: "MSFT", price: 410.3, change: -0.5 },
  { symbol: "GOOG", price: 155.6, change: 0.8 },
  { symbol: "AMZN", price: 130.1, change: -1.1 },
  { symbol: "META", price: 320.4, change: 2.4 },
  { symbol: "TSLA", price: 220.9, change: -3.2 },
];

export default function PerformanceTable() {
  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="text-left border-b border-terminal-border">
          <th className="p-2">Symbol</th>
          <th className="p-2">Price</th>
          <th className="p-2">Change</th>
        </tr>
      </thead>
      <tbody>
        {sampleData.map((row) => (
          <tr key={row.symbol} className="border-b border-terminal-border last:border-0">
            <td className="p-2 font-bold">{row.symbol}</td>
            <td className="p-2">{row.price.toFixed(2)}</td>
            <td className={clsx("p-2", row.change >= 0 ? "text-terminal-green" : "text-terminal-red")}> 
              {row.change}%
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
