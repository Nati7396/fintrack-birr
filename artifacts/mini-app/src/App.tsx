import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import IncomePage from "@/pages/income";
import ExpensesPage from "@/pages/expenses";
import SavingsPage from "@/pages/savings";
import BudgetPage from "@/pages/budget";
import RecurringPage from "@/pages/recurring";
import HistoryPage from "@/pages/history";
import CategoriesPage from "@/pages/categories";
import MorePage from "@/pages/more";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/income" component={IncomePage} />
      <Route path="/expenses" component={ExpensesPage} />
      <Route path="/savings" component={SavingsPage} />
      <Route path="/budget" component={BudgetPage} />
      <Route path="/recurring" component={RecurringPage} />
      <Route path="/history" component={HistoryPage} />
      <Route path="/categories" component={CategoriesPage} />
      <Route path="/more" component={MorePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

// Telegram global types
declare global {
  interface Window {
    Telegram?: {
      WebApp?: any;
    };
  }
}

function App() {
  useEffect(() => {
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp;
      tg.ready();
      tg.expand();

      // Apply Telegram theme colors if available
      if (tg.themeParams) {
        const root = document.documentElement;
        if (tg.themeParams.bg_color) root.style.setProperty('--tg-bg', tg.themeParams.bg_color);
        if (tg.themeParams.text_color) root.style.setProperty('--tg-text', tg.themeParams.text_color);
        // Blend with app theme if needed, or just let Telegram define base colors
        if (tg.colorScheme === 'dark') {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
      }
    }
  }, []);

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
