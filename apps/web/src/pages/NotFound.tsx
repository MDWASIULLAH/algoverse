import { Link } from "react-router-dom";
import { Home, Search, RotateCcw } from "lucide-react";
import { Button } from "@components/ui/Button";

export function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4 text-center">
      <div className="space-y-6 max-w-md">
        <div className="text-9xl font-bold text-brand-primary/20">404</div>
        <h1 className="text-3xl font-bold text-text-primary">Page not found</h1>
        <p className="text-text-secondary">
          Sorry, we couldn&apos;t find the page you&apos;re looking for. It might have been moved or doesn&apos;t exist.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button variant="primary" asChild>
            <Link to="/dashboard">
              <Home className="w-4 h-4 mr-2" />
              Go to Dashboard
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link to="/projects">
              <Search className="w-4 h-4 mr-2" />
              Browse Projects
            </Link>
          </Button>
        </div>
        <Button variant="ghost" onClick={() => window.history.back()} className="mt-4">
          <RotateCcw className="w-4 h-4 mr-2" />
          Go back
        </Button>
      </div>
    </div>
  );
}

