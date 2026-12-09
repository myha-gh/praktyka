import { useMutationState } from "@tanstack/react-query";
import { useMemo, useRef, useState } from "react";
import type {
  DateSelectArg,
  EventApi,
  EventChangeArg,
  EventClickArg,
} from "@fullcalendar/core";
import type { DateClickArg, DropArg } from "@fullcalendar/interaction";
import { hasDeletedTaskReference } from "@/features/project/lib/project-storage";
import type { CalendarEvent, EventDraft, Task } from "@/shared/types/types";
import {
  isLessonEvent,
  lessonEvents,
  parseDay,
  type SavedCalendarEvent,
} from "../lib/calendar-events";
import {
  createTaskBlock,
  defaultBlockEnd,
  retimeEvent,
  scheduledTaskKeys,
  validBlockRange,
  type TaskBlockDraft,
} from "../lib/task-scheduling";
import { usePreferences, useSavePreferences } from "@/shared/hooks/use-preferences";
import { useGroupLessons } from "@/shared/hooks/use-pnu-data";
import { useSession } from "@/shared/contexts/workspace-context";
import { useTasks } from "./use-tasks";
import { useProjects } from "./use-projects";
import { useEvents, useEventActions } from "./use-events";
import { calendarDate } from "@/features/project/lib/deadline-calendar";
import { useTaskBlockUnplan } from "./use-task-block-unplan";
import { useCalendarNavigation } from "./use-calendar-navigation";

export function useCalendar() {
  const { period, timeGrid, focusDate, showDate, scrollToTime, ...navigation } =
    useCalendarNavigation();
  const pendingEvents = useMutationState({ filters: { mutationKey: ["calendar", "write"], status: "pending" }, select: mutation => (mutation.state.variables as { id: string }).id });
  const [selected, setSelected] = useState<EventApi | null>(null);
  const { data: savedEvents = [] } = useEvents();
  const actions = useEventActions(selected?.id);
  const preferences = usePreferences();
  const savePreferences = useSavePreferences();
  const taskUnplan = useTaskBlockUnplan(() => setSelected(null), id => actions.remove({ id }));
  const [taskDraft, setTaskDraft] = useState<TaskBlockDraft | null>(null);
  const [taskDetailsKey, setTaskDetailsKey] = useState<string>();
  const ignoreSelectUntil = useRef(0);
  const { group } = useSession();
  const { data: projects = [] } = useProjects();
  const { data: projectTasks = [] } = useTasks();
  const activeTasks = useMemo(
    () =>
      projectTasks.filter((task) =>
        projects.some(
          (project) => project.id === task.projectId && !project.archived,
        ),
      ),
    [projectTasks, projects],
  );
  const availableTasks = useMemo(
    () => activeTasks.filter((task) => task.status !== "done"),
    [activeTasks],
  );
  const taskDetails = projectTasks.find(
    (task) => task.id === taskDetailsKey,
  );
  const scheduled = useMemo(
    () => scheduledTaskKeys(savedEvents),
    [savedEvents],
  );
  const lessons = useGroupLessons(group);
  const hiddenSubjects = preferences.data?.hiddenSubjects ?? [];
  const visibleLessons = useMemo(
    () => lessons.filter((lesson) => !hiddenSubjects.includes(lesson.subject)),
    [lessons, hiddenSubjects],
  );
  const [draft, setDraft] = useState<EventDraft | null>(null);
  const events = useMemo(() => {
    const byId = new Map<string, SavedCalendarEvent>(
      lessonEvents(visibleLessons).map((event) => [event.id, event]),
    );
    for (const event of savedEvents) {
      if (hasDeletedTaskReference(event, projects, projectTasks)) continue;
      if (!isLessonEvent(event.id)) {
        byId.set(event.id, event);
        continue;
      }
      const lesson = byId.get(event.id);
      if (lesson)
        byId.set(event.id, {
          ...lesson,
          meetingLink: event.meetingLink,
          ...(event.timeOverride
            ? { start: event.start, end: event.end, timeOverride: true }
            : {}),
        });
    }
    const combined = [...byId.values()];
    return combined.map((event) => {
      const task =
        event.task &&
        projectTasks.find(
          (task) => task.id === event.task!.taskId,
        );
      return {
        ...event,
        ...(task ? { title: task.title, description: task.projectTitle } : {}),
        editable: !pendingEvents.includes(event.id) && !event.allDay,
      };
    });
  }, [visibleLessons, savedEvents, projectTasks, projects, pendingEvents]);
  const selectedEvent = events.find((event) => event.id === selected?.id);
  const selectedTask =
    selectedEvent?.task &&
    projectTasks.find(
      (task) => task.id === selectedEvent.task!.taskId,
    );
  const selectedSubject =
    selectedEvent && isLessonEvent(selectedEvent.id)
      ? selectedEvent.title
      : undefined;
  const selectedSubjectCount = selectedSubject
    ? lessons.filter((lesson) => lesson.subject === selectedSubject).length
    : 0;

  function createEvent() {
    setDraft({ date: calendarDate(focusDate()) });
  }

  function closeDraft() {
    navigation.unselect();
    setDraft(null);
  }

  async function saveEvent(event: CalendarEvent, date: string, startTime: string) {
    await actions.save(event);
    closeDraft();
    showDate(parseDay(date));
    if (!event.allDay && period === "week") scrollToTime(startTime);
  }

  function selectTime({ startStr, endStr }: DateSelectArg) {
    if (Date.now() < ignoreSelectUntil.current) return;
    const date = startStr.slice(0, 10);
    const endDate = endStr.slice(0, 10);
    setDraft({
      date,
      endDate: endDate === date ? undefined : endDate,
      startTime: startStr.slice(11, 16),
      endTime: endStr.slice(11, 16),
    });
  }

  async function saveMeetingLink(link?: string) {
    if (!selectedEvent) throw new Error("Подію не знайдено.");
    await actions.save({ ...selectedEvent, meetingLink: link });
  }

  function beginTaskPlan(task: Task, date = focusDate()) {
    const start = new Date(date);
    start.setHours(9, 0, 0, 0);
    setTaskDraft({ task, start });
  }

  async function saveTaskBlock(
    task: Task,
    start: Date,
    end = defaultBlockEnd(start),
  ) {
    await actions.save(createTaskBlock(task, start, end));
    setTaskDraft(null);
  }

  function placeTask(task: Task, start: Date, allDay: boolean) {
    ignoreSelectUntil.current = Date.now() + 250;
    navigation.unselect();
    if (allDay) beginTaskPlan(task, start);
    else void saveTaskBlock(task, start).catch(() => {});
  }

  function dropTask({ draggedEl, date, allDay }: DropArg) {
    const task = availableTasks.find(
      (task) => task.id === draggedEl.dataset.taskId,
    );
    if (!task) return false;
    placeTask(task, date, allDay);
    return true;
  }

  function clickDate({ dateStr }: DateClickArg) {
    if (period === "month") {
      setDraft({ date: dateStr });
    }
  }

  function changeEventTime({ event, revert }: EventChangeArg) {
    const original = events.find((item) => item.id === event.id);
    const end = event.end ?? (event.start && defaultBlockEnd(event.start));
    if (
      !original ||
      !event.start ||
      !end ||
      event.allDay ||
      !validBlockRange(event.start, end)
    ) {
      revert();
      return;
    }
    const updated = retimeEvent(original, event.start, end);
    void actions.save(updated).catch(() => revert());
  }

  async function updateTaskBlock(start: Date, end: Date) {
    if (!selectedEvent) throw new Error("Подію не знайдено.");
    await actions.save(retimeEvent(selectedEvent, start, end));
    setSelected(null);
  }

  async function removeSelectedEvent() {
    if (!selectedEvent) throw new Error("Подію не знайдено.");
    await actions.remove({ id: selectedEvent.id });
    setSelected(null);
  }

  async function hideSubject(subject: string) {
    await savePreferences.mutateAsync({ hiddenSubjects: [...hiddenSubjects.filter(item => item !== subject), subject] });
    setSelected(null);
  }

  function selectEvent({ event }: EventClickArg) {
    setSelected(event);
  }

  return {
    period,
    title: navigation.title,
    group,
    lessonCount: lessons.length,
    hiddenSubjectCount: hiddenSubjects.length,
    timeGrid,
    controls: {
      showToday: navigation.showToday,
      step: navigation.step,
      changePeriod: navigation.changePeriod,
      createEvent,
    },
    monthProps: {
      month: navigation.month,
      events,
      calendars: navigation.monthCalendars,
      onRendered: navigation.recenter,
      onEventClick: selectEvent,
      onDateClick: clickDate,
      onDrop: dropTask,
      onEventDrop: changeEventTime,
      onEventDragStart: taskUnplan.start,
      onEventDragStop: taskUnplan.stop,
    },
    weekProps: {
      ref: navigation.calendar,
      initialDate: navigation.weekFocus,
      events,
      datesSet: navigation.datesSet,
      eventClick: selectEvent,
      dateClick: clickDate,
      select: selectTime,
      drop: dropTask,
      eventDrop: changeEventTime,
      eventResize: changeEventTime,
      eventDragStart: taskUnplan.start,
      eventDragStop: taskUnplan.stop,
    },
    sidebarProps: {
      projects,
      tasks: availableTasks,
      scheduled,
    },
    dialogs: {
      draft,
      closeDraft,
      saveEvent,
      taskDraft,
      closeTaskDraft: () => setTaskDraft(null),
      saveTaskBlock,
      selected,
      closeSelected: () => setSelected(null),
      selectedEvent,
      selectedEventPending: actions.pending,
      updateTaskBlock,
      removeSelectedEvent,
      openSelectedTask: selectedTask
        ? () => {
            setTaskDetailsKey(selectedTask.id);
            setSelected(null);
          }
        : undefined,
      saveMeetingLink,
      selectedSubject,
      selectedSubjectCount,
      hideSubject,
      taskDetails,
      closeTaskDetails: () => setTaskDetailsKey(undefined),
    },
  };
}
