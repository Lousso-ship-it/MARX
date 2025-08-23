import { createContext, useContext, useState, ReactNode } from "react";

type SelectedTickerContextType = {
  ticker: string;
  setTicker: (t: string) => void;
  timeframe: '1D' | '1W' | '1M' | '3M' | '6M' | '1Y' | 'MAX';
  setTimeframe: (tf: SelectedTickerContextType['timeframe']) => void;
};

const SelectedTickerContext = createContext<SelectedTickerContextType | undefined>(undefined);

export function SelectedTickerProvider({ children }: { children: ReactNode }) {
  const [ticker, setTicker] = useState<string>("AAPL");
  const [timeframe, setTimeframe] = useState<SelectedTickerContextType['timeframe']>('1Y');
  return (
    <SelectedTickerContext.Provider value={{ ticker, setTicker, timeframe, setTimeframe }}>
      {children}
    </SelectedTickerContext.Provider>
  );
}

export function useSelectedTicker(): SelectedTickerContextType {
  const ctx = useContext(SelectedTickerContext);
  if (!ctx) throw new Error("useSelectedTicker must be used within SelectedTickerProvider");
  return ctx;
}


