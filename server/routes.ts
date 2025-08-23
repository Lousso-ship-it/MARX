import { Router } from "express";
import { storage } from "./storage";

const router = Router();

// ========= FINANCIAL ROUTES (TradeVisual) =========

// Market data endpoints
router.get("/market/:ticker", async (req, res) => {
  try {
    const { ticker } = req.params;
    const data = await storage.getMarketData(ticker.toUpperCase());
    
    if (!data) {
      return res.status(404).json({ error: "Ticker not found" });
    }
    
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch market data" });
  }
});

router.get("/chart/:ticker", async (req, res) => {
  try {
    const { ticker } = req.params;
    const { period = "1D" } = req.query;
    const data = await storage.getChartData(ticker.toUpperCase(), period as string);
    
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch chart data" });
  }
});

router.get("/technical/:ticker", async (req, res) => {
  try {
    const { ticker } = req.params;
    const data = await storage.getTechnicalIndicators(ticker.toUpperCase());
    
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch technical indicators" });
  }
});

router.get("/company/:ticker", async (req, res) => {
  try {
    const { ticker } = req.params;
    const data = await storage.getCompanyInfo(ticker.toUpperCase());
    
    if (!data) {
      return res.status(404).json({ error: "Company not found" });
    }
    
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch company info" });
  }
});

router.get("/tickers", async (req, res) => {
  try {
    const tickers = await storage.getAllTickers();
    res.json(tickers);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch tickers" });
  }
});

router.get("/movers", async (req, res) => {
  try {
    const movers = await storage.getTopMovers();
    res.json(movers);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch top movers" });
  }
});

// Enhanced financial data endpoints
router.get("/analyst/:ticker", async (req, res) => {
  try {
    const { ticker } = req.params;
    const data = await storage.getAnalystData(ticker.toUpperCase());
    
    if (!data) {
      return res.status(404).json({ error: "Analyst data not found" });
    }
    
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch analyst data" });
  }
});

router.get("/valuation/:ticker", async (req, res) => {
  try {
    const { ticker } = req.params;
    const data = await storage.getValuationData(ticker.toUpperCase());
    
    if (!data) {
      return res.status(404).json({ error: "Valuation data not found" });
    }
    
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch valuation data" });
  }
});

router.get("/income/:ticker", async (req, res) => {
  try {
    const { ticker } = req.params;
    const data = await storage.getIncomeStatement(ticker.toUpperCase());
    
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch income statement" });
  }
});

router.get("/balance/:ticker", async (req, res) => {
  try {
    const { ticker } = req.params;
    const data = await storage.getBalanceSheet(ticker.toUpperCase());
    
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch balance sheet" });
  }
});

router.get("/cashflow/:ticker", async (req, res) => {
  try {
    const { ticker } = req.params;
    const data = await storage.getCashFlow(ticker.toUpperCase());
    
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch cash flow" });
  }
});

router.get("/trading/:ticker", async (req, res) => {
  try {
    const { ticker } = req.params;
    const data = await storage.getTradingMetrics(ticker.toUpperCase());
    
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch trading metrics" });
  }
});

router.get("/esg/:ticker", async (req, res) => {
  try {
    const { ticker } = req.params;
    const data = await storage.getESGData(ticker.toUpperCase());
    
    if (!data) {
      return res.status(404).json({ error: "ESG data not found" });
    }
    
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch ESG data" });
  }
});

router.get("/companies", async (req, res) => {
  try {
    const companies = await storage.getAllCompanies();
    res.json(companies);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch companies" });
  }
});

// Watchlist endpoints
router.get("/watchlist", async (req, res) => {
  try {
    const watchlist = await storage.getWatchlist();
    res.json(watchlist);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch watchlist" });
  }
});

router.post("/watchlist", async (req, res) => {
  try {
    const { ticker } = req.body;
    
    if (!ticker) {
      return res.status(400).json({ error: "Ticker is required" });
    }
    
    const item = await storage.addToWatchlist({ ticker: ticker.toUpperCase() });
    res.json(item);
  } catch (error) {
    res.status(500).json({ error: "Failed to add to watchlist" });
  }
});

router.delete("/watchlist/:ticker", async (req, res) => {
  try {
    const { ticker } = req.params;
    await storage.removeFromWatchlist(ticker.toUpperCase());
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to remove from watchlist" });
  }
});

// ========= MACRO ECONOMIC ROUTES (EntellectData) =========

// Indicators endpoints
router.get("/indicators", async (req, res) => {
  try {
    const indicators = await storage.getIndicators();
    res.json(indicators);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch indicators" });
  }
});

router.get("/indicators/:indicatorId", async (req, res) => {
  try {
    const { indicatorId } = req.params;
    const data = await storage.getIndicatorData(indicatorId);
    
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch indicator data" });
  }
});

router.get("/indicators/:indicatorId/chart", async (req, res) => {
  try {
    const { indicatorId } = req.params;
    const data = await storage.getChartDataForIndicator(indicatorId);
    
    if (!data) {
      return res.status(404).json({ error: "Chart data not found" });
    }
    
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch chart data" });
  }
});

// ========= COMBINED MARX ROUTES =========

// Marx dashboard data (combines financial + macro)
router.get("/marx/dashboard", async (req, res) => {
  try {
    const [markets, movers, indicators] = await Promise.all([
      storage.getTopMovers(),
      storage.getTopMovers(),
      storage.getIndicators()
    ]);
    
    const dashboardData = {
      financial: {
        markets: markets.slice(0, 5),
        movers: movers.slice(0, 10),
        sectors: {
          "Technology": 2.4,
          "Healthcare": 1.8,
          "Finance": -0.3,
          "Energy": 3.2,
          "Consumer": 1.1
        }
      },
      macro: {
        indicators: indicators.slice(0, 10),
        featured: [],
        economic: {
          gdp: 2.5,
          inflation: 4.1,
          unemployment: 3.7
        }
      }
    };
    
    res.json(dashboardData);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
});

// Marx health check
router.get("/marx/health", async (req, res) => {
  try {
    const [tickers, indicators] = await Promise.all([
      storage.getAllTickers(),
      storage.getIndicators()
    ]);
    
    res.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      data: {
        financial_tickers: tickers.length,
        macro_indicators: indicators.length,
        version: "1.0.0"
      }
    });
  } catch (error: any) {
    res.status(500).json({
      status: "error",
      timestamp: new Date().toISOString(),
      error: error?.message || String(error)
    });
  }
});

export default router;
