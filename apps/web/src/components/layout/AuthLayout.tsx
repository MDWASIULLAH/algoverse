import { Outlet, Link, useLocation } from "react-router-dom";
import { Palette } from "lucide-react";
import { useTheme } from "@components/providers/ThemeProvider";

export function AuthLayout() {
  const { theme, setTheme } = useTheme();
  const location = useLocation();

  return (
    <div className="min-h-screen bg-bg-primary flex flex-col">
      <header className="h-16 bg-bg-primary/80 backdrop-blur-lg border-b border-border-primary">
        <div className="max-w-7xl mx-auto px-4 h-full flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg text-brand-primary">
            <Palette className="w-6 h-6" />
            <span>AlgoVerse</span>
          </Link>
          <div className="flex items-center gap-4">
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as "light" | "dark" | "system")}
              className="appearance-none bg-bg-tertiary border border-border-primary rounded-md px-3 py-2 text-sm text-text-primary pr-8 focus:outline-none focus:ring-2 focus:ring-brand-primary"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </main>

      <footer className="py-6 border-t border-border-primary">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-text-tertiary">
          <p>© 2024 AlgoVerse. Making algorithms visible, understandable, and learnable.</p>
        </div>
      </footer>
    </div>
  );
}

