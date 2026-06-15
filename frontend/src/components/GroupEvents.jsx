import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { API } from '../api/general'
import EventsCalendar from './EventsCalendar'
import './css/GroupEvents.css'
import { EventInteractionModal } from './EventsCalendar'

//! CSS FOR THE ADD EVENT MODAL
// ! Prevent adding event before now date and time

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
            <EventsCalendar events={events} setEvents={setEvents} />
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
            selectedEvent={selectedEvent}
            onCancel={() => setShowModal(false)}
            events={events}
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
  const [errMsg, setErrMsg] = useState('')

  const formatDateTime = (value) => {
    return value.replace('T', ' ') + ':00'
  }

  const handleCreate = async () => {
    const now = new Date()
    const eventStart = new Date(start.replace(' ', 'T'))

    if (eventStart < now) {
      setErrMsg('Event start time must be in the future.')
      return
    }
    const eventId = (
      await API('/events', 'POST', {
        groupId,
        title,
        start: formatDateTime(start)
      })
    ).Events
    setErrMsg('')

    const get = (await API('/events', 'PUT', { eventId })).Events

    const eventInfo = {
      ...get,
      start: new Date(get.start).toISOString().split('T')[0],
      time: new Date(get.start).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }),
      interaction: { action: '' }
    }

    setEvents((prev) => [...prev, eventInfo])

    onCancel()
  }

  return createPortal(
    <div className="modal-overlay" onClick={onCancel}>
      <div className="create-event-modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="create-event-title">Create Event</h3>

        <input
          className="create-event-input"
          placeholder="Event Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          className="create-event-input"
          type="datetime-local"
          value={start}
          onChange={(e) => setStart(e.target.value)}
        />

        {errMsg && <p className="errMsg">{errMsg}</p>}

        <div className="create-event-actions">
          <button className="create-event-cancel-btn" onClick={onCancel}>
            Cancel
          </button>

          <button className="create-event-create-btn" onClick={handleCreate}>
            Create
          </button>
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
    if (filter === 'interested')
      return event.interaction.action === 'interested'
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
        <div className="upcoming-event">
          {filteredEvents?.map((event) => (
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
        </div>
      </div>
    </>
  )
}
