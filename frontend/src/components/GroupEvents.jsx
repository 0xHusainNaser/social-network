import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { API } from '../api/general'
import EventsCalendar from './EventsCalendar'
import './css/GroupEvents.css'
import { EventInteractionModal } from './EventsCalendar'

//! CSS FOR THE ADD EVENT MODAL
//! Prevent adding event before now date and time


const GroupEvents = ({ groupId, onCancel }) => {
  const [showEventModal, setShowEventModal] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [events, setEvents] = useState([])
  const upComingEvents = events?.filter(
    (event) => new Date(event.start) > new Date()
  )
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API('/events', 'PUT', { groupId })).Events

      const formatted = await Promise.all(
        data.map(async (event) => {
          const inter = (
            await API('/events/interactions', 'PUT', {
              eventId: event.eventId
            })
          ).EventInteractions[0]

          return {
            ...event,
            time: new Date(event.start).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true
            }),
            start: event.start.replace(' ', 'T'),
            interaction: inter || 'none'
          }
        })
      )

      setEvents(formatted)
    }

    asyncEffect()
  }, [groupId])
  return (
    <>
      <div className="group-events-page">
        <button
          className="create-event-btn"
          onClick={() => setShowEventModal(true)}
        >
          Add Event
        </button>
        <div className="group-events-layout">
          <div className="calendar-wrapper">
            <EventsCalendar events={events} />
          </div>

          {/* <div className="upComing-events-list">
            {upComingEvents?.map((event) => (
              <div
                key={event.eventId}
                onClick={() => {
                  console.log(event)
                  setSelectedEvent({
                    id: event.eventId,
                    title: event.title,
                    start: new Date(event.start)
                  })
                  setShowModal(true)
                }}
              >
                <p>{event.title}</p>
                <span>{event.time}</span>
              </div>
            ))}
          </div> */}
          <UpComingEvent
            events={upComingEvents}
            setShowModal={setShowModal}
            setSelectedEvent={setSelectedEvent}
          />
        </div>

        {showEventModal && (
          <CreateGroupEventModal
            groupId={groupId}
            onCancel={() => setShowEventModal(false)}
            setEvents={setEvents}
          />
        )}
        {showModal && (
          <EventInteractionModal
            event={selectedEvent}
            onCancel={() => setShowModal(false)}
          />
        )}
      </div>
    </>
  )
}
export default GroupEvents

export const CreateGroupEventModal = ({ groupId, onCancel, setEvents }) => {
  const [title, setTitle] = useState('')
  const [start, setStart] = useState('')

  const formatDateTime = (value) => {
    return value.replace('T', ' ') + ':00'
  }

  const handleCreate = async () => {
    const eventId = (
      await API('/events', 'POST', {
        groupId,
        title,
        start: formatDateTime(start)
      })
    ).Events
    console.log(eventId)

    const get = (await API('/events', 'PUT', { eventId })).Events

    const eventInfo = {
      ...get,
      start: new Date(get.start).toISOString().split('T')[0]
    }

    setEvents((prev) => [...prev, eventInfo])

    onCancel()
  }

  return createPortal(
    <div className="modal-overlay" onClick={onCancel}>
      <div className="confirm-box" onClick={(e) => e.stopPropagation()}>
        <h3>Create Event</h3>

        <input
          placeholder="Event description"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="datetime-local"
          value={start}
          onChange={(e) => setStart(e.target.value)}
        />

        <div className="confirm-actions">
          <button onClick={onCancel}>Cancel</button>
          <button onClick={handleCreate}>Create</button>
        </div>
      </div>
    </div>,
    document.getElementById('modal-root')
  )
}

export const UpComingEvent = ({ events, setShowModal, setSelectedEvent }) => {
  const [filter, setFilter] = useState('all')
  console.log('events', events)

  const filteredEvents = events?.filter((event) => {
    if (filter === 'all') return true

    if (filter === 'accepted') return event.interaction.action === 'going'
    if (filter === 'interested') return event.interaction.action === 'interested'
    if (filter === 'not_going') return event.interaction.action === 'not_going'

    return true
  })
  return (
    <>
      <div className="upComing-events-list">
        <div className="event-filters">
          <button
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All
          </button>

          <button
            className={filter === 'accepted' ? 'active' : ''}
            onClick={() => setFilter('accepted')}
          >
            Going
          </button>

          <button
            className={filter === 'interested' ? 'active' : ''}
            onClick={() => setFilter('interested')}
          >
            Interested
          </button>

          <button
            className={filter === 'not_going' ? 'active' : ''}
            onClick={() => setFilter('not_going')}
          >
            Not Going
          </button>
        </div>
        {filteredEvents?.map((event) => (
          <div
            key={event.eventId}
            onClick={() => {
              setSelectedEvent({
                id: event.eventId,
                title: event.title,
                start: new Date(event.start)
              })
              setShowModal(true)
            }}
          >
            <p>{event.title}</p>
            <span>{event.time}</span>
          </div>
        ))}
      </div>
    </>
  )
}
