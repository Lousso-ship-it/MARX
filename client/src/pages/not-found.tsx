import Layout from "@/components/layout";
import MarxHeader from "@/components/terminal/marx-header";

export default function NotFound() {
  return (
    <Layout header={<MarxHeader showSearch={false} showTimeframes={false} />}>
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl font-bold text-marx-green mb-4">404</div>
          <div className="text-xl text-terminal-text-dim mb-4">Page Not Found</div>
          <div className="text-sm text-terminal-text-muted mb-6">
            The financial data you're looking for doesn't exist in our terminal.
          </div>
          <div className="space-x-4">
            <button
              onClick={() => window.location.href = "/terminal"}
              className="px-4 py-2 bg-marx-green text-terminal-bg rounded font-bold hover:bg-marx-accent transition-colors"
            >
              Marx Terminal
            </button>
            <button
              onClick={() => window.location.href = "/dashboard"}
              className="px-4 py-2 bg-terminal-panel border border-terminal-border text-terminal-text rounded hover:bg-terminal-secondary transition-colors"
            >
              Dashboard
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
