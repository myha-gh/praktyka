import H1 from "@/shared/components/typography/h1";
import P from "@/shared/components/typography/p";
import { Link } from "@tanstack/react-router";
import FullCalendar from "@fullcalendar/react";
import interactionPlugin, { type DropArg } from "@fullcalendar/interaction";
import timeGridPlugin from "@fullcalendar/timegrid";
import ukLocale from "@fullcalendar/core/locales/uk";
import {
  carouselViews,
  timeFormat,
  weekdays,
  weekView,
} from "../lib/calendar-events";
import { validBlockRange } from "../lib/task-scheduling";
import type { useCalendar } from "../hooks/use-calendar";
import { useCalendarSidebar } from "../hooks/use-calendar-sidebar";
import MonthCarousel from "../components/month-carousel";
import CalendarSidebar from "../components/calendar-sidebar";
import CalendarDialogs from "../components/calendar-dialogs";
import "../styles/calendar.css";

export default function Calendar({ calendar }: {
  calendar: ReturnType<typeof useCalendar>;
}) {
  const { tasksOpen, setTasksOpen, closeMobileTasks } = useCalendarSidebar();
  const {
    period,
    title,
    group,
    lessonCount,
    hiddenSubjectCount,
    timeGrid,
    monthProps,
    weekProps,
    sidebarProps,
    dialogs,
  } = calendar;

  function dropTask(event: DropArg) {
    if (monthProps.onDrop(event) && event.allDay) closeMobileTasks();
  }

  return (
    <section
      className="calendar-page [--calendar-bottom:calc(var(--page-actions-bottom)+54px)] grid grid-rows-[auto_minmax(0,1fr)] h-svh overflow-clip max-[767px]:[--calendar-bottom:calc(var(--page-actions-bottom)+70px)] max-[767px]:h-dvh"
      aria-label={group ? `Календар групи ${group.name}` : "Календар"}
    >
      <div className="calendar-heading flex flex-wrap items-baseline gap-x-4 gap-y-1 mb-4 [&_.page-title]:mb-0 page-title-inset px-(--page-inline) pt-(--page-top)">
        <H1 aria-live="polite">{title || "Календар"}</H1>
        {group ? (
          <P variant="muted" className="calendar-schedule-status flex flex-wrap items-center gap-1 text-xs">
            Розклад групи {group.name}
            {lessonCount ? "" : " · даних поки немає"}
            {hiddenSubjectCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <Link to="/settings" className="calendar-hidden-link text-inherit underline underline-offset-3 hover:text-foreground">
                  Прибрані предмети: {hiddenSubjectCount}
                </Link>
              </>
            )}
          </P>
        ) : (
          <P variant="muted" className="calendar-schedule-status flex flex-wrap items-center gap-1 text-xs">
            Виберіть групу в профілі, щоб бачити заняття.
          </P>
        )}
      </div>
      <div className="calendar-workspace flex flex-col min-h-0">
        <div
          className={`calendar-body relative grid flex-1 min-h-0 ${tasksOpen ? "calendar-with-tasks grid-cols-[minmax(0,1fr)_300px] max-[900px]:grid-cols-[minmax(0,1fr)]" : "grid-cols-[minmax(0,1fr)_44px]"}`}
        >
          <div
            ref={timeGrid}
            className="calendar-scroll min-w-0 min-h-0 overflow-auto overscroll-x-contain snap-x snap-mandatory scroll-pl-[var(--calendar-axis,0px)] outline-none [overflow-anchor:none] -mb-[var(--calendar-scrollbar,0px)]"
            tabIndex={0}
            aria-label={period === "week" ? "Часова сітка" : "Місяць"}
          >
            <div className={`calendar-track w-[calc(var(--calendar-axis,0px)+3*max(var(--calendar-view,100%)-var(--calendar-axis,0px),var(--min-panel)))] ${period === "week" ? "calendar-week [--min-panel:560px] pb-(--calendar-bottom)" : "calendar-month [--min-panel:0px] grid grid-cols-3 h-[calc(100%-var(--calendar-bottom))]"}`}>
              {period === "month" ? (
                <MonthCarousel {...monthProps} onDrop={dropTask} />
              ) : (
                <FullCalendar
                  {...weekProps}
                  drop={dropTask}
                  plugins={[timeGridPlugin, interactionPlugin]}
                  locale={ukLocale}
                  firstDay={1}
                  views={carouselViews}
                  initialView={weekView}
                  headerToolbar={false}
                  height="auto"
                  stickyHeaderDates
                  nowIndicator
                  allDayText="Увесь день"
                  slotLabelFormat={timeFormat}
                  eventTimeFormat={timeFormat}
                  eventInteractive
                  droppable
                  dropAccept=".calendar-task-card"
                  eventResizableFromStart
                  snapDuration="00:15:00"
                  slotDuration="00:30:00"
                  eventAllow={(range, event) =>
                    !event ||
                    (!range.allDay && validBlockRange(range.start, range.end))
                  }
                  selectable
                  selectAllow={(selection) => !selection.allDay}
                  unselectAuto={false}
                  dayHeaderContent={({ date }) => (
                    <span className="calendar-day-label flex items-center gap-1.5 [&_span]:text-muted-foreground [&_span]:capitalize [&_strong]:grid [&_strong]:place-items-center [&_strong]:min-w-6.5 [&_strong]:h-6.5 [&_strong]:rounded-full [&_strong]:text-base in-[.fc-day-today]:[&_strong]:bg-[#ee777b] in-[.fc-day-today]:[&_strong]:text-[#161618]">
                      <span>{weekdays.format(date)}</span>
                      <strong>{date.getDate()}</strong>
                    </span>
                  )}
                />
              )}
            </div>
          </div>
          <CalendarSidebar
            {...sidebarProps}
            open={tasksOpen}
            onOpenChange={setTasksOpen}
          />
        </div>
      </div>
      <CalendarDialogs {...dialogs} />
    </section>
  );
}
