import { Route, Switch } from "wouter";
import Terminal from "@/pages/terminal";
import Explorer from "@/pages/explorer";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";

export default function App() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/terminal" component={Terminal} />
      <Route path="/explorer" component={Explorer} />
      <Route component={NotFound} />
    </Switch>
  );
}
