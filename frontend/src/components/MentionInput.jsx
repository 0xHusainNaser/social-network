import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './css/MentionInput.css'

const MentionInput = ({
  users = {},
  value = '',
  name = 'body',
  placeholder = 'Write Here',
  className = '',
  textareaRef,
  onInput,
  maxSuggestions = 5
}) => {
  const internalRef = useRef(null)
  const inputRef = textareaRef || internalRef

  const [mentionQuery, setMentionQuery] = useState(null)
  const [mentionStart, setMentionStart] = useState(null)
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [popupPosition, setPopupPosition] = useState({
    top: 0,
    left: 0,
    width: 220
  })

  const userEntries = useMemo(() => Object.entries(users || {}), [users])

  const suggestions = useMemo(() => {
    if (mentionQuery === null) return []

    const query = String(mentionQuery).toLowerCase()

    return userEntries
      .filter(([, username]) =>
        String(username).toLowerCase().startsWith(query)
      )
      .slice(0, maxSuggestions)
  }, [userEntries, mentionQuery, maxSuggestions])

  useEffect(() => {
    setSelectedIndex(0)
  }, [mentionQuery, suggestions.length])

  useLayoutEffect(() => {
    if (!inputRef.current || suggestions.length === 0) return

    const rect = inputRef.current.getBoundingClientRect()
    setPopupPosition({
      top: rect.bottom + window.scrollY + 8,
      left: rect.left + window.scrollX,
      width: Math.max(rect.width, 220)
    })
  }, [suggestions.length, value])

  const closeSuggestions = () => {
    setMentionQuery(null)
    setMentionStart(null)
    setSelectedIndex(0)
  }

  const detectMention = (text, caretPosition) => {
    const beforeCaret = text.slice(0, caretPosition)
    const match = beforeCaret.match(/(?:^|\s)@([a-zA-Z0-9_.-]*)$/)

    if (!match) {
      closeSuggestions()
      return
    }

    const query = match[1]
    const atPosition = beforeCaret.length - query.length - 1

    setMentionQuery(query)
    setMentionStart(atPosition)
    setSelectedIndex(0)
  }

  const triggerInputEvent = (newValue, caretPosition) => {
    const textarea = inputRef.current

    if (!textarea) return

    const valueSetter = Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      'value'
    )?.set

    valueSetter?.call(textarea, newValue)
    textarea.selectionStart = caretPosition
    textarea.selectionEnd = caretPosition
    textarea.dispatchEvent(new Event('input', { bubbles: true }))
  }

  const insertMention = (username) => {
    const textarea = inputRef.current

    if (!textarea || mentionStart === null) return

    const currentValue = textarea.value
    const beforeMention = currentValue.slice(0, mentionStart)
    const afterMention = currentValue.slice(textarea.selectionStart)
    const insertedText = `@${username} `
    const nextValue = beforeMention + insertedText + afterMention
    const nextCaretPosition = beforeMention.length + insertedText.length

    triggerInputEvent(nextValue, nextCaretPosition)
    closeSuggestions()

    requestAnimationFrame(() => {
      textarea.focus()
      textarea.setSelectionRange(nextCaretPosition, nextCaretPosition)
    })
  }

  const handleInputEvent = (event) => {
    const caretPosition = event.currentTarget.selectionStart
    detectMention(event.currentTarget.value, caretPosition)
    onInput?.(event)
  }

  const handleKeyDown = (event) => {
    if (suggestions.length === 0) {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeSuggestions()
      }
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setSelectedIndex((current) =>
        current >= suggestions.length - 1 ? 0 : current + 1
      )
      return
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setSelectedIndex((current) =>
        current <= 0 ? suggestions.length - 1 : current - 1
      )
      return
    }

    if (event.key === 'Enter' || event.key === 'Tab') {
      event.preventDefault()
      const selectedUser = suggestions[selectedIndex] || suggestions[0]

      if (selectedUser) {
        insertMention(selectedUser[1])
      }
      return
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      closeSuggestions()
    }
  }

  return (
    <div className="mention-input">
      {suggestions.length > 0 &&
  createPortal(
    <div
      className="mention-input__suggestions"
      style={{
        top: `${popupPosition.top}px`,
        left: `${popupPosition.left}px`,
        minWidth: `${popupPosition.width}px`,
      }}
      onMouseDown={(event) => {
        event.stopPropagation();
      }}
      onClick={(event) => {
        event.stopPropagation();
      }}
    >
      {suggestions.map(([userId, username], index) => (
        <button
          key={userId}
          type="button"
          className={`mention-input__suggestion ${
            index === selectedIndex ? "selected" : ""
          }`}
          onMouseDown={(event) => {
            event.preventDefault();
            event.stopPropagation();

            insertMention(username);
          }}
          onClick={(event) => {
            event.stopPropagation();
          }}
        >
          @{username}
        </button>
      ))}
    </div>,
    document.body,
  )}

      <textarea
        ref={inputRef}
        className={className}
        placeholder={placeholder}
        name={name}
        value={value}
        onInput={handleInputEvent}
        onKeyDown={handleKeyDown}
      />
    </div>
  )
}

export default MentionInput
