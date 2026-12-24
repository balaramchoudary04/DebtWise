export const card = "rounded-2xl border border-[#222B45] bg-[#0E1428] p-6";
export const primaryBtn = "h-11 rounded-[10px] bg-[#2F5FE8] px-[18px] text-sm font-semibold text-white hover:bg-[#3D6BF0]";
export const secondaryBtn = "h-11 rounded-[10px] border border-[#38436A] bg-[#0E1428] px-[18px] text-sm font-medium hover:bg-[#17234A]";

// The month that is `offset` months after the current one, as "Jan 2027".
export function monthLabel(offset) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + offset, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" });
}
