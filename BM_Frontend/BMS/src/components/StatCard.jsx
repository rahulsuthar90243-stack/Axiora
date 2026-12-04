import { ArrowDown, ArrowUp } from "lucide-react";

export default function StatCard({
  icon: Icon,
  value,
  label,
  change,
  trend = "up",
  subtitle,
  color = "text-violet-600",
  valueColor = "text-slate-800",
  className = "",
}) {
  const isDown = trend === "down";
  const TrendIcon = isDown ? ArrowDown : ArrowUp;

  return (
    <article
      className={`min-w-0 rounded-lg border border-slate-200 bg-white p-4 shadow-sm ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-xs font-medium text-slate-500">{label}</p>
        <Icon aria-hidden="true" className={`size-4 shrink-0 ${color}`} />
      </div>

      <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
        <p className={`truncate text-2xl font-semibold tracking-tight ${valueColor}`}>
          {value}
        </p>
        {(change != null || subtitle) && (
          <div className="flex min-w-0 items-center gap-1.5">
            {change != null && (
              <span
                aria-label={`${isDown ? "Decreased" : "Increased"} ${change}`}
                className={`inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-1 text-[10px] font-medium leading-none ${
                  isDown
                    ? "bg-red-50 text-red-700"
                    : "bg-emerald-50 text-emerald-700"
                }`}
              >
                <TrendIcon aria-hidden="true" className="size-2.5" />
                {change}
              </span>
            )}
            {subtitle && (
              <p className="truncate text-[10px] text-slate-400">{subtitle}</p>
            )}
          </div>
        )}
      </div>
    </article>
  );
}