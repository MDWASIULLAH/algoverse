import { Mastery } from "./features/mastery/Mastery";
import { MasteryStudio } from "./features/mastery/MasteryStudio";
import { Routes, Route, Navigate } from "react-router-dom";
import { Suspense, lazy } from "react";
import { Layout } from "./components/layout/Layout";
import { LoadingSpinner } from "./components/ui/LoadingSpinner";
import { useAuth } from "./hooks/useAuth";

// Lazy load pages
const Dashboard = lazy(() => import("./pages/Dashboard").then((m) => ({ default: m.Dashboard })));
const Projects = lazy(() => import("./pages/Projects").then((m) => ({ default: m.Projects })));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail").then((m) => ({ default: m.ProjectDetail })));
const CodeStudio = lazy(() => import("./pages/CodeStudio").then((m) => ({ default: m.CodeStudio })));
const Visualization = lazy(() => import("./pages/Visualization").then((m) => ({ default: m.Visualization })));
const Debugger = lazy(() => import("./pages/Debugger").then((m) => ({ default: m.Debugger })));
const Laboratory = lazy(() => import("./pages/Laboratory").then((m) => ({ default: m.Laboratory })));
const Mentor = lazy(() => import("./pages/Mentor").then((m) => ({ default: m.Mentor })));
const Practice = lazy(() => import("./pages/Practice").then((m) => ({ default: m.Practice })));
const Analytics = lazy(() => import("./pages/Analytics").then((m) => ({ default: m.Analytics })));
const Settings = lazy(() => import("./pages/Settings").then((m) => ({ default: m.Settings })));
const ProjectSettings = lazy(() => import("./pages/ProjectSettings").then((m) => ({ default: m.ProjectSettings })));

// Learning pages
const LearningDashboard = lazy(() => import("./pages/LearningDashboard").then((m) => ({ default: m.LearningDashboard })));
const PredictPage = lazy(() => import("./pages/PredictPage").then((m) => ({ default: m.PredictPage })));
const BugDetectivePage = lazy(() => import("./pages/BugDetectivePage").then((m) => ({ default: m.BugDetectivePage })));
const AlgorithmRacePage = lazy(() => import("./pages/AlgorithmRacePage").then((m) => ({ default: m.AlgorithmRacePage })));
const MemoryLabPage = lazy(() => import("./pages/MemoryLabPage").then((m) => ({ default: m.MemoryLabPage })));

const Signup = lazy(() => import("./pages/auth/Login/Signup").then(m => ({ default: m.Signup })));
const AccountLogin = lazy(() => import("./pages/auth/Login/AccountLogin").then(m => ({ default: m.AccountLogin })));
const Login = lazy(() => import("./pages/auth/Login/Login").then((m) => ({ default: m.Login })));
const Register = lazy(() => import("./pages/auth/Login/Signup").then((m) => ({ default: m.Signup })));
const ForgotPassword = lazy(() => import("./pages/auth/Login/Recovery").then((m) => ({ default: m.ForgotPassword })));
const ResetPassword = lazy(() => import("./pages/auth/Login/Recovery").then((m) => ({ default: m.ResetPassword })));
const AuthCallback = lazy(() => import("./pages/auth/Login/Recovery").then((m) => ({ default: m.AuthCallback })));

const NotFound = lazy(() => import("./pages/NotFound").then((m) => ({ default: m.NotFound })));

// Protected route wrapper
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

// Public route wrapper (redirect if authenticated)
function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

const PageSuspense = ({ children }: { children: React.ReactNode }) => (
  <Suspense fallback={
    <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  }>
    {children}
  </Suspense>
);

export function App() {
  return (
    <Routes>
      <Route path="/" element={<PageSuspense><Login /></PageSuspense>} />
      <Route path="/studio" element={<ProtectedRoute><MasteryStudio /></ProtectedRoute>} />
      <Route path="/mastery" element={<ProtectedRoute><Mastery /></ProtectedRoute>} />
      {/* Public routes */}
      <Route path="/login" element={<PageSuspense><Login /></PageSuspense>} />
      <Route path="/signup" element={<PublicRoute><PageSuspense><Signup /></PageSuspense></PublicRoute>} />
      <Route path="/account/login" element={<PublicRoute><PageSuspense><AccountLogin /></PageSuspense></PublicRoute>} />
      <Route path="/forgot-password" element={<PageSuspense><ForgotPassword /></PageSuspense>} />
      <Route path="/reset-password" element={<PageSuspense><ResetPassword /></PageSuspense>} />
      <Route path="/auth/callback" element={<PageSuspense><AuthCallback /></PageSuspense>} />
      <Route path="/auth/confirm" element={<PageSuspense><AuthCallback /></PageSuspense>} />
      <Route path="/account/register" element={<PublicRoute><PageSuspense><Register /></PageSuspense></PublicRoute>} />

      {/* Protected routes */}
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        
        <Route path="/dashboard" element={<PageSuspense><Dashboard /></PageSuspense>} />
        <Route path="/projects" element={<PageSuspense><Projects /></PageSuspense>} />
        <Route path="/projects/new" element={<PageSuspense><ProjectDetail /></PageSuspense>} />
        <Route path="/projects/:id" element={<PageSuspense><ProjectDetail /></PageSuspense>} />
        <Route path="/projects/:id/settings" element={<PageSuspense><ProjectSettings /></PageSuspense>} />
        <Route path="/studio/:projectId" element={<PageSuspense><CodeStudio /></PageSuspense>} />
        <Route path="/visualization/:runId" element={<PageSuspense><Visualization /></PageSuspense>} />
        <Route path="/debugger/:runId" element={<PageSuspense><Debugger /></PageSuspense>} />
        <Route path="/laboratory" element={<PageSuspense><Laboratory /></PageSuspense>} />
        <Route path="/mentor" element={<PageSuspense><Mentor /></PageSuspense>} />
        <Route path="/practice" element={<PageSuspense><Practice /></PageSuspense>} />
        <Route path="/analytics" element={<PageSuspense><Analytics /></PageSuspense>} />
        <Route path="/settings" element={<PageSuspense><Settings /></PageSuspense>} />

        {/* Learning routes */}
        <Route path="/learning" element={<PageSuspense><LearningDashboard /></PageSuspense>} />
        <Route path="/learning/predict" element={<PageSuspense><PredictPage /></PageSuspense>} />
        <Route path="/learning/bug-detective" element={<PageSuspense><BugDetectivePage /></PageSuspense>} />
        <Route path="/learning/algorithm-race" element={<PageSuspense><AlgorithmRacePage /></PageSuspense>} />
        <Route path="/learning/memory-lab" element={<PageSuspense><MemoryLabPage /></PageSuspense>} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<PageSuspense><NotFound /></PageSuspense>} />
    </Routes>
  );
}
