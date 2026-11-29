import { ArrowDown, ArrowUp } from "lucide-react";

export default function StatCard({
  icon: Icon,
  value,
  label,
  change,
  trend = "up",
  subtitle,
  color = "text-violet-600",
  className = "",
}) {
  const isDown = trend === "down";
  const TrendIcon = isDown ? ArrowDown : ArrowUp;

  return (
    <article
      className={`min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className={`truncate text-2xl font-semibold ${color}`}>{value}</p>
        <Icon aria-hidden="true" className={`size-5 shrink-0 ${color}`} />
      </div>

      <p className="mt-1 truncate text-sm text-slate-600">{label}</p>

      {(change != null || subtitle) && (
        <div className="mt-2 flex items-center gap-2">
          {change != null && (
            <span
              aria-label={`${isDown ? "Decreased" : "Increased"} ${change}`}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs font-medium leading-none ${
                isDown
                  ? "bg-red-50 text-red-700"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              <TrendIcon aria-hidden="true" className="size-3" />
              {change}
            </span>
          )}
          {subtitle && (
            <p className="truncate text-xs text-slate-500">{subtitle}</p>
          )}
        </div>
      )}
    </article>
  );
}