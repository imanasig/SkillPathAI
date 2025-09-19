import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { useAuth } from "@/hooks/useAuth";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

// Pages
import Home from "@/pages/Home";
import Dashboard from "@/pages/Dashboard";
import CareerExplorer from "@/pages/CareerExplorer";
import Onboarding from "@/pages/Onboarding";
import ResumeBuilder from "@/pages/ResumeBuilder";
import MockInterview from "@/pages/MockInterview";
import NotFound from "@/pages/not-found";

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/dashboard">
            {user ? <Dashboard /> : <Home />}
          </Route>
          <Route path="/careers" component={CareerExplorer} />
          <Route path="/onboarding">
            {user ? <Onboarding /> : <Home />}
          </Route>
          <Route path="/roadmap">
            {user ? <Dashboard /> : <Home />}
          </Route>
          <Route path="/resume">
            {user ? <ResumeBuilder /> : <Home />}
          </Route>
          <Route path="/interviews">
            {user ? <MockInterview /> : <Home />}
          </Route>
          <Route path="/profile">
            {user ? <Onboarding /> : <Home />}
          </Route>
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <AppContent />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
