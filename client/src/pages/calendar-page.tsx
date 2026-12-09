import IconAction from "@/shared/components/icon-action";
import PageLayout from "@/shared/components/page-layout";
import {
  CalendarCheck2,
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import {
  periodLabels,
  periodOrder,
} from "@/features/project/lib/calendar-events";
import { useCalendar } from "@/features/project/hooks/use-calendar";
import Calendar from "@/features/project/views/calendar";

export default function CalendarPage() {
  const calendar = useCalendar();
  const { period, controls } = calendar;

  return (
    <PageLayout
      actions={
        <>
          <IconAction label="Сьогодні" onClick={() => controls.showToday()}>
            <CalendarCheck2 aria-hidden="true" />
          </IconAction>
          <IconAction
            label="Попередній період"
            onClick={() => controls.step(-1)}
          >
            <ChevronLeft />
          </IconAction>
          <IconAction label="Наступний період" onClick={() => controls.step(1)}>
            <ChevronRight />
          </IconAction>
          <div
            className="flex flex-wrap gap-0.75 [@media(max-width:767px)]:flex-nowrap [@media(max-width:767px)]:max-w-full [&_button]:text-muted-foreground [&_button[aria-pressed=true]]:bg-accent [&_button[aria-pressed=true]]:text-foreground"
            role="group"
            aria-label="Період календаря"
          >
            {periodOrder.map((key) => (
              <IconAction
                key={key}
                label={periodLabels[key]}
                aria-pressed={period === key}
                onClick={() => controls.changePeriod(key)}
              >
                {key === "week" ? (
                  <CalendarRange aria-hidden="true" />
                ) : (
                  <CalendarDays aria-hidden="true" />
                )}
              </IconAction>
            ))}
          </div>
          <IconAction
            label="Нова подія"
            variant="default"
            onClick={() => controls.createEvent()}
          >
            <Plus aria-hidden="true" />
          </IconAction>
        </>
      }
    >
      <Calendar calendar={calendar} />
    </PageLayout>
  );
}
