import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { SpeedInsights } from "@vercel/speed-insights/react";
import Index from "./pages/Index";
import { PromptTemplates } from "./pages/PromptTemplates";
import { PromptBuilder } from "./pages/PromptBuilder";
import PracticeQuiz from "./pages/PracticeQuiz";
import FAQ from "./pages/FAQ";
import RatingsAnalytics from "./pages/RatingsAnalytics";
import HowToUse from "./pages/HowToUse";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/prompt-templates" element={<PromptTemplates />} />
            <Route path="/prompt-builder" element={<PromptBuilder />} />
            <Route path="/practice/:quizId" element={<PracticeQuiz />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/ratings-analytics" element={<RatingsAnalytics />} />
            <Route path="/how-to-use" element={<HowToUse />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<Terms />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
        <SpeedInsights />
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
