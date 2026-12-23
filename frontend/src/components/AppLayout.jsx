import React, { useState, useEffect, useRef } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import {
  TrendingDown,
  LayoutDashboard,
  GitCompare,
  Settings as SettingsIcon,
  LogOut,
  Menu,
  X,
  Download,
  HelpCircle,
  ShieldCheck,
  ChevronRight,
  Calculator,
  Plus,
} from "lucide-react";
import { toast } from "sonner";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, testid: "nav-dashboard" },
  { to: "/spending", label: "Spending & Budget", icon: Calculator, testid: "nav-spending" },
  { to: "/debts", label: "Debt Planner", icon: TrendingDown, testid: "nav-debt-planner" },
  { to: "/strategies", label: "Strategies", icon: GitCompare, testid: "nav-strategies" },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // null | 'notifications' | 'accounts' | 'help'

  const menuRef = useRef(null);
  const mobileMenuRef = useRef(null);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth) * 100;
      const y = (e.clientY / window.innerHeight) * 100;
      document.documentElement.style.setProperty("--mouse-x", `${x}%`);
      document.documentElement.style.setProperty("--mouse-y", `${y}%`);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(e.target)) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const onLogout = async () => {
    await logout();
    toast.success("Signed out.");
    navigate("/", { replace: true });
  };

  // Reusable Dropdown Menu Card
  const renderDropdownContent = (closeMenu) => (
    <div
      className="absolute left-0 mt-2 w-80 rounded-2xl glass-strong border border-white/15 p-2 shadow-2xl z-50 animate-fadeIn"
      style={{ backdropFilter: "blur(24px)" }}
    >
      {/* Profile Header */}
      <div className="p-3 rounded-xl bg-white/5 border border-white/5 mb-2">
        <div className="flex items-center gap-2.5">
          {user?.picture ? (
            <img src={user.picture} alt="" className="w-8 h-8 rounded-full" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-xs font-semibold text-blue-300">
              {(user?.name || user?.email || "U").slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">{user?.name || "Your account"}</p>
            <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Main Options */}
      <div className="space-y-0.5 text-xs">
        {/* Settings */}
        <button
          type="button"
          onClick={() => {
            closeMenu();
            navigate("/settings");
          }}
          className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition group text-left"
          data-testid="dropdown-settings-btn"
        >
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center group-hover:scale-105 transition">
              <SettingsIcon className="w-4 h-4" />
            </div>
            <div>
              <span className="font-medium text-white block">Settings &amp; Preferences</span>
              <span className="text-[10px] text-slate-400 block">Profile, security, auto-pay buffer</span>
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 transition" />
        </button>



        {/* Spend Calculator & Budget Planner */}
        <button
          type="button"
          onClick={() => {
            closeMenu();
            navigate("/dashboard#spend-budget-planner");
            setTimeout(() => {
              const el = document.getElementById("spend-budget-planner");
              if (el) {
                el.scrollIntoView({ behavior: "smooth", block: "start" });
              }
            }, 100);
          }}
          className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition group text-left"
          data-testid="dropdown-budget-btn"
        >
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-teal-500/10 text-teal-400 flex items-center justify-center group-hover:scale-105 transition">
              <Calculator className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-medium text-white block">Spend Calculator &amp; Budget</span>
                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-teal-500/20 text-teal-300">
                  New
                </span>
              </div>
              <span className="text-[10px] text-slate-400 block">Cash flow, 50/30/20 &amp; surplus simulator</span>
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 transition" />
        </button>

        {/* Export Payoff Blueprint */}
        <button
          type="button"
          onClick={() => {
            closeMenu();
            window.print();
          }}
          className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition group text-left"
          data-testid="dropdown-export-btn"
        >
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center group-hover:scale-105 transition">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <span className="font-medium text-white block">Export Payoff Blueprint</span>
              <span className="text-[10px] text-slate-400 block">Printable summary &amp; PDF checklist</span>
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 transition" />
        </button>

        {/* Help & Methodology */}
        <button
          type="button"
          onClick={() => {
            closeMenu();
            setActiveModal("help");
          }}
          className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/10 text-slate-300 hover:text-white transition group text-left"
          data-testid="dropdown-help-btn"
        >
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center group-hover:scale-105 transition">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <span className="font-medium text-white block">Help &amp; Strategy Guide</span>
              <span className="text-[10px] text-slate-400 block">Avalanche vs Snowball formulas</span>
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-300 transition" />
        </button>
      </div>

      {/* Footer / Sign Out */}
      <div className="pt-2 mt-2 border-t border-white/5">
        <button
          type="button"
          onClick={() => {
            closeMenu();
            onLogout();
          }}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition"
          data-testid="dropdown-logout-btn"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      {/* Sidebar (Desktop) */}
      <aside className="hidden lg:flex w-64 flex-col border-r border-white/5 p-6 sticky top-0 h-screen">
        {/* Top Header with Logo & 3-Horizontal-Line Dropdown Button */}
        <div className="flex items-center justify-between gap-2 mb-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl glass glow-blue flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-blue-400" />
            </div>
            <span className="font-display text-lg tracking-tight font-medium">DebtWise</span>
          </div>

          {/* Reactive 3 Horizontal Lines Dropdown Button */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              className={`p-2 rounded-xl border transition flex items-center justify-center relative ${
                menuOpen
                  ? "bg-blue-600/20 border-blue-500/40 text-blue-400"
                  : "glass hover:bg-white/10 border-white/10 text-slate-300 hover:text-white"
              }`}
              title="Quick Menu & Settings"
              data-testid="header-menu-btn"
            >
              <Menu className="w-4 h-4" />
            </button>

            {menuOpen && renderDropdownContent(() => setMenuOpen(false))}
          </div>
        </div>

        {/* Primary navigation */}
        <nav className="flex flex-col gap-1 flex-1">
          {navItems.map(({ to, label, icon: Icon, testid }) => (
            <NavLink
              key={to}
              to={to}
              data-testid={testid}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  isActive
                    ? "bg-blue-600/15 border border-blue-500/30 text-white"
                    : "text-slate-400 hover:bg-white/5 hover:text-white border border-transparent"
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User Card */}
        <div className="glass-subtle rounded-xl p-4 mt-6" data-testid="user-card">
          <div className="flex items-center gap-3">
            {user?.picture ? (
              <img src={user.picture} alt="" className="w-9 h-9 rounded-full" />
            ) : (
              <div className="w-9 h-9 rounded-full bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-sm font-medium text-blue-300">
                {(user?.name || user?.email || "U").slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{user?.name || "User"}</p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-white/5">
            <button
              onClick={() => navigate("/settings")}
              className="flex-1 flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg py-1.5 transition-colors"
              data-testid="settings-btn"
            >
              <SettingsIcon className="w-3.5 h-3.5" />
              Settings
            </button>
            <button
              onClick={onLogout}
              className="flex-1 flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-red-400 bg-white/5 hover:bg-red-500/10 border border-white/10 hover:border-red-500/20 rounded-lg py-1.5 transition-colors"
              data-testid="logout-btn"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-20 glass-strong border-b border-white/5">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            {/* Reactive 3 Horizontal Lines Dropdown Button */}
            <div className="relative" ref={mobileMenuRef}>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`p-1.5 rounded-lg border transition flex items-center justify-center relative ${
                  mobileMenuOpen
                    ? "bg-blue-600/20 border-blue-500/40 text-blue-400"
                    : "glass hover:bg-white/10 border-white/10 text-slate-300 hover:text-white"
                }`}
                title="Quick Menu & Settings"
                data-testid="mobile-header-menu-btn"
              >
                <Menu className="w-4 h-4" />
              </button>

              {mobileMenuOpen && renderDropdownContent(() => setMobileMenuOpen(false))}
            </div>

            <div className="w-7 h-7 rounded-lg glass-subtle flex items-center justify-center">
              <TrendingDown className="w-4 h-4 text-blue-400" />
            </div>
            <span className="font-display tracking-tight font-medium">DebtWise</span>
          </div>

          <button
            onClick={onLogout}
            className="text-xs text-slate-400 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10"
            data-testid="mobile-logout-btn"
          >
            <LogOut className="w-3.5 h-3.5" /> Exit
          </button>
        </div>

        <nav className="flex overflow-x-auto px-4 pb-3 gap-2">
          {navItems.map(({ to, label, icon: Icon, testid }) => (
            <NavLink
              key={to}
              to={to}
              data-testid={`mobile-${testid}`}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap ${
                  isActive
                    ? "bg-blue-600/15 border border-blue-500/30 text-white"
                    : "text-slate-400 bg-white/5 border border-white/10"
                }`
              }
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <main className="flex-1 min-w-0 pt-32 lg:pt-0 flex flex-col">
        {/* Desktop Header Pill Navigation (Matching Screenshot) */}
        <header className="hidden lg:flex items-center justify-between px-8 py-3.5 border-b border-white/5 sticky top-0 z-30 glass-strong backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl glass glow-blue flex items-center justify-center">
                <TrendingDown className="w-4 h-4 text-blue-400" />
              </div>
              <span className="font-display text-base tracking-tight font-semibold text-white">DebtWise</span>
            </div>
          </div>

          {/* Primary Top Pill Nav */}
          <nav className="flex items-center gap-1 p-1 rounded-xl bg-slate-900/80 border border-white/10 text-xs">
            {navItems.map(({ to, label, icon: Icon, testid }) => (
              <NavLink
                key={to}
                to={to}
                data-testid={`top-${testid}`}
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-lg font-medium transition flex items-center gap-1.5 ${
                    isActive
                      ? "bg-blue-600 text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]"
                      : "text-slate-400 hover:text-white"
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate("/debts")}
              className="text-xs bg-blue-600 hover:bg-blue-500 text-white font-medium px-3.5 py-1.5 rounded-lg transition shadow-[0_0_15px_rgba(37,99,235,0.4)] flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Debt</span>
            </button>
          </div>
        </header>

        <div className="p-6 md:p-10 max-w-7xl mx-auto flex-1 w-full">
          <Outlet />
        </div>
      </main>

      {/* ======================================================== */}
      {/* MODAL 3: HELP & METHODOLOGY */}
      {/* ======================================================== */}
      {activeModal === "help" && (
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
                onClick={() => setActiveModal(null)}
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
                onClick={() => setActiveModal(null)}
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
