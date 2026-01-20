import { useEffect, useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import History from "@/pages/history";
import Profile from "@/pages/profile";
import Onboarding from "@/components/onboarding";
import Layout from "@/components/layout";
import { getUserData } from "@/lib/storage";
import { UserData } from "@/lib/types";
import { WaterProvider } from "@/lib/context";

function Router() {
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [userData, setUserData] = useState<UserData | null>(null);

  useEffect(() => {
    const data = getUserData();
    if (data) {
      setUserData(data);
      setShowOnboarding(false);
    }
  }, []);

  if (showOnboarding) {
    return (
      <Onboarding 
        onComplete={(data) => {
          setUserData(data);
          setShowOnboarding(false);
        }} 
      />
    );
  }

  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/history" component={History} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <WaterProvider>
        <Router />
        <Toaster />
      </WaterProvider>
    </QueryClientProvider>
  );
}

export default App;
