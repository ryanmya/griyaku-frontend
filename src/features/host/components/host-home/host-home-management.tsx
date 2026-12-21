import type { Dispatch, FormEvent, SetStateAction } from "react"
import { Link } from "react-router"
import { FieldErrorMessage } from "@/components/feedback/field-error-message"
import { paths } from "@/lib/paths"
import type { HostProperty, HostRoom } from "../../types"
import { PropertyCard } from "./property-card"
import { formatCurrency, toDateKey } from "./utils"
import type { FieldErrors, ManagementTab, PeakRate, RateForm, RoomForm } from "./types"

type Setter<T> = Dispatch<SetStateAction<T>>

type HostHomeManagementProps = {
  activeTab: ManagementTab
  setActiveTab: Setter<ManagementTab>
  search: string
  setSearch: Setter<string>
  categoryFilter: string
  setCategoryFilter: Setter<string>
  sortBy: "name" | "price-low" | "price-high"
  setSortBy: Setter<"name" | "price-low" | "price-high">
  categories: string[]
  setCategories: Setter<string[]>
  properties: HostProperty[]
  setProperties: Setter<HostProperty[]>
  filteredProperties: HostProperty[]
  visibleProperties: HostProperty[]
  page: number
  setPage: Setter<number>
  pageCount: number
  expandedPropertyId: string | null
  setExpandedPropertyId: Setter<string | null>
  openPropertyModal: (property: HostProperty) => void
  removeProperty: (property: HostProperty) => void
  roomForm: RoomForm
  setRoomForm: Setter<RoomForm>
  roomFormErrors: FieldErrors
  setRoomFormErrors: Setter<FieldErrors>
  editingRoomId: string | null
  setEditingRoomId: Setter<string | null>
  updateRoomFormField: (field: keyof RoomForm, value: string) => void
  saveRoom: (event: FormEvent<HTMLFormElement>, propertyId: string) => void
  startRoomEdit: (room: HostRoom) => void
  newCategory: string
  setNewCategory: Setter<string>
  newCategoryError: string
  setNewCategoryError: Setter<string>
  addCategory: (event: FormEvent<HTMLFormElement>) => void
  editingCategory: string | null
  setEditingCategory: Setter<string | null>
  categoryDraft: string
  setCategoryDraft: Setter<string>
  categoryDraftError: string
  setCategoryDraftError: Setter<string>
  saveCategory: (oldName: string) => void
  setAvailabilityPropertyId: Setter<string>
  setAvailabilityRoomId: Setter<string>
  selectedAvailabilityProperty: HostProperty | undefined
  selectedAvailabilityRoom: HostRoom | undefined
  calendarMonth: Date
  setCalendarMonth: Setter<Date>
  calendarCells: (number | null)[]
  unavailableDates: string[]
  toggleUnavailableDate: (date: string) => void
  rateForm: RateForm
  setRateForm: Setter<RateForm>
  rateFieldErrors: FieldErrors
  setRateFieldErrors: Setter<FieldErrors>
  rateError: string
  setRateError: Setter<string>
  savePeakRate: (event: FormEvent<HTMLFormElement>) => void
  visiblePeakRates: PeakRate[]
  setPeakRates: Setter<PeakRate[]>
}

export function HostHomeManagement(props: HostHomeManagementProps) {
  const {
    activeTab,
    setActiveTab,
    search,
    setSearch,
    categoryFilter,
    setCategoryFilter,
    sortBy,
    setSortBy,
    categories,
    setCategories,
    properties,
    setProperties,
    filteredProperties,
    visibleProperties,
    page,
    setPage,
    pageCount,
    expandedPropertyId,
    setExpandedPropertyId,
    openPropertyModal,
    removeProperty,
    roomForm,
    setRoomForm,
    roomFormErrors,
    setRoomFormErrors,
    editingRoomId,
    setEditingRoomId,
    updateRoomFormField,
    saveRoom,
    startRoomEdit,
    newCategory,
    setNewCategory,
    newCategoryError,
    setNewCategoryError,
    addCategory,
    editingCategory,
    setEditingCategory,
    categoryDraft,
    setCategoryDraft,
    categoryDraftError,
    setCategoryDraftError,
    saveCategory,
    setAvailabilityPropertyId,
    setAvailabilityRoomId,
    selectedAvailabilityProperty,
    selectedAvailabilityRoom,
    calendarMonth,
    setCalendarMonth,
    calendarCells,
    unavailableDates,
    toggleUnavailableDate,
    rateForm,
    setRateForm,
    rateFieldErrors,
    setRateFieldErrors,
    rateError,
    setRateError,
    savePeakRate,
    visiblePeakRates,
    setPeakRates,
  } = props

  return (
    <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Property management sections"
            className="flex w-full gap-1 overflow-x-auto border-b border-border sm:w-auto"
          >
            {(
              [
                ["properties", "Properties"],
                ["categories", "Categories"],
                ["availability", "Availability & rates"],
              ] as const
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`shrink-0 border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${
                  activeTab === tab
                    ? "border-primary text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          {activeTab === "properties" && (
            <Link
              to={paths.hostAddProperty}
              className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
            >
              + Add property
            </Link>
          )}
        </div>

        {activeTab === "properties" && (
          <section className="mt-6" aria-label="Property list">
            <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[1fr_200px_190px]">
              <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
                Search
                <input
                  type="search"
                  placeholder="Property name or location"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value)
                    setPage(1)
                  }}
                  className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                />
              </label>
              <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
                Category
                <select
                  value={categoryFilter}
                  onChange={(event) => {
                    setCategoryFilter(event.target.value)
                    setPage(1)
                  }}
                  className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                >
                  <option>All categories</option>
                  {categories.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
                Sort by
                <select
                  value={sortBy}
                  onChange={(event) => {
                    const value = event.target.value
                    setSortBy(
                      value === "price-low" || value === "price-high" ? value : "name",
                    )
                  }}
                  className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                >
                  <option value="name">Name (A to Z)</option>
                  <option value="price-low">Lowest room price</option>
                  <option value="price-high">Highest room price</option>
                </select>
              </label>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              {visibleProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  expanded={expandedPropertyId === property.id}
                  onEdit={() => openPropertyModal(property)}
                  onDelete={() => removeProperty(property)}
                  onToggleRooms={() => {
                    setEditingRoomId(null)
                    setRoomForm({ name: "", price: "", description: "" })
                    setRoomFormErrors({})
                    setExpandedPropertyId((current) =>
                      current === property.id ? null : property.id,
                    )
                  }}
                  roomForm={roomForm}
                  roomFormErrors={roomFormErrors}
                  editingRoomId={editingRoomId}
                  onRoomFormFieldChange={updateRoomFormField}
                  onRoomSubmit={(event) => saveRoom(event, property.id)}
                  onRoomEdit={startRoomEdit}
                  onRoomCancel={() => {
                    setEditingRoomId(null)
                    setRoomForm({ name: "", price: "", description: "" })
                    setRoomFormErrors({})
                  }}
                  onRoomDelete={(roomId) => {
                    setProperties((current) =>
                      current.map((item) =>
                        item.id === property.id
                          ? { ...item, rooms: item.rooms.filter((room) => room.id !== roomId) }
                          : item,
                      ),
                    )
                  }}
                />
              ))}
            </div>

            {visibleProperties.length === 0 && (
              <div className="mt-5 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
                <p className="font-semibold">No properties found</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try another search or add your first property.
                </p>
              </div>
            )}

            <div className="mt-5 flex items-center justify-between text-sm text-muted-foreground">
              <span>
                {filteredProperties.length}{" "}
                {filteredProperties.length === 1 ? "property" : "properties"}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="h-9 rounded-full border border-border px-4 font-medium disabled:opacity-40"
                >
                  Previous
                </button>
                <span>
                  {page} / {pageCount}
                </span>
                <button
                  type="button"
                  disabled={page >= pageCount}
                  onClick={() => setPage((current) => current + 1)}
                  className="h-9 rounded-full border border-border px-4 font-medium disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </section>
        )}

        {activeTab === "categories" && (
          <section className="mt-6 grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
              <h2 className="text-lg font-bold">Property categories</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Categories help keep your properties organized.
              </p>
              <div className="mt-5 divide-y divide-border">
                {categories.map((category) => {
                  const propertyCount = properties.filter(
                    (property) => property.category === category,
                  ).length
                  const isEditing = editingCategory === category
                  return (
                    <div
                      key={category}
                      className="flex flex-wrap items-center justify-between gap-3 py-4 first:pt-0 last:pb-0"
                    >
                      {isEditing ? (
                        <form
                          noValidate
                          className="flex min-w-0 flex-1 gap-2"
                          onSubmit={(event) => {
                            event.preventDefault()
                            saveCategory(category)
                          }}
                        >
                          <div className="grid min-w-0 flex-1 gap-1">
                            <input
                              autoFocus
                              required
                              value={categoryDraft}
                              aria-invalid={Boolean(categoryDraftError)}
                              aria-describedby={
                                categoryDraftError ? "edit-category-error" : undefined
                              }
                              onChange={(event) => {
                                setCategoryDraft(event.target.value)
                                setCategoryDraftError("")
                              }}
                              className="h-10 min-w-0 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                            />
                            <FieldErrorMessage
                              id="edit-category-error"
                              message={categoryDraftError}
                            />
                          </div>
                          <button
                            type="submit"
                            className="rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCategory(null)}
                            className="rounded-full border border-border px-4 text-sm font-semibold"
                          >
                            Cancel
                          </button>
                        </form>
                      ) : (
                        <>
                          <div>
                            <p className="font-semibold">{category}</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                              {propertyCount} {propertyCount === 1 ? "property" : "properties"}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCategory(category)
                                setCategoryDraft(category)
                                setCategoryDraftError("")
                              }}
                              className="h-9 rounded-full border border-border px-4 text-sm font-semibold hover:bg-muted"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              disabled={propertyCount > 0}
                              onClick={() =>
                                setCategories((current) =>
                                  current.filter((item) => item !== category),
                                )
                              }
                              title={
                                propertyCount > 0
                                  ? "Move properties to another category first"
                                  : undefined
                              }
                              className="h-9 rounded-full border border-destructive/30 px-4 text-sm font-semibold text-destructive hover:bg-destructive/5 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            <form
              noValidate
              className="h-fit rounded-2xl border border-border bg-card p-5 sm:p-6"
              onSubmit={addCategory}
            >
              <h2 className="text-lg font-bold">Add a category</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Create a label for a new type of stay.
              </p>
              <label className="mt-5 grid gap-2 text-sm font-medium">
                Category name
                <input
                  required
                  value={newCategory}
                  aria-invalid={Boolean(newCategoryError)}
                  aria-describedby={newCategoryError ? "new-category-error" : undefined}
                  onChange={(event) => {
                    setNewCategory(event.target.value)
                    setNewCategoryError("")
                  }}
                  placeholder="e.g. Boutique Hotel"
                  className="h-11 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                />
                <FieldErrorMessage id="new-category-error" message={newCategoryError} />
              </label>
              <button
                type="submit"
                className="mt-4 h-10 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Add category
              </button>
            </form>
          </section>
        )}

        {activeTab === "availability" && (
          <section className="mt-6">
            {selectedAvailabilityProperty ? (
              <>
                <div className="flex flex-wrap gap-3 rounded-2xl border border-border bg-card p-4">
                  <label className="grid min-w-52 flex-1 gap-1.5 text-xs font-semibold text-muted-foreground">
                    Property
                    <select
                      value={selectedAvailabilityProperty.id}
                      onChange={(event) => {
                        const nextProperty = properties.find(
                          (property) => property.id === event.target.value,
                        )
                        setAvailabilityPropertyId(event.target.value)
                        setAvailabilityRoomId(nextProperty?.rooms[0]?.id ?? "")
                      }}
                      className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground"
                    >
                      {properties.map((property) => (
                        <option key={property.id} value={property.id}>
                          {property.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="grid min-w-52 flex-1 gap-1.5 text-xs font-semibold text-muted-foreground">
                    Room type
                    <select
                      value={selectedAvailabilityRoom?.id ?? ""}
                      onChange={(event) => setAvailabilityRoomId(event.target.value)}
                      disabled={selectedAvailabilityProperty.rooms.length === 0}
                      className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground disabled:opacity-50"
                    >
                      {selectedAvailabilityProperty.rooms.map((room) => (
                        <option key={room.id} value={room.id}>
                          {room.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {selectedAvailabilityRoom ? (
                  <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(340px,0.9fr)]">
                    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h2 className="text-lg font-bold">Room availability</h2>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Select a date to toggle it between available and unavailable.
                          </p>
                        </div>
                        <div className="flex gap-3 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="size-2 rounded-full bg-success" /> Available
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="size-2 rounded-full bg-destructive" /> Unavailable
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 flex items-center justify-between">
                        <h3 className="font-semibold">
                          {calendarMonth.toLocaleDateString("en-US", {
                            month: "long",
                            year: "numeric",
                          })}
                        </h3>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            aria-label="Previous month"
                            onClick={() =>
                              setCalendarMonth(
                                (current) =>
                                  new Date(
                                    current.getFullYear(),
                                    current.getMonth() - 1,
                                    1,
                                  ),
                              )
                            }
                            className="grid size-9 place-items-center rounded-full border border-border hover:bg-muted"
                          >
                            ‹
                          </button>
                          <button
                            type="button"
                            aria-label="Next month"
                            onClick={() =>
                              setCalendarMonth(
                                (current) =>
                                  new Date(
                                    current.getFullYear(),
                                    current.getMonth() + 1,
                                    1,
                                  ),
                              )
                            }
                            className="grid size-9 place-items-center rounded-full border border-border hover:bg-muted"
                          >
                            ›
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                          <span
                            key={day}
                            className="py-2 font-semibold text-muted-foreground"
                          >
                            {day}
                          </span>
                        ))}
                        {calendarCells.map((day, index) => {
                          if (day === null) {
                            return <span key={`empty-${index}`} />
                          }
                          const date = new Date(
                            calendarMonth.getFullYear(),
                            calendarMonth.getMonth(),
                            day,
                          )
                          const dateId = `${selectedAvailabilityRoom.id}:${toDateKey(date)}`
                          const isUnavailable = unavailableDates.includes(dateId)
                          return (
                            <button
                              key={dateId}
                              type="button"
                              aria-label={`${date.toLocaleDateString("en-US", {
                                month: "long",
                                day: "numeric",
                              })}: ${isUnavailable ? "unavailable" : "available"}`}
                              aria-pressed={isUnavailable}
                              onClick={() => toggleUnavailableDate(toDateKey(date))}
                              className={`grid aspect-square min-h-10 place-items-center rounded-xl border text-sm transition-colors ${
                                isUnavailable
                                  ? "border-destructive/25 bg-destructive/5 text-destructive"
                                  : "border-transparent bg-background text-foreground hover:border-primary/30 hover:bg-primary/5"
                              }`}
                            >
                              {day}
                            </button>
                          )
                        })}
                      </div>
                      <p className="mt-4 text-xs leading-5 text-muted-foreground">
                        Calendar changes are temporary in this design preview and are not saved to
                        a server.
                      </p>
                    </section>

                    <div className="space-y-5">
                      <form
                        noValidate
                        className="rounded-2xl border border-border bg-card p-5 sm:p-6"
                        onSubmit={savePeakRate}
                      >
                        <div>
                          <h2 className="text-lg font-bold">Peak season pricing</h2>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Set a higher rate for holidays, long weekends, or selected dates.
                          </p>
                        </div>
                        <label className="mt-4 grid gap-1.5 text-sm font-medium">
                          Rate name
                          <input
                            required
                            value={rateForm.name}
                            aria-invalid={Boolean(rateFieldErrors.name)}
                            aria-describedby={rateFieldErrors.name ? "rate-name-error" : undefined}
                            onChange={(event) => {
                              setRateForm((current) => ({ ...current, name: event.target.value }))
                              setRateFieldErrors((current) => ({ ...current, name: "" }))
                              setRateError("")
                            }}
                            placeholder="e.g. Year-end holiday"
                            className="h-10 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                          />
                          <FieldErrorMessage
                            id="rate-name-error"
                            message={rateFieldErrors.name}
                          />
                        </label>
                        <div className="mt-3 grid grid-cols-2 gap-3">
                          <label className="grid gap-1.5 text-sm font-medium">
                            Start date
                            <input
                              type="date"
                              required
                              value={rateForm.startDate}
                              aria-invalid={Boolean(rateFieldErrors.startDate)}
                              aria-describedby={
                                rateFieldErrors.startDate ? "rate-start-date-error" : undefined
                              }
                              onChange={(event) => {
                                setRateForm((current) => ({
                                  ...current,
                                  startDate: event.target.value,
                                }))
                                setRateFieldErrors((current) => ({
                                  ...current,
                                  startDate: "",
                                  endDate: "",
                                }))
                                setRateError("")
                              }}
                              className="h-10 min-w-0 rounded-xl border border-input bg-background px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                            />
                            <FieldErrorMessage
                              id="rate-start-date-error"
                              message={rateFieldErrors.startDate}
                            />
                          </label>
                          <label className="grid gap-1.5 text-sm font-medium">
                            End date
                            <input
                              type="date"
                              required
                              value={rateForm.endDate}
                              aria-invalid={Boolean(rateFieldErrors.endDate)}
                              aria-describedby={
                                rateFieldErrors.endDate ? "rate-end-date-error" : undefined
                              }
                              onChange={(event) => {
                                setRateForm((current) => ({
                                  ...current,
                                  endDate: event.target.value,
                                }))
                                setRateFieldErrors((current) => ({ ...current, endDate: "" }))
                                setRateError("")
                              }}
                              className="h-10 min-w-0 rounded-xl border border-input bg-background px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                            />
                            <FieldErrorMessage
                              id="rate-end-date-error"
                              message={rateFieldErrors.endDate}
                            />
                          </label>
                        </div>
                        <div className="mt-3 grid grid-cols-2 gap-3">
                          <label className="grid gap-1.5 text-sm font-medium">
                            Increase by
                            <select
                              value={rateForm.adjustment}
                              onChange={(event) =>
                                setRateForm((current) => ({
                                  ...current,
                                  adjustment:
                                    event.target.value === "amount" ? "amount" : "percentage",
                                }))
                              }
                              className="h-10 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                            >
                              <option value="percentage">Percentage</option>
                              <option value="amount">Fixed amount</option>
                            </select>
                          </label>
                          <label className="grid gap-1.5 text-sm font-medium">
                            {rateForm.adjustment === "percentage" ? "Percent" : "Amount (IDR)"}
                            <input
                              type="number"
                              min="1"
                              required
                              value={rateForm.value}
                              aria-invalid={Boolean(rateFieldErrors.value)}
                              aria-describedby={
                                rateFieldErrors.value ? "rate-value-error" : undefined
                              }
                              onChange={(event) => {
                                setRateForm((current) => ({
                                  ...current,
                                  value: event.target.value,
                                }))
                                setRateFieldErrors((current) => ({ ...current, value: "" }))
                                setRateError("")
                              }}
                              placeholder={rateForm.adjustment === "percentage" ? "15" : "100000"}
                              className="h-10 min-w-0 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                            />
                            <FieldErrorMessage
                              id="rate-value-error"
                              message={rateFieldErrors.value}
                            />
                          </label>
                        </div>
                        {rateError && (
                          <p role="alert" className="mt-3 text-sm text-destructive">
                            {rateError}
                          </p>
                        )}
                        <button
                          type="submit"
                          className="mt-4 h-10 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
                        >
                          Add seasonal rate
                        </button>
                      </form>

                      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h2 className="text-lg font-bold">Rate rules</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                              Base price: {formatCurrency(selectedAvailabilityRoom.price)} / night
                            </p>
                          </div>
                          <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">
                            {visiblePeakRates.length} active
                          </span>
                        </div>
                        <div className="mt-4 space-y-3">
                          {visiblePeakRates.map((rate) => (
                            <div
                              key={rate.id}
                              className="flex items-start justify-between gap-3 rounded-xl border border-border p-3"
                            >
                              <div>
                                <p className="font-semibold">{rate.name}</p>
                                <p className="mt-1 text-xs text-muted-foreground">
                                  {rate.startDate} – {rate.endDate}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-primary">
                                  +
                                  {rate.adjustment === "percentage"
                                    ? `${rate.value}%`
                                    : formatCurrency(rate.value)}
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setPeakRates((current) =>
                                      current.filter((item) => item.id !== rate.id),
                                    )
                                  }
                                  className="mt-1 text-xs font-medium text-destructive hover:underline"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ))}
                          {visiblePeakRates.length === 0 && (
                            <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                              No seasonal rates yet. Add one above.
                            </p>
                          )}
                        </div>
                      </section>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 rounded-2xl border border-dashed border-border px-6 py-10 text-center">
                    <p className="font-semibold">Add a room to manage availability</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Room calendars and seasonal rates are managed separately for each room type.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("properties")}
                      className="mt-4 h-10 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
                    >
                      Go to properties
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl border border-dashed border-border px-6 py-12 text-center">
                <p className="font-semibold">Add a property to get started</p>
                <Link
                  to={paths.hostAddProperty}
                  className="mt-4 inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
                >
                  Add property
                </Link>
              </div>
            )}
          </section>
        )}
    </section>
  )
}
