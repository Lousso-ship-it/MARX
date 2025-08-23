import blessed from 'blessed';
import contrib from 'blessed-contrib';
import { MemStorage } from '../server/storage';

async function main() {
  const storage = new MemStorage();
  await storage.loadMarketDataFromCSV();

  const movers = await storage.getTopMovers();
  const tickers = movers.map(m => m.ticker);

  const screen = blessed.screen({ smartCSR: true });
  screen.title = 'MARX Terminal';

  const grid = new contrib.grid({ rows: 12, cols: 12, screen });
  const line = grid.set(0, 0, 9, 9, contrib.line, {
    label: 'Price Chart',
    showLegend: true,
    minY: 0
  });

  const table = grid.set(0, 9, 9, 3, contrib.table, {
    keys: true,
    fg: 'green',
    label: 'Top Movers',
    columnWidth: [10, 10, 10]
  });

  const info = grid.set(9, 0, 3, 12, blessed.box, {
    label: 'Info',
    padding: 1,
    content: ''
  });

  table.setData({
    headers: ['Ticker', 'Price', '%'],
    data: movers.map(m => [m.ticker, m.currentPrice.toFixed(2), m.changePercent.toFixed(2)])
  });

  table.focus();

  async function updateChart(index: number) {
    const ticker = tickers[index];
    const chart = await storage.getChartData(ticker, '1D');
    const x = chart.map(p => new Date(p.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    const y = chart.map(p => p.price);
    line.setData([{ title: ticker, x, y }]);

    const mover = movers[index];
    info.setContent(
      `Ticker: ${mover.ticker}\nPrice: ${mover.currentPrice.toFixed(2)}\nChange: ${mover.changePercent.toFixed(2)}%`
    );
    screen.render();
  }

  updateChart(0);

  (table as any).rows.on('select', (_: unknown, index: number) => updateChart(index));

  screen.key(['q', 'C-c', 'escape'], () => process.exit(0));

  screen.render();
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
