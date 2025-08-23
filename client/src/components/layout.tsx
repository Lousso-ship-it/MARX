import { ReactNode } from "react";
import clsx from "clsx";

interface LayoutProps {
  children: ReactNode;
  header?: ReactNode;
  className?: string;
}

export default function Layout({ header, children, className }: LayoutProps) {
  return (
    <div className={clsx(
      "h-screen w-screen bg-terminal-bg text-terminal-text font-bloomberg overflow-hidden flex flex-col",
      className
    )}>
      {header}
      <div className="flex-1 flex flex-col min-h-0">
        {children}
      </div>
    </div>
  );
}
