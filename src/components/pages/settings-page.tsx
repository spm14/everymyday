import { useRef, useState } from "react";
import { Button, PageHeader, Panel } from "@/components/ui";
import { controlClass } from "@/components/ui";
import { ACCENTS } from "@/lib/journal/catalog";
import { todayKey } from "@/lib/journal/dates";
import { serializeJournal, useJournal } from "@/lib/journal/store";
import type { AccentId, ThemeMode } from "@/lib/journal/types";

const THEMES: Array<{ id: ThemeMode; label: string }> = [
  { id: "light", label: "Светлая" },
  { id: "dark", label: "Тёмная" },
  { id: "system", label: "Как в системе" },
];

export function SettingsPage() {
  const settings = useJournal((state) => state.settings);
  const setSettings = useJournal((state) => state.setSettings);
  const resetAll = useJournal((state) => state.resetAll);
  const loadDemo = useJournal((state) => state.loadDemo);
  const importRaw = useJournal((state) => state.importRaw);
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);

  function download() {
    const blob = new Blob([serializeJournal(useJournal.getState())], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sutki-${todayKey()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Файл сохранён");
  }

  return (
    <div className="max-w-2xl">
      <PageHeader kicker="Только на этом устройстве" title="Настройки" />
      <div className="space-y-3">
        <Panel>
          <label className="text-sm text-muted" htmlFor="display-name">
            Как к вам обращаться
            <input
              id="display-name"
              className={`${controlClass} mt-1.5`}
              value={settings.name}
              maxLength={40}
              placeholder="Имя"
              onChange={(event) => setSettings({ name: event.target.value })}
            />
          </label>
          <p className="mt-2 text-xs text-muted">Имя появится в приветствии на сегодняшнем экране.</p>
        </Panel>
        <Panel>
          <p className="text-sm text-muted">Тема</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => setSettings({ theme: theme.id })}
                className={`h-11 rounded-full px-4 text-sm ${settings.theme === theme.id ? "bg-accent text-accent-ink" : "bg-surface-2 text-ink"}`}
              >
                {theme.label}
              </button>
            ))}
          </div>
        </Panel>
        <Panel>
          <p className="text-sm text-muted">Цвет</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ACCENTS.map((accent) => (
              <button
                key={accent.id}
                type="button"
                onClick={() => setSettings({ accent: accent.id as AccentId })}
                className={`flex h-11 items-center gap-2 rounded-full px-3 text-sm ${settings.accent === accent.id ? "bg-accent-soft text-ink" : "bg-surface-2 text-ink"}`}
              >
                <span className={`size-4 rounded-full ${accent.swatch}`} />
                {accent.label}
              </button>
            ))}
          </div>
        </Panel>
        <Panel>
          <p className="text-sm text-muted">Цель по воде, стаканов</p>
          <div className="mt-3 flex items-center gap-3">
            <Button type="button" variant="ghost" onClick={() => setSettings({ waterGoal: Math.max(4, settings.waterGoal - 1) })}>
              −
            </Button>
            <p className="w-8 text-center font-display text-3xl tabular-nums">{settings.waterGoal}</p>
            <Button type="button" variant="ghost" onClick={() => setSettings({ waterGoal: Math.min(16, settings.waterGoal + 1) })}>
              +
            </Button>
          </div>
        </Panel>
        <Panel>
          <p className="text-sm text-muted">Данные</p>
          <p className="mt-1 text-sm">Резервная копия — это файл JSON. Его можно вернуть на этом же устройстве.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" variant="soft" onClick={download}>
              Скачать копию
            </Button>
            <Button type="button" variant="ghost" onClick={() => fileRef.current?.click()}>
              Восстановить
            </Button>
            <Button type="button" variant="ghost" onClick={loadDemo}>
              Загрузить пример
            </Button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                const error = importRaw(String(reader.result ?? ""));
                setMessage(error ?? "Данные восстановлены");
              };
              reader.readAsText(file);
            }}
          />
          <div className="mt-4 border-t border-line pt-4">
            {confirmReset ? (
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm">Стереть все записи?</p>
                <Button type="button" onClick={() => { resetAll(); setConfirmReset(false); setMessage("Дневник пуст"); }}>
                  Да, стереть
                </Button>
                <Button type="button" variant="ghost" onClick={() => setConfirmReset(false)}>
                  Отмена
                </Button>
              </div>
            ) : (
              <Button type="button" variant="quiet" onClick={() => setConfirmReset(true)}>
                Стереть все данные
              </Button>
            )}
          </div>
          {message ? <p className="mt-3 text-sm text-muted">{message}</p> : null}
        </Panel>
      </div>
    </div>
  );
}
