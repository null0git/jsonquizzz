import { lazy, Suspense, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { ThemeProvider } from "@/context/ThemeContext";
import { RouteErrorBoundary } from "@/components/RouteErrorBoundary";
import { RouteFallback } from "@/components/RouteFallback";
import { prefetchTopRoutes } from "@/lib/prefetch";

// Home stays eager — it's the LCP for first-time visitors and we want zero
// chunk fetch on the critical path.
import Index from "./pages/Index";

// Every other route is lazy. Each becomes its own chunk so the initial
// bundle no longer ships the admin panel, AI kit, learn pages, etc. to
// users who land on "/".
const PromptTemplates = lazy(() =>
  import("./pages/PromptTemplates").then((m) => ({ default: m.PromptTemplates })),
);
const PromptBuilder = lazy(() =>
  import("./pages/PromptBuilder").then((m) => ({ default: m.PromptBuilder })),
);
const PracticeQuiz = lazy(() => import("./pages/PracticeQuiz"));
const FAQ = lazy(() => import("./pages/FAQ"));
const RatingsAnalytics = lazy(() => import("./pages/RatingsAnalytics"));
const HowToUse = lazy(() => import("./pages/HowToUse"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const Terms = lazy(() => import("./pages/Terms"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AiQuizKitPage = lazy(() => import("./pages/AiQuizKitPage"));
const About = lazy(() => import("./pages/About"));

// Admin bundle — kept fully isolated from the public app.
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminLayout = lazy(() => import("./pages/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminCourses = lazy(() => import("./pages/admin/AdminCourses"));
const AdminCourseEditor = lazy(() => import("./pages/admin/AdminCourseEditor"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminPromptGenerator = lazy(() => import("./pages/admin/AdminPromptGenerator"));
const AdminAiSpec = lazy(() => import("./pages/admin/AdminAiSpec"));
const AdminAbout = lazy(() => import("./pages/admin/AdminAbout"));
const AdminAndroidApp = lazy(() => import("./pages/admin/AdminAndroidApp"));

// Single QueryClient instance with conservative defaults that work well for
// a mostly-static content app backed by Supabase.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

const App = () => {
  useEffect(() => { prefetchTopRoutes(); }, []);
  return (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <RouteErrorBoundary>
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/prompt-templates" element={<PromptTemplates />} />
                  <Route path="/prompt-builder" element={<PromptBuilder />} />
                  <Route path="/practice/:quizId" element={<PracticeQuiz />} />
                  <Route path="/embed/:quizId" element={<PracticeQuiz embedded />} />
                  <Route path="/faq" element={<FAQ />} />
                  <Route path="/ratings-analytics" element={<RatingsAnalytics />} />
                  <Route path="/how-to-use" element={<HowToUse />} />
                  <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/ai-quiz-kit" element={<AiQuizKitPage />} />
                  <Route path="/forrealbro" element={<AdminLogin />} />
                  <Route path="/forrealbro" element={<AdminLayout />}>
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="courses" element={<AdminCourses />} />
                    <Route path="courses/:id" element={<AdminCourseEditor />} />
                    <Route path="prompt" element={<AdminPromptGenerator />} />
                    <Route path="ai-spec" element={<AdminAiSpec />} />
                    <Route path="about" element={<AdminAbout />} />
                    <Route path="android-app" element={<AdminAndroidApp />} />
                    <Route path="settings" element={<AdminSettings />} />
                  </Route>
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </RouteErrorBoundary>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </HelmetProvider>
  );
};

export default App;
