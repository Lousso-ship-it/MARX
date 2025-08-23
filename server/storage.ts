import { type User, type InsertUser, type MarketData, type InsertMarketData, type WatchlistItem, type InsertWatchlistItem, type MarketDataResponse, type ChartDataPoint, type TechnicalIndicators, type CompanyInfo, type AnalystData, type ValuationData, type IncomeStatement, type BalanceSheet, type CashFlow, type TradingMetrics, type ESGData, type IndicatorData, type IndicatorSummary, type ChartData } from "@shared/schema";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Financial data methods (TradeVisual)
  getMarketData(ticker: string): Promise<MarketDataResponse | undefined>;
  getChartData(ticker: string, period: string): Promise<ChartDataPoint[]>;
  getTechnicalIndicators(ticker: string): Promise<TechnicalIndicators>;
  getCompanyInfo(ticker: string): Promise<CompanyInfo | undefined>;
  getAllTickers(): Promise<string[]>;
  getTopMovers(): Promise<MarketDataResponse[]>;
  
  // Watchlist methods
  getWatchlist(): Promise<WatchlistItem[]>;
  addToWatchlist(item: InsertWatchlistItem): Promise<WatchlistItem>;
  removeFromWatchlist(ticker: string): Promise<void>;
  
  // Enhanced financial data methods
  getAnalystData(ticker: string): Promise<AnalystData | undefined>;
  getValuationData(ticker: string): Promise<ValuationData | undefined>;
  getIncomeStatement(ticker: string): Promise<IncomeStatement[]>;
  getBalanceSheet(ticker: string): Promise<BalanceSheet[]>;
  getCashFlow(ticker: string): Promise<CashFlow[]>;
  getTradingMetrics(ticker: string): Promise<TradingMetrics[]>;
  getESGData(ticker: string): Promise<ESGData | undefined>;
  getAllCompanies(): Promise<CompanyInfo[]>;
  
  // Macro economic data methods (EntellectData)
  getIndicators(): Promise<IndicatorSummary[]>;
  getIndicatorData(indicatorId: string): Promise<IndicatorData[]>;
  getChartDataForIndicator(indicatorId: string): Promise<ChartData | undefined>;
  
  // Initialize data
  loadMarketDataFromCSV(): Promise<void>;
  loadMacroDataFromCSV(): Promise<void>;
}

export class MemStorage implements IStorage {
  // Financial data storage (TradeVisual)
  private users: Map<string, User>;
  private marketData: Map<string, MarketData[]>;
  private watchlist: Map<string, WatchlistItem>;
  private analystData: Map<string, AnalystData>;
  private valuationData: Map<string, ValuationData>;
  private incomeStatements: Map<string, IncomeStatement[]>;
  private balanceSheets: Map<string, BalanceSheet[]>;
  private cashFlows: Map<string, CashFlow[]>;
  private tradingMetrics: Map<string, TradingMetrics[]>;
  private esgData: Map<string, ESGData>;
  private companies: Map<string, CompanyInfo>;
  
  // Macro economic data storage (EntellectData)
  private indicators: Map<string, IndicatorSummary>;
  private indicatorData: Map<string, IndicatorData[]>;
  private chartData: Map<string, ChartData>;
  
  private dataLoaded: boolean = false;
  private macroDataLoaded: boolean = false;

  constructor() {
    // Initialize financial data stores
    this.users = new Map();
    this.marketData = new Map();
    this.watchlist = new Map();
    this.analystData = new Map();
    this.valuationData = new Map();
    this.incomeStatements = new Map();
    this.balanceSheets = new Map();
    this.cashFlows = new Map();
    this.tradingMetrics = new Map();
    this.esgData = new Map();
    this.companies = new Map();
    
    // Initialize macro data stores
    this.indicators = new Map();
    this.indicatorData = new Map();
    this.chartData = new Map();
  }

  // ========= USER MANAGEMENT =========
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // ========= FINANCIAL DATA LOADING (TradeVisual) =========
  async loadMarketDataFromCSV(): Promise<void> {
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
      console.log(`✅ Marx Terminal: Loaded complete financial data for ${this.marketData.size} tickers`);
    } catch (error) {
      console.error("❌ Error loading financial CSV data:", error);
    }
  }

  private async loadMarketData(): Promise<void> {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "market_data_1755579821621.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parts = line.split(",").map(part => part.replace(/"/g, ""));
      if (parts.length < 13) continue;
      
      const marketDataPoint: MarketData = {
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
        createdAt: new Date(parts[12]),
      };
      
      if (!this.marketData.has(marketDataPoint.ticker)) {
        this.marketData.set(marketDataPoint.ticker, []);
      }
      this.marketData.get(marketDataPoint.ticker)!.push(marketDataPoint);
    }
    
    for (const [ticker, data] of Array.from(this.marketData.entries())) {
      data.sort((a: MarketData, b: MarketData) => a.timestamp.getTime() - b.timestamp.getTime());
    }
  }

  private async loadAnalystData(): Promise<void> {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_analyst_1755579821616.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parts = line.split(",").map(part => part.replace(/"/g, ""));
      if (parts.length < 27) continue;
      
      const analyst: AnalystData = {
        ticker: parts[1],
        recommendationMean: parseFloat(parts[4]) || 0,
        recommendationKey: parts[5] || "N/A",
        targetHighPrice: parseFloat(parts[7]) || 0,
        targetLowPrice: parseFloat(parts[8]) || 0,
        targetMeanPrice: parseFloat(parts[9]) || 0,
        targetMedianPrice: parseFloat(parts[10]) || 0,
        numberOfAnalysts: parseInt(parts[6]) || 0,
        forwardPE: parseFloat(parts[14]) || 0,
        forwardEPS: parseFloat(parts[15]) || 0,
      };
      
      this.analystData.set(analyst.ticker, analyst);
    }
  }

  private async loadValuationData(): Promise<void> {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_valuation_data_1755579821621.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parts = line.split(",").map(part => part.replace(/"/g, ""));
      if (parts.length < 25) continue;
      
      const valuation: ValuationData = {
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
        currentPrice: parseFloat(parts[19]) || 0,
      };
      
      this.valuationData.set(valuation.ticker, valuation);
    }
  }

  private async loadIncomeStatements(): Promise<void> {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_income_statement_1755579821619.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parts = line.split(",").map(part => part.replace(/"/g, ""));
      if (parts.length < 13) continue;
      
      const income: IncomeStatement = {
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
        ebitda: parseFloat(parts[12]) || 0,
      };
      
      if (!this.incomeStatements.has(income.ticker)) {
        this.incomeStatements.set(income.ticker, []);
      }
      this.incomeStatements.get(income.ticker)!.push(income);
    }
  }

  private async loadBalanceSheets(): Promise<void> {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_balance_sheet_1755579821617.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parts = line.split(",").map(part => part.replace(/"/g, ""));
      if (parts.length < 15) continue;
      
      const balance: BalanceSheet = {
        ticker: parts[1],
        periodEnding: parts[2],
        quarter: parts[3],
        totalAssets: parseFloat(parts[4]) || 0,
        totalCurrentAssets: parseFloat(parts[5]) || 0,
        cashAndEquivalents: parseFloat(parts[6]) || 0,
        totalLiabilities: parseFloat(parts[8]) || 0,
        longTermDebt: parseFloat(parts[10]) || 0,
        totalStockholderEquity: parseFloat(parts[11]) || 0,
      };
      
      if (!this.balanceSheets.has(balance.ticker)) {
        this.balanceSheets.set(balance.ticker, []);
      }
      this.balanceSheets.get(balance.ticker)!.push(balance);
    }
  }

  private async loadCashFlows(): Promise<void> {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_cashflow_1755579821618.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parts = line.split(",").map(part => part.replace(/"/g, ""));
      if (parts.length < 12) continue;
      
      const cashFlow: CashFlow = {
        ticker: parts[1],
        periodEnding: parts[2],
        quarter: parts[3],
        operatingCashFlow: parseFloat(parts[4]) || 0,
        investingCashFlow: parseFloat(parts[5]) || 0,
        financingCashFlow: parseFloat(parts[6]) || 0,
        freeCashFlow: parseFloat(parts[7]) || 0,
        capitalExpenditure: parseFloat(parts[8]) || 0,
      };
      
      if (!this.cashFlows.has(cashFlow.ticker)) {
        this.cashFlows.set(cashFlow.ticker, []);
      }
      this.cashFlows.get(cashFlow.ticker)!.push(cashFlow);
    }
  }

  private async loadTradingMetrics(): Promise<void> {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_trading_metrics_1755579821620.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parts = line.split(",").map(part => part.replace(/"/g, ""));
      if (parts.length < 28) continue;
      
      const metrics: TradingMetrics = {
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
        dailyChangePct: parseFloat(parts[21]) || 0,
      };
      
      if (!this.tradingMetrics.has(metrics.ticker)) {
        this.tradingMetrics.set(metrics.ticker, []);
      }
      this.tradingMetrics.get(metrics.ticker)!.push(metrics);
    }
  }

  private async loadESGData(): Promise<void> {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_esg_1755579821618.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parts = line.split(",").map(part => part.replace(/"/g, ""));
      if (parts.length < 32) continue;
      
      const esg: ESGData = {
        ticker: parts[1],
        overallScore: parts[4] || "N/A",
        environmentalScore: parts[5] || "N/A",
        socialScore: parts[6] || "N/A",
        governanceScore: parts[7] || "N/A",
      };
      
      this.esgData.set(esg.ticker, esg);
    }
  }

  private async loadCompanyInfo(): Promise<void> {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "corp_info_1755579821619.csv");
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    const lines = csvContent.split("\n");
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parts = line.split(",").map(part => part.replace(/"/g, ""));
      if (parts.length < 19) continue;
      
      const company: CompanyInfo = {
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
        exchange: parts[13] || "",
      };
      
      this.companies.set(parts[1], company);
    }
  }

  // ========= MACRO DATA LOADING (EntellectData) =========
  async loadMacroDataFromCSV(): Promise<void> {
    if (this.macroDataLoaded) return;

    try {
      await this.loadWorldBankIndicators();
      await this.loadIMFIndicators();
      
      this.macroDataLoaded = true;
      console.log(`✅ Marx Terminal: Loaded macro data for ${this.indicators.size} indicators`);
    } catch (error) {
      console.error("❌ Error loading macro CSV data:", error);
    }
  }

  private async loadWorldBankIndicators(): Promise<void> {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "wb_indicators_1755568050921.csv");
    if (!fs.existsSync(csvPath)) return;
    
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    console.log("📊 Loading World Bank indicators...");
    this.parseMacroCsv(csvContent);
  }

  private async loadIMFIndicators(): Promise<void> {
    const csvPath = path.resolve(process.cwd(), "attached_assets", "imf_indicators_1755568059444.csv");
    if (!fs.existsSync(csvPath)) return;
    
    const csvContent = fs.readFileSync(csvPath, "utf-8");
    console.log("🏦 Loading IMF indicators...");
    this.parseMacroCsv(csvContent);
  }

  // Robust CSV parse for macro series; builds indicator summaries and per-country series
  private parseMacroCsv(csv: string) {
    const rows: string[][] = [];
    let current: string[] = [];
    let field = '';
    let inQuotes = false;
    for (let i = 0; i < csv.length; i++) {
      const ch = csv[i];
      if (ch === '"') {
        if (inQuotes && csv[i + 1] === '"') { field += '"'; i++; continue; }
        inQuotes = !inQuotes; continue;
      }
      if (ch === ',' && !inQuotes) { current.push(field); field = ''; continue; }
      if ((ch === '\n' || ch === '\r') && !inQuotes) {
        if (field.length > 0 || current.length > 0) { current.push(field); rows.push(current); }
        field = ''; current = [];
        if (ch === '\r' && csv[i + 1] === '\n') i++;
        continue;
      }
      field += ch;
    }
    if (field.length > 0 || current.length > 0) { current.push(field); rows.push(current); }
    if (rows.length <= 1) return;

    const header = rows[0];
    const idx = (name: string) => header.indexOf(name);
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
      const value = valStr === '' || valStr === 'NULL' ? null : Number(valStr);
      if (!indicatorId || !country || !Number.isFinite(year)) continue;

      // Update indicator summary
      const existing = this.indicators.get(indicatorId) || {
        indicator_id: indicatorId,
        indicator_name: indicatorName || indicatorId,
        indicator_name_fr: indicatorName || indicatorId,
        countries: [] as string[],
        years: [] as number[],
      } as IndicatorSummary;
      if (!existing.countries.includes(country)) existing.countries.push(country);
      if (!existing.years.includes(year)) existing.years.push(year);
      this.indicators.set(indicatorId, existing);

      // Update chart data map
      const chart = this.chartData.get(indicatorId) || {
        indicator_id: indicatorId,
        indicator_name: indicatorName || indicatorId,
        data: {},
      } as ChartData;
      if (!chart.data[country]) chart.data[country] = {};
      chart.data[country][String(year)] = value;
      this.chartData.set(indicatorId, chart);

      // Raw rows if needed
      const arr = this.indicatorData.get(indicatorId) || [];
      arr.push({
        id: `${indicatorId}-${country}-${year}`,
        country_iso3: '',
        country_name: country,
        indicator_id: indicatorId,
        indicator_name: indicatorName || indicatorId,
        indicator_name_fr: indicatorName || indicatorId,
        theme: null,
        year,
        value,
        unit: '',
        obs_status: '',
        decimal: 0,
        last_updated: '',
      });
      this.indicatorData.set(indicatorId, arr);
    }
  }

  // ========= FINANCIAL API METHODS =========
  async getMarketData(ticker: string): Promise<MarketDataResponse | undefined> {
    await this.loadMarketDataFromCSV();
    
    const data = this.marketData.get(ticker);
    if (!data || data.length === 0) return undefined;
    
    const latest = data[data.length - 1];
    const previous = data.length > 1 ? data[data.length - 2] : latest;
    
    const currentPrice = parseFloat(latest.closePrice);
    const previousPrice = parseFloat(previous.closePrice);
    const change = currentPrice - previousPrice;
    const changePercent = (change / previousPrice) * 100;
    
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
      timestamp: latest.timestamp.toISOString(),
    };
  }

  async getChartData(ticker: string, period: string = "1D"): Promise<ChartDataPoint[]> {
    await this.loadMarketDataFromCSV();
    
    const data = this.marketData.get(ticker);
    if (!data) return [];
    
    const limit = Math.min(100, data.length);
    const recentData = data.slice(-limit);
    
    return recentData.map(point => ({
      timestamp: point.timestamp.getTime(),
      price: parseFloat(point.closePrice),
      volume: point.volume,
    }));
  }

  async getTechnicalIndicators(ticker: string): Promise<TechnicalIndicators> {
    await this.loadMarketDataFromCSV();
    
    const data = this.marketData.get(ticker);
    if (!data || data.length < 50) {
      return { ma5: 0, ma20: 0, ma50: 0, rsi: 50, volatility: 0 };
    }
    
    const prices = data.slice(-50).map(d => parseFloat(d.closePrice));
    
    const ma5 = prices.slice(-5).reduce((a, b) => a + b, 0) / 5;
    const ma20 = prices.slice(-20).reduce((a, b) => a + b, 0) / 20;
    const ma50 = prices.reduce((a, b) => a + b, 0) / 50;
    
    const changes = prices.slice(1).map((price, i) => price - prices[i]);
    const gains = changes.filter(c => c > 0);
    const losses = changes.filter(c => c < 0).map(c => Math.abs(c));
    const avgGain = gains.length > 0 ? gains.reduce((a, b) => a + b, 0) / gains.length : 0;
    const avgLoss = losses.length > 0 ? losses.reduce((a, b) => a + b, 0) / losses.length : 0;
    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    const rsi = 100 - (100 / (1 + rs));
    
    const returns = changes.map(c => c / prices[0]);
    const avgReturn = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance = returns.reduce((a, b) => a + Math.pow(b - avgReturn, 2), 0) / returns.length;
    const volatility = Math.sqrt(variance) * 100;
    
    return { ma5, ma20, ma50, rsi, volatility };
  }

  async getCompanyInfo(ticker: string): Promise<CompanyInfo | undefined> {
    await this.loadMarketDataFromCSV();
    const company = this.companies.get(ticker);
    if (!company) return undefined;
    
    const valuation = this.valuationData.get(ticker);
    const metrics = this.tradingMetrics.get(ticker);
    const latestMetrics = metrics && metrics.length > 0 ? metrics[metrics.length - 1] : undefined;
    
    return {
      ...company,
      peRatio: valuation?.trailingPE || 0,
      divYield: valuation?.dividendYield || 0,
      fiftyTwoWeekHigh: latestMetrics?.high52w || 0,
      fiftyTwoWeekLow: latestMetrics?.low52w || 0,
    };
  }

  async getAllTickers(): Promise<string[]> {
    await this.loadMarketDataFromCSV();
    return Array.from(this.marketData.keys());
  }

  async getTopMovers(): Promise<MarketDataResponse[]> {
    await this.loadMarketDataFromCSV();
    
    const tickers = await this.getAllTickers();
    const movers: MarketDataResponse[] = [];
    
    for (const ticker of tickers.slice(0, 10)) {
      const data = await this.getMarketData(ticker);
      if (data) movers.push(data);
    }
    
    return movers.sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));
  }

  async getWatchlist(): Promise<WatchlistItem[]> {
    return Array.from(this.watchlist.values());
  }

  async addToWatchlist(item: InsertWatchlistItem): Promise<WatchlistItem> {
    const id = randomUUID();
    const watchlistItem: WatchlistItem = {
      ...item,
      id,
      addedAt: new Date(),
    };
    this.watchlist.set(id, watchlistItem);
    return watchlistItem;
  }

  async removeFromWatchlist(ticker: string): Promise<void> {
    for (const [id, item] of Array.from(this.watchlist.entries())) {
      if (item.ticker === ticker) {
        this.watchlist.delete(id);
        break;
      }
    }
  }

  async getAnalystData(ticker: string): Promise<AnalystData | undefined> {
    await this.loadMarketDataFromCSV();
    return this.analystData.get(ticker);
  }

  async getValuationData(ticker: string): Promise<ValuationData | undefined> {
    await this.loadMarketDataFromCSV();
    return this.valuationData.get(ticker);
  }

  async getIncomeStatement(ticker: string): Promise<IncomeStatement[]> {
    await this.loadMarketDataFromCSV();
    return this.incomeStatements.get(ticker) || [];
  }

  async getBalanceSheet(ticker: string): Promise<BalanceSheet[]> {
    await this.loadMarketDataFromCSV();
    return this.balanceSheets.get(ticker) || [];
  }

  async getCashFlow(ticker: string): Promise<CashFlow[]> {
    await this.loadMarketDataFromCSV();
    return this.cashFlows.get(ticker) || [];
  }

  async getTradingMetrics(ticker: string): Promise<TradingMetrics[]> {
    await this.loadMarketDataFromCSV();
    return this.tradingMetrics.get(ticker) || [];
  }

  async getESGData(ticker: string): Promise<ESGData | undefined> {
    await this.loadMarketDataFromCSV();
    return this.esgData.get(ticker);
  }

  async getAllCompanies(): Promise<CompanyInfo[]> {
    await this.loadMarketDataFromCSV();
    const companies: CompanyInfo[] = [];
    for (const [ticker, company] of Array.from(this.companies.entries())) {
      const enhanced = await this.getCompanyInfo(ticker);
      if (enhanced) companies.push(enhanced);
    }
    return companies;
  }

  // ========= MACRO ECONOMIC API METHODS =========
  async getIndicators(): Promise<IndicatorSummary[]> {
    await this.loadMacroDataFromCSV();
    return Array.from(this.indicators.values());
  }

  async getIndicatorData(indicatorId: string): Promise<IndicatorData[]> {
    await this.loadMacroDataFromCSV();
    return this.indicatorData.get(indicatorId) || [];
  }

  async getChartDataForIndicator(indicatorId: string): Promise<ChartData | undefined> {
    await this.loadMacroDataFromCSV();
    return this.chartData.get(indicatorId);
  }
}

export const storage = new MemStorage();
