import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import { authAPI } from "@/services/api";

const Signup = () => {
  const [username, setUsername] = useState("");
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

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (username.length < 3) {
      toast({ title: "Invalid username", description: "Username must be at least 3 characters.", variant: "destructive" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Weak password", description: "Password must be at least 6 characters.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const response = await authAPI.signup(username, email, password);

      // Update auth context (which also stores in localStorage)
      signIn(response.token, response.user);

      toast({ title: "Account created!", description: "Welcome to ShiftTap!" });
      navigate("/");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Signup failed";
      toast({ title: "Signup failed", description: message, variant: "destructive" });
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
            <p className="text-muted-foreground mt-2">Create your account</p>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="text-caption text-muted-foreground mb-1.5 block">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username"
                className="auth-input"
                required
                minLength={3}
                maxLength={30}
              />
            </div>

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
                placeholder="Create a password"
                className="auth-input"
                required
                minLength={6}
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
                "Create Account"
              )}
            </button>
          </form>

          <p className="text-center text-muted-foreground mt-6 text-caption">
            Already have an account?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline">
              Sign In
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

export default Signup;
