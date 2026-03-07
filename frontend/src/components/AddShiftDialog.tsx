import { useState, useEffect } from "react";
import { Icon } from "@iconify/react";
import { shiftsAPI, jobsAPI } from "@/services/api";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/hooks/use-toast";
import GlassCard from "./GlassCard";

interface AddShiftDialogProps {
  open: boolean;
  onClose: () => void;
  onAdded: () => void;
  selectedDate?: Date;
}

interface Job {
  _id: string;
  id?: string;
  name: string;
  hourly_rate: number;
  color_tag: string | null;
}

const AddShiftDialog = ({ open, onClose, onAdded, selectedDate }: AddShiftDialogProps) => {
  const { user, token } = useAuth();
  const { toast } = useToast();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [jobId, setJobId] = useState("");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("17:00");
  const [hourlyRate, setHourlyRate] = useState("15");
  const [breakMins, setBreakMins] = useState("0");
  const [tips, setTips] = useState("0");
  const [premiums, setPremiums] = useState("0");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedDate) {
      setDate(selectedDate.toISOString().split("T")[0]);
    }
  }, [selectedDate]);

  useEffect(() => {
    if (user && token) {
      jobsAPI.getAll(token).then((data) => {
        setJobs(data);
        if (data.length > 0 && !jobId) {
          setJobId(data[0]._id);
          setTitle(data[0].name);
          setHourlyRate(String(data[0].hourlyRate));
        }
      }).catch((err) => {
        console.error('Failed to fetch jobs:', err);
        console.error('User:', user);
        console.error('Token:', token?.slice(0, 20) + '...');
      });
    } else {
      console.warn('Cannot fetch jobs - user or token missing', { user, token });
    }
  }, [user, token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !token) return;
    setLoading(true);

    try {
      const startDateTime = new Date(`${date}T${startTime}:00`);
      const endDateTime = new Date(`${date}T${endTime}:00`);
      
      await shiftsAPI.create(token, {
        title: title || "Shift",
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        hourlyRate: parseFloat(hourlyRate),
        tips: parseFloat(tips) || 0,
        premiums: parseFloat(premiums) || 0,
        breakMinutes: parseFloat(breakMins) || 0,
      });
      toast({ title: "Shift added!" });
      onAdded();
      onClose();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to add shift';
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
      <GlassCard className="w-full max-w-md p-6 animate-scale-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-section-title font-bold text-foreground">Add Shift</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">
            <Icon icon="mdi:close" className="w-6 h-6" />
          </button>
        </div>

        {jobs.length === 0 ? (
          <p className="text-muted-foreground text-body">You need to add a job first. Go to Jobs page.</p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-caption text-muted-foreground mb-1.5 block">Job</label>
              <select value={jobId} onChange={(e) => setJobId(e.target.value)} className="auth-input">
                {jobs.map((j) => (
                  <option key={j._id || j.id} value={j._id || j.id}>{j.name} - ${j.hourly_rate}/h</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-caption text-muted-foreground mb-1.5 block">Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="auth-input" required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-caption text-muted-foreground mb-1.5 block">Start</label>
                <input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="auth-input" required />
              </div>
              <div>
                <label className="text-caption text-muted-foreground mb-1.5 block">End</label>
                <input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} className="auth-input" required />
              </div>
            </div>
            <div>
              <label className="text-caption text-muted-foreground mb-1.5 block">Break (min)</label>
              <input type="number" value={breakMins} onChange={(e) => setBreakMins(e.target.value)} className="auth-input" min="0" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-caption text-muted-foreground mb-1.5 block">Tips ($)</label>
                <input type="number" value={tips} onChange={(e) => setTips(e.target.value)} className="auth-input" min="0" step="0.01" />
              </div>
              <div>
                <label className="text-caption text-muted-foreground mb-1.5 block">Premiums ($)</label>
                <input type="number" value={premiums} onChange={(e) => setPremiums(e.target.value)} className="auth-input" min="0" step="0.01" />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold transition-all duration-300 hover:opacity-90 disabled:opacity-50"
            >
              {loading ? <Icon icon="mdi:loading" className="w-5 h-5 animate-spin mx-auto" /> : "Add Shift"}
            </button>
          </form>
        )}
      </GlassCard>
    </div>
  );
};

export default AddShiftDialog;
