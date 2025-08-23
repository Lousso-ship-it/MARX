import type { IndicatorSummary, ChartData } from "@shared/schema";

export type MacroSeriesPoint = { year: number; value: number | null };
export type MacroIndicator = {
  indicator_id: string;
  indicator_name: string;
  source: "WB" | "IMF";
  countries: string[];
};

// Use server API instead of client-side CSV parsing
export async function getIndicatorsIndex(): Promise<MacroIndicator[]> {
  try {
    const response = await fetch('/api/indicators');
    if (!response.ok) throw new Error('Failed to fetch indicators');
    const data: IndicatorSummary[] = await response.json();
    
    return data.map(ind => ({
      indicator_id: ind.indicator_id,
      indicator_name: ind.indicator_name,
      source: "WB" as const, // We'll enhance this later
      countries: ind.countries,
    }));
  } catch (error) {
    console.error('Error loading indicators:', error);
    return [];
  }
}

export async function getIndicatorSeries(indicatorId: string): Promise<Record<string, MacroSeriesPoint[]>> {
  try {
    const response = await fetch(`/api/indicators/${indicatorId}/chart`);
    if (!response.ok) throw new Error(`Failed to fetch data for ${indicatorId}`);
    const chartData: ChartData = await response.json();
    
    // Convert server format to client format
    const result: Record<string, MacroSeriesPoint[]> = {};
    for (const [country, yearData] of Object.entries(chartData.data)) {
      result[country] = Object.entries(yearData)
        .map(([year, value]) => ({ year: parseInt(year), value }))
        .sort((a, b) => a.year - b.year);
    }
    return result;
  } catch (error) {
    console.error(`Error loading series for ${indicatorId}:`, error);
    return {};
  }
}


