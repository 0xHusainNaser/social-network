import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import { FormAPI } from '../api/general'
import { ImageFromBytes } from './ImageFromBytes'
import { X } from 'lucide-react'

const EditProfile = ({ info, onClose, onProfileUpdated }) => {
  const [newData, setNewData] = useState(info)
  const profileFormFields = {
    Username: 'username',
    FirstName: 'firstName',
    LastName: 'lastName',
    DateOfBirth: 'dateOfBirth',
    Gender: 'gender',
    Nickname: 'nickName',
    Bio: 'bio',
    Privacy: 'privacy',
    avatar: 'avatar'
  }

  const handleInputsChange = (e) => {
    const name = e.target.name
    const value = name === 'avatar' ? e.target.files[0] : e.target.value

    setNewData((prevData) => ({
      ...prevData,
      [name]: value
    }))
  }
  const onSave = async () => {
    const formData = new FormData()

    Object.entries(profileFormFields).forEach(([key, formKey]) => {
      if (newData[key] !== info[key]) {
        formData.append(formKey, key === 'Privacy' ? newData[key] === '0' ? 'public' : 'private' : newData[key])
      }
    })

    await FormAPI('/profile', formData, 'PATCH')
    await onProfileUpdated()
  }

  return createPortal(
    <div className="edit-profile-overlay" onMouseDown={onClose}>
      <div
        className="edit-profile"
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-profile-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="edit-profile-header">
          <div>
            <h2 id="edit-profile-title">Edit profile</h2>
            <p>Update your profile information and privacy.</p>
          </div>

          <button
            type="button"
            className="edit-profile-close"
            onClick={onClose}
            aria-label="Close profile editor"
          >
            <X />
          </button>
        </header>

        <div className="edit-profile-content">
          <section className="edit-profile-section edit-profile-identity">
            <label className="edit-profile-avatar">
              <div className="edit-profile-avatar-wrapper">
                {info.HasAvatar ? (
                  newData.avatar ? (
                    <img
                      loading="lazy"
                      className="edit-profile-avatar-image"
                      src={URL.createObjectURL(newData.avatar)}
                      alt="Profile"
                    />
                  ) : (
                    <ImageFromBytes
                      bytes={info.avatar}
                      cName="edit-profile-avatar-image"
                    />
                  )
                ) : (
                  <img
                    loading="lazy"
                    className="edit-profile-avatar-image"
                    src={info.avatar}
                    alt="Profile"
                  />
                )}

                <span className="edit-profile-avatar-overlay">
                  <span className="edit-profile-camera-icon">⌁</span>
                  Change
                </span>
              </div>

              <input
                className="edit-profile-avatar-input"
                name="avatar"
                type="file"
                accept="image/*"
                onChange={handleInputsChange}
              />
            </label>

            <div className="edit-profile-identity-fields">
              <label className="edit-profile-field">
                <span className="edit-profile-label">
                  Username
                  <span className="edit-profile-required">*</span>
                </span>

                <div className="edit-profile-username-input">
                  <span>@</span>
                  <input
                    name="Username"
                    type="text"
                    value={newData.Username}
                    onChange={handleInputsChange}
                    autoComplete="username"
                    maxLength={30}
                  />
                </div>

                <small className="edit-profile-hint">
                  This must be unique.
                </small>
              </label>

              <label className="edit-profile-field">
                <span className="edit-profile-label">Nickname</span>

                <input
                  name="Nickname"
                  type="text"
                  value={newData.Nickname}
                  onChange={handleInputsChange}
                  maxLength={50}
                />
              </label>
            </div>
          </section>

          <section className="edit-profile-section">
            <div className="edit-profile-section-heading">
              <h3>Personal information</h3>
              <p>This information is used to identify your account.</p>
            </div>

            <div className="edit-profile-grid">
              <label className="edit-profile-field">
                <span className="edit-profile-label">First name</span>
                <input
                  name="FirstName"
                  type="text"
                  value={newData.FirstName}
                  onChange={handleInputsChange}
                  autoComplete="given-name"
                />
              </label>

              <label className="edit-profile-field">
                <span className="edit-profile-label">Last name</span>
                <input
                  name="LastName"
                  type="text"
                  value={newData.LastName}
                  onChange={handleInputsChange}
                  autoComplete="family-name"
                />
              </label>

              <label className="edit-profile-field edit-profile-full-width">
                <span className="edit-profile-label">Email address</span>
                <input
                  name="Email"
                  type="email"
                  value={newData.Email}
                  onChange={handleInputsChange}
                  autoComplete="email"
                />
              </label>
            </div>
          </section>

          <section className="edit-profile-section">
            <div className="edit-profile-section-heading">
              <h3>About you</h3>
              <p>This appears on your public profile.</p>
            </div>

            <label className="edit-profile-field">
              <div className="edit-profile-label-row">
                <span className="edit-profile-label">Bio</span>
                <span
                  className={`edit-profile-character-count ${
                    newData.Bio.length >= 250 ? 'limit-reached' : ''
                  }`}
                >
                  {newData.Bio.length}/250
                </span>
              </div>

              <textarea
                name="Bio"
                value={newData.Bio}
                onChange={handleInputsChange}
                maxLength={250}
                rows={4}
                placeholder="Tell people a little about yourself..."
              />
            </label>
          </section>

          <section className="edit-profile-section">
            <div className="edit-profile-section-heading">
              <h3>Additional details</h3>
            </div>

            <div className="edit-profile-grid">
              <fieldset className="edit-profile-field edit-profile-fieldset">
                <legend className="edit-profile-label">Gender</legend>

                <div className="edit-profile-segmented-control">
                  <label
                    className={`edit-profile-segment ${
                      newData.Gender === 'male' ? 'selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="Gender"
                      value="male"
                      checked={newData.Gender === 'male'}
                      onChange={handleInputsChange}
                    />
                    Male
                  </label>

                  <label
                    className={`edit-profile-segment ${
                      newData.Gender === 'female' ? 'selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="Gender"
                      value="female"
                      checked={newData.Gender === 'female'}
                      onChange={handleInputsChange}
                    />
                    Female
                  </label>
                </div>
              </fieldset>

              <label className="edit-profile-field">
                <span className="edit-profile-label">Date of birth</span>
                <input
                  type="date"
                  name="DateOfBirth"
                  value={newData.DateOfBirth}
                  onChange={handleInputsChange}
                />
              </label>
            </div>
          </section>

          <section className="edit-profile-section">
            <div className="edit-profile-section-heading">
              <h3>Profile privacy</h3>
              <p>Choose who can view your profile and posts.</p>
            </div>

            <fieldset className="edit-profile-privacy">
              <legend className="sr-only">Profile privacy</legend>

              <label
                className={`edit-profile-privacy-option ${
                  newData.Privacy == 0 ? 'selected' : ''
                }`}
              >
                <input
                  type="radio"
                  name="Privacy"
                  value={0}
                  checked={newData.Privacy === 0}
                  onChange={handleInputsChange}
                />

                <span className="edit-profile-privacy-icon">◎</span>

                <span className="edit-profile-privacy-content">
                  <strong>Public</strong>
                  <small>Anyone can view your profile and posts.</small>
                </span>

                <span className="edit-profile-radio-indicator" />
              </label>

              <label
                className={`edit-profile-privacy-option ${
                  newData.Privacy == 1 ? 'selected' : ''
                }`}
              >
                <input
                  type="radio"
                  name="Privacy"
                  value={1}
                  checked={newData.Privacy === 1}
                  onChange={handleInputsChange}
                />

                <span className="edit-profile-privacy-icon">⌑</span>

                <span className="edit-profile-privacy-content">
                  <strong>Private</strong>
                  <small>Only approved followers can view your posts.</small>
                </span>

                <span className="edit-profile-radio-indicator" />
              </label>
            </fieldset>
          </section>
        </div>

        <footer className="edit-profile-footer">
          <button
            type="button"
            className="edit-profile-cancel-button"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="button"
            className="edit-profile-save-button"
            onClick={onSave}
          >
            Save changes
          </button>
        </footer>
      </div>
    </div>,
    document.getElementById('modal-root')
  )
}

export default EditProfile
