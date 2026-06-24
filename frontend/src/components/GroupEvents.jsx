import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { API } from '../api/general'
import EventsCalendar from './EventsCalendar'
import './css/GroupEvents.css'

// ! Need to prevent users from creating events in the past and interacting in the past 

const GroupEvents = ({ groupId, onCancel }) => {
  const [showEventModal, setShowEventModal] = useState(false)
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

          <div className="upComing-events-list">
            {upComingEvents?.map((event) => (
              <div key={event.ID}>
                <p>{event.title}</p>
                <span>{event.time}</span>
              </div>
            ))}
          </div>
        </div>

        {showEventModal && (
          <CreateGroupEventModal
            groupId={groupId}
            onCancel={() => setShowEventModal(false)}
            setEvents={setEvents}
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
