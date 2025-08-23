// server/index.ts
import express from "express";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { WebSocketServer } from "ws";

// server/storage.ts
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
var MemStorage = class {
  // Financial data storage (TradeVisual)
  users;
  marketData;
  watchlist;
  analystData;
  valuationData;
  incomeStatements;
  balanceSheets;
  cashFlows;
  tradingMetrics;
  esgData;
  companies;
  // Macro economic data storage (EntellectData)
  indicators;
  indicatorData;
  chartData;
  dataLoaded = false;
  macroDataLoaded = false;
  constructor() {
    this.users = /* @__PURE__ */ new Map();
    this.marketData = /* @__PURE__ */ new Map();
    this.watchlist = /* @__PURE__ */ new Map();
    this.analystData = /* @__PURE__ */ new Map();
    this.valuationData = /* @__PURE__ */ new Map();
    this.incomeStatements = /* @__PURE__ */ new Map();
    this.balanceSheets = /* @__PURE__ */ new Map();
    this.cashFlows = /* @__PURE__ */ new Map();
    this.tradingMetrics = /* @__PURE__ */ new Map();
    this.esgData = /* @__PURE__ */ new Map();
    this.companies = /* @__PURE__ */ new Map();
    this.indicators = /* @__PURE__ */ new Map();
    this.indicatorData = /* @__PURE__ */ new Map();
    this.chartData = /* @__PURE__ */ new Map();
  }
  // ========= USER MANAGEMENT =========
  async getUser(id) {
    return this.users.get(id);
  }
  async getUserByUsername(username) {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }
  async createUser(insertUser) {
    const id = randomUUID();
    const user = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }
  // ========= FINANCIAL DATA LOADING (TradeVisual) =========
  async loadMarketDataFromCSV() {
    if (this.dataLoaded) return;
    try {
      await this.loadMarketData();
      await this.loadAnalystData();
      await this.loadValuationData();
      await this.loadIncomeStatements();
      await this.loadBalanceSheets();
      await this.loadCashFlows();
      await this.loadTradingMetrics();
      await this.loadESGData();
      await this.loadCompanyInfo();
      this.dataLoaded = true;
      console.log(`\u2705 Marx Terminal: Loaded complete financial data for ${this.marketData.size} tickers`);
    } catch (error) {
      console.error("\u274C Error loading financial CSV data:", error);
    }
  }
  async loadMarketData() {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "market_data_1755579821621.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const parts = line.split(",").map((part) => part.replace(/"/g, ""));
      if (parts.length < 13) continue;
      const marketDataPoint = {
        id: parseInt(parts[0]),
        ticker: parts[1],
        type: parts[2],
        openPrice: parts[3],
        highPrice: parts[4],
        lowPrice: parts[5],
        closePrice: parts[6],
        volume: parseInt(parts[7]),
        marketCap: parseInt(parts[8]),
        rendement: parts[9],
        volatilite: parts[10],
        timestamp: new Date(parts[11]),
        createdAt: new Date(parts[12])
      };
      if (!this.marketData.has(marketDataPoint.ticker)) {
        this.marketData.set(marketDataPoint.ticker, []);
      }
      this.marketData.get(marketDataPoint.ticker).push(marketDataPoint);
    }
    for (const [ticker, data] of Array.from(this.marketData.entries())) {
      data.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    }
  }
  async loadAnalystData() {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_analyst_1755579821616.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const parts = line.split(",").map((part) => part.replace(/"/g, ""));
      if (parts.length < 27) continue;
      const analyst = {
        ticker: parts[1],
        recommendationMean: parseFloat(parts[4]) || 0,
        recommendationKey: parts[5] || "N/A",
        targetHighPrice: parseFloat(parts[7]) || 0,
        targetLowPrice: parseFloat(parts[8]) || 0,
        targetMeanPrice: parseFloat(parts[9]) || 0,
        targetMedianPrice: parseFloat(parts[10]) || 0,
        numberOfAnalysts: parseInt(parts[6]) || 0,
        forwardPE: parseFloat(parts[14]) || 0,
        forwardEPS: parseFloat(parts[15]) || 0
      };
      this.analystData.set(analyst.ticker, analyst);
    }
  }
  async loadValuationData() {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_valuation_data_1755579821621.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const parts = line.split(",").map((part) => part.replace(/"/g, ""));
      if (parts.length < 25) continue;
      const valuation = {
        ticker: parts[1],
        marketCap: parseFloat(parts[4]) || 0,
        enterpriseValue: parseFloat(parts[5]) || 0,
        trailingPE: parseFloat(parts[8]) || 0,
        forwardPE: parseFloat(parts[9]) || 0,
        priceToBook: parseFloat(parts[11]) || 0,
        priceToSales: parseFloat(parts[12]) || 0,
        enterpriseToRevenue: parseFloat(parts[13]) || 0,
        enterpriseToEbitda: parseFloat(parts[14]) || 0,
        dividendRate: parseFloat(parts[15]) || 0,
        dividendYield: parseFloat(parts[16]) || 0,
        currentPrice: parseFloat(parts[19]) || 0
      };
      this.valuationData.set(valuation.ticker, valuation);
    }
  }
  async loadIncomeStatements() {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_income_statement_1755579821619.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const parts = line.split(",").map((part) => part.replace(/"/g, ""));
      if (parts.length < 13) continue;
      const income = {
        ticker: parts[1],
        periodEnding: parts[2],
        quarter: parts[3],
        totalRevenue: parseFloat(parts[4]) || 0,
        costOfRevenue: parseFloat(parts[5]) || 0,
        grossProfit: parseFloat(parts[6]) || 0,
        operatingIncome: parseFloat(parts[8]) || 0,
        netIncome: parseFloat(parts[9]) || 0,
        basicEPS: parseFloat(parts[10]) || 0,
        dilutedEPS: parseFloat(parts[11]) || 0,
        ebitda: parseFloat(parts[12]) || 0
      };
      if (!this.incomeStatements.has(income.ticker)) {
        this.incomeStatements.set(income.ticker, []);
      }
      this.incomeStatements.get(income.ticker).push(income);
    }
  }
  async loadBalanceSheets() {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_balance_sheet_1755579821617.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const parts = line.split(",").map((part) => part.replace(/"/g, ""));
      if (parts.length < 15) continue;
      const balance = {
        ticker: parts[1],
        periodEnding: parts[2],
        quarter: parts[3],
        totalAssets: parseFloat(parts[4]) || 0,
        totalCurrentAssets: parseFloat(parts[5]) || 0,
        cashAndEquivalents: parseFloat(parts[6]) || 0,
        totalLiabilities: parseFloat(parts[8]) || 0,
        longTermDebt: parseFloat(parts[10]) || 0,
        totalStockholderEquity: parseFloat(parts[11]) || 0
      };
      if (!this.balanceSheets.has(balance.ticker)) {
        this.balanceSheets.set(balance.ticker, []);
      }
      this.balanceSheets.get(balance.ticker).push(balance);
    }
  }
  async loadCashFlows() {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_cashflow_1755579821618.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const parts = line.split(",").map((part) => part.replace(/"/g, ""));
      if (parts.length < 12) continue;
      const cashFlow = {
        ticker: parts[1],
        periodEnding: parts[2],
        quarter: parts[3],
        operatingCashFlow: parseFloat(parts[4]) || 0,
        investingCashFlow: parseFloat(parts[5]) || 0,
        financingCashFlow: parseFloat(parts[6]) || 0,
        freeCashFlow: parseFloat(parts[7]) || 0,
        capitalExpenditure: parseFloat(parts[8]) || 0
      };
      if (!this.cashFlows.has(cashFlow.ticker)) {
        this.cashFlows.set(cashFlow.ticker, []);
      }
      this.cashFlows.get(cashFlow.ticker).push(cashFlow);
    }
  }
  async loadTradingMetrics() {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_trading_metrics_1755579821620.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const parts = line.split(",").map((part) => part.replace(/"/g, ""));
      if (parts.length < 28) continue;
      const metrics = {
        ticker: parts[1],
        date: parts[2],
        openPrice: parseFloat(parts[3]) || 0,
        highPrice: parseFloat(parts[4]) || 0,
        lowPrice: parseFloat(parts[5]) || 0,
        closePrice: parseFloat(parts[6]) || 0,
        volume: parseFloat(parts[8]) || 0,
        ma5: parseFloat(parts[10]) || 0,
        ma10: parseFloat(parts[11]) || 0,
        ma20: parseFloat(parts[12]) || 0,
        ma50: parseFloat(parts[13]) || 0,
        ma200: parseFloat(parts[14]) || 0,
        rsi14: parseFloat(parts[15]) || 0,
        volatility20d: parseFloat(parts[22]) || 0,
        high52w: parseFloat(parts[23]) || 0,
        low52w: parseFloat(parts[24]) || 0,
        dailyChange: parseFloat(parts[20]) || 0,
        dailyChangePct: parseFloat(parts[21]) || 0
      };
      if (!this.tradingMetrics.has(metrics.ticker)) {
        this.tradingMetrics.set(metrics.ticker, []);
      }
      this.tradingMetrics.get(metrics.ticker).push(metrics);
    }
  }
  async loadESGData() {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_esg_1755579821618.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const parts = line.split(",").map((part) => part.replace(/"/g, ""));
      if (parts.length < 32) continue;
      const esg = {
        ticker: parts[1],
        overallScore: parts[4] || "N/A",
        environmentalScore: parts[5] || "N/A",
        socialScore: parts[6] || "N/A",
        governanceScore: parts[7] || "N/A"
      };
      this.esgData.set(esg.ticker, esg);
    }
  }
  async loadCompanyInfo() {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_info_1755579821619.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const parts = line.split(",").map((part) => part.replace(/"/g, ""));
      if (parts.length < 19) continue;
      const company = {
        name: parts[2] || "N/A",
        sector: parts[6] || "N/A",
        industry: parts[5] || "N/A",
        employees: parts[10] || "N/A",
        founded: parts[11] || "N/A",
        peRatio: 0,
        divYield: 0,
        fiftyTwoWeekHigh: 0,
        fiftyTwoWeekLow: 0,
        summary: parts[3] || "",
        website: parts[4] || "",
        country: parts[7] || "",
        exchange: parts[13] || ""
      };
      this.companies.set(parts[1], company);
    }
  }
  // ========= MACRO DATA LOADING (EntellectData) =========
  async loadMacroDataFromCSV() {
    if (this.macroDataLoaded) return;
    try {
      await this.loadWorldBankIndicators();
      await this.loadIMFIndicators();
      this.macroDataLoaded = true;
      console.log(`\u2705 Marx Terminal: Loaded macro data for ${this.indicators.size} indicators`);
    } catch (error) {
      console.error("\u274C Error loading macro CSV data:", error);
    }
  }
  async loadWorldBankIndicators() {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "wb_indicators_1755568050921.csv");
    if (!fs.existsSync(csvPath)) return;
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    console.log("\u{1F4CA} Loading World Bank indicators...");
    this.parseMacroCsv(csvContent);
  }
  async loadIMFIndicators() {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "imf_indicators_1755568059444.csv");
    if (!fs.existsSync(csvPath)) return;
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    console.log("\u{1F3E6} Loading IMF indicators...");
    this.parseMacroCsv(csvContent);
  }
  // Robust CSV parse for macro series; builds indicator summaries and per-country series
  parseMacroCsv(csv) {
    const rows = [];
    let current = [];
    let field = "";
    let inQuotes = false;
    for (let i = 0; i < csv.length; i++) {
      const ch = csv[i];
      if (ch === '"') {
        if (inQuotes && csv[i + 1] === '"') {
          field += '"';
          i++;
          continue;
        }
        inQuotes = !inQuotes;
        continue;
      }
      if (ch === "," && !inQuotes) {
        current.push(field);
        field = "";
        continue;
      }
      if ((ch === "\n" || ch === "\r") && !inQuotes) {
        if (field.length > 0 || current.length > 0) {
          current.push(field);
          rows.push(current);
        }
        field = "";
        current = [];
        if (ch === "\r" && csv[i + 1] === "\n") i++;
        continue;
      }
      field += ch;
    }
    if (field.length > 0 || current.length > 0) {
      current.push(field);
      rows.push(current);
    }
    if (rows.length <= 1) return;
    const header = rows[0];
    const idx = (name) => header.indexOf(name);
    const iCountry = idx("country_name");
    const iIndId = idx("indicator_id");
    const iIndName = idx("indicator_name");
    const iYear = idx("year");
    const iValue = idx("value");
    if (iCountry < 0 || iIndId < 0 || iIndName < 0 || iYear < 0 || iValue < 0) return;
    for (let r = 1; r < rows.length; r++) {
      const parts = rows[r];
      if (!parts || parts.length <= iValue) continue;
      const indicatorId = parts[iIndId];
      const indicatorName = parts[iIndName];
      const country = parts[iCountry];
      const year = parseInt(parts[iYear]);
      const valStr = parts[iValue];
      const value = valStr === "" || valStr === "NULL" ? null : Number(valStr);
      if (!indicatorId || !country || !Number.isFinite(year)) continue;
      const existing = this.indicators.get(indicatorId) || {
        indicator_id: indicatorId,
        indicator_name: indicatorName || indicatorId,
        indicator_name_fr: indicatorName || indicatorId,
        countries: [],
        years: []
      };
      if (!existing.countries.includes(country)) existing.countries.push(country);
      if (!existing.years.includes(year)) existing.years.push(year);
      this.indicators.set(indicatorId, existing);
      const chart = this.chartData.get(indicatorId) || {
        indicator_id: indicatorId,
        indicator_name: indicatorName || indicatorId,
        data: {}
      };
      if (!chart.data[country]) chart.data[country] = {};
      chart.data[country][String(year)] = value;
      this.chartData.set(indicatorId, chart);
      const arr = this.indicatorData.get(indicatorId) || [];
      arr.push({
        id: `${indicatorId}-${country}-${year}`,
        country_iso3: "",
        country_name: country,
        indicator_id: indicatorId,
        indicator_name: indicatorName || indicatorId,
        indicator_name_fr: indicatorName || indicatorId,
        theme: null,
        year,
        value,
        unit: "",
        obs_status: "",
        decimal: 0,
        last_updated: ""
      });
      this.indicatorData.set(indicatorId, arr);
    }
  }
  // ========= FINANCIAL API METHODS =========
  async getMarketData(ticker) {
    await this.loadMarketDataFromCSV();
    const data = this.marketData.get(ticker);
    if (!data || data.length === 0) return void 0;
    const latest = data[data.length - 1];
    const previous = data.length > 1 ? data[data.length - 2] : latest;
    const currentPrice = parseFloat(latest.closePrice);
    const previousPrice = parseFloat(previous.closePrice);
    const change = currentPrice - previousPrice;
    const changePercent = change / previousPrice * 100;
    return {
      ticker: latest.ticker,
      currentPrice,
      change,
      changePercent,
      volume: latest.volume,
      marketCap: latest.marketCap,
      open: parseFloat(latest.openPrice),
      high: parseFloat(latest.highPrice),
      low: parseFloat(latest.lowPrice),
      timestamp: latest.timestamp.toISOString()
    };
  }
  async getChartData(ticker, period = "1D") {
    await this.loadMarketDataFromCSV();
    const data = this.marketData.get(ticker);
    if (!data) return [];
    const limit = Math.min(100, data.length);
    const recentData = data.slice(-limit);
    return recentData.map((point) => ({
      timestamp: point.timestamp.getTime(),
      price: parseFloat(point.closePrice),
      volume: point.volume
    }));
  }
  async getTechnicalIndicators(ticker) {
    await this.loadMarketDataFromCSV();
    const data = this.marketData.get(ticker);
    if (!data || data.length < 50) {
      return { ma5: 0, ma20: 0, ma50: 0, rsi: 50, volatility: 0 };
    }
    const prices = data.slice(-50).map((d) => parseFloat(d.closePrice));
    const ma5 = prices.slice(-5).reduce((a, b) => a + b, 0) / 5;
    const ma20 = prices.slice(-20).reduce((a, b) => a + b, 0) / 20;
    const ma50 = prices.reduce((a, b) => a + b, 0) / 50;
    const changes = prices.slice(1).map((price, i) => price - prices[i]);
    const gains = changes.filter((c) => c > 0);
    const losses = changes.filter((c) => c < 0).map((c) => Math.abs(c));
    const avgGain = gains.length > 0 ? gains.reduce((a, b) => a + b, 0) / gains.length : 0;
    const avgLoss = losses.length > 0 ? losses.reduce((a, b) => a + b, 0) / losses.length : 0;
    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    const rsi = 100 - 100 / (1 + rs);
    const returns = changes.map((c) => c / prices[0]);
    const avgReturn = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance = returns.reduce((a, b) => a + Math.pow(b - avgReturn, 2), 0) / returns.length;
    const volatility = Math.sqrt(variance) * 100;
    return { ma5, ma20, ma50, rsi, volatility };
  }
  async getCompanyInfo(ticker) {
    await this.loadMarketDataFromCSV();
    const company = this.companies.get(ticker);
    if (!company) return void 0;
    const valuation = this.valuationData.get(ticker);
    const metrics = this.tradingMetrics.get(ticker);
    const latestMetrics = metrics && metrics.length > 0 ? metrics[metrics.length - 1] : void 0;
    return {
      ...company,
      peRatio: valuation?.trailingPE || 0,
      divYield: valuation?.dividendYield || 0,
      fiftyTwoWeekHigh: latestMetrics?.high52w || 0,
      fiftyTwoWeekLow: latestMetrics?.low52w || 0
    };
  }
  async getAllTickers() {
    await this.loadMarketDataFromCSV();
    return Array.from(this.marketData.keys());
  }
  async getTopMovers() {
    await this.loadMarketDataFromCSV();
    const tickers = await this.getAllTickers();
    const movers = [];
    for (const ticker of tickers.slice(0, 10)) {
      const data = await this.getMarketData(ticker);
      if (data) movers.push(data);
    }
    return movers.sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));
  }
  async getWatchlist() {
    return Array.from(this.watchlist.values());
  }
  async addToWatchlist(item) {
    const id = randomUUID();
    const watchlistItem = {
      ...item,
      id,
      addedAt: /* @__PURE__ */ new Date()
    };
    this.watchlist.set(id, watchlistItem);
    return watchlistItem;
  }
  async removeFromWatchlist(ticker) {
    for (const [id, item] of Array.from(this.watchlist.entries())) {
      if (item.ticker === ticker) {
        this.watchlist.delete(id);
        break;
      }
    }
  }
  async getAnalystData(ticker) {
    await this.loadMarketDataFromCSV();
    return this.analystData.get(ticker);
  }
  async getValuationData(ticker) {
    await this.loadMarketDataFromCSV();
    return this.valuationData.get(ticker);
  }
  async getIncomeStatement(ticker) {
    await this.loadMarketDataFromCSV();
    return this.incomeStatements.get(ticker) || [];
  }
  async getBalanceSheet(ticker) {
    await this.loadMarketDataFromCSV();
    return this.balanceSheets.get(ticker) || [];
  }
  async getCashFlow(ticker) {
    await this.loadMarketDataFromCSV();
    return this.cashFlows.get(ticker) || [];
  }
  async getTradingMetrics(ticker) {
    await this.loadMarketDataFromCSV();
    return this.tradingMetrics.get(ticker) || [];
  }
  async getESGData(ticker) {
    await this.loadMarketDataFromCSV();
    return this.esgData.get(ticker);
  }
  async getAllCompanies() {
    await this.loadMarketDataFromCSV();
    const companies = [];
    for (const [ticker, company] of Array.from(this.companies.entries())) {
      const enhanced = await this.getCompanyInfo(ticker);
      if (enhanced) companies.push(enhanced);
    }
    return companies;
  }
  // ========= MACRO ECONOMIC API METHODS =========
  async getIndicators() {
    await this.loadMacroDataFromCSV();
    return Array.from(this.indicators.values());
  }
  async getIndicatorData(indicatorId) {
    await this.loadMacroDataFromCSV();
    return this.indicatorData.get(indicatorId) || [];
  }
  async getChartDataForIndicator(indicatorId) {
    await this.loadMacroDataFromCSV();
    return this.chartData.get(indicatorId);
  }
};
var storage = new MemStorage();

// server/routes.ts
import { Router } from "express";
var router = Router();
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
    const data = await storage.getChartData(ticker.toUpperCase(), period);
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
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
});
router.get("/marx/health", async (req, res) => {
  try {
    const [tickers, indicators] = await Promise.all([
      storage.getAllTickers(),
      storage.getIndicators()
    ]);
    res.json({
      status: "healthy",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      data: {
        financial_tickers: tickers.length,
        macro_indicators: indicators.length,
        version: "1.0.0"
      }
    });
  } catch (error) {
    res.status(500).json({
      status: "error",
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      error: error?.message || String(error)
    });
  }
});
var routes_default = router;

// server/index.ts
var app = express();
var PORT = process.env.PORT || 5e3;
app.use(express.json());
app.use(express.static("dist"));
app.use("/data", express.static("attached_assets"));
app.use(session({
  secret: process.env.SESSION_SECRET || "marx-terminal-secret-key",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === "production",
    maxAge: 24 * 60 * 60 * 1e3
    // 24 hours
  }
}));
app.use(passport.initialize());
app.use(passport.session());
passport.use(
  new LocalStrategy(async (username, password, done) => {
    try {
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return done(null, false, { message: "User not found" });
      }
      if (user.password !== password) {
        return done(null, false, { message: "Invalid password" });
      }
      return done(null, user);
    } catch (error) {
      return done(error);
    }
  })
);
passport.serializeUser((user, done) => {
  done(null, user.id);
});
passport.deserializeUser(async (id, done) => {
  try {
    const user = await storage.getUser(id);
    done(null, user);
  } catch (error) {
    done(error);
  }
});
app.use("/api", routes_default);
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    service: "Marx Terminal API",
    version: "1.0.0"
  });
});
app.post("/api/auth/login", passport.authenticate("local"), (req, res) => {
  res.json({
    success: true,
    user: {
      id: req.user.id,
      username: req.user.username
    }
  });
});
app.post("/api/auth/logout", (req, res) => {
  req.logout((err) => {
    if (err) {
      return res.status(500).json({ error: "Logout failed" });
    }
    res.json({ success: true });
  });
});
app.get("/api/auth/me", (req, res) => {
  if (req.isAuthenticated()) {
    res.json({
      user: {
        id: req.user.id,
        username: req.user.username
      }
    });
  } else {
    res.status(401).json({ error: "Not authenticated" });
  }
});
app.get("*", (req, res) => {
  res.sendFile("index.html", { root: "dist" });
});
var server = app.listen(PORT, () => {
  console.log(`\u{1F680} Marx Terminal Server running on port ${PORT}`);
  console.log(`\u{1F4CA} Financial Terminal: http://localhost:${PORT}/terminal`);
  console.log(`\u{1F30D} Macro Dashboard: http://localhost:${PORT}/dashboard`);
});
var wss = new WebSocketServer({ server });
wss.on("connection", (ws) => {
  console.log("\u{1F4E1} Marx Terminal: Client connected to WebSocket");
  ws.send(JSON.stringify({
    type: "welcome",
    message: "Connected to Marx Terminal",
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  }));
  const marketUpdateInterval = setInterval(async () => {
    try {
      const movers = await storage.getTopMovers();
      const update = {
        type: "market_update",
        data: movers.slice(0, 5),
        timestamp: (/* @__PURE__ */ new Date()).toISOString()
      };
      if (ws.readyState === ws.OPEN) {
        ws.send(JSON.stringify(update));
      }
    } catch (error) {
      console.error("Error sending market update:", error);
    }
  }, 1e4);
  ws.on("message", async (message) => {
    try {
      const data = JSON.parse(message);
      switch (data.type) {
        case "subscribe_ticker":
          const marketData = await storage.getMarketData(data.ticker);
          if (marketData) {
            ws.send(JSON.stringify({
              type: "ticker_data",
              ticker: data.ticker,
              data: marketData,
              timestamp: (/* @__PURE__ */ new Date()).toISOString()
            }));
          }
          break;
        case "get_chart_data":
          const chartData = await storage.getChartData(data.ticker, data.period || "1D");
          ws.send(JSON.stringify({
            type: "chart_data",
            ticker: data.ticker,
            period: data.period,
            data: chartData,
            timestamp: (/* @__PURE__ */ new Date()).toISOString()
          }));
          break;
        default:
          console.log("Unknown WebSocket message type:", data.type);
      }
    } catch (error) {
      console.error("Error handling WebSocket message:", error);
    }
  });
  ws.on("close", () => {
    console.log("\u{1F4E1} Marx Terminal: Client disconnected from WebSocket");
    clearInterval(marketUpdateInterval);
  });
  ws.on("error", (error) => {
    console.error("WebSocket error:", error);
    clearInterval(marketUpdateInterval);
  });
});
async function initializeData() {
  console.log("\u{1F4CA} Marx Terminal: Initializing data...");
  try {
    await storage.loadMarketDataFromCSV();
    await storage.loadMacroDataFromCSV();
    console.log("\u2705 Marx Terminal: Data initialization complete");
  } catch (error) {
    console.error("\u274C Marx Terminal: Data initialization failed:", error);
  }
}
initializeData();
process.on("SIGINT", () => {
  console.log("\n\u{1F6D1} Marx Terminal: Shutting down gracefully...");
  wss.clients.forEach((client) => {
    if (client.readyState === client.OPEN) {
      client.close();
    }
  });
  server.close(() => {
    console.log("\u2705 Marx Terminal: Server closed");
    process.exit(0);
  });
});
var index_default = app;
export {
  index_default as default
};
