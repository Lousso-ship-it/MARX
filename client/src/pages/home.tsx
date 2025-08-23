import Layout from "@/components/layout";
import KasperHeader from "@/components/terminal/kasper-header";
import Heatmap from "@/components/heatmap";
import PerformanceTable from "@/components/performance-table";

export default function Home() {
  return (
    <Layout header={<KasperHeader showSearch={false} showTimeframes={false} />}>
      <div className="flex flex-col h-full">
        <div className="flex-1 p-4">
          <Heatmap />
        </div>
        <div className="flex-1 overflow-auto p-4">
          <PerformanceTable />
        </div>
      </div>
    </Layout>
  );
}
