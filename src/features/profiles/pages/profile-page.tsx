import axios from "axios"
import { useEffect, useState } from "react"
import { Link, Navigate, useNavigate } from "react-router"
import { signOut } from "@/features/auth/api"
import { paths } from "@/lib/paths"
import { useAuthStore } from "@/lib/auth"

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)
  const navigate = useNavigate()
  const isHost = user?.role === "TENANT"
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState<string | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false)
  const [name, setName] = useState(user?.name ?? "")
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")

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
      if (event.key === "Escape") {
        setIsPasswordModalOpen(false)
        setCurrentPassword("")
        setNewPassword("")
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isPasswordModalOpen])

  if (!user) {
    return <Navigate to={paths.login} replace />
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
      setAvatarFile(null)
      setCurrentPassword("")
      setNewPassword("")
      setIsPasswordModalOpen(false)
    }

    setIsEditing((editing) => !editing)
  }

  const closePasswordModal = () => {
    setIsPasswordModalOpen(false)
    setCurrentPassword("")
    setNewPassword("")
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
              onClick={toggleEditor}
              aria-expanded={isEditing}
              className="mt-1 text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              {isEditing ? "Cancel Edit" : "Edit Profile"}
            </button>
          </div>
        </div>

        {isEditing && (
          <form
            className="mt-8 space-y-5 border-t border-border pt-6"
            onSubmit={(event) => event.preventDefault()}
          >
            <label className="grid gap-2 text-sm font-medium">
              Name
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="h-11 rounded-xl border border-input bg-background px-3 outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
              />
            </label>

            <label className="grid gap-2 text-sm font-medium">
              Profile photo
              <input
                type="file"
                accept="image/*"
                onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)}
                className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-muted file:px-4 file:py-2 file:text-sm file:font-semibold file:text-foreground"
              />
            </label>

            <button
              type="button"
              onClick={() => setIsPasswordModalOpen(true)}
              className="text-sm font-semibold text-primary underline-offset-4 hover:underline"
            >
              Change password
            </button>

            <p className="text-sm text-muted-foreground">
              Profile updates cannot be saved yet because the backend update endpoint is not
              available.
            </p>
            <button
              type="submit"
              disabled
              className="h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground opacity-60"
            >
              Save changes
            </button>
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
              <form className="mt-5 space-y-4" onSubmit={(event) => event.preventDefault()}>
                <label className="grid gap-2 text-sm font-medium">
                  Current password
                  <input
                    type="password"
                    autoComplete="current-password"
                    autoFocus
                    value={currentPassword}
                    onChange={(event) => setCurrentPassword(event.target.value)}
                    className="h-11 rounded-xl border border-input bg-background px-3 outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                  />
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  New password
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    className="h-11 rounded-xl border border-input bg-background px-3 outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                  />
                </label>
                <p className="text-sm text-muted-foreground">
                  Password changes cannot be saved yet because the backend endpoint is not
                  available.
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closePasswordModal}
                    className="h-10 rounded-full border border-border px-5 text-sm font-semibold hover:bg-muted"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled
                    className="h-10 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground opacity-60"
                  >
                    Save password
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}

        {signOutError && (
          <p role="alert" className="mt-4 text-sm text-destructive">
            {signOutError}
          </p>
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
