# 📊 MARX TERMINAL

**Financial Bloomberg-style Terminal with Green Theme**

Marx Terminal is a unified financial platform that combines:
- **📈 TradeVisual**: Financial market data (stocks, trading metrics, ESG scores)
- **🌍 EntellectData**: Macro-economic indicators (World Bank, IMF)

## 🎯 Features

### 🏛️ Bloomberg Terminal Interface
- **Authentic Design**: Dark theme with green accent colors
- **Dense Information**: Ultra-compact Bloomberg-style layout
- **Real-time Updates**: WebSocket connections for live data
- **Professional Typography**: Roboto Mono font for terminal feel

### 📊 Financial Data (TradeVisual)
- Market data, price charts, volume analysis
- Technical indicators (RSI, Moving Averages)
- Corporate fundamentals (P&L, Balance Sheet, Cash Flow)
- Analyst coverage and target prices
- ESG scores and ratings
- Company information and profiles

### 🌍 Macro Economic Data (EntellectData) 
- World Bank economic indicators
- IMF statistical data
- GDP, inflation, unemployment trends
- Country-by-country comparisons
- Interactive macro charts

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. **Install Dependencies**
```bash
npm install
```

2. **Install Blueprint.js (Required)**
```bash
npm install @blueprintjs/core @blueprintjs/table @blueprintjs/icons @blueprintjs/datetime @blueprintjs/select normalize.css
```

3. **Start Development Server**
```bash
npm run dev
```

4. **Access Marx Terminal**
- **Financial Terminal**: http://localhost:5000/terminal  
- **Macro Dashboard**: http://localhost:5000/dashboard

## 🏗️ Architecture

```
Marx/
├── client/                 # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── terminal/   # Bloomberg-style components
│   │   │   ├── macro/      # Macro economic components  
│   │   │   └── ui/         # Reusable UI components
│   │   ├── pages/
│   │   │   ├── terminal.tsx    # Main Bloomberg terminal
│   │   │   ├── dashboard.tsx   # Macro dashboard
│   │   │   └── not-found.tsx
│   │   └── index.css       # Bloomberg green theme
│   └── index.html
├── server/                 # Express Backend
│   ├── storage.ts          # Unified data storage
│   ├── routes.ts           # API endpoints  
│   └── index.ts            # Server + WebSocket
├── shared/                 # TypeScript schemas
│   └── schema.ts           # Unified type definitions
└── attached_assets/        # CSV data sources
    ├── market_data_*.csv       # Financial data
    ├── corp_*.csv              # Corporate data
    ├── wb_indicators_*.csv     # World Bank data
    └── imf_indicators_*.csv    # IMF data
```

## 🎨 Design System

### Color Palette (Bloomberg Green)
- **Primary Green**: `#00e659` (Marx brand color)
- **Success Green**: `#00ff66` (Positive values)
- **Danger Red**: `#ff4757` (Negative values)  
- **Warning Yellow**: `#ffd633` (Neutral/alerts)
- **Info Blue**: `#3742fa` (Links/actions)
- **Real-time Cyan**: `#00d2d3` (Live data)

### Typography
- **Primary Font**: Roboto Mono (Bloomberg authentic)
- **Size**: 10px base (ultra-compact)
- **Line Height**: 1.1 (dense information)

## 📊 Data Sources

### Financial Data (CSV Files)
- `market_data_*.csv`: Stock prices, volumes, market cap
- `corp_trading_metrics_*.csv`: Technical indicators, volatility
- `corp_income_statement_*.csv`: Revenue, margins, EPS
- `corp_balance_sheet_*.csv`: Assets, liabilities, equity
- `corp_cashflow_*.csv`: Cash flows, capex, FCF
- `corp_valuation_data_*.csv`: P/E ratios, EV/EBITDA
- `corp_analyst_*.csv`: Target prices, ratings
- `corp_esg_*.csv`: ESG scores
- `corp_info_*.csv`: Company profiles

### Macro Economic Data (CSV Files)  
- `wb_indicators_*.csv`: World Bank economic indicators
- `imf_indicators_*.csv`: IMF statistical data

## 🔌 API Endpoints

### Financial APIs
- `GET /api/market/:ticker` - Market data for ticker
- `GET /api/chart/:ticker` - Price chart data
- `GET /api/technical/:ticker` - Technical indicators
- `GET /api/company/:ticker` - Company information
- `GET /api/analyst/:ticker` - Analyst coverage
- `GET /api/esg/:ticker` - ESG scores
- `GET /api/movers` - Top market movers

### Macro Economic APIs
- `GET /api/indicators` - Available indicators
- `GET /api/indicators/:id` - Indicator data
- `GET /api/indicators/:id/chart` - Chart data

### Combined APIs
- `GET /api/marx/dashboard` - Combined dashboard data
- `GET /api/marx/health` - System health check

## ⚡ WebSocket Events

### Real-time Updates
- `market_update`: Live market data every 10 seconds
- `ticker_data`: Individual ticker updates
- `chart_data`: Real-time chart updates

### Client Commands
```javascript
// Subscribe to ticker updates
ws.send(JSON.stringify({
  type: "subscribe_ticker",
  ticker: "AAPL"
}));

// Request chart data
ws.send(JSON.stringify({
  type: "get_chart_data", 
  ticker: "AAPL",
  period: "1D"
}));
```

## 🛠️ Development

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run check` - TypeScript type checking

### Tech Stack
- **Frontend**: React 18, TypeScript, Tailwind CSS
- **UI Components**: Radix UI, Blueprint.js
- **Charts**: Highcharts, ECharts
- **State Management**: TanStack React Query
- **Backend**: Express.js, Node.js
- **Real-time**: WebSockets
- **Database**: In-memory storage with CSV loading
- **Build Tool**: Vite

## 📝 TODO

- [ ] Complete macro data CSV parsing
- [ ] Add user authentication
- [ ] Implement data caching
- [ ] Add more chart types
- [ ] Mobile responsive design
- [ ] Export functionality
- [ ] Alert system
- [ ] Portfolio tracking

## 🤝 Contributing

This is a unified project combining:
- **TradeVisual**: Financial market data platform
- **EntellectData**: Macro-economic analysis platform

All existing functionality from both projects has been preserved and enhanced.

## 📄 License

MIT License - See LICENSE file for details

---

**Marx Terminal** - Professional Financial Analysis Platform
*Built with Bloomberg-style design and real-time data*
