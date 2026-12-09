import { usePreferences, useSavePreferences } from "@/shared/hooks/use-preferences";
import H1 from "@/shared/components/typography/h1";
import P from "@/shared/components/typography/p";
import IconAction from "@/shared/components/icon-action";
import PageLayout from "@/shared/components/page-layout";
import { useEffect, useState, type CSSProperties } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import PomodoroSettings from "@/features/pomodoro/components/pomodoro-settings";
import { usePomodoroShortcut } from "@/features/pomodoro/hooks/use-pomodoro-shortcut";
import {
  formatTime,
  freshTimer,
  modes,
  readMinutes,
  readTimer,
  writeTimer,
} from "@/features/pomodoro/lib/pomodoro-timer";
import type { Durations } from "@/shared/types/types";
import "@/features/pomodoro/styles/pomodoro.css";

export default function Pomodoro() {
  const preferences = usePreferences();
  if (preferences.isPending) return <P role="status">Завантаження…</P>;
  if (preferences.isError) return <P role="alert">{preferences.error.message}</P>;
  return <PomodoroTimer minutes={readMinutes(preferences.data?.minutes)} />;
}

function PomodoroTimer({ minutes }: { minutes: Durations }) {
  const savePreferences = useSavePreferences();
  const [timer, setTimer] = useState(() => readTimer(minutes));
  const [now, setNow] = useState(Date.now);
  const { mode, deadline } = timer;
  const total = minutes[mode] * 60_000;
  const remainingAt = (time: number) =>
    deadline === null
      ? timer.remaining
      : Math.min(total, Math.max(0, deadline - time));
  const remaining = remainingAt(now);
  const running = deadline !== null && remaining > 0;
  const nextMode = mode === "focus" ? "break" : "focus";
  const completion =
    remaining === 0
      ? mode === "focus"
        ? "Час на перерву."
        : "Перерву завершено."
      : "";
  const timerAction = running
    ? "Пауза"
    : remaining === 0
      ? nextMode === "break"
        ? "Почати перерву"
        : "Почати фокус"
      : remaining < total
        ? "Продовжити"
        : "Почати";

  useEffect(() => writeTimer(timer), [timer]);

  useEffect(() => {
    if (deadline === null) return;
    const end = deadline;
    function tick() {
      const current = Date.now();
      setNow(current);
      if (current >= end) {
        setTimer((timer) =>
          timer.deadline === end
            ? { ...timer, remaining: 0, deadline: null }
            : timer,
        );
      }
    }

    tick();
    const interval = window.setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [deadline]);

  function toggleTimer() {
    const current = Date.now();
    setNow(current);
    if (running) {
      setTimer({ mode, remaining: remainingAt(current), deadline: null });
    } else {
      const next = remaining === 0 ? freshTimer(nextMode, minutes) : timer;
      setTimer({ ...next, deadline: current + next.remaining });
    }
  }

  usePomodoroShortcut(toggleTimer);

  async function saveMinutes(next: Durations) {
    await savePreferences.mutateAsync({ minutes: next });
    if (next[mode] !== minutes[mode]) setTimer(freshTimer(mode, next));
  }

  return (
    <PageLayout actions={
      <>
        <div
          className="view-switch flex flex-wrap gap-0.75 [@media(max-width:767px)]:max-w-full [&_button]:text-muted-foreground [&_button[aria-pressed=true]]:bg-accent [&_button[aria-pressed=true]]:text-foreground"
          role="group"
          aria-label="Режим таймера"
        >
          {modes.map(({ id, label, icon: Icon }) => (
            <IconAction
              key={id}
              label={`${label} · ${minutes[id]} хв`}
              aria-label={label}
              aria-pressed={mode === id}
              onClick={() => {
                if (id !== mode) setTimer(freshTimer(id, minutes));
              }}
            >
              <Icon aria-hidden="true" />
            </IconAction>
          ))}
        </div>
        <IconAction
          label={timerAction}
          variant="default"
          onClick={toggleTimer}
          aria-keyshortcuts="Space"
        >
          {running ? <Pause /> : <Play />}
        </IconAction>
        <IconAction
          label="Скинути"
          onClick={() => setTimer(freshTimer(mode, minutes))}
        >
          <RotateCcw />
        </IconAction>
        <PomodoroSettings minutes={minutes} onSave={saveMinutes} />
      </>
    }>
      <div className="pomodoro flex flex-col min-h-[calc(100svh-var(--page-actions-bottom)-58px)] [@media(max-height:560px)]:pb-[calc(var(--page-actions-bottom)+52px)]">
        <H1
          id="pomodoro-title"
          className="page-title-inset px-(--page-inline) pt-(--page-top)"
        >
          Pomodoro
        </H1>
        <div className="pomodoro-panel [--timer-color:#d7857c] flex-1 grid place-items-center py-[clamp(16px,5svh,56px)] px-[clamp(16px,4vw,48px)] data-[mode=break]:[--timer-color:var(--green)]" data-mode={mode}>
          <div
            className="pomodoro-dial [--ring-width:clamp(3px,0.48vw,6px)] relative grid place-items-center w-[min(100%,530px,max(190px,calc(100svh-290px)))] aspect-square [container-type:inline-size] rounded-full [@media(max-height:560px)]:w-[min(100%,clamp(128px,calc(100svh-240px),320px))]"
            style={
              {
                "--timer-progress": `${(remaining / total) * 100}%`,
              } as CSSProperties
            }
          >
            <div
              className="pomodoro-clock relative z-1 text-[clamp(28px,22cqi,116px)] font-bold tabular-nums tracking-[-.065em] leading-none"
              role="timer"
              aria-label="Залишилось часу"
            >
              {formatTime(remaining)}
            </div>
          </div>
        </div>
        <P className="sr-only" role="status">
          {completion}
        </P>
      </div>
    </PageLayout>
  );
}
