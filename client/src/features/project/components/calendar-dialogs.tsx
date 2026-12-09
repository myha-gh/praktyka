import { Link } from "@tanstack/react-router";
import { CalendarMinus } from "lucide-react";
import P from "@/shared/components/typography/p";
import DeleteCountdownButton from "@/shared/components/delete-countdown-button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/shared/components/ui/dialog";
import {
  describeEventTime,
  isLessonEvent,
  meetingLink,
} from "../lib/calendar-events";
import type { useCalendar } from "../hooks/use-calendar";
import EventForm from "./event-form";
import EventMeeting from "./event-meeting";
import TaskDetails from "./task-details";
import TimeBlockForm from "./time-block-form";

export default function CalendarDialogs({
  draft,
  closeDraft,
  saveEvent,
  taskDraft,
  closeTaskDraft,
  saveTaskBlock,
  selected,
  closeSelected,
  selectedEvent,
  selectedEventPending,
  updateTaskBlock,
  removeSelectedEvent,
  openSelectedTask,
  saveMeetingLink,
  selectedSubject,
  selectedSubjectCount,
  hideSubject,
  taskDetails,
  closeTaskDetails,
}: ReturnType<typeof useCalendar>["dialogs"]) {
  return (
    <>
      <Dialog
        open={!!draft}
        onOpenChange={(open) => {
          if (!open) closeDraft();
        }}
      >
        <DialogContent
          aria-describedby={undefined}
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
        >
          <DialogTitle>Нова подія</DialogTitle>
          {draft && (
            <EventForm draft={draft} onSave={saveEvent} onCancel={closeDraft} />
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!taskDraft}
        onOpenChange={(open) => {
          if (!open) closeTaskDraft();
        }}
      >
        <DialogContent
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
        >
          <DialogTitle>{taskDraft?.task.title}</DialogTitle>
          <DialogDescription>{taskDraft?.task.projectTitle}</DialogDescription>
          {taskDraft && (
            <TimeBlockForm
              key={`${taskDraft.task.id}-${taskDraft.start.getTime()}`}
              start={taskDraft.start}
              onSave={(start, end) => saveTaskBlock(taskDraft.task, start, end)}
              onCancel={closeTaskDraft}
            />
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) closeSelected();
        }}
      >
        <DialogContent
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
        >
          <DialogTitle>{selected?.title}</DialogTitle>
          <DialogDescription>
            {selected && describeEventTime(selected)}
          </DialogDescription>
          {selectedEvent?.description && (
            <P className="calendar-event-description whitespace-pre-wrap wrap-anywhere">
              {selectedEvent.description}
            </P>
          )}
          {selectedEvent?.task && (
            <TimeBlockForm
              key={`${selectedEvent.id}-${selectedEvent.start}`}
              start={new Date(selectedEvent.start)}
              end={selectedEvent.end ? new Date(selectedEvent.end) : undefined}
              onSave={updateTaskBlock}
              onRemove={removeSelectedEvent}
              onCancel={closeSelected}
              onOpenTask={openSelectedTask}
            />
          )}
          {selectedEvent &&
            !selectedEvent.task && (
              <EventMeeting
                key={selectedEvent.id}
                url={meetingLink(selectedEvent.meetingLink)}
                onSave={saveMeetingLink}
              />
            )}
          {selectedEvent && !selectedEvent.task && !isLessonEvent(selectedEvent.id) && (
            <DeleteCountdownButton key={`delete-${selectedEvent.id}`} variant="destructive" disabled={selectedEventPending} onDelete={removeSelectedEvent}>
              Видалити подію
            </DeleteCountdownButton>
          )}
          {selectedSubject && (
            <div className="calendar-hide-subject grid justify-items-start gap-1.5 pt-3 border-t border-border text-xs">
              <DeleteCountdownButton
                key={selected?.id}
                variant="outline"
                size="sm"
                onDelete={() => hideSubject(selectedSubject)}
              >
                <CalendarMinus aria-hidden="true" />
                Прибрати предмет з календаря
              </DeleteCountdownButton>
              <P variant="muted">
                Зникнуть усі пари цього предмета ({selectedSubjectCount}).
                Повернути їх можна в налаштуваннях.
              </P>
            </div>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!taskDetails}
        onOpenChange={(open) => {
          if (!open) closeTaskDetails();
        }}
      >
        <DialogContent
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto"
        >
          <DialogTitle>{taskDetails?.title}</DialogTitle>
          <DialogDescription>{taskDetails?.projectTitle}</DialogDescription>
          {taskDetails && (
            <>
              <Link
                to="/projects/$projectId"
                params={{ projectId: taskDetails.projectId! }}
                className="calendar-hidden-link text-inherit underline underline-offset-3 hover:text-foreground"
              >
                До проекту
              </Link>
              <TaskDetails task={taskDetails} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
