import type { UserPropertyCategory } from "../../api/categories"
import type { HostProperty } from "../../types"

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
export function MetricCard({
  label,
  value,
  detail,
}: {
  label: string
  value: number
  detail: string
}) {
  return (
    <article className="borderborder-border rounded-xl bg-card p-4 sm:p-5">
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
  categories,
  onEdit,
  onDelete,
}: {
  property: HostProperty
  categories: UserPropertyCategory[]
  onEdit: () => void
  onDelete: () => void
}) {
  const category = categories.find((item) => item.id === property.category)
  const categoryLabel = category
    ? `${category.name} - ${category.categoryType}`
    : property.categoryLabel || property.category
  const roomCount = property.roomCount ?? property.rooms.length

  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="relative grid h-48 place-items-center overflow-hidden bg-gradient-to-br from-primary/20 via-amber-50 to-muted">
        {property.pictureUrl ? (
          <img
            src={property.pictureUrl}
            alt={property.name}
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <div className="grid size-16 place-items-center rounded-2xl bg-background/80 text-primary shadow-sm">
            <BuildingIcon className="size-8" />
          </div>
        )}
        <span className="absolute top-4 left-4 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold">
          {categoryLabel}
        </span>
        <span className="absolute right-4 bottom-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium text-muted-foreground">
          {property.pictureUrl ? "Property photo" : "No photo"}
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
              disabled={!property.apiId}
              title={
                !property.apiId ? "Property ID is unavailable from the list response" : undefined
              }
              className="h-9 rounded-full border border-border px-4 text-sm font-semibold hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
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
        <p className="mt-2 line-clamp-2 min-h-8 text-sm leading-5 text-muted-foreground">
          {property.description}
        </p>
        <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
          <div>
            <p className="text-sm font-semibold">
              {roomCount} {roomCount === 1 ? "Room Type" : "Room Types"}
            </p>
          </div>
        </div>
      </div>
    </article>
  )
}
