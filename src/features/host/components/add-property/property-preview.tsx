import type { PropertyDraft, PropertyStep, RoomDraft } from "./types"
import { formatCurrency } from "./utils"

export function PropertyCreationStepper({ currentStep }: { currentStep: PropertyStep }) {
  const steps: { number: PropertyStep; label: string }[] = [
    { number: 1, label: "Property" },
    { number: 2, label: "Room Type" },
    { number: 3, label: "Preview" },
  ]

  return (
    <nav
      aria-label="Property creation progress"
      className="mt-7 rounded-2xl border border-border bg-card px-3 py-5 sm:px-8"
    >
      <div className="relative">
        <div
          aria-hidden="true"
          className="absolute top-5 right-[16.666%] left-[16.666%] h-0.5 bg-border"
        >
          <div
            className="h-full bg-primary transition-[width] duration-300"
            style={{ width: `${((currentStep - 1) / 2) * 100}%` }}
          />
        </div>
        <ol className="relative grid grid-cols-3">
          {steps.map((step) => {
            const isCurrent = currentStep === step.number
            const isComplete = currentStep > step.number
            return (
              <li
                key={step.number}
                aria-current={isCurrent ? "step" : undefined}
                className="flex flex-col items-center gap-2 text-center"
              >
                <span
                  className={`grid size-10 place-items-center rounded-full border text-sm font-semibold transition-colors ${
                    isCurrent || isComplete
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground"
                  }`}
                >
                  {isComplete ? "✓" : step.number}
                </span>
                <span
                  className={`text-xs font-medium ${
                    isCurrent ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
    </nav>
  )
}

export function PropertyPreview({
  property,
  categoryLabel,
  pictureNames,
  rooms,
  onEditProperty,
  onEditRooms,
}: {
  property: PropertyDraft
  categoryLabel: string
  pictureNames: string[]
  rooms: RoomDraft[]
  onEditProperty: () => void
  onEditRooms: () => void
}) {
  return (
    <section className="space-y-5">
      <div>
        <p className="text-xs font-semibold tracking-wide text-primary uppercase">Final step</p>
        <h2 className="mt-1 text-xl font-bold">Preview your property</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Review the information before creating the property preview.
        </p>
      </div>

      <article className="rounded-2xl border border-border bg-card p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">PROPERTY DETAILS</p>
            <h3 className="mt-1 text-xl font-bold">{property.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {property.city}, {property.province}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{property.address}</p>
          </div>
          <button
            type="button"
            onClick={onEditProperty}
            className="h-9 rounded-full border border-border px-4 text-sm font-semibold hover:bg-muted"
          >
            Edit property
          </button>
        </div>

        <div className="mt-5 grid gap-4 border-t border-border pt-5 sm:grid-cols-2">
          <PreviewDetail label="Category" value={categoryLabel} />
          <PreviewDetail
            label="Description"
            value={property.description}
            className="sm:col-span-2"
          />
          <div className="sm:col-span-2">
            <p className="text-xs font-semibold text-muted-foreground">PROPERTY PICTURES</p>
            <PictureNames names={pictureNames} emptyText="No property pictures selected." />
          </div>
        </div>
      </article>

      <article className="rounded-2xl border border-border bg-card p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">ROOM SETUP</p>
            <h3 className="mt-1 text-xl font-bold">
              {rooms.length} {rooms.length === 1 ? "room type" : "room types"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onEditRooms}
            className="h-9 rounded-full border border-border px-4 text-sm font-semibold hover:bg-muted"
          >
            Edit room types
          </button>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {rooms.map((room, index) => (
            <div key={room.id} className="rounded-xl border border-border bg-background p-4">
              <p className="text-xs font-semibold text-muted-foreground">
                ROOM {String(index + 1).padStart(2, "0")}
              </p>
              <h4 className="mt-1 font-bold">{room.name}</h4>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <span className="font-semibold text-primary">
                  {formatCurrency(Number(room.price))} / night
                </span>
                <span className="text-muted-foreground">
                  Capacity: {room.capacity} {Number(room.capacity) === 1 ? "guest" : "guests"}
                </span>
              </div>
              <p className="mt-3 text-sm leading-5 text-muted-foreground">{room.description}</p>
              <div className="mt-3 border-t border-border pt-3">
                <p className="text-xs font-semibold text-muted-foreground">ROOM PICTURES</p>
                <PictureNames
                  names={room.pictureFiles.map((file) => file.name)}
                  emptyText="No room pictures selected."
                />
              </div>
            </div>
          ))}
        </div>
      </article>
    </section>
  )
}

function PreviewDetail({
  label,
  value,
  className = "",
}: {
  label: string
  value: string
  className?: string
}) {
  return (
    <div className={className}>
      <p className="text-xs font-semibold text-muted-foreground">{label.toUpperCase()}</p>
      <p className="mt-1 text-sm leading-5 whitespace-pre-wrap">{value}</p>
    </div>
  )
}

function PictureNames({ names, emptyText }: { names: string[]; emptyText: string }) {
  return names.length > 0 ? (
    <ul className="mt-2 flex flex-wrap gap-2">
      {names.map((name, index) => (
        <li
          key={`${name}-${index}`}
          className="max-w-full truncate rounded-full bg-muted px-3 py-1 text-xs"
        >
          {name}
        </li>
      ))}
    </ul>
  ) : (
    <p className="mt-2 text-sm text-muted-foreground">{emptyText}</p>
  )
}
