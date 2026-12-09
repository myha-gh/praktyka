import { useRef, useState } from "react";
import type { DatesSetArg } from "@fullcalendar/core";
import type FullCalendar from "@fullcalendar/react";
import {
  addDays,
  addMonths,
  formatMonth,
  periodEnd,
  weekTitleFormat,
  type Period,
} from "../lib/calendar-events";
import { usePeriodCarousel } from "./use-period-carousel";

export function useCalendarNavigation() {
  const [period, setPeriod] = useState<Period>("week");
  const calendar = useRef<FullCalendar>(null);
  const timeGrid = useRef<HTMLDivElement>(null);
  const monthCalendars = useRef<(FullCalendar | null)[]>([]);
  const [weekTitle, setWeekTitle] = useState("");
  const weekStart = useRef(new Date());
  const scrolledToMorning = useRef(false);
  const [weekFocus, setWeekFocus] = useState(() => new Date());
  const [month, setMonth] = useState(() => addMonths(weekFocus, 0));
  const api = () => calendar.current?.getApi();
  const carousel = usePeriodCarousel(timeGrid, {
    onShift: (direction) =>
      period === "week"
        ? api()?.incrementDate({ days: direction * 7 })
        : setMonth((current) => addMonths(current, direction)),
    onResize: () => {
      api()?.updateSize();
      for (const calendar of monthCalendars.current)
        calendar?.getApi().updateSize();
    },
  });

  function changePeriod(target: Period) {
    if (target === period) return;
    const focus = focusDate();
    if (target === "month") setMonth(addMonths(focus, 0));
    else {
      setWeekFocus(focus);
      scrolledToMorning.current = false;
    }
    setPeriod(target);
  }

  function showDate(date: Date) {
    if (period === "month") setMonth(addMonths(date, 0));
    else api()?.gotoDate(date);
    carousel.recenter();
  }

  function focusDate() {
    const today = new Date();
    const start = period === "month" ? month : weekStart.current;
    return today >= start && today < periodEnd(period, start) ? today : start;
  }

  function scrollToTime(time: string) {
    const scroller = timeGrid.current;
    const slot = scroller?.querySelector(
      `.fc-timegrid-slot-lane[data-time^="${time.slice(0, 5)}"]`,
    );
    const header = scroller?.querySelector(".fc-scrollgrid-section-header");
    if (!scroller || !slot) return;
    const top =
      slot.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop;
    scroller.scrollTop = top - (header?.getBoundingClientRect().height ?? 0);
  }

  function datesSet({ view }: DatesSetArg) {
    const start = addDays(view.activeStart, 7);
    weekStart.current = start;
    setWeekTitle(
      view.calendar.formatRange(start, addDays(start, 7), {
        ...weekTitleFormat,
        isEndExclusive: true,
      }),
    );
    carousel.recenter();
    if (!scrolledToMorning.current) {
      scrolledToMorning.current = true;
      requestAnimationFrame(() => scrollToTime("08:00"));
    }
  }

  return {
    period,
    title: period === "week" ? weekTitle : formatMonth(month),
    calendar,
    timeGrid,
    monthCalendars,
    month,
    weekFocus,
    datesSet,
    recenter: carousel.recenter,
    step: carousel.step,
    changePeriod,
    showToday: () => showDate(new Date()),
    showDate,
    focusDate,
    scrollToTime,
    unselect: () => api()?.unselect(),
  };
}
