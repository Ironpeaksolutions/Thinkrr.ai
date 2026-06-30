import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Layout } from "@/components/layout";
import Dashboard from "@/pages/dashboard";
import Agents from "@/pages/agents";
import AgentNew from "@/pages/agent-new";
import AgentDetail from "@/pages/agent-detail";
import PhoneNumbers from "@/pages/phone-numbers";
import PhoneNumberDetail from "@/pages/phone-number-detail";
import Calls from "@/pages/calls";
import CallDetail from "@/pages/call-detail";
import Embed from "@/pages/embed";
import Settings from "@/pages/settings";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/agents/new" component={AgentNew} />
        <Route path="/agents/:id" component={AgentDetail} />
        <Route path="/agents" component={Agents} />
        <Route path="/phone-numbers/:id" component={PhoneNumberDetail} />
        <Route path="/phone-numbers" component={PhoneNumbers} />
        <Route path="/calls/:id" component={CallDetail} />
        <Route path="/calls" component={Calls} />
        <Route path="/embed" component={Embed} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
