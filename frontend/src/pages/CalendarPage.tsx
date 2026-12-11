import { useState, useEffect, useCallback } from "react";
import { format } from "date-fns";
import { Icon } from "@iconify/react";
import { shiftsAPI } from "@/services/api";
import { useAuth } from "@/lib/auth-context";
import AppLayout from "@/components/AppLayout";
import WeekCalendar from "@/components/WeekCalendar";
import ShiftCard from "@/components/ShiftCard";
import FloatingActionButton from "@/components/FloatingActionButton";
import AddShiftDialog from "@/components/AddShiftDialog";

interface ShiftWithJob {
  id: string;
  _id?: string;
  title: string;
  startTime: string;
  endTime: string;
  hourlyRate: number;
  earnings: number;
  location?: string;
  notes?: string;
  status: string;
}

const CalendarPage = () => {
  const { user, token } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [shifts, setShifts] = useState<ShiftWithJob[]>([]);
  const [allShiftDates, setAllShiftDates] = useState<string[]>([]);
  const [showAddShift, setShowAddShift] = useState(false);
  const [totalShifts, setTotalShifts] = useState(0);
  const [totalHours, setTotalHours] = useState(0);

  const fetchShifts = useCallback(async () => {
    if (!user || !token) return;
    try {
      const data = await shiftsAPI.getAll(token);
      setShifts(data);
      setAllShiftDates(data.map((s) => new Date(s.startTime).toISOString().split("T")[0]));
      setTotalShifts(data.length);
      let totalHrs = 0;
      data.forEach((s) => {
        const start = new Date(s.startTime);
        const end = new Date(s.endTime);
        totalHrs += (end.getTime() - start.getTime()) / (1000 * 60 * 60);
      });
      setTotalHours(totalHrs);
    } catch (error) {
      console.error('Failed to fetch shifts:', error);
    }
  }, [user, token]);

  useEffect(() => {
    fetchShifts();
  }, [fetchShifts]);

  const calcShiftHours = (start: Date, end: Date) => {
    return (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  };

  return (
    <AppLayout>
      <div className="p-4 lg:p-8 space-y-6">
        {/* Header */}
        <div className="glass-card p-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <button className="glass-card w-10 h-10 flex items-center justify-center rounded-xl">
                <Icon icon="mdi:format-list-bulleted" className="w-5 h-5 text-foreground" />
              </button>
              <button className="glass-card w-10 h-10 flex items-center justify-center rounded-xl">
                <Icon icon="mdi:filter-variant" className="w-5 h-5 text-foreground" />
              </button>
            </div>
            <div className="text-center">
              <p className="text-body font-semibold text-foreground">
                {format(selectedDate, "MMMM")}
              </p>
              <p className="text-caption text-primary">{totalShifts} Shifts · {totalHours.toFixed(1)} hrs</p>
            </div>
            <button className="glass-card w-10 h-10 flex items-center justify-center rounded-xl">
              <Icon icon="mdi:calendar-plus" className="w-5 h-5 text-foreground" />
            </button>
          </div>
          <WeekCalendar selectedDate={selectedDate} onSelectDate={setSelectedDate} shiftDates={allShiftDates} />
        </div>

        {/* Day shifts */}
        {shifts.length > 0 ? (
          <div className="space-y-4">
            {shifts.map((shift) => {
              const hours = calcShiftHours(new Date(shift.startTime), new Date(shift.endTime));
              const startTime = new Date(shift.startTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
              const endTime = new Date(shift.endTime).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

              return (
                <ShiftCard
                  key={shift._id || shift.id}
                  jobName={shift.title}
                  jobColor="#FF5A3C"
                  shiftName={shift.title}
                  hours={parseFloat(hours.toFixed(1))}
                  breakMinutes={0}
                  hourlyRate={shift.hourlyRate}
                  total={shift.earnings}
                  wage={shift.earnings}
                  startTime={startTime}
                  endTime={endTime}
                />
              );
            })}
          </div>
        ) : (
          <div className="glass-card p-8 text-center">
            <Icon icon="mdi:calendar-blank" className="w-12 h-12 text-foreground mx-auto mb-3" />
            <p className="text-body text-muted-foreground">No shifts on this day</p>
            <button
              onClick={() => setShowAddShift(true)}
              className="text-primary text-body font-medium mt-2 hover:underline"
            >
              Add a shift
            </button>
          </div>
        )}


        {/* FAB */}
        <div className="fixed bottom-24 lg:bottom-8 right-4 flex gap-3 z-40">
          <FloatingActionButton icon="mdi:plus" onClick={() => setShowAddShift(true)} />
        </div>
      </div>

      <AddShiftDialog
        open={showAddShift}
        onClose={() => setShowAddShift(false)}
        onAdded={fetchShifts}
        selectedDate={selectedDate}
      />
    </AppLayout>
  );
};

export default CalendarPage;
