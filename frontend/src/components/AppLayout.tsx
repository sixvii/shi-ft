import { ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Icon } from "@iconify/react";
import { useAuth } from "@/lib/auth-context";

type NavigationItem = {
  label: string;
  path: string;
} & (
  | { image: string; icon?: never }
  | { icon: string; image?: never }
);

const navItems: NavigationItem[] = [
  { label: "Dashboard", image: "/assets/dashboards.png", path: "/" },
  { label: "Calendar", image: "/assets/calendar.png", path: "/calendar" },
  { label: "Insights", image: "/assets/insights.png", path: "/insights" },
  { label: "Jobs", image: "/assets/jobs.png", path: "/jobs" },
  { label: "Expenses", image: "/assets/expenses.png", path: "/expenses" },
  { label: "Settings", icon: "mdi:cog-outline", path: "/settings" },
];

const NavigationIcon = ({
  item,
  className,
}: {
  item: NavigationItem;
  className: string;
}) => {
  if ("icon" in item) {
    return <Icon icon={item.icon} className={className} aria-hidden="true" />;
  }

  return (
    <span
      aria-hidden="true"
      className={`${className} bg-current`}
      style={{
        maskImage: `url("${item.image}")`,
        WebkitMaskImage: `url("${item.image}")`,
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        maskPosition: "center",
        WebkitMaskPosition: "center",
        maskSize: "contain",
        WebkitMaskSize: "contain",
      }}
    />
  );
};

const AppLayout = ({ children }: { children: ReactNode }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut, user } = useAuth();

  return (
    <div className="min-h-screen gradient-bg overflow-x-hidden w-full">
      <div className="flex max-w-5xl mx-auto min-h-screen w-full">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-60 py-8 pr-4 sticky top-0 h-screen">
          <div className="flex items-center gap-3 mb-10 px-4">
            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
              <img src="/logoo.png" alt="ShiftTap Logo" className="w-6 h-6" />
            </div>
          </div>

          <nav className="flex-1 space-y-1 pl-4">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  aria-label={item.label}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-body font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-primary/15 text-primary"
                      : "text-foreground hover:text-foreground hover:bg-secondary/50"
                  }`}
                >
                  <NavigationIcon item={item} className="w-5 h-5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <button
            onClick={signOut}
            className="flex items-center gap-3 px-4 py-3 text-foreground hover:text-destructive transition-colors text-body"
          >
            <Icon icon="mdi:logout" className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </aside>

        {/* Main content */}
        <main className="flex-1 pb-24 lg:pb-8 lg:pl-4 px-4 lg:px-0 overflow-x-hidden w-full max-w-full">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border px-2 py-2 z-50 w-full max-w-full">
        <div className="flex justify-around w-full max-w-full">
          {navItems.slice(0, 5).map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                aria-label={item.label}
                className={`flex flex-1 items-center justify-center py-2 rounded-lg transition-colors ${
                  isActive ? "text-primary" : "text-foreground"
                }`}
              >
                <NavigationIcon item={item} className="w-7 h-7 shrink-0" />
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default AppLayout;
