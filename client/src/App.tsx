import { Route, Switch } from "wouter";
import Terminal from "@/pages/terminal";
import Dashboard from "@/pages/dashboard";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";

export default function App() {
  return (
    <div className="min-h-screen bg-terminal-bg">
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/terminal" component={Terminal} />
        <Route path="/dashboard" component={Dashboard} />
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}
