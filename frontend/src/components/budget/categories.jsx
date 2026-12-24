import {
  Car,
  DollarSign,
  Film,
  HeartPulse,
  Home,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Utensils,
  Zap,
} from "lucide-react";

export const getCategoryIcon = (iconName) => {
  switch (iconName) {
    case "Utilities":
    case "Zap":
      return <Zap className="w-4 h-4 text-amber-400" />;
    case "Food & Dining":
    case "Food":
    case "Utensils":
      return <Utensils className="w-4 h-4 text-emerald-400" />;
    case "Shopping":
    case "ShoppingBag":
      return <ShoppingBag className="w-4 h-4 text-purple-400" />;
    case "Entertainment":
    case "Film":
      return <Film className="w-4 h-4 text-pink-400" />;
    case "Groceries":
      return <ShoppingBag className="w-4 h-4 text-teal-400" />;
    case "Transportation":
    case "Car":
      return <Car className="w-4 h-4 text-blue-400" />;
    case "Healthcare":
    case "HeartPulse":
      return <HeartPulse className="w-4 h-4 text-rose-400" />;
    case "Subscriptions":
    case "Sparkles":
      return <Sparkles className="w-4 h-4 text-cyan-400" />;
    case "Housing":
    case "Home":
      return <Home className="w-4 h-4 text-indigo-400" />;
    case "Debt Transfer (Excluded)":
      return <ShieldCheck className="w-4 h-4 text-emerald-400" />;
    default:
      return <DollarSign className="w-4 h-4 text-slate-400" />;
  }
};

export const getCategoryColorClass = (cat) => {
  switch (cat) {
    case "Utilities":
      return "bg-amber-500/15 text-amber-300 border-amber-500/30";
    case "Food & Dining":
    case "Food":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    case "Shopping":
      return "bg-purple-500/15 text-purple-300 border-purple-500/30";
    case "Entertainment":
      return "bg-pink-500/15 text-pink-300 border-pink-500/30";
    case "Groceries":
      return "bg-teal-500/15 text-teal-300 border-teal-500/30";
    case "Transportation":
      return "bg-blue-500/15 text-blue-300 border-blue-500/30";
    case "Healthcare":
      return "bg-rose-500/15 text-rose-300 border-rose-500/30";
    case "Subscriptions":
      return "bg-cyan-500/15 text-cyan-300 border-cyan-500/30";
    case "Housing":
      return "bg-indigo-500/15 text-indigo-300 border-indigo-500/30";
    case "Debt Transfer (Excluded)":
      return "bg-emerald-500/20 text-emerald-400 border-emerald-500/40 font-bold";
    default:
      return "bg-slate-500/15 text-slate-300 border-slate-500/30";
  }
};

export const formatTxDate = (dateStr) => {
  try {
    if (!dateStr) return "Recent";
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  } catch {
    return dateStr;
  }
};
