import { FieldWarning } from "./location-reference-input"
import type { FieldErrors, RoomDraft } from "./types"
import { formatPriceInput } from "./utils"

type RoomTypeStepProps = {
  rooms: RoomDraft[]
  fieldErrors: FieldErrors
  onAddRoom: () => void
  onRemoveRoom: (roomId: string) => void
  onUpdateRoom: (roomId: string, updates: Partial<RoomDraft>) => void
}

export function RoomTypeStep({
  rooms,
  fieldErrors,
  onAddRoom,
  onRemoveRoom,
  onUpdateRoom,
}: RoomTypeStepProps) {
  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">Room Type</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Add each room type separately. A property can include multiple rooms available to rent.
          </p>
        </div>
        <button
          type="button"
          onClick={onAddRoom}
          className="h-9 shrink-0 rounded-full border border-border px-4 text-sm font-semibold transition-colors hover:bg-muted"
        >
          + Add room type
        </button>
      </div>

      <div className="mt-5 space-y-4">
        {rooms.map((room, index) => (
          <section
            key={room.id}
            aria-labelledby={`room-title-${room.id}`}
            className="rounded-2xl border border-border bg-background p-4 sm:p-5"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">
                  ROOM {String(index + 1).padStart(2, "0")}
                </p>
                <h3 id={`room-title-${room.id}`} className="mt-1 font-bold">
                  {room.name || "New room type"}
                </h3>
              </div>
              {rooms.length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemoveRoom(room.id)}
                  aria-label={`Remove room ${index + 1}`}
                  className="grid size-9 place-items-center rounded-full text-lg text-muted-foreground transition-colors hover:bg-destructive/5 hover:text-destructive"
                >
                  ×
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-medium">
                Room type or name
                <input
                  required
                  value={room.name}
                  onChange={(event) => onUpdateRoom(room.id, { name: event.target.value })}
                  placeholder="e.g. Deluxe King"
                  aria-invalid={Boolean(fieldErrors[`${room.id}.name`])}
                  aria-describedby={
                    fieldErrors[`${room.id}.name`] ? `${room.id}-name-error` : undefined
                  }
                  className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                />
                <FieldWarning
                  id={`${room.id}-name-error`}
                  message={fieldErrors[`${room.id}.name`]}
                />
              </label>

              <label className="grid gap-1.5 text-sm font-medium">
                Price per night (IDR)
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={formatPriceInput(room.price)}
                  onChange={(event) =>
                    onUpdateRoom(room.id, { price: event.target.value.replace(/\D/g, "") })
                  }
                  placeholder="450.000"
                  aria-invalid={Boolean(fieldErrors[`${room.id}.price`])}
                  aria-describedby={
                    fieldErrors[`${room.id}.price`] ? `${room.id}-price-error` : undefined
                  }
                  className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                />
                <FieldWarning
                  id={`${room.id}-price-error`}
                  message={fieldErrors[`${room.id}.price`]}
                />
              </label>

              <label className="grid gap-1.5 text-sm font-medium">
                Capacity (guests)
                <input
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={room.capacity}
                  onChange={(event) =>
                    onUpdateRoom(room.id, { capacity: event.target.value })
                  }
                  placeholder="2"
                  aria-invalid={Boolean(fieldErrors[`${room.id}.capacity`])}
                  aria-describedby={
                    fieldErrors[`${room.id}.capacity`]
                      ? `${room.id}-capacity-error`
                      : undefined
                  }
                  className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                />
                <FieldWarning
                  id={`${room.id}-capacity-error`}
                  message={fieldErrors[`${room.id}.capacity`]}
                />
              </label>

              <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
                Description
                <textarea
                  required
                  rows={3}
                  value={room.description}
                  onChange={(event) =>
                    onUpdateRoom(room.id, { description: event.target.value })
                  }
                  placeholder="Describe the beds, room amenities, and view."
                  aria-invalid={Boolean(fieldErrors[`${room.id}.description`])}
                  aria-describedby={
                    fieldErrors[`${room.id}.description`]
                      ? `${room.id}-description-error`
                      : undefined
                  }
                  className="resize-y rounded-xl border border-input bg-background px-3 py-2 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                />
                <FieldWarning
                  id={`${room.id}-description-error`}
                  message={fieldErrors[`${room.id}.description`]}
                />
              </label>

              <label className="grid gap-2 text-sm font-medium sm:col-span-2">
                Room pictures
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(event) =>
                    onUpdateRoom(room.id, {
                      pictureNames: Array.from(event.currentTarget.files ?? []).map(
                        (file) => file.name,
                      ),
                    })
                  }
                  className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-muted file:px-4 file:py-2 file:text-sm file:font-semibold file:text-foreground"
                />
                <span className="text-xs font-normal text-muted-foreground">
                  {room.pictureNames.length > 0
                    ? `${room.pictureNames.length} picture${room.pictureNames.length === 1 ? "" : "s"} selected`
                    : "You can select multiple images for this room."}
                </span>
              </label>
            </div>
          </section>
        ))}
      </div>
    </section>
  )
}
