import { useEffect, useState } from "react";
import type { TooltipProps } from "recharts";
import { formatMinutes } from "@/lib/journal/dates";

export interface HoursPoint {
  label: string;
  full: string;
  hours: number;
  minutes: number;
}

export interface GradePoint {
  label: string;
  full: string;
  value: number;
}

type RechartsModule = typeof import("recharts");

let loading: Promise<RechartsModule> | null = null;

function loadRecharts() {
  loading ??= import("recharts");
  return loading;
}

function useRecharts() {
  const [mod, setMod] = useState<RechartsModule | null>(null);
  useEffect(() => {
    let live = true;
    void loadRecharts().then((loaded) => {
      if (live) setMod(loaded);
    });
    return () => {
      live = false;
    };
  }, []);
  return mod;
}

function TipCard({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface px-3 py-2 text-sm text-ink">
      <p>{title}</p>
      <p className="text-muted">{detail}</p>
    </div>
  );
}

function HoursTip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload as HoursPoint | undefined;
  if (!point) return null;
  return <TipCard title={point.full} detail={point.minutes ? formatMinutes(point.minutes) : "нет записи"} />;
}

function GradeTip({ active, payload }: TooltipProps<number, string>) {
  if (!active || !payload?.length) return null;
  const point = payload[0]?.payload as GradePoint | undefined;
  if (!point) return null;
  return <TipCard title={point.full} detail={point.value.toLocaleString("ru-RU")} />;
}

export function HoursChart({ points }: { points: HoursPoint[] }) {
  const charts = useRecharts();
  if (!charts) return <div className="h-48 rounded-2xl bg-surface-2" />;
  const { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip } = charts;
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points}>
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 12 }} />
          <Tooltip content={<HoursTip />} cursor={{ fill: "var(--accent-soft)" }} />
          <Bar dataKey="hours" fill="var(--accent)" radius={[6, 6, 0, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GradesChart({ points, scale }: { points: GradePoint[]; scale: number }) {
  const charts = useRecharts();
  if (!charts) return <div className="h-48 rounded-2xl bg-surface-2" />;
  const { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } = charts;
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={points}>
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "var(--muted)", fontSize: 12 }} />
          <YAxis hide domain={[0, scale]} />
          <Tooltip content={<GradeTip />} cursor={{ fill: "var(--accent-soft)" }} />
          <Bar dataKey="value" fill="var(--accent)" radius={[6, 6, 0, 0]} maxBarSize={18} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
