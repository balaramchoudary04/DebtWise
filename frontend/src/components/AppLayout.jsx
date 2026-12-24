import React, { useState } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  TrendingDown,
  LayoutDashboard,
  GitCompare,
  Settings as SettingsIcon,
  LogOut,
  X,
  Printer,
  HelpCircle,
  ShieldCheck,
  Calculator,
  CalendarDays,
} from "lucide-react";
import { toast } from "sonner";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, testid: "nav-dashboard" },
  { to: "/spending", label: "Spending", icon: Calculator, testid: "nav-spending" },
  { to: "/debts", label: "Debts", icon: TrendingDown, testid: "nav-debt-planner" },
  { to: "/strategies", label: "Strategies", icon: GitCompare, testid: "nav-strategies" },
  { to: "/calendar", label: "Calendar", icon: CalendarDays, testid: "nav-calendar" },
  { to: "/settings", label: "Settings", icon: SettingsIcon, testid: "settings-btn" },
];

const navClass = ({ isActive }) =>
  `flex items-center gap-3 whitespace-nowrap rounded-[10px] px-3 py-3 text-sm ${
    isActive ? "bg-[#17234A] font-semibold text-[#A9C1FF]" : "text-[#C0C8DE] hover:bg-[#17234A]/60"
  }`;

const sideBtn = "flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm text-[#C0C8DE] hover:bg-[#17234A]/60";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showHelp, setShowHelp] = useState(false);

  const onLogout = async () => {
    await logout();
    toast.success("Signed out.");
    navigate("/", { replace: true });
  };

  // Only the dashboard has a print layout, so go there first.
  const printSummary = () => {
    navigate("/dashboard");
    setTimeout(() => window.print(), 600);
  };

  const links = navItems.map(({ to, label, icon: Icon, testid }) => (
    <NavLink key={to} to={to} data-testid={testid} className={navClass}>
      <Icon className="h-4 w-4" />
      {label}
    </NavLink>
  ));

  return (
    <div className="min-h-screen bg-[#060A18] text-[#EEF1F8] lg:flex print:bg-white">
      <aside className="sticky top-0 hidden h-screen w-56 flex-none flex-col overflow-y-auto border-r border-[#222B45] bg-[#0E1428] px-4 py-7 lg:flex print:hidden">
        <p className="px-3 pb-5 font-display text-[22px] font-semibold">DebtWise</p>
        <nav aria-label="Main" className="flex flex-col gap-1">{links}</nav>
        <div className="mt-auto flex flex-col gap-1 border-t border-[#222B45] pt-4">
          <button type="button" onClick={() => setShowHelp(true)} className={sideBtn} data-testid="help-btn">
            <HelpCircle className="h-4 w-4" /> Help
          </button>
          <button type="button" onClick={printSummary} className={sideBtn} data-testid="print-btn">
            <Printer className="h-4 w-4" /> Print summary
          </button>
          <button type="button" onClick={onLogout} className={sideBtn} data-testid="logout-btn">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
          <p className="truncate px-3 pt-2 text-xs text-[#9AA4BF]" data-testid="user-card">{user?.email}</p>
        </div>
      </aside>

      <div className="border-b border-[#222B45] bg-[#0E1428] lg:hidden print:hidden">
        <div className="flex items-center justify-between px-4 pt-3">
          <p className="font-display text-lg font-semibold">DebtWise</p>
          <div className="flex">
            <button type="button" onClick={() => setShowHelp(true)} aria-label="Help" className="p-3">
              <HelpCircle className="h-4 w-4" />
            </button>
            <button type="button" onClick={onLogout} aria-label="Sign out" className="p-3" data-testid="mobile-logout-btn">
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
        <nav aria-label="Main" className="flex gap-1 overflow-x-auto px-3 pb-2">{links}</nav>
      </div>

      <main className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-6xl p-5 md:p-8">
          <Outlet />
        </div>
      </main>

      {showHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="glass-strong rounded-3xl p-6 sm:p-8 max-w-xl w-full border border-white/15 shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-medium text-white">Help &amp; Strategy Guide</h3>
                  <p className="text-xs text-slate-400">How DebtWise optimizes your debt elimination</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1 text-xs">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <h4 className="font-semibold text-white mb-1 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-blue-400" />
                  Debt Avalanche (Pay Least Interest)
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  Focuses every extra dollar on the debt with the highest APR, while paying minimums on the rest. Mathematically guarantees the lowest total finance charges and fastest debt-free date.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <h4 className="font-semibold text-white mb-1 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Debt Snowball (Fastest Momentum)
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  Focuses on the smallest account balance first. Eliminates individual accounts quickly to generate motivational psychological wins that keep you committed.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <h4 className="font-semibold text-white mb-1 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  Cash Flow Relief (Highest Bill First)
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  Eliminates the largest monthly payment first. Maximizes your breathing room by immediately freeing up significant monthly cash flow.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                <h4 className="font-semibold text-blue-300 mb-1 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  Bank-Grade Security
                </h4>
                <p className="text-slate-300 leading-relaxed">
                  DebtWise utilizes 256-bit AES encryption. Financial account connections through Plaid are read-only and tokenized; your banking credentials are never visible or stored on our servers.
                </p>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/10 text-right">
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
