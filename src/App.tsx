import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { ThemeProvider } from "@/context/ThemeContext";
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
import Learn from "./pages/Learn";
import CourseDetail from "./pages/CourseDetail";
import LessonView from "./pages/LessonView";
import AiQuizKitPage from "./pages/AiQuizKitPage";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminCourses from "./pages/admin/AdminCourses";
import AdminCourseEditor from "./pages/admin/AdminCourseEditor";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminPromptGenerator from "./pages/admin/AdminPromptGenerator";
import AdminAiSpec from "./pages/admin/AdminAiSpec";

const queryClient = new QueryClient();

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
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
              <Route path="/learn" element={<Learn />} />
              <Route path="/learn/:slug" element={<CourseDetail />} />
              <Route path="/learn/:slug/lesson/:lessonId" element={<LessonView />} />
              <Route path="/ai-quiz-kit" element={<AiQuizKitPage />} />
              <Route path="/forrealbro" element={<AdminLogin />} />
              <Route path="/forrealbro" element={<AdminLayout />}>
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="courses" element={<AdminCourses />} />
                <Route path="courses/:id" element={<AdminCourseEditor />} />
                <Route path="prompt" element={<AdminPromptGenerator />} />
                <Route path="ai-spec" element={<AdminAiSpec />} />
                <Route path="settings" element={<AdminSettings />} />
              </Route>
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
