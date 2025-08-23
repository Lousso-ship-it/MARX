import { useEffect } from "react";
import Layout from "@/components/layout";
import KasperHeader from "@/components/terminal/kasper-header";
import MarxWatchlist from "@/components/terminal/marx-watchlist";
import MainChart from "@/components/terminal/main-chart";
import MetricsPanel from "@/components/terminal/metrics-panel";
import MarxDataTables from "@/components/terminal/marx-data-tables";

export default function Terminal() {
  useEffect(() => {
    document.title = "KASPER TERMINAL - Financial Bloomberg";
  }, []);

  return (
    <Layout header={<KasperHeader />} className="p-2">
      <div className="flex-1 flex min-h-0 gap-2">
        <div className="w-60 min-w-60">
          <MarxWatchlist />
        </div>
        <div className="flex-1 flex flex-col min-w-0">
          <MainChart />
        </div>
        <div className="w-56 min-w-56">
          <MetricsPanel />
        </div>
      </div>
      <div className="mt-2">
        <MarxDataTables />
      </div>
    </Layout>
  );
}
