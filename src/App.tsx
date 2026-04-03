import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import Index from "./pages/Index";
import Onboarding from "./pages/Onboarding";
import TaxSummary from "./pages/TaxSummary";
import Filing from "./pages/Filing";
import ComplianceCenter from "./pages/ComplianceCenter";
import Refunds from "./pages/Refunds";
import AIAssistant from "./pages/AIAssistant";
import StatementAnalyzer from "./pages/StatementAnalyzer";
import KnowledgeHub from "./pages/KnowledgeHub";
import Dashboard from "./pages/Dashboard";
import IndividualDashboard from "./pages/dashboards/IndividualDashboard";
import SMEDashboard from "./pages/dashboards/SMEDashboard";
import CorporateDashboard from "./pages/dashboards/CorporateDashboard";
import FreelancerDashboard from "./pages/dashboards/FreelancerDashboard";
import Settings from "./pages/Settings";
import SignIn from "./pages/SignIn";
import ForgotPassword from "./pages/ForgotPassword";
import Profile from "./pages/Profile";
import Calculators from "./pages/Calculators";
import PITCalculator from "./pages/calculators/PITCalculator";
import CITCalculator from "./pages/calculators/CITCalculator";
import VATCalculator from "./pages/calculators/VATCalculator";
import ETRCalculator from "./pages/calculators/ETRCalculator";
import CGTCalculator from "./pages/calculators/CGTCalculator";
import NonResidentCalculator from "./pages/calculators/NonResidentCalculator";
import FreeZoneCalculator from "./pages/calculators/FreeZoneCalculator";
import DetailedPITCalculator from "./pages/DetailedPITCalculator";
import DetailedCITCalculator from "./pages/DetailedCITCalculator";
import DetailedVATCalculator from "./pages/DetailedVATCalculator";
import SavedCalculations from "./pages/SavedCalculations";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/signup" element={<Onboarding />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/individual" element={<IndividualDashboard />} />
          <Route path="/dashboard/sme" element={<SMEDashboard />} />
          <Route path="/dashboard/corporate" element={<CorporateDashboard />} />
          <Route path="/dashboard/freelancer" element={<FreelancerDashboard />} />
          <Route path="/tax-summary" element={<TaxSummary />} />
          <Route path="/ai-assistant" element={<AIAssistant />} />
          <Route path="/statement-analyzer" element={<StatementAnalyzer />} />
          <Route path="/knowledge-hub" element={<KnowledgeHub />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/calculators" element={<Calculators />} />
          <Route path="/calculators/pit" element={<PITCalculator />} />
          <Route path="/calculators/cit" element={<CITCalculator />} />
          <Route path="/calculators/vat" element={<VATCalculator />} />
          <Route path="/calculators/etr" element={<ETRCalculator />} />
          <Route path="/calculators/cgt" element={<CGTCalculator />} />
          <Route path="/calculators/non-resident" element={<NonResidentCalculator />} />
          <Route path="/calculators/free-zone" element={<FreeZoneCalculator />} />
          <Route path="/detailed-pit-calculator" element={<DetailedPITCalculator />} />
          <Route path="/detailed-cit-calculator" element={<DetailedCITCalculator />} />
          <Route path="/detailed-vat-calculator" element={<DetailedVATCalculator />} />
          <Route path="/saved-calculations" element={<SavedCalculations />} />
          <Route path="/filing" element={<Filing />} />
          <Route path="/compliance" element={<ComplianceCenter />} />
          <Route path="/refunds" element={<Refunds />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
