import { useEffect, useState, useMemo } from "react";
import { Icon } from "@iconify/react";
import { shiftsAPI } from "@/services/api";
import { useAuth } from "@/lib/auth-context";
import GlassCard from "./GlassCard";

interface ActiveShift {
  start_time: string;
  end_time: string;
  break_minutes: number | null;
  tips: number | null;
  premiums: number | null;
  jobs: { hourly_rate: number; name: string } | null;
}

const LiveShiftTimer = () => {
  const { user, token } = useAuth();
  const [activeShift, setActiveShift] = useState<any | null>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!user || !token) return;
    
    shiftsAPI.getAll(token).then((shifts) => {
      const now = new Date();
      const active = shifts.find((s) => {
        const start = new Date(s.startTime);
        const end = new Date(s.endTime);
        return now >= start && now <= end && s.status === 'active';
      });
      if (active) setActiveShift(active);
    }).catch((err) => console.error('Failed to fetch shifts:', err));
  }, [user, token]);

  useEffect(() => {
    if (!activeShift) return;
    const startTime = new Date(activeShift.startTime);

    const tick = () => {
      const now = new Date();
      const secs = Math.floor((now.getTime() - startTime.getTime()) / 1000);
      setElapsed(Math.max(0, secs));
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [activeShift]);

  const formatTime = (totalSecs: number) => {
    const h = Math.floor(totalSecs / 3600);
    const m = Math.floor((totalSecs % 3600) / 60);
    const s = totalSecs % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const estimatedEarnings = useMemo(() => {
    if (!activeShift) return 0;
    const hours = elapsed / 3600;
    const rate = activeShift.hourlyRate || 0;
    return hours * rate;
  }, [activeShift, elapsed]);

  const progress = useMemo(() => {
    if (!activeShift) return 0;
    const start = new Date(activeShift.startTime);
    const end = new Date(activeShift.endTime);
    const totalSecs = (end.getTime() - start.getTime()) / 1000;
    return Math.min(100, (elapsed / totalSecs) * 100);
  }, [activeShift, elapsed]);

  if (!activeShift) return null;

  return (
    <GlassCard className="p-5 animate-fade-in relative overflow-hidden">
      {/* Pulsing glow border */}
      <div className="absolute inset-0 rounded-[var(--radius)] animate-pulse-glow pointer-events-none" />

      <div className="flex items-center gap-3 mb-4">
        <div className="w-3 h-3 rounded-full bg-success animate-pulse" />
        <p className="text-body font-semibold text-foreground">Live Shift</p>
        <span className="text-caption text-muted-foreground ml-auto">
          {activeShift.jobs?.name || "Unknown Job"}
        </span>
      </div>

      <div className="text-center mb-4">
        <p className="text-balance font-bold text-foreground tracking-tight font-poppins tabular-nums">
          {formatTime(elapsed)}
        </p>
        <p className="text-card-title font-semibold text-primary mt-1">
          ${estimatedEarnings.toFixed(2)}
        </p>
        <p className="text-caption text-muted-foreground">estimated earnings</p>
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 rounded-full bg-secondary overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-all duration-1000 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex justify-between mt-2">
        <span className="text-caption text-muted-foreground">
          {activeShift.start_time.substring(0, 5)}
        </span>
        <span className="text-caption text-muted-foreground">
          {activeShift.end_time.substring(0, 5)}
        </span>
      </div>
    </GlassCard>
  );
};

export default LiveShiftTimer;
