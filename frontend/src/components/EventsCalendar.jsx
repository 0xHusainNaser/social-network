import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'

const EventsCalendar = ({ events }) => {
  console.log(events[0])

  return (
    <FullCalendar
      plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
      initialView="dayGridMonth"
      headerToolbar={{
        left: 'prev,next today',
        center: 'title',
        right: 'dayGridMonth,dayGridWeek'
      }}
      dayMaxEvents={true}
      fixedWeekCount={false}
      events={events}
      navLinks={true}
      displayEventTime={false}
      timeZone="local"
      eventContent={(arg) => {
        const date = new Date('2026-06-11T20:42:00+03:00')

        const time = new Date(arg.event.startStr).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true
        })

        return (
          <div onClick={() => console.log(arg.event._def.extendedProps.eventId)} className="event-item">
            <span className="event-title">{arg.event.title}</span>

            <span className="event-time">{time}</span>
          </div>
        )
      }}
    />
  )
}

export default EventsCalendar
