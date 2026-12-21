import axios from "axios"
import { useEffect, useState } from "react"
import { Link, Navigate, useNavigate } from "react-router"
import { FieldErrorMessage } from "@/components/feedback/field-error-message"
import { FeedbackMessage } from "@/components/feedback/feedback-message"
import type { FeedbackMessageType } from "@/components/feedback/feedback-status-message"
import { changePassword, signOut } from "@/features/auth/api"
import { editProfile } from "@/features/profiles/api"
import { paths } from "@/lib/paths"
import { useAuthStore } from "@/lib/auth"

const MAX_PROFILE_PICTURE_SIZE = 1024 * 1024

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const setUser = useAuthStore((state) => state.setUser)
  const navigate = useNavigate()
  const isHost = user?.role === "TENANT"
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isSavingProfile, setIsSavingProfile] = useState(false)
  const [profileFeedback, setProfileFeedback] = useState<{
    message: string
    type: FeedbackMessageType
  } | null>(null)
  const [profileNameError, setProfileNameError] = useState("")
  const [profileEmailError, setProfileEmailError] = useState("")
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [passwordFeedback, setPasswordFeedback] = useState<{
    message: string
    type: FeedbackMessageType
  } | null>(null)
  const [passwordFieldErrors, setPasswordFieldErrors] = useState<{
    newPassword?: string
    retypeNewPassword?: string
  }>({})
  const [name, setName] = useState(user?.name ?? "")
  const [email, setEmail] = useState(user?.email ?? "")
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [newPassword, setNewPassword] = useState("")
  const [retypeNewPassword, setRetypeNewPassword] = useState("")

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(null)
      return
    }

    const previewUrl = URL.createObjectURL(avatarFile)
    setAvatarPreview(previewUrl)
    return () => URL.revokeObjectURL(previewUrl)
  }, [avatarFile])

  useEffect(() => {
    if (!isPasswordModalOpen) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isChangingPassword) {
        setIsPasswordModalOpen(false)
        setNewPassword("")
        setRetypeNewPassword("")
        setPasswordFeedback(null)
        setPasswordFieldErrors({})
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isPasswordModalOpen, isChangingPassword])

  if (!user) {
    return <Navigate to={paths.home} replace />
  }

  const handleSignOut = async () => {
    setIsSigningOut(true)
    setSignOutError(null)

    try {
      await signOut()
      clearAuth()
      navigate(paths.home, { replace: true })
    } catch (error: unknown) {
      console.error("Sign out request failed:", error)
      const message = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined
      setSignOutError(message || "Unable to sign out. Please try again.")
    } finally {
      setIsSigningOut(false)
    }
  }

  const toggleEditor = () => {
    if (isEditing) {
      setName(user.name)
      setEmail(user.email)
      setAvatarFile(null)
      setProfileFeedback(null)
      setProfileNameError("")
      setProfileEmailError("")
      setNewPassword("")
      setRetypeNewPassword("")
      setPasswordFieldErrors({})
      setIsPasswordModalOpen(false)
    }

    setIsEditing((editing) => !editing)
  }

  const handleProfilePictureChange = (file: File | null, input: HTMLInputElement) => {
    if (file && file.size > MAX_PROFILE_PICTURE_SIZE) {
      setAvatarFile(null)
      input.value = ""
      setProfileFeedback({
        message: "Profile picture must be 1 MB or smaller.",
        type: "error",
      })
      return
    }

    setAvatarFile(file)
    setProfileFeedback(null)
  }

  const closePasswordModal = () => {
    if (isChangingPassword) return
    setIsPasswordModalOpen(false)
    setNewPassword("")
    setRetypeNewPassword("")
    setPasswordFeedback(null)
    setPasswordFieldErrors({})
  }

  return (
    <main className="mx-auto min-h-[65svh] max-w-3xl px-4 py-10 sm:px-6">
      <section className="rounded-3xl border border-border bg-background p-6 shadow-sm sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold tracking-tight">Profile</h1>
          <button
            type="button"
            disabled={isSigningOut}
            onClick={handleSignOut}
            className="h-10 shrink-0 rounded-full border border-border px-5 text-sm font-semibold text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSigningOut ? "Signing out..." : "Sign out"}
          </button>
        </div>

        <div className="mt-6 flex items-center gap-4">
          {avatarPreview || user.avatarUrl ? (
            <img
              src={avatarPreview ?? user.avatarUrl ?? ""}
              alt={`${user.name}'s profile`}
              className="size-16 rounded-full object-cover"
            />
          ) : (
            <div
              aria-hidden="true"
              className="grid size-16 place-items-center rounded-full bg-muted text-xl font-semibold text-muted-foreground"
            >
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-lg font-semibold">{user.name}</p>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
            <button
              type="button"
              disabled={isChangingPassword || isSavingProfile}
              onClick={toggleEditor}
              aria-expanded={isEditing}
              className="mt-1 text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isEditing ? "Cancel Edit" : "Edit Profile"}
            </button>
          </div>
        </div>

        {isEditing && (
          <form
            noValidate
            className="mt-8 space-y-5 border-t border-border pt-6"
            onSubmit={async (event) => {
              event.preventDefault()
              setProfileFeedback(null)

              const profileName = name.trim()
              if (!profileName) {
                setProfileNameError("Name is required.")
                return
              }
              setProfileNameError("")

              const profileEmail = email.trim()
              if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileEmail)) {
                setProfileEmailError("Enter a valid email address.")
                return
              }
              setProfileEmailError("")
              const emailChanged = profileEmail !== user.email

              setIsSavingProfile(true)
              try {
                const response = await editProfile({
                  name: profileName,
                  email: profileEmail,
                  profilePicture: avatarFile ?? undefined,
                })
                setUser({
                  ...user,
                  name: profileName,
                  email: profileEmail,
                  ...(emailChanged ? { isVerified: false } : {}),
                })
                setName(profileName)
                setEmail(profileEmail)
                setProfileFeedback({
                  message: emailChanged
                    ? `${response.data.message || "Profile updated successfully."} Please verify your new email address again.`
                    : response.data.message || "Profile updated successfully.",
                  type: "success",
                })
              } catch (error: unknown) {
                const errorMessage = axios.isAxiosError<{ message?: string }>(error)
                  ? error.response?.data?.message
                  : undefined
                setProfileFeedback({
                  message: errorMessage || "Unable to update profile. Please try again.",
                  type: "error",
                })
              } finally {
                setIsSavingProfile(false)
              }
            }}
          >
            {profileFeedback && (
              <FeedbackMessage
                message={profileFeedback.message}
                type={profileFeedback.type}
              />
            )}
            <label className="grid gap-2 text-sm font-medium">
              Name
              <input
                type="text"
                value={name}
                required
                aria-invalid={Boolean(profileNameError)}
                aria-describedby={profileNameError ? "profile-name-error" : undefined}
                disabled={isSavingProfile}
                onChange={(event) => {
                  setName(event.target.value)
                  setProfileFeedback(null)
                  setProfileNameError("")
                }}
                className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
              />
              <FieldErrorMessage id="profile-name-error" message={profileNameError} />
            </label>

            <label className="grid gap-2 text-sm font-medium">
              Email
              <input
                type="email"
                autoComplete="email"
                value={email}
                required
                aria-invalid={Boolean(profileEmailError)}
                aria-describedby={profileEmailError ? "profile-email-error" : undefined}
                disabled={isSavingProfile}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setProfileFeedback(null)
                  setProfileEmailError("")
                }}
                className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
              />
              <FieldErrorMessage id="profile-email-error" message={profileEmailError} />
            </label>

            <label className="grid gap-2 text-sm font-medium">
              Profile photo
              <input
                type="file"
                accept="image/*"
                disabled={isSavingProfile}
                onChange={(event) =>
                  handleProfilePictureChange(event.target.files?.[0] ?? null, event.target)
                }
                className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-muted file:px-4 file:py-2 file:text-sm file:font-semibold file:text-foreground"
              />
            </label>
            <p className="text-sm text-muted-foreground">Maximum profile picture size: 1 MB.</p>

            <button
              type="button"
              disabled={isSavingProfile}
              onClick={() => {
                setPasswordFeedback(null)
                setIsPasswordModalOpen(true)
              }}
              className="block text-sm font-semibold text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:opacity-60"
            >
              Change password
            </button>

            <div className="border-t border-border pt-5">
              <button
                type="submit"
                disabled={isSavingProfile}
                className="h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSavingProfile ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        )}

        {isPasswordModalOpen && (
          <div
            className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closePasswordModal()
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="change-password-title"
              className="w-full max-w-md rounded-2xl border border-border bg-background p-6 shadow-xl"
            >
              <h2 id="change-password-title" className="text-xl font-bold">
                Change password
              </h2>
              {passwordFeedback && (
                <FeedbackMessage
                  message={passwordFeedback.message}
                  type={passwordFeedback.type}
                  className="mt-4"
                />
              )}
              <form
                noValidate
                className="mt-5 space-y-4"
                onSubmit={async (event) => {
                  event.preventDefault()
                  setPasswordFeedback(null)

                  const errors: typeof passwordFieldErrors = {}
                  if (!newPassword) errors.newPassword = "New password is required."
                  if (!retypeNewPassword) {
                    errors.retypeNewPassword = "Please re-type your new password."
                  } else if (newPassword && newPassword !== retypeNewPassword) {
                    errors.retypeNewPassword = "Passwords do not match."
                  }
                  setPasswordFieldErrors(errors)
                  if (errors.newPassword || errors.retypeNewPassword) return

                  setIsChangingPassword(true)
                  try {
                    const response = await changePassword({ password: newPassword })
                    setPasswordFeedback({
                      message: response.data.message || "Password changed successfully.",
                      type: "success",
                    })
                    setNewPassword("")
                    setRetypeNewPassword("")
                    setPasswordFieldErrors({})
                  } catch (error: unknown) {
                    const errorMessage = axios.isAxiosError<{ message?: string }>(error)
                      ? error.response?.data?.message
                      : undefined
                    setPasswordFeedback({
                      message: errorMessage || "Unable to change password. Please try again.",
                      type: "error",
                    })
                  } finally {
                    setIsChangingPassword(false)
                  }
                }}
              >
                <label className="grid gap-2 text-sm font-medium">
                  New password
                  <input
                    type="password"
                    autoComplete="new-password"
                    autoFocus
                    value={newPassword}
                    required
                    onChange={(event) => {
                      setNewPassword(event.target.value)
                      setPasswordFeedback(null)
                      setPasswordFieldErrors((current) => ({
                        ...current,
                        newPassword: undefined,
                      }))
                    }}
                    aria-invalid={Boolean(passwordFieldErrors.newPassword)}
                    aria-describedby={
                      passwordFieldErrors.newPassword ? "new-password-error" : undefined
                    }
                    className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                  />
                  <FieldErrorMessage
                    id="new-password-error"
                    message={passwordFieldErrors.newPassword}
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Retype new password
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={retypeNewPassword}
                    required
                    aria-invalid={Boolean(passwordFieldErrors.retypeNewPassword)}
                    aria-describedby={
                      passwordFieldErrors.retypeNewPassword
                        ? "retype-password-error"
                        : undefined
                    }
                    onChange={(event) => {
                      setRetypeNewPassword(event.target.value)
                      setPasswordFeedback(null)
                      setPasswordFieldErrors((current) => ({
                        ...current,
                        retypeNewPassword: undefined,
                      }))
                    }}
                    className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                  />
                  <FieldErrorMessage
                    id="retype-password-error"
                    message={passwordFieldErrors.retypeNewPassword}
                  />
                </label>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    disabled={isChangingPassword}
                    onClick={closePasswordModal}
                    className="h-10 rounded-full border border-border px-5 text-sm font-semibold hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isChangingPassword}
                    className="h-10 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isChangingPassword ? "Saving..." : "Save password"}
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}

        {signOutError && (
          <FeedbackMessage message={signOutError} type="error" className="mt-4" />
        )}

        <div className="mt-8 flex justify-end">
          <Link
            to={isHost ? paths.hostHome : paths.home}
            aria-label="Back"
            className={`size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted ${
              isHost ? "inline-flex" : "hidden lg:inline-flex"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="size-5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5m7 7-7-7 7-7" />
            </svg>
          </Link>
        </div>
      </section>
    </main>
  )
}
