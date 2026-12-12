import { useState, useCallback } from "react";
import { clsx } from "clsx";
import { Search, Filter, X, ChevronRight, ChevronLeft } from "lucide-react";
import { Problem, PracticeFilters, Difficulty, ProblemStatus } from "./types";
import { useProblems, usePracticeActions } from "./hooks/useProblems";
import { ProblemList } from "./ProblemList";
import { ProblemDetail } from "./ProblemDetail";
import { Card } from "@components/ui/Card";
import { Button } from "@components/ui/Button";
import { Input } from "@components/ui/Input";
import { Select } from "@components/ui/Select";
import { ScrollArea } from "@components/ui/ScrollArea";

interface ProblemArenaProps {
  className?: string;
  initialFilters?: Partial<PracticeFilters>;
}

export function ProblemArena({ className, initialFilters }: ProblemArenaProps) {
  const {
    filteredProblems,
    isLoading,
    error,
    getTopics,
    getTags,
    getDifficulties,
    getStatuses,
  } = useProblems();
  
  const { setFilters, resetFilters, setCurrentProblem, applyFilters } = usePracticeActions();
  const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const topics = getTopics();
  const tags = getTags();
  const difficulties = getDifficulties();
  const statuses = getStatuses();

  const handleProblemSelect = useCallback(
    (problem: Problem) => {
      setSelectedProblem(problem);
      setCurrentProblem(problem);
      setSidebarOpen(true);
    },
    [setCurrentProblem]
  );

  const handleFilterChange = useCallback(
    (filters: Partial<PracticeFilters>) => {
      setFilters(filters);
      applyFilters();
    },
    [setFilters, applyFilters]
  );

  const hasActiveFilters = 
    initialFilters?.search ||
    initialFilters?.difficulties?.length ||
    initialFilters?.topics?.length ||
    initialFilters?.statuses?.length ||
    initialFilters?.tags?.length;

  return (
    <div className={clsx("flex h-full bg-bg-primary", className)}>
      <aside className={clsx(
        "flex flex-col border-r border-editor-border bg-bg-primary transition-all duration-200",
        sidebarOpen ? "w-80 lg:w-96" : "w-0 overflow-hidden"
      )}>
        <div className="flex h-16 items-center justify-between px-4 border-b border-editor-border">
          <h2 className="text-lg font-semibold text-text-primary">Problems</h2>
          <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden">
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="p-3 border-b border-editor-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary" />
              <input
                type="text"
                placeholder="Search problems..."
                value={initialFilters?.search || ""}
                onChange={(e) => handleFilterChange({ search: e.target.value })}
                className="w-full pl-10 pr-4 py-2 text-sm bg-bg-secondary border border-editor-border rounded-lg text-text-primary placeholder-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent"
              />
            </div>
          </div>

          <div className="p-3 border-b border-editor-border flex items-center gap-2">
            <Button
              variant={showFilters ? "primary" : "outline"}
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="flex-1"
            >
              <Filter className="w-4 h-4 mr-1" />
              Filters
            </Button>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={() => { resetFilters(); applyFilters(); }}>
                <X className="w-3 h-3" />
              </Button>
            )}
          </div>

          {showFilters && (
            <div className="p-3 border-b border-editor-border space-y-4 max-h-[300px] overflow-y-auto">
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-2">Difficulty</label>
                <div className="flex flex-wrap gap-1">
                  {difficulties.map((d) => (
                    <Button
                      key={d}
                      variant={initialFilters?.difficulties?.includes(d as Difficulty) ? "primary" : "outline"}
                      size="sm"
                      onClick={() => {
                        const current = initialFilters?.difficulties || [];
                        const updated = current.includes(d as Difficulty)
                          ? current.filter((x) => x !== d)
                          : [...current, d as Difficulty];
                        handleFilterChange({ difficulties: updated });
                      }}
                    >
                      {d.charAt(0).toUpperCase() + d.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-2">Topics</label>
                <div className="flex flex-wrap gap-1 max-h-40 overflow-y-auto">
                  {topics.map((t) => (
                    <Button
                      key={t}
                      variant={initialFilters?.topics?.includes(t) ? "primary" : "outline"}
                      size="sm"
                      onClick={() => {
                        const current = initialFilters?.topics || [];
                        const updated = current.includes(t)
                          ? current.filter((x) => x !== t)
                          : [...current, t];
                        handleFilterChange({ topics: updated });
                      }}
                    >
                      {t}
                    </Button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-text-secondary mb-2">Status</label>
                <div className="flex flex-wrap gap-1">
                  {statuses.map((s) => (
                    <Button
                      key={s}
                      variant={initialFilters?.statuses?.includes(s as ProblemStatus) ? "primary" : "outline"}
                      size="sm"
                      onClick={() => {
                        const current = initialFilters?.statuses || [];
                        const updated = current.includes(s as ProblemStatus)
                          ? current.filter((x) => x !== s)
                          : [...current, s as ProblemStatus];
                        handleFilterChange({ statuses: updated });
                      }}
                    >
                      {s.charAt(0).toUpperCase() + s.slice(1)}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex-1 overflow-hidden">
            {isLoading ? (
              <div className="flex h-full items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-primary" />
              </div>
            ) : error ? (
              <div className="flex h-full items-center justify-center p-4 text-center text-error-text">
                <p>Error: {error}</p>
              </div>
            ) : filteredProblems.length === 0 ? (
              <div className="flex h-full items-center justify-center p-4 text-center text-text-tertiary">
                <p>No problems found matching your filters.</p>
              </div>
            ) : (
              <ProblemList
                problems={filteredProblems}
                selectedProblem={selectedProblem}
                onProblemSelect={handleProblemSelect}
              />
            )}
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex h-16 items-center justify-between px-4 border-b border-editor-border">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(true)} className="lg:hidden">
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-lg font-semibold text-text-primary">
              {selectedProblem?.title || "Select a problem"}
            </h1>
          </div>
          {selectedProblem && (
            <span className={clsx(
              "px-2 py-1 text-xs font-medium rounded-full",
              selectedProblem.difficulty === "easy" && "bg-success-bg text-success-text",
              selectedProblem.difficulty === "medium" && "bg-warning-bg text-warning-text",
              selectedProblem.difficulty === "hard" && "bg-error-bg text-error-text",
              selectedProblem.difficulty === "expert" && "bg-brand-primary/20 text-brand-primary"
            )}>
              {selectedProblem.difficulty}
            </span>
          )}
        </div>

        <div className="flex-1 overflow-hidden">
          {selectedProblem ? (
            <ProblemDetail problem={selectedProblem} />
          ) : (
            <div className="flex h-full items-center justify-center text-text-tertiary">
              <div className="text-center">
                <p className="text-lg">Welcome to Problem Arena</p>
                <p className="mt-2">Select a problem from the sidebar to start practicing</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}