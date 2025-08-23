import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, bigint, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === MARX UNIFIED SCHEMA ===
// Combines TradeVisual (financial data) + EntellectData (macro data)

// ========= USER MANAGEMENT =========
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// ========= FINANCIAL DATA (TradeVisual) =========
export const marketData = pgTable("market_data", {
  id: bigint("id", { mode: "number" }).primaryKey(),
  ticker: varchar("ticker", { length: 10 }).notNull(),
  type: varchar("type", { length: 20 }).notNull(),
  openPrice: decimal("open_price", { precision: 10, scale: 6 }).notNull(),
  highPrice: decimal("high_price", { precision: 10, scale: 6 }).notNull(),
  lowPrice: decimal("low_price", { precision: 10, scale: 6 }).notNull(),
  closePrice: decimal("close_price", { precision: 10, scale: 6 }).notNull(),
  volume: bigint("volume", { mode: "number" }).notNull(),
  marketCap: bigint("market_cap", { mode: "number" }).notNull(),
  rendement: decimal("rendement", { precision: 10, scale: 6 }).notNull(),
  volatilite: decimal("volatilite", { precision: 10, scale: 6 }).notNull(),
  timestamp: timestamp("timestamp").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  tickerIdx: index("ticker_idx").on(table.ticker),
  timestampIdx: index("timestamp_idx").on(table.timestamp),
}));

export const watchlistItems = pgTable("watchlist_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  ticker: varchar("ticker", { length: 10 }).notNull(),
  addedAt: timestamp("added_at").notNull().defaultNow(),
});

// ========= DRIZZLE SCHEMAS =========
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertMarketDataSchema = createInsertSchema(marketData).omit({
  id: true,
  createdAt: true,
});

export const insertWatchlistItemSchema = createInsertSchema(watchlistItems).pick({
  ticker: true,
});

// ========= DRIZZLE TYPES =========
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type MarketData = typeof marketData.$inferSelect;
export type InsertMarketData = z.infer<typeof insertMarketDataSchema>;
export type WatchlistItem = typeof watchlistItems.$inferSelect;
export type InsertWatchlistItem = z.infer<typeof insertWatchlistItemSchema>;

// ========= FINANCIAL API TYPES (TradeVisual) =========
export interface MarketDataResponse {
  ticker: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap: number;
  open: number;
  high: number;
  low: number;
  timestamp: string;
}

export interface ChartDataPoint {
  timestamp: number;
  price: number;
  volume: number;
}

export interface TechnicalIndicators {
  ma5: number;
  ma20: number;
  ma50: number;
  rsi: number;
  volatility: number;
}

export interface CompanyInfo {
  name: string;
  sector: string;
  industry: string;
  employees: string;
  founded: string;
  peRatio: number;
  divYield: number;
  fiftyTwoWeekHigh: number;
  fiftyTwoWeekLow: number;
  summary?: string;
  website?: string;
  country?: string;
  exchange?: string;
}

export interface AnalystData {
  ticker: string;
  recommendationMean: number;
  recommendationKey: string;
  targetHighPrice: number;
  targetLowPrice: number;
  targetMeanPrice: number;
  targetMedianPrice: number;
  numberOfAnalysts: number;
  forwardPE: number;
  forwardEPS: number;
}

export interface ValuationData {
  ticker: string;
  marketCap: number;
  enterpriseValue: number;
  trailingPE: number;
  forwardPE: number;
  priceToBook: number;
  priceToSales: number;
  enterpriseToRevenue: number;
  enterpriseToEbitda: number;
  dividendRate: number;
  dividendYield: number;
  currentPrice: number;
}

export interface IncomeStatement {
  ticker: string;
  periodEnding: string;
  quarter: string;
  totalRevenue: number;
  costOfRevenue: number;
  grossProfit: number;
  operatingIncome: number;
  netIncome: number;
  basicEPS: number;
  dilutedEPS: number;
  ebitda: number;
}

export interface BalanceSheet {
  ticker: string;
  periodEnding: string;
  quarter: string;
  totalAssets: number;
  totalCurrentAssets: number;
  cashAndEquivalents: number;
  totalLiabilities: number;
  longTermDebt: number;
  totalStockholderEquity: number;
}

export interface CashFlow {
  ticker: string;
  periodEnding: string;
  quarter: string;
  operatingCashFlow: number;
  investingCashFlow: number;
  financingCashFlow: number;
  freeCashFlow: number;
  capitalExpenditure: number;
}

export interface TradingMetrics {
  ticker: string;
  date: string;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  closePrice: number;
  volume: number;
  ma5: number;
  ma10: number;
  ma20: number;
  ma50: number;
  ma200: number;
  rsi14: number;
  volatility20d: number;
  high52w: number;
  low52w: number;
  dailyChange: number;
  dailyChangePct: number;
}

export interface ESGData {
  ticker: string;
  overallScore: string;
  environmentalScore: string;
  socialScore: string;
  governanceScore: string;
}

// ========= MACRO ECONOMIC TYPES (EntellectData) =========
export const indicatorDataSchema = z.object({
  id: z.string(),
  country_iso3: z.string(),
  country_name: z.string(),
  indicator_id: z.string(),
  indicator_name: z.string(),
  indicator_name_fr: z.string(),
  theme: z.string().nullable(),
  year: z.number(),
  value: z.number().nullable(),
  unit: z.string(),
  obs_status: z.string(),
  decimal: z.number(),
  last_updated: z.string(),
});

export const indicatorSummarySchema = z.object({
  indicator_id: z.string(),
  indicator_name: z.string(),
  indicator_name_fr: z.string(),
  countries: z.array(z.string()),
  years: z.array(z.number()),
});

export const chartDataSchema = z.object({
  indicator_id: z.string(),
  indicator_name: z.string(),
  data: z.record(z.string(), z.record(z.string(), z.number().nullable())), // country -> year -> value
});

export type IndicatorData = z.infer<typeof indicatorDataSchema>;
export type IndicatorSummary = z.infer<typeof indicatorSummarySchema>;
export type ChartData = z.infer<typeof chartDataSchema>;

// ========= MARX COMBINED TYPES =========
export interface MarxDashboardData {
  financial: {
    markets: MarketDataResponse[];
    movers: MarketDataResponse[];
    sectors: Record<string, number>;
  };
  macro: {
    indicators: IndicatorSummary[];
    featured: ChartData[];
    economic: {
      gdp: number;
      inflation: number;
      unemployment: number;
    };
  };
}

// Export everything for easy access
export * from "./schema";
