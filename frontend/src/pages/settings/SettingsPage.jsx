import { useState } from 'react'
import Avatar from '../../components/common/Avatar'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { validateImageFile } from '../../utils/formatters'

export default function SettingsPage() {
  const { user, updateUser } = useAuth()
  const { showToast } = useToast()

  const [profile, setProfile] = useState({
    full_name: user?.full_name || '',
    bio: user?.bio || '',
    website: user?.website || '',
    location: user?.location || '',
    date_of_birth: user?.date_of_birth || '',
  })
  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  })

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const err = validateImageFile(file)
    if (err) {
      showToast(err, 'error')
      return
    }
    const url = URL.createObjectURL(file)
    updateUser({ avatar_url: url })
    showToast('Profile picture updated', 'success')
  }

  const handleProfileSave = (e) => {
    e.preventDefault()
    updateUser(profile)
    showToast('Profile settings saved', 'success')
  }

  const handlePasswordSave = (e) => {
    e.preventDefault()
    if (passwords.new_password.length < 8) {
      showToast('New password must be at least 8 characters.', 'error')
      return
    }
    if (passwords.new_password !== passwords.confirm_password) {
      showToast('New passwords do not match.', 'error')
      return
    }
    setPasswords({
      current_password: '',
      new_password: '',
      confirm_password: '',
    })
    showToast('Password updated successfully', 'success')
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h1 className="text-lg font-bold text-slate-900">Edit Profile</h1>
        <div className="mt-4 flex items-center gap-4">
          <Avatar
            src={user?.avatar_url}
            alt={user?.full_name || user?.username}
            size="lg"
          />
          <label className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            Change photo
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </label>
        </div>

        <form onSubmit={handleProfileSave} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Full name
            </label>
            <input
              type="text"
              value={profile.full_name}
              onChange={(e) =>
                setProfile((p) => ({ ...p, full_name: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Bio
            </label>
            <textarea
              rows={3}
              value={profile.bio}
              onChange={(e) =>
                setProfile((p) => ({ ...p, bio: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Website
              </label>
              <input
                type="url"
                value={profile.website}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, website: e.target.value }))
                }
                placeholder="https://example.com"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Location
              </label>
              <input
                type="text"
                value={profile.location}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, location: e.target.value }))
                }
                placeholder="City, Country"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Save profile
          </button>
        </form>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">Change Password</h2>
        <form onSubmit={handlePasswordSave} className="mt-4 space-y-3">
          <input
            type="password"
            placeholder="Current password"
            value={passwords.current_password}
            onChange={(e) =>
              setPasswords((p) => ({ ...p, current_password: e.target.value }))
            }
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="password"
            placeholder="New password"
            value={passwords.new_password}
            onChange={(e) =>
              setPasswords((p) => ({ ...p, new_password: e.target.value }))
            }
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="password"
            placeholder="Confirm new password"
            value={passwords.confirm_password}
            onChange={(e) =>
              setPasswords((p) => ({ ...p, confirm_password: e.target.value }))
            }
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Update password
          </button>
        </form>
      </div>
    </div>
  )
}
