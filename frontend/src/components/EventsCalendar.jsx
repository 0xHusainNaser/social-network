import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { API } from "../api/general";
import "./css/GroupEvents.css";

const EventsCalendar = ({ events, setEvents }) => {
  const [showModal, setShowModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  // console.log("events",events);

  return (
    <>
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,dayGridWeek",
        }}
        dayMaxEvents={true}
        fixedWeekCount={false}
        events={events}
        navLinks={true}
        displayEventTime={false}
        timeZone="local"
        eventClick={(info) => {
          const eventDate = new Date(info.event.start);

          if (eventDate > new Date()) {
            setSelectedEvent({
              id: info.event.extendedProps.eventId,
              title: info.event.title,
              start: info.event.start,
            });

            setShowModal(true);
          }
        }}
        eventContent={(arg) => {
          const date = new Date("2026-06-11T20:42:00+03:00");

          const time = new Date(arg.event.startStr).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
            hour12: true,
          });

          return (
            <div
              className={`event-item ${arg?.event?._def.extendedProps?.interaction}`}
            >
              <span className="event-title">{arg.event.title}</span>

              <span className="event-time">{time}</span>
            </div>
          );
        }}
      />
      {showModal && (
        <EventInteractionModal
          selectedEvent={selectedEvent}
          onCancel={() => setShowModal(false)}
          events={events}
          setEvents={setEvents}
        />
      )}
    </>
  );
};

export default EventsCalendar;

export const EventInteractionModal = ({
  selectedEvent,
  onCancel,
  events,
  setEvents,
}) => {
  const [event, setEvent] = useState(null);
  const [action, setAction] = useState("");

  useEffect(() => {
    const asyncEffect = async () => {
      const interactions = (
        await API("/events", "PUT", {
          eventId: selectedEvent.id,
        })
      ).Events;
      setEvent(interactions);
    };
    asyncEffect();
  }, []);

  const formatDateTime = (value) => {
    return value.replace("T", " ") + ":00";
  };

  const handleInteraction = async () => {
    const res = await API("/events/interactions", "POST", {
      eventId: selectedEvent.id,
      action,
    });

    setEvents((prev) =>
      prev.map((event) =>
        event.eventId === selectedEvent.id
          ? {
              ...event,
              interaction: action,
            }
          : event,
      ),
    );

    onCancel();
  };

  return createPortal(
    <div className="modal-overlay" onClick={onCancel}>
      <div className="confirm-box" onClick={(e) => e.stopPropagation()}>
        <div className="rsvp-event-info">
          <h4 className="rsvp-event-title">{selectedEvent.title}</h4>
          <div className="rsvp-event-time">
            🗓️ {selectedEvent.start.toLocaleDateString()} &nbsp;•&nbsp; 🕒{" "}
            {selectedEvent.start.toLocaleTimeString([], {
              hour: "numeric",
              minute: "2-digit",
              hour12: true,
            })}
          </div>
        </div>

        <p className="rsvp-subtitle">
          Let everyone know if you'll be attending.
        </p>

        <div className="rsvp-options">
          <button
            className={action === "going" ? "active going" : ""}
            onClick={() => setAction("going")}
          >
            <span>🟢 Going</span>{" "}
            <span className="count">{event?.GoingCount}</span>
          </button>

          <button
            className={action === "interested" ? "active interested" : ""}
            onClick={() => setAction("interested")}
          >
            <span>🟡 Interested</span>
            <span className="count">{event?.InterestedCount}</span>
          </button>

          <button
            className={action === "not_going" ? "active not-going" : ""}
            onClick={() => setAction("not_going")}
          >
            <span>⚪ Not Going </span>
            <span className="count">{event?.NotGoingCount}</span>
          </button>
        </div>
        <div className="event-confirm-actions">
          <button onClick={onCancel}>Cancel</button>
          <button onClick={handleInteraction}>Update RSVP</button>
        </div>
      </div>
    </div>,
    document.getElementById("modal-root"),
  );
};
