import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, parseISO } from "date-fns";
import { shiftsAPI, expensesAPI } from "@/services/api";
import { useAuth } from "@/lib/auth-context";
import AppLayout from "@/components/AppLayout";
import EarningsSummaryCard from "@/components/EarningsSummaryCard";
import StatMiniCard from "@/components/StatMiniCard";
import UpcomingEventsCard from "@/components/UpcomingEventsCard";
import FloatingActionButton from "@/components/FloatingActionButton";
import AddShiftDialog from "@/components/AddShiftDialog";
import EarningsChart from "@/components/EarningsChart";
import ExpensePieChart from "@/components/ExpensePieChart";
import ForecastCard from "@/components/ForecastCard";
import BalanceTrendChart from "@/components/BalanceTrendChart";
import SmartInsightsCards from "@/components/SmartInsightsCards";
import LiveShiftTimer from "@/components/LiveShiftTimer";
import useShiftNotifications from "@/hooks/use-shift-notifications";

interface ShiftRow {
  date: string;
  start_time: string;
  end_time: string;
  break_minutes: number | null;
  tips: number | null;
  premiums: number | null;
  jobs: { hourly_rate: number; name: string } | null;
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [showAddShift, setShowAddShift] = useState(false);
  const [rawShifts, setRawShifts] = useState<any[]>([]);
  const [shiftsLoaded, setShiftsLoaded] = useState(false);
  const [expenses, setExpenses] = useState<{ category: string; amount: number; date: string }[]>([]);
  const [stats, setStats] = useState({
    totalEarnings: 0, avgHourlyRate: 0, tips: 0, wage: 0, premiums: 0,
    netEstimated: 0, netPercentage: 77, todayShiftTime: "--:--", todayForecast: 0,
  });

  useShiftNotifications(shiftsLoaded ? rawShifts : null);

  const calcHours = (startTime: Date, endTime: Date) => {
    return (endTime.getTime() - startTime.getTime()) / (1000 * 60 * 60);
  };

  const fetchData = useCallback(async () => {
    if (!user || !token) return;

    try {
      const [shifts, expensesData] = await Promise.all([
        shiftsAPI.getAll(token),
        expensesAPI.getAll(token),
      ]);

      setRawShifts(shifts || []);
      setShiftsLoaded(true);
      setExpenses(expensesData || []);

      if (shifts.length > 0) {
        let totalEarnings = 0, totalHours = 0;
        let totalTips = 0, totalPremiums = 0;
        const today = new Date().toISOString().split("T")[0];
        let todayEarnings = 0;

        for (const s of shifts) {
          const workHrs = calcHours(new Date(s.startTime), new Date(s.endTime));
          const wage = workHrs * s.hourlyRate;
          const shiftTips = s.tips || 0;
          const shiftPremiums = s.premiums || 0;
          const shiftEarnings = wage + shiftTips + shiftPremiums;
          
          totalEarnings += shiftEarnings;
          totalTips += shiftTips;
          totalPremiums += shiftPremiums;
          totalHours += workHrs;
          
          const shiftDate = new Date(s.startTime).toISOString().split("T")[0];
          if (shiftDate === today) {
            todayEarnings += shiftEarnings;
          }
        }

        const totalExpenses = (expensesData || []).reduce((acc, e) => acc + e.amount, 0);
        const net = totalEarnings - totalExpenses;

        setStats({
          totalEarnings, 
          avgHourlyRate: totalHours > 0 ? totalEarnings / totalHours : 0,
          tips: totalTips,
          wage: totalEarnings - totalTips - totalPremiums,
          premiums: totalPremiums,
          netEstimated: net, 
          netPercentage: totalEarnings > 0 ? Math.round((net / totalEarnings) * 100) : 0,
          todayShiftTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          todayForecast: todayEarnings,
        });
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  }, [user, token]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const chartShifts = useMemo(() => rawShifts.map((s) => {
    const workHrs = calcHours(new Date(s.startTime), new Date(s.endTime));
    const shiftDate = new Date(s.startTime).toISOString().split("T")[0];
    const wage = workHrs * s.hourlyRate;
    const tips = s.tips || 0;
    const premiums = s.premiums || 0;
    return { date: shiftDate, wage, tips, premiums };
  }), [rawShifts]);

  const earningsForBalance = useMemo(() => chartShifts.map((s) => ({
    date: s.date, amount: s.wage + s.tips + s.premiums,
  })), [chartShifts]);

  const expensesForBalance = useMemo(() => expenses.map((e) => ({
    date: e.date, amount: e.amount,
  })), [expenses]);

  const insightShifts = useMemo(() => rawShifts.map((s) => {
    const hours = calcHours(new Date(s.startTime), new Date(s.endTime));
    const rate = s.hourlyRate || 0;
    const shiftDate = new Date(s.startTime).toISOString().split("T")[0];
    const wage = hours * rate;
    const tips = s.tips || 0;
    const premiums = s.premiums || 0;
    return { date: shiftDate, hours, earnings: wage + tips + premiums, jobName: s.title || "Shift" };
  }), [rawShifts]);

  const forecast = useMemo(() => {
    const now = new Date();
    const ws = startOfWeek(now, { weekStartsOn: 1 }), we = endOfWeek(now, { weekStartsOn: 1 });
    const ms = startOfMonth(now), me = endOfMonth(now);
    let wt = 0, mt = 0, wc = 0, mc = 0;
    for (const s of rawShifts) {
      const d = parseISO(new Date(s.startTime).toISOString());
      const workHrs = calcHours(new Date(s.startTime), new Date(s.endTime));
      const wage = workHrs * (s.hourlyRate || 0);
      const tips = s.tips || 0;
      const premiums = s.premiums || 0;
      const total = wage + tips + premiums;
      if (d >= ws && d <= we) { wt += total; wc++; }
      if (d >= ms && d <= me) { mt += total; mc++; }
    }
    return { weeklyForecast: wt, monthlyForecast: mt, scheduledShiftsThisWeek: wc, scheduledShiftsThisMonth: mc };
  }, [rawShifts]);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  return (
    <AppLayout>
      <div className="p-4 lg:p-8 space-y-6">
        {/* Header */}
        <div className="sticky top-0 z-40 flex items-center justify-between animate-fade-in pb-4 bg-gradient-to-b from-background to-background/95 -mx-4 lg:-mx-8 px-4 lg:px-8 mb-6">
          <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/settings")}
            className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity lg:cursor-default"
          >
            <Icon icon="mdi:account" className="w-5 h-5 text-primary" />
          </button>
            <p className="text-body text-foreground font-medium">
              {greeting()}, {user?.username || "User"}
            </p>
          </div>
          <div className="flex gap-2">
            <button className="glass-card w-10 h-10 flex items-center justify-center rounded-xl active:scale-95 transition-transform">
              <Icon icon="mdi:gift-outline" className="w-5 h-5 text-foreground" />
            </button>
            <button className="glass-card w-10 h-10 flex items-center justify-center rounded-xl active:scale-95 transition-transform">
              <Icon icon="mdi:binoculars" className="w-5 h-5 text-foreground" />
            </button>
          </div>
        </div>

        <LiveShiftTimer shifts={rawShifts} />

        <EarningsSummaryCard totalEarnings={stats.totalEarnings} avgHourlyRate={stats.avgHourlyRate} tips={stats.tips} wage={stats.wage} premiums={stats.premiums} netEstimated={stats.netEstimated} netPercentage={stats.netPercentage} />

        <ForecastCard weeklyForecast={forecast.weeklyForecast} monthlyForecast={forecast.monthlyForecast} scheduledShiftsThisWeek={forecast.scheduledShiftsThisWeek} scheduledShiftsThisMonth={forecast.scheduledShiftsThisMonth} />

        <SmartInsightsCards shifts={insightShifts} />

        <BalanceTrendChart earnings={earningsForBalance} expenses={expensesForBalance} />
        <EarningsChart shifts={chartShifts} />
        <ExpensePieChart expenses={expenses} />

        {/* Today */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Icon icon="mdi:calendar-today" className="w-5 h-5 text-foreground" />
            <div>
              <p className="text-body font-semibold text-foreground">Today</p>
              <p className="text-caption text-muted-foreground">Quick overview</p>
            </div>
          </div>
          <div className="flex gap-2 md:gap-3">
            <StatMiniCard icon="mdi:clock-outline" label="Shift" value={stats.todayShiftTime} iconColor="text-primary" />
            <StatMiniCard icon="mdi:trending-up" label="Forecast" value={`$${stats.todayForecast.toFixed(1)}`} iconColor="text-primary" />
            <StatMiniCard icon="mdi:heart" label="Health" value="Ok" iconColor="text-destructive" />
          </div>
        </div>

        <UpcomingEventsCard />

        <div className="fixed bottom-24 lg:bottom-8 right-4 lg:right-auto lg:left-1/2 lg:translate-x-[200px] flex gap-3 z-40">
          <FloatingActionButton icon="mdi:calendar" onClick={() => {}} />
          <FloatingActionButton icon="mdi:plus" onClick={() => setShowAddShift(true)} />
        </div>
      </div>

      <AddShiftDialog open={showAddShift} onClose={() => setShowAddShift(false)} onAdded={fetchData} />
    </AppLayout>
  );
};

export default Dashboard;
