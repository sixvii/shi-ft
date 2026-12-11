import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import { authAPI } from "@/services/api";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { signIn } = useAuth();

  useEffect(() => {
    authAPI.warmup().catch((error) => {
      console.warn("Backend warm-up failed:", error);
    });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await authAPI.login(email, password);

      // Update auth context (which also stores in localStorage)
      signIn(response.token, response.user);

      toast({ title: "Login successful", description: "Welcome back!" });
      navigate("/");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Login failed";
      toast({ title: "Login failed", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full max-w-full overflow-x-hidden">
      {/* Left side - Form Container (25%) */}
      <div className="w-full md:w-[25%] h-full gradient-bg flex items-center justify-center px-8 py-6 md:px-6">
        <div className="w-full max-w-md animate-fade-in">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/20 mb-4">
              <img src="/logoo.png" alt="ShiftTap Logo" className="w-8 h-8" />
            </div>
            <p className="text-muted-foreground mt-2">Welcome back</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-caption text-muted-foreground mb-1.5 block">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="auth-input"
                required
              />
            </div>

            <div>
              <label className="text-caption text-muted-foreground mb-1.5 block">Password</label>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="auth-input"
                required
              />
              <label className="flex items-center gap-2 mt-2 cursor-pointer text-caption text-muted-foreground">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                  className="w-4 h-4 rounded border-border bg-secondary accent-primary"
                />
                See password
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-[10px] bg-primary text-primary-foreground font-semibold text-body transition-all duration-300 hover:opacity-90 disabled:opacity-50 glow-accent mt-6"
            >
              {loading ? (
                <Icon icon="mdi:loading" className="w-5 h-5 animate-spin mx-auto" />
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          <p className="text-center text-muted-foreground mt-6 text-caption">
            Don't have an account?{" "}
            <Link to="/signup" className="text-primary font-medium hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>

      {/* Right side - Image (75%) */}
      <div className="hidden md:block md:w-[75%] h-full">
        <img 
          src="/signup.png" 
          alt="ShiftTap" 
          className="w-full h-full object-cover"
        />
      </div>
    </div>
  );
};

export default Login;
