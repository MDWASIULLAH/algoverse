import { Outlet, NavLink, useLocation } from "react-router-dom";
import { Menu, X, ChevronDown, User, LogOut, Settings, Code, BarChart, Brain, Bug, FlaskConical, LayoutDashboard, Palette, Terminal, BookOpen, Zap, Database, Target } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@hooks/useAuth";
import { useTheme } from "@components/providers/ThemeProvider";
import { Button } from "@components/ui/Button";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Projects", href: "/projects", icon: Code },
  { name: "Laboratory", href: "/laboratory", icon: FlaskConical },
  { name: "Debugger", href: "/debugger", icon: Bug },
  { name: "Mentor", href: "/mentor", icon: Brain },
  { name: "Practice", href: "/practice", icon: Terminal },
  { name: "Analytics", href: "/analytics", icon: BarChart },
];

const learningNavigation = [
  { name: "Learning Dashboard", href: "/learning", icon: BookOpen },
  { name: "Predict Before Execute", href: "/learning/predict", icon: Target },
  { name: "Bug Detective", href: "/learning/bug-detective", icon: Bug },
  { name: "Algorithm Race", href: "/learning/algorithm-race", icon: Zap },
  { name: "Memory Lab", href: "/learning/memory-lab", icon: Database },
];

const settingsNavigation = [
  { name: "Settings", href: "/settings", icon: Settings },
];

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-bg-primary border-r border-border-primary transform transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label="Main navigation"
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-border-primary">
          <NavLink to="/dashboard" className="flex items-center gap-2 font-bold text-lg text-brand-primary">
            <Palette className="w-6 h-6" />
            <span>AlgoVerse</span>
          </NavLink>
          <button
            className="lg:hidden p-2 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-tertiary"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3" aria-label="Main">
          <ul className="space-y-1" role="list">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + "/");
              return (
                <li key={item.name}>
                  <NavLink
                    to={item.href}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-brand-primary-light text-brand-primary"
                        : "text-text-secondary hover:text-text-primary hover:bg-bg-tertiary"
                    }`}
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                    {item.name}
                  </NavLink>
                </li>
              );
            })}
          </ul>

          <li className="pt-4 mt-4 border-t border-border-primary">
            <p className="px-3 py-2 text-xs font-semibold text-text-tertiary uppercase tracking-wider">Learning</p>
            <ul className="space-y-1 mt-2">
              {learningNavigation.map((item) => {
                const isActive = location.pathname === item.href || location.pathname.startsWith(item.href + "/");
                return (
                  <li key={item.name}>
                    <NavLink
                      to={item.href}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-brand-primary-light text-brand-primary"
                          : "text-text-secondary hover:text-text-primary hover:bg-bg-tertiary"
                      }`}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setSidebarOpen(false)}
                    >
                      <item.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                      {item.name}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </li>
        </nav>

        <div className="p-4 border-t border-border-primary">
          <div className="flex items-center gap-3">
            <div className="relative">
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value as "light" | "dark" | "system")}
                className="appearance-none bg-bg-tertiary border border-border-primary rounded-md px-3 py-2 text-sm text-text-primary pr-8 focus:outline-none focus:ring-2 focus:ring-brand-primary"
              >
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">System</option>
              </select>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                <ChevronDown className="w-4 h-4 text-text-tertiary" />
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-30 h-16 bg-bg-primary/80 backdrop-blur-lg border-b border-border-primary">
          <div className="flex h-full items-center justify-between px-4 lg:px-6">
            <button
              className="lg:hidden p-2 rounded-md text-text-secondary hover:text-text-primary hover:bg-bg-tertiary"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              aria-expanded={sidebarOpen}
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex-1 lg:flex-none" />

            <div className="flex items-center gap-4">
              {/* Theme toggle quick */}
              <button
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-bg-tertiary transition-colors"
                aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              >
                {theme === "dark" ? (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                )}
              </button>

              {/* User menu */}
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-bg-tertiary transition-colors"
                  aria-expanded={userMenuOpen}
                  aria-haspopup="true"
                >
                  {user?.avatarUrl ? <img className="avatar avatar-sm object-cover" src={user.avatarUrl} alt="" referrerPolicy="no-referrer" /> : <div className="avatar avatar-sm bg-brand-primary-light text-brand-primary-dark">{user?.username?.charAt(0).toUpperCase() ?? "U"}</div>}
                  <span className="hidden sm:block text-sm font-medium text-text-primary">{user?.fullName || user?.username}</span>
                  <ChevronDown className="w-4 h-4 text-text-tertiary" />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-bg-primary border border-border-primary rounded-lg shadow-lg z-50 py-1 animate-fade-in">
                    <div className="px-3 py-2 border-b border-border-primary">
                      <p className="text-sm font-medium text-text-primary">{user?.fullName ?? user?.username}</p>
                      <p className="text-xs text-text-tertiary">{user?.email}</p>
                    </div>
                    <NavLink
                      to="/settings"
                      className="flex items-center gap-2 px-3 py-2 text-sm text-text-secondary hover:text-text-primary hover:bg-bg-tertiary"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </NavLink>
                    <button
                      onClick={() => logout()}
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm text-error-icon hover:bg-error-bg/10"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-4 lg:p-6" id="main-content" role="main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
