import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { shiftsAPI } from "@/services/api";
import { useAuth } from "@/lib/auth-context";
import AppLayout from "@/components/AppLayout";
import GlassCard from "@/components/GlassCard";

interface Insight {
  icon: string;
  title: string;
  value: string;
  description: string;
  color: string;
}

const InsightsPage = () => {
  const { user, token } = useAuth();
  const [insights, setInsights] = useState<Insight[]>([]);

  useEffect(() => {
    if (!user || !token) return;

    const fetchInsights = async () => {
      try {
        const shifts = await shiftsAPI.getAll(token);

        if (!shifts || shifts.length === 0) {
          setInsights([{
            icon: "mdi:information-outline",
            title: "No data yet",
            value: "Add shifts to see insights",
            description: "Start tracking your shifts to unlock smart insights.",
            color: "text-muted-foreground",
          }]);
          return;
        }

        // Calculate insights
        const earningsByDay: Record<string, number> = {};
        let totalHours = 0;
        let totalShifts = shifts.length;

        for (const s of shifts) {
          const start = new Date(s.startTime);
          const end = new Date(s.endTime);
          const hrs = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
          const earned = s.earnings || 0;
          totalHours += hrs;

          const dayName = start.toLocaleDateString("en", { weekday: "long" });
          earningsByDay[dayName] = (earningsByDay[dayName] || 0) + earned;
        }

        const bestDay = Object.entries(earningsByDay).sort((a, b) => b[1] - a[1])[0];
        const avgShiftLength = totalHours / totalShifts;
        const weeklyHours = totalHours / Math.max(1, Math.ceil(totalShifts / 5));

        const list: Insight[] = [
          {
            icon: "mdi:trophy",
            title: "Best Earning Day",
            value: bestDay ? bestDay[0] : "N/A",
            description: bestDay ? `$${bestDay[1].toFixed(0)} earned on ${bestDay[0]}s` : "",
            color: "text-warning",
          },
          {
            icon: "mdi:timer-outline",
            title: "Average Shift Length",
            value: `${avgShiftLength.toFixed(1)}h`,
            description: `Across ${totalShifts} shifts`,
            color: "text-info",
          },
        ];

        if (weeklyHours > 45) {
          list.push({
            icon: "mdi:alert-circle",
            title: "Burnout Warning",
            value: `${weeklyHours.toFixed(0)}h/week`,
            description: "You're working more than 45 hours per week. Consider taking breaks.",
            color: "text-destructive",
          });
        }

        setInsights(list);
      } catch (error) {
        console.error('Failed to fetch insights:', error);
      }
    };

    fetchInsights();
  }, [user, token]);

  return (
    <AppLayout>
      <div className="p-4 lg:p-8 space-y-6">
        <div>
          <h1 className="text-section-title font-bold text-foreground">Smart Insights</h1>
          <p className="text-caption text-muted-foreground">AI-powered analysis of your work patterns</p>
        </div>

        <div className="space-y-3">
          {insights.map((insight, i) => (
            <GlassCard key={i} className="p-5 animate-fade-in" style={{ animationDelay: `${i * 100}ms` }}>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon icon={insight.icon} className={`w-6 h-6 ${insight.color}`} />
                </div>
                <div className="flex-1">
                  <p className="text-caption text-muted-foreground">{insight.title}</p>
                  <p className="text-card-title font-bold text-foreground">{insight.value}</p>
                  <p className="text-caption text-muted-foreground mt-1">{insight.description}</p>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </AppLayout>
  );
};

export default InsightsPage;
