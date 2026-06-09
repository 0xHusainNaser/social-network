import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { API } from '../api/general'
import EventsCalendar from './EventsCalendar'
import './css/GroupEvents.css'

const GroupEvents = ({ groupId, onCancel }) => {
  const [showEventModal, setShowEventModal] = useState(false)
  const [events, setEvents] = useState([])
  const upComingEvents = events?.filter(
    (event) => new Date(event.time) > new Date()
  )
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API('/events', 'PUT', { groupId })).Events
      const formatted = data.map((event) => ({
        ...event,
        start: new Date(event.time).toISOString().split('T')[0],
        title: event.description
      }))
      setEvents(formatted)
    }
    asyncEffect()
  }, [])
  return (
    <>
      <div className="group-events-page">
        <div className="group-events-layout">
          <div className="calendar-wrapper">
            <EventsCalendar events={events} />
          </div>

          <div className="upComing-events-list">
            {upComingEvents?.map((event) => (
              <div key={event.ID}>
                <p>
                  {event.description} - {event.time}
                </p>
              </div>
            ))}
          </div>
        </div>

        <button
          className="create-event-btn"
          onClick={() => setShowEventModal(true)}
        >
          +
        </button>

        {showEventModal && (
          <GroupEventModal
            groupId={groupId}
            onCancel={() => setShowEventModal(false)}
          />
        )}
      </div>
    </>
  )
}
export default GroupEvents

export const GroupEventModal = ({ groupId, onCancel }) => {
  const [description, setDescription] = useState('')
  const [time, setTime] = useState('')

  const formatDateTime = (value) => {
    return value.replace('T', ' ') + ':00'
  }

  const handleCreate = async () => {
    const formattedDate = formatDateTime(time)
    const res = await API('/events', 'POST', {
      groupId,
      description,
      time: formattedDate
    })
    onCancel()
  }

  return createPortal(
    <div className="modal-overlay" onClick={onCancel}>
      <div className="confirm-box" onClick={(e) => e.stopPropagation()}>
        <h3>Create Event</h3>

        <input
          placeholder="Event description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <input
          type="datetime-local"
          value={time}
          onChange={(e) => setTime(e.target.value)}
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
