import { useEffect, useRef, type RefObject } from "react"
import type { EventClickArg, EventDropArg } from "@fullcalendar/core"
import FullCalendar from "@fullcalendar/react"
import dayGridPlugin from "@fullcalendar/daygrid"
import interactionPlugin, { type DateClickArg, type DropArg, type EventDragStartArg, type EventDragStopArg } from "@fullcalendar/interaction"
import ukLocale from "@fullcalendar/core/locales/uk"
import type { CalendarEvent } from "@/shared/types/types"
import { addMonths, monthOffsets, timeFormat } from "@/features/project/lib/calendar-events"

type MonthCarouselProps = {
  month: Date
  events: CalendarEvent[]
  calendars: RefObject<(FullCalendar | null)[]>
  onRendered: () => void
  onEventClick: (arg: EventClickArg) => void
  onDateClick: (arg: DateClickArg) => void
  onDrop: (arg: DropArg) => void
  onEventDrop: (arg: EventDropArg) => void
  onEventDragStart: (arg: EventDragStartArg) => void
  onEventDragStop: (arg: EventDragStopArg) => void
}

export default function MonthCarousel({ month, events, calendars, onRendered, onEventClick, onDateClick, onDrop, onEventDrop, onEventDragStart, onEventDragStop }: MonthCarouselProps) {
  const rendered = useRef(onRendered)
  useEffect(() => { rendered.current = onRendered })

  useEffect(() => {
    calendars.current.forEach((calendar, index) => calendar?.getApi().gotoDate(addMonths(month, monthOffsets[index])))
    rendered.current()
  }, [month, calendars])

  return monthOffsets.map((offset, index) => (
    <div key={offset} className="calendar-month-panel min-w-0 h-full snap-start snap-always">
      <FullCalendar
        ref={calendar => { calendars.current[index] = calendar }}
        plugins={[dayGridPlugin, interactionPlugin]}
        locale={ukLocale}
        firstDay={1}
        initialView="dayGridMonth"
        initialDate={addMonths(month, offset)}
        headerToolbar={false}
        height="100%"
        fixedWeekCount={false}
        dayHeaderFormat={{ weekday: "short" }}
        dayMaxEvents
        eventDisplay="block"
        eventTimeFormat={timeFormat}
        eventInteractive
        eventDragStart={onEventDragStart}
        eventDragStop={onEventDragStop}
        droppable
        dropAccept=".calendar-task-card"
        drop={onDrop}
        eventDrop={onEventDrop}
        events={events}
        eventClick={onEventClick}
        dateClick={onDateClick}
      />
    </div>
  ))
}
