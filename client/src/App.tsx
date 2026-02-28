import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Loader2 } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import { AppLayout } from "@/components/layout/AppLayout";
import { AuthPage } from "@/pages/AuthPage";
import { Explore } from "@/pages/Explore";
import { Commissions } from "@/pages/Commissions";
import { Profile } from "@/pages/Profile";
import { Search } from "@/pages/Search";
import { Terms } from "@/pages/Terms";
import NotFound from "@/pages/not-found";
import { LanguageProvider } from "@/lib/i18n";
import { AuthPromptProvider } from "@/contexts/auth-prompt";
import { OnboardingModal } from "@/components/OnboardingModal";
import { useState, useEffect } from "react";

function isNewUser(user: any): boolean {
  if (!user) return false;
  return !user.bio && !user.headerImageUrl;
}

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  return (
    <AppLayout>
      <Component />
    </AppLayout>
  );
}

function GuestRoute({ component: Component }: { component: React.ComponentType }) {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AppLayout>
      <Component />
    </AppLayout>
  );
}

function OnboardingGate({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [onboardingDone, setOnboardingDone] = useState(false);

  if (isLoading || !isAuthenticated || onboardingDone) return <>{children}</>;
  if (!user) return <>{children}</>;
  if (!isNewUser(user)) return <>{children}</>;

  return (
    <>
      {children}
      <OnboardingModal user={user} onComplete={() => setOnboardingDone(true)} />
    </>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/login">
        {isAuthenticated ? <Redirect to="/" /> : <AuthPage />}
      </Route>
      
      <Route path="/">
        <GuestRoute component={Explore} />
      </Route>
      
      <Route path="/commissions">
        <ProtectedRoute component={Commissions} />
      </Route>

      <Route path="/profile">
        <ProtectedRoute component={Profile} />
      </Route>

      <Route path="/search">
        <GuestRoute component={Search} />
      </Route>

      <Route path="/terms">
        <GuestRoute component={Terms} />
      </Route>

      <Route>
        {isAuthenticated ? (
          <AppLayout><NotFound /></AppLayout>
        ) : (
          <AppLayout><NotFound /></AppLayout>
        )}
      </Route>
    </Switch>
  );
}

function AppWithAuth() {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AuthPromptProvider isAuthenticated={isAuthenticated}>
      <OnboardingGate>
        <Router />
      </OnboardingGate>
    </AuthPromptProvider>
  );
}

function App() {
  return (
    <LanguageProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <AppWithAuth />
        </TooltipProvider>
      </QueryClientProvider>
    </LanguageProvider>
  );
}

export default App;
