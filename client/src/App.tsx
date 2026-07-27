import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { CompetitorProvider } from "./contexts/CompetitorContext";
import Dashboard from "./pages/Dashboard";
import TargetMarketPage from "./pages/TargetMarketPage";
import EventTypesPage from "./pages/EventTypesPage";
import ArtistLineupPage from "./pages/ArtistLineupPage";
import PeakHoursPage from "./pages/PeakHoursPage";
import TopSalesPage from "./pages/TopSalesPage";
import IntelligencePage from "./pages/IntelligencePage";
import ResearchLayout from "./components/ResearchLayout";

function Router() {
  return (
    <Switch>
      <Route path={"/"}>
        <ResearchLayout><Dashboard /></ResearchLayout>
      </Route>
      <Route path={"/target-market"}>
        <ResearchLayout><TargetMarketPage /></ResearchLayout>
      </Route>
      <Route path={"/event-types"}>
        <ResearchLayout><EventTypesPage /></ResearchLayout>
      </Route>
      <Route path={"/artist-lineup"}>
        <ResearchLayout><ArtistLineupPage /></ResearchLayout>
      </Route>
      <Route path={"/peak-hours"}>
        <ResearchLayout><PeakHoursPage /></ResearchLayout>
      </Route>
      <Route path={"/top-sales"}>
        <ResearchLayout><TopSalesPage /></ResearchLayout>
      </Route>
      <Route path={"/intelligence"}>
        <ResearchLayout><IntelligencePage /></ResearchLayout>
      </Route>
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="dark">
        <CompetitorProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </CompetitorProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
