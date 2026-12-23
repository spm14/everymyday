import { useState } from "react";
import { PageHeader } from "@/components/ui";

type Op = "+" | "−" | "×" | "÷";

function compute(left: number, op: Op, right: number): number | null {
  if (op === "+") return left + right;
  if (op === "−") return left - right;
  if (op === "×") return left * right;
  if (right === 0) return null;
  return left / right;
}

function pretty(value: number): string {
  if (!Number.isFinite(value)) return "Ошибка";
  const rounded = Math.round(value * 1e10) / 1e10;
  return String(rounded).replace(".", ",");
}

function parseDisplay(value: string): number {
  return Number(value.replace(",", "."));
}

export function CalcPage() {
  const [display, setDisplay] = useState("0");
  const [acc, setAcc] = useState<number | null>(null);
  const [op, setOp] = useState<Op | null>(null);
  const [fresh, setFresh] = useState(true);
  const [history, setHistory] = useState<string[]>([]);

  function digit(value: string) {
    if (display === "Ошибка" || fresh || display === "0") {
      setDisplay(value);
      setFresh(false);
      return;
    }
    if (display.replace("-", "").length >= 12) return;
    setDisplay(display + value);
  }

  function decimal() {
    if (display === "Ошибка" || fresh) {
      setDisplay("0,");
      setFresh(false);
      return;
    }
    if (!display.includes(",")) setDisplay(`${display},`);
  }

  function apply(next: Op) {
    if (display === "Ошибка") return;
    const current = parseDisplay(display);
    if (acc != null && op && !fresh) {
      const result = compute(acc, op, current);
      if (result == null) {
        setDisplay("Ошибка");
        setAcc(null);
        setOp(null);
        setFresh(true);
        return;
      }
      setAcc(result);
      setDisplay(pretty(result));
    } else {
      setAcc(current);
    }
    setOp(next);
    setFresh(true);
  }

  function equals() {
    if (acc == null || !op || display === "Ошибка") return;
    const current = parseDisplay(display);
    const result = compute(acc, op, current);
    if (result == null) {
      setDisplay("Ошибка");
      setAcc(null);
      setOp(null);
      setFresh(true);
      return;
    }
    setHistory((items) => [`${pretty(acc)} ${op} ${pretty(current)} = ${pretty(result)}`, ...items].slice(0, 8));
    setDisplay(pretty(result));
    setAcc(null);
    setOp(null);
    setFresh(true);
  }

  function clearAll() {
    setDisplay("0");
    setAcc(null);
    setOp(null);
    setFresh(true);
  }

  function sign() {
    if (display === "Ошибка" || display === "0") return;
    setDisplay(display.startsWith("-") ? display.slice(1) : `-${display}`);
    setFresh(false);
  }

  function percent() {
    if (display === "Ошибка") return;
    setDisplay(pretty(parseDisplay(display) / 100));
    setFresh(true);
  }

  const keys: Array<{ label: string; action: () => void; tone?: "soft" | "accent" | "wide" }> = [
    { label: "C", action: clearAll, tone: "soft" },
    { label: "±", action: sign, tone: "soft" },
    { label: "%", action: percent, tone: "soft" },
    { label: "÷", action: () => apply("÷"), tone: "accent" },
    { label: "7", action: () => digit("7") },
    { label: "8", action: () => digit("8") },
    { label: "9", action: () => digit("9") },
    { label: "×", action: () => apply("×"), tone: "accent" },
    { label: "4", action: () => digit("4") },
    { label: "5", action: () => digit("5") },
    { label: "6", action: () => digit("6") },
    { label: "−", action: () => apply("−"), tone: "accent" },
    { label: "1", action: () => digit("1") },
    { label: "2", action: () => digit("2") },
    { label: "3", action: () => digit("3") },
    { label: "+", action: () => apply("+"), tone: "accent" },
    { label: "0", action: () => digit("0"), tone: "wide" },
    { label: ",", action: decimal },
    { label: "=", action: equals, tone: "accent" },
  ];

  return (
    <div className="mx-auto max-w-md">
      <PageHeader kicker="Считать вручную" title="Калькулятор" />
      <div className="rounded-3xl border border-line bg-surface p-4">
        <p className="min-h-6 text-right text-sm text-muted">{acc != null && op ? `${pretty(acc)} ${op}` : " "}</p>
        <p className="truncate text-right font-display text-5xl tabular-nums">{display}</p>
        <div className="mt-4 grid grid-cols-4 gap-2">
          {keys.map((key) => (
            <button
              key={key.label}
              type="button"
              onClick={key.action}
              className={`h-14 rounded-2xl text-lg ${key.tone === "wide" ? "col-span-2" : ""} ${
                key.tone === "accent" ? "bg-accent text-accent-ink" : key.tone === "soft" ? "bg-accent-soft text-ink" : "bg-bg text-ink"
              }`}
            >
              {key.label}
            </button>
          ))}
        </div>
      </div>
      {history.length > 0 ? (
        <ul className="mt-4 space-y-1 text-right text-sm text-muted">
          {history.map((item) => (
            <li key={item} className="tabular-nums">
              {item}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
