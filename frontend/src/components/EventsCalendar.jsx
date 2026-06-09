import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
const EventsCalendar = ({ events }) => {

  return (
    <FullCalendar
      plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
      initialView="dayGridMonth"
      headerToolbar={{
        left: "prev,next today",
        center: "title",
        right: "dayGridMonth,timeGridWeek",
      }}
      events={events}
      eventContent={(arg) => {
        return (
          <div onClick={() => console.log(arg.event)} style={{ padding: "2px 4px" }}>
            <b>{arg.event.title}</b>
          </div>
        );
      }}
    />
  );
};

export default EventsCalendar
