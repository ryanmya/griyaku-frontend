import type { FormEvent } from "react"
import { FieldErrorMessage } from "@/components/feedback/field-error-message"
import type { HostProperty, HostRoom } from "../../types"
import type { FieldErrors, RoomForm } from "./types"
import { formatCurrency } from "./utils"

function BuildingIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 20V6.5L12 3l8 3.5V20" />
      <path d="M2.5 20h19M8 9h.01M12 9h.01M16 9h.01M8 13h.01M12 13h.01M16 13h.01M10 20v-3h4v3" />
    </svg>
  )
}
export function MetricCard({ label, value, detail }: { label: string; value: number; detail: string }) {
  return (
    <article className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-3xl font-bold tracking-tight">{value}</p>
        <p className="text-right text-xs text-muted-foreground">{detail}</p>
      </div>
    </article>
  )
}

export function PropertyCard({
  property,
  expanded,
  onEdit,
  onDelete,
  onToggleRooms,
  roomForm,
  roomFormErrors,
  editingRoomId,
  onRoomFormFieldChange,
  onRoomSubmit,
  onRoomEdit,
  onRoomCancel,
  onRoomDelete,
}: {
  property: HostProperty
  expanded: boolean
  onEdit: () => void
  onDelete: () => void
  onToggleRooms: () => void
  roomForm: RoomForm
  roomFormErrors: FieldErrors
  editingRoomId: string | null
  onRoomFormFieldChange: (field: "name" | "price" | "description", value: string) => void
  onRoomSubmit: (event: FormEvent<HTMLFormElement>) => void
  onRoomEdit: (room: HostRoom) => void
  onRoomCancel: () => void
  onRoomDelete: (roomId: string) => void
}) {
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="relative grid h-40 place-items-center overflow-hidden bg-gradient-to-br from-primary/20 via-amber-50 to-muted">
        {property.pictureName ? (
          <div className="absolute inset-0 grid place-items-center bg-primary/5">
            <BuildingIcon className="size-12 text-primary/70" />
          </div>
        ) : (
          <div className="grid size-16 place-items-center rounded-2xl bg-background/80 text-primary shadow-sm">
            <BuildingIcon className="size-8" />
          </div>
        )}
        <span className="absolute left-4 top-4 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold">
          {property.category}
        </span>
        <span className="absolute bottom-3 right-4 rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-muted-foreground">
          {property.pictureName ? "Photo selected" : "Add a photo"}
        </span>
      </div>
      <div className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold">{property.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{property.location}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={onEdit}
              className="h-9 rounded-full border border-border px-4 text-sm font-semibold hover:bg-muted"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="h-9 rounded-full border border-destructive/30 px-4 text-sm font-semibold text-destructive hover:bg-destructive/5"
            >
              Delete
            </button>
          </div>
        </div>
        <p className="mt-3 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
          {property.description || "No description added yet."}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
          <div>
            <p className="text-sm font-semibold">
              {property.rooms.length} {property.rooms.length === 1 ? "room type" : "room types"}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {property.rooms.length
                ? `From ${formatCurrency(Math.min(...property.rooms.map((room) => room.price)))} / night`
                : "Add your first room"}
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleRooms}
            aria-expanded={expanded}
            className="text-sm font-semibold text-primary hover:underline"
          >
            {expanded ? "Hide rooms" : "Manage rooms"}
          </button>
        </div>

        {expanded && (
          <div className="mt-4 border-t border-border pt-4">
            <h3 className="font-semibold">Room management</h3>
            {property.rooms.length > 0 ? (
              <div className="mt-3 divide-y divide-border">
                {property.rooms.map((room) => (
                  <div
                    key={room.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">{room.name}</p>
                      <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                        {room.description || "No room description"}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold">{formatCurrency(room.price)}</span>
                      <button
                        type="button"
                        onClick={() => onRoomEdit(room)}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onRoomDelete(room.id)}
                        className="text-xs font-semibold text-destructive hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                Add a room type to start accepting bookings.
              </p>
            )}

            <form
              noValidate
              className="mt-4 grid gap-3 rounded-xl bg-muted/50 p-4 sm:grid-cols-2"
              onSubmit={onRoomSubmit}
            >
              <p className="sm:col-span-2 text-sm font-semibold">
                {editingRoomId ? "Edit room type" : "Add a room type"}
              </p>
              <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
                Room name
                <input
                  required
                  value={roomForm.name}
                  aria-invalid={Boolean(roomFormErrors.name)}
                  aria-describedby={roomFormErrors.name ? "room-name-error" : undefined}
                  onChange={(event) => onRoomFormFieldChange("name", event.target.value)}
                  placeholder="e.g. Deluxe King"
                  className="h-10 rounded-lg border border-input bg-background px-3 text-sm font-normal text-foreground aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                />
                <FieldErrorMessage id="room-name-error" message={roomFormErrors.name} />
              </label>
              <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
                Price per night (IDR)
                <input
                  type="number"
                  min="1"
                  required
                  value={roomForm.price}
                  aria-invalid={Boolean(roomFormErrors.price)}
                  aria-describedby={roomFormErrors.price ? "room-price-error" : undefined}
                  onChange={(event) => onRoomFormFieldChange("price", event.target.value)}
                  placeholder="450000"
                  className="h-10 rounded-lg border border-input bg-background px-3 text-sm font-normal text-foreground aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                />
                <FieldErrorMessage id="room-price-error" message={roomFormErrors.price} />
              </label>
              <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground sm:col-span-2">
                Description
                <input
                  value={roomForm.description}
                  onChange={(event) =>
                    onRoomFormFieldChange("description", event.target.value)
                  }
                  placeholder="Beds, views, and room features"
                  className="h-10 rounded-lg border border-input bg-background px-3 text-sm font-normal text-foreground"
                />
              </label>
              <div className="flex gap-2 sm:col-span-2">
                <button
                  type="submit"
                  className="h-9 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  {editingRoomId ? "Save room" : "Add room"}
                </button>
                {editingRoomId && (
                  <button
                    type="button"
                    onClick={onRoomCancel}
                    className="h-9 rounded-full border border-border px-4 text-sm font-semibold"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
    </article>
  )
}