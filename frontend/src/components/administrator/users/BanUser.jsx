import React, { useMemo, useState } from 'react'
import { BanUser } from '../../../utils/administrator/funcs'

const Ban = ({
  userId,
  users,
  setter,
  updateList,
  setUpdateList,
  toBan,
  onClose,
  menuRef,
  newRole
}) => {
  const [isPermanent, setIsPermanent] = useState(true)
  const [expiry, setExpiry] = useState('')
  const [error, setError] = useState('')

  const minDate = useMemo(() => {
    return new Date().toISOString().slice(0, 16)
  }, [])

  const handleBan = async () => {
    setError('')

    if (!isPermanent) {
      if (!expiry) {
        setError('Please choose an expiry date.')
        return
      }

      const selectedDate = new Date(expiry)

      if (selectedDate <= new Date()) {
        setError('Expiry date must be in the future.')
        return
      }
    }

    const finalExpiry = isPermanent
      ? null
      : new Date(expiry).toISOString().replace('.000', '')

    await BanUser(userId, finalExpiry)

    console.log("banda");
    

    const userIndex = users.findIndex((u) => u.ID === userId)

    if (userIndex === -1) return

    const user = { ...users[userIndex], ...(newRole ? { Role: newRole } : {}) }

    const newUsers = users.filter((u) => u.ID !== userId)

    const newUpdateList = [...updateList, user]

    setter(newUsers)
    setUpdateList(newUpdateList)

    onClose?.()
  }

  return (
    <div className="ban-modal-overlay" ref={menuRef}>
      <div className="ban-modal">
        <h2>{toBan ? 'Ban User' : 'Unban User'}</h2>

        {toBan && (
          <>
            {/* Ban Type */}
            <div className="ban-section">
              <label>
                <input
                  type="radio"
                  checked={isPermanent}
                  onChange={() => {
                    setIsPermanent(true)
                    setExpiry('')
                  }}
                />
                Permanent Ban
              </label>

              <label>
                <input
                  type="radio"
                  checked={!isPermanent}
                  onChange={() => setIsPermanent(false)}
                />
                Temporary Ban
              </label>
            </div>

            {/* Date Picker */}
            {!isPermanent && (
              <input
                type="datetime-local"
                min={minDate}
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
              />
            )}
          </>
        )}

        {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}

        {/* Buttons */}
        <div className="ban-actions">
          <button onClick={handleBan}>
            {toBan ? 'Confirm Ban' : 'Confirm Unban'}
          </button>

          <button onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  )
}

export default Ban
