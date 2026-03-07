import { useEffect, useRef, useCallback } from "react";
import { shiftsAPI } from "@/services/api";
import { useAuth } from "@/lib/auth-context";

const REMINDER_MINUTES_BEFORE = 15;

const useShiftNotifications = () => {
  const { user } = useAuth();
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const requestPermission = useCallback(async () => {
    if (!("Notification" in window)) return false;
    if (Notification.permission === "granted") return true;
    if (Notification.permission === "denied") return false;
    const result = await Notification.requestPermission();
    return result === "granted";
  }, []);

  const scheduleNotifications = useCallback(async () => {
    if (!user) return;
    const hasPermission = await requestPermission();
    if (!hasPermission) return;

    // Clear previous timeouts
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];

    const token = localStorage.getItem("auth_token");
    if (!token) return;

    try {
      const today = new Date().toISOString().split("T")[0];
      const shifts = await shiftsAPI.getAll(token);
      
      // Filter shifts for today
      const todayShifts = shifts.filter((shift: any) => {
        const shiftDate = new Date(shift.startTime).toISOString().split("T")[0];
        return shiftDate === today;
      });

      if (!todayShifts || todayShifts.length === 0) return;

      const now = Date.now();

      for (const shift of todayShifts) {
        const shiftStart = new Date(shift.startTime);
        const notifyAt = shiftStart.getTime() - REMINDER_MINUTES_BEFORE * 60 * 1000;
        const delay = notifyAt - now;

        if (delay > 0) {
          const jobName = shift.jobName || "Work";
          const timeout = setTimeout(() => {
            new Notification("ShiftTap Reminder", {
              body: `Your shift at ${jobName} starts in ${REMINDER_MINUTES_BEFORE} minutes`,
              icon: "/favicon.ico",
            });
          }, delay);
          timeoutsRef.current.push(timeout);
        }
      }
    } catch (error) {
      console.error("Failed to schedule notifications:", error);
    }
  }, [user, requestPermission]);

  useEffect(() => {
    scheduleNotifications();
    return () => {
      timeoutsRef.current.forEach(clearTimeout);
    };
  }, [scheduleNotifications]);

  return { requestPermission };
};

export default useShiftNotifications;
