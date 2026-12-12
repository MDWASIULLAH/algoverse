import { useMemo } from "react";
import { clsx } from "clsx";
import { Brain, Target, TrendingUp, Trophy, Zap, BookOpen, Clock, CheckCircle, BarChart2, Award } from "lucide-react";
import { LearningProgress, MasteryTopic, LearningSession } from "./types";
import { useLearning } from "../hooks/useLearning";
import { Card } from "@components/ui/Card";
import { Button } from "@components/ui/Button";

interface LearningDashboardProps {
  className?: string;
}

const formatDuration = (ms: number) => {
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.floor(ms / 60000)}m ${Math.floor((ms % 60000) / 1000)}s`;
};

const getMasteryColor = (level: number) => {
  if (level >= 5) return "text-yellow-400";
  if (level >= 3) return "text-green-400";
  if (level >= 2) return "text-blue-400";
  return "text-gray-400";
};

const getMasteryLabel = (level: number) => {
  if (level >= 5) return "Master";
  if (level >= 4) return "Expert";
  if (level >= 3) return "Proficient";
  if (level >= 2) return "Intermediate";
  return "Novice";
};

export function LearningDashboard({ className }: LearningDashboardProps) {
  const { progress, sessions, mastery, getOverallStats } = useLearning();
  const stats = getOverallStats();

  const recentSessions = useMemo(() => sessions.slice(0, 5), [sessions]);
  const topMastery = useMemo(() => [...mastery].sort((a, b) => b.level - a.level).slice(0, 5), [mastery]);
  const weakAreas = useMemo(() => [...mastery].filter((m) => m.correctRate < 0.6 && m.questionsAnswered > 5).sort((a, b) => a.correctRate - b.correctRate).slice(0, 5), [mastery]);

  const totalTime = sessions.reduce((sum, s) => sum + (s.endTime ? new Date(s.endTime).getTime() - new Date(s.startTime).getTime() : 0), 0);

  return (
    <div className={clsx("space-y-6", className)}>
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-text-primary">Learning Dashboard</h2>
          <p className="text-text-secondary mt-1">Track your progress and mastery across topics</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-1" />
            Export Report
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Brain}
          label="Total XP"
          value={stats.totalXp.toLocaleString()}
          color="brand-primary"
        />
        <StatCard
          icon={Target}
          label="Prediction Accuracy"
          value={`${stats.predictionAccuracy.toFixed(1)}%`}
          color={stats.predictionAccuracy >= 70 ? "success" : stats.predictionAccuracy >= 40 ? "warning" : "error"}
        />
        <StatCard
          icon={Bug}
          label="Avg Bug Score"
          value={`${stats.avgBugScore.toFixed(0)}%`}
          color={stats.avgBugScore >= 70 ? "success" : stats.avgBugScore >= 40 ? "warning" : "error"}
        />
        <StatCard
          icon={Trophy}
          label="Mastered Topics"
          value={stats.masteredTopics}
          color="brand-primary"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-border-primary bg-bg-secondary">
          <div className="p-4 space-y-4">
            <h3 className="font-semibold text-text-primary flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Mastery Progress
            </h3>
            {topMastery.length > 0 ? (
              <div className="space-y-3">
                {topMastery.map((topic, index) => (
                  <div key={topic.topic} className="animate-in slide-in-from-left">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-text-secondary w-6">{index + 1}.</span>
                        <span className="font-medium text-text-primary capitalize">{topic.topic.replace(/-/g, " ")}</span>
                        <span className={clsx("px-2 py-0.5 text-xs font-medium rounded-full", getMasteryColor(topic.level))}>
                          {getMasteryLabel(topic.level)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-text-tertiary">
                        <span>{topic.correctRate >= 0 ? `${(topic.correctRate * 100).toFixed(0)}%` : "—"}</span>
                        <span>Lv.{topic.level}</span>
                        <span>{topic.xp} XP</span>
                      </div>
                    </div>
                    <div className="h-2 bg-bg-tertiary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-primary transition-all"
                        style={{ width: `${Math.min(100, (topic.xp / topic.nextLevelXp) * 100)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-text-tertiary">
                      <span>{topic.xp} / {topic.nextLevelXp} XP</span>
                      <span>{topic.questionsAnswered} questions</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-text-tertiary">
                <Brain className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No mastery data yet</p>
                <p className="text-sm mt-1">Start practicing to build your profile</p>
              </div>
            )}
          </div>
        </Card>

        <Card className="border-border-primary bg-bg-secondary">
          <div className="p-4 space-y-4">
            <h3 className="font-semibold text-text-primary flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Recent Sessions
            </h3>
            {recentSessions.length > 0 ? (
              <div className="space-y-3">
                {recentSessions.map((session) => (
                  <div key={session.id} className="p-3 bg-bg-primary border border-editor-border rounded">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-text-primary capitalize">{session.mode.replace("-", " ")}</span>
                      <span className={clsx("px-2 py-0.5 text-xs font-medium rounded-full", session.score >= 80 ? "bg-success-bg text-success-text" : session.score >= 50 ? "bg-warning-bg text-warning-text" : "bg-error-bg text-error-text")}>
                        {session.score}%
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-text-tertiary">
                      <span>{session.questionsAttempted} questions</span>
                      <span>{session.correctAnswers} correct</span>
                      <span>{formatDuration(session.endTime ? new Date(session.endTime).getTime() - new Date(session.startTime).getTime() : Date.now() - new Date(session.startTime).getTime())}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-text-tertiary">
                <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No sessions yet</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-border-primary bg-bg-secondary">
          <div className="p-4 space-y-4">
            <h3 className="font-semibold text-text-primary flex items-center gap-2">
              <Award className="w-5 h-5" />
              Achievements
            </h3>
            <div className="space-y-3">
              <AchievementBadge
                icon={CheckCircle}
                title="First Steps"
                description="Complete your first prediction"
                earned={stats.totalQuestions > 0}
              />
              <AchievementBadge
                icon={Bug}
                title="Bug Hunter"
                description="Find 10 bugs in Bug Detective"
                earned={stats.bugsFound >= 10}
              />
              <AchievementBadge
                icon={Zap}
                title="Speed Demon"
                description="Win 5 algorithm races"
                earned={stats.racesCompleted >= 5}
              />
              <AchievementBadge
                icon={BookOpen}
                title="Scholar"
                description="Master 3 topics (level 3+)"
                earned={stats.masteredTopics >= 3}
              />
              <AchievementBadge
                icon={Brain}
                title="Memory Expert"
                description="Run 10 memory experiments"
                earned={stats.memoryExperiments >= 10}
              />
              <AchievementBadge
                icon={Trophy}
                title="Grandmaster"
                description="Reach level 5 in any topic"
                earned={mastery.some((m) => m.level >= 5)}
              />
            </div>
          </div>
        </Card>

        <Card className="border-border-primary bg-bg-secondary">
          <div className="p-4 space-y-4">
            <h3 className="font-semibold text-text-primary flex items-center gap-2">
              <Target className="w-5 h-5" />
              Focus Areas
            </h3>
            {weakAreas.length > 0 ? (
              <div className="space-y-3">
                {weakAreas.map((topic) => (
                  <div key={topic.topic} className="p-3 bg-error-bg/10 border border-error-border/30 rounded">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-text-primary capitalize">{topic.topic.replace(/-/g, " ")}</span>
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-error-bg text-error-text">
                        {(topic.correctRate * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-error transition-all"
                        style={{ width: `${topic.correctRate * 100}%` }}
                      />
                    </div>
                    <p className="text-xs text-text-tertiary mt-1">{topic.questionsAnswered} attempts · Needs review</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-text-tertiary">
                <CheckCircle className="w-12 h-12 mx-auto mb-3 text-success opacity-50" />
                <p>No weak areas detected!</p>
                <p className="text-sm mt-1">Keep up the great work</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      <Card className="border-border-primary bg-bg-secondary">
        <div className="p-4">
          <h3 className="font-semibold text-text-primary flex items-center gap-2 mb-4">
            <BarChart2 className="w-5 h-5" />
            Activity Overview
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <ActivityStat label="Predictions" value={stats.totalQuestions} icon={Brain} />
            <ActivityStat label="Bugs Found" value={stats.bugsFound} icon={Bug} />
            <ActivityStat label="Races" value={stats.racesCompleted} icon={Zap} />
            <ActivityStat label="Experiments" value={stats.memoryExperiments} icon={Database} />
          </div>
        </div>
      </Card>
    </div>
  );
}

interface StatCardProps {
  icon: any;
  label: string;
  value: string | number;
  color: string;
}

function StatCard({ icon: Icon, label, value, color }: StatCardProps) {
  const colorClasses: Record<string, string> = {
    "brand-primary": "text-brand-primary bg-brand-primary/10",
    success: "text-success bg-success-bg",
    warning: "text-warning bg-warning-bg",
    error: "text-error bg-error-bg",
  };

  return (
    <Card className="border-border-primary bg-bg-secondary">
      <div className="p-4">
        <div className="flex items-center justify-between">
          <div className={clsx("p-3 rounded-lg", colorClasses[color] || colorClasses["brand-primary"])}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
        <div className="mt-4">
          <p className="text-2xl font-bold text-text-primary">{value}</p>
          <p className="text-sm text-text-secondary">{label}</p>
        </div>
      </div>
    </Card>
  );
}

interface AchievementBadgeProps {
  icon: any;
  title: string;
  description: string;
  earned: boolean;
}

function AchievementBadge({ icon: Icon, title, description, earned }: AchievementBadgeProps) {
  return (
    <div className={clsx("flex items-center gap-3 p-3 rounded-lg transition-colors", earned ? "bg-success-bg/10 border border-success-border/30" : "bg-bg-primary border border-editor-border opacity-60")}>
      <div className={clsx("p-2 rounded-lg flex-shrink-0", earned ? "bg-success-bg text-success-foreground" : "bg-bg-tertiary text-text-tertiary")}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className={clsx("font-medium truncate", earned ? "text-text-primary" : "text-text-tertiary")}>{title}</p>
        <p className="text-sm text-text-tertiary">{description}</p>
      </div>
      {earned && <CheckCircle className="w-5 h-5 text-success" />}
    </div>
  );
}

interface ActivityStatProps {
  label: string;
  value: number;
  icon: any;
}

function ActivityStat({ label, value, icon: Icon }: ActivityStatProps) {
  return (
    <div className="text-center p-4 bg-bg-primary border border-editor-border rounded">
      <div className="p-2 bg-brand-primary/10 rounded-lg inline-flex mb-2">
        <Icon className="w-5 h-5 text-brand-primary" />
      </div>
      <p className="text-2xl font-bold text-text-primary">{value}</p>
      <p className="text-sm text-text-secondary">{label}</p>
    </div>
  );
}

import { Bug, Database, Download } from "lucide-react";

