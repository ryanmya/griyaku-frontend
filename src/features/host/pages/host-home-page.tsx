import { useEffect, useMemo, useState, type FormEvent } from "react"
import { Link, Navigate, useLocation, useNavigate } from "react-router"
import { FieldErrorMessage } from "@/components/feedback/field-error-message"
import { paths } from "@/lib/paths"
import { useAuthStore } from "@/lib/auth"
import type { HostProperty, HostRoom } from "../types"

type PeakRate = {
  id: string
  propertyId: string
  roomId: string
  name: string
  startDate: string
  endDate: string
  adjustment: "amount" | "percentage"
  value: number
}

type ManagementTab = "properties" | "categories" | "availability"
type FieldErrors = Record<string, string>

const initialCategories = ["Villa", "Guest House", "Apartment"]

const initialProperties: HostProperty[] = [
  {
    id: "property-1",
    name: "Malioboro Garden Stay",
    category: "Guest House",
    location: "Yogyakarta",
    description: "A quiet stay close to the city center, with a leafy shared garden.",
    pictureName: "",
    rooms: [
      {
        id: "room-1",
        name: "Garden King",
        price: 450000,
        description: "King bed, garden view, and private bathroom.",
      },
      {
        id: "room-2",
        name: "Twin Room",
        price: 380000,
        description: "Two single beds with a comfortable work corner.",
      },
    ],
  },
  {
    id: "property-2",
    name: "Sagara Residence",
    category: "Apartment",
    location: "Bandung",
    description: "Modern apartment with an open city view and easy transit access.",
    pictureName: "",
    rooms: [
      {
        id: "room-3",
        name: "Studio Suite",
        price: 520000,
        description: "A bright studio with a kitchenette and balcony.",
      },
    ],
  },
]

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount)

const toDateKey = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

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

export default function HostHomePage() {
  const user = useAuthStore((state) => state.user)
  const location = useLocation()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<ManagementTab>("properties")
  const [properties, setProperties] = useState(initialProperties)
  const [categories, setCategories] = useState(initialCategories)
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("All categories")
  const [sortBy, setSortBy] = useState<"name" | "price-low" | "price-high">("name")
  const [page, setPage] = useState(1)
  const [expandedPropertyId, setExpandedPropertyId] = useState<string | null>(null)
  const [propertyModalOpen, setPropertyModalOpen] = useState(false)
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null)
  const [propertyForm, setPropertyForm] = useState({
    name: "",
    category: initialCategories[0] ?? "",
    location: "",
    description: "",
    pictureName: "",
  })
  const [propertyFormErrors, setPropertyFormErrors] = useState<FieldErrors>({})
  const [roomForm, setRoomForm] = useState({ name: "", price: "", description: "" })
  const [roomFormErrors, setRoomFormErrors] = useState<FieldErrors>({})
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null)
  const [newCategory, setNewCategory] = useState("")
  const [newCategoryError, setNewCategoryError] = useState("")
  const [editingCategory, setEditingCategory] = useState<string | null>(null)
  const [categoryDraft, setCategoryDraft] = useState("")
  const [categoryDraftError, setCategoryDraftError] = useState("")
  const [availabilityPropertyId, setAvailabilityPropertyId] = useState(
    initialProperties[0]?.id ?? "",
  )
  const [availabilityRoomId, setAvailabilityRoomId] = useState(
    initialProperties[0]?.rooms[0]?.id ?? "",
  )
  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  )
  const [unavailableDates, setUnavailableDates] = useState<string[]>([])
  const [peakRates, setPeakRates] = useState<PeakRate[]>([])
  const [rateForm, setRateForm] = useState<{
    name: string
    startDate: string
    endDate: string
    adjustment: "amount" | "percentage"
    value: string
  }>({
    name: "",
    startDate: "",
    endDate: "",
    adjustment: "percentage",
    value: "",
  })
  const [rateError, setRateError] = useState("")
  const [rateFieldErrors, setRateFieldErrors] = useState<FieldErrors>({})

  const filteredProperties = useMemo(() => {
    const filtered = properties.filter((property) => {
      const matchesSearch = `${property.name} ${property.location}`
        .toLowerCase()
        .includes(search.toLowerCase())
      const matchesCategory =
        categoryFilter === "All categories" || property.category === categoryFilter
      return matchesSearch && matchesCategory
    })

    return filtered.sort((first, second) => {
      if (sortBy === "name") return first.name.localeCompare(second.name)
      const firstPrice = first.rooms.length
        ? Math.min(...first.rooms.map((room) => room.price))
        : 0
      const secondPrice = second.rooms.length
        ? Math.min(...second.rooms.map((room) => room.price))
        : 0
      return sortBy === "price-low" ? firstPrice - secondPrice : secondPrice - firstPrice
    })
  }, [categoryFilter, properties, search, sortBy])

  const pageSize = 4
  const pageCount = Math.max(1, Math.ceil(filteredProperties.length / pageSize))
  const visibleProperties = filteredProperties.slice((page - 1) * pageSize, page * pageSize)
  const selectedAvailabilityProperty =
    properties.find((property) => property.id === availabilityPropertyId) ?? properties[0]
  const selectedAvailabilityRoom =
    selectedAvailabilityProperty?.rooms.find((room) => room.id === availabilityRoomId) ??
    selectedAvailabilityProperty?.rooms[0]
  const visiblePeakRates = peakRates.filter(
    (rate) =>
      rate.propertyId === selectedAvailabilityProperty?.id &&
      rate.roomId === selectedAvailabilityRoom?.id,
  )

  useEffect(() => {
    const navigationState = location.state as { createdProperty?: HostProperty } | null
    const createdProperty = navigationState?.createdProperty
    if (!createdProperty) return

    setProperties((current) =>
      current.some((property) => property.id === createdProperty.id)
        ? current
        : [...current, createdProperty],
    )
    navigate(paths.hostHome, { replace: true, state: null })
  }, [location.key, location.state, navigate])

  if (!user || user.role !== "TENANT") {
    return <Navigate to={paths.home} replace />
  }

  const openPropertyModal = (property: HostProperty) => {
    setEditingPropertyId(property.id)
    setPropertyFormErrors({})
    setPropertyForm({
      name: property.name,
      category: property.category,
      location: property.location,
      description: property.description,
      pictureName: property.pictureName,
    })
    setPropertyModalOpen(true)
  }

  const saveProperty = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors: FieldErrors = {}
    if (!propertyForm.name.trim()) errors.name = "Property name is required."
    if (!propertyForm.category.trim()) errors.category = "Category is required."
    if (!propertyForm.location.trim()) errors.location = "City or area is required."
    setPropertyFormErrors(errors)
    if (Object.keys(errors).length > 0) return

    const propertyData = {
      ...propertyForm,
      name: propertyForm.name.trim(),
      location: propertyForm.location.trim(),
    }

    setProperties((current) =>
      current.map((property) =>
        property.id === editingPropertyId ? { ...property, ...propertyData } : property,
      ),
    )
    setPropertyModalOpen(false)
  }

  const updatePropertyFormField = (field: keyof typeof propertyForm, value: string) => {
    setPropertyForm((current) => ({ ...current, [field]: value }))
    setPropertyFormErrors((current) => ({ ...current, [field]: "" }))
  }

  const removeProperty = (property: HostProperty) => {
    if (!window.confirm(`Remove "${property.name}" from your properties?`)) return
    const remaining = properties.filter((item) => item.id !== property.id)
    setProperties(remaining)
    if (expandedPropertyId === property.id) setExpandedPropertyId(null)
    if (availabilityPropertyId === property.id) {
      const nextProperty = remaining[0]
      setAvailabilityPropertyId(nextProperty?.id ?? "")
      setAvailabilityRoomId(nextProperty?.rooms[0]?.id ?? "")
    }
  }

  const saveRoom = (event: FormEvent<HTMLFormElement>, propertyId: string) => {
    event.preventDefault()
    const errors: FieldErrors = {}
    if (!roomForm.name.trim()) errors.name = "Room name is required."
    const price = Number(roomForm.price)
    if (!roomForm.price.trim()) {
      errors.price = "Price is required."
    } else if (!Number.isFinite(price) || price <= 0) {
      errors.price = "Enter a price greater than 0."
    }
    setRoomFormErrors(errors)
    if (Object.keys(errors).length > 0) return

    const roomData = {
      name: roomForm.name.trim(),
      price,
      description: roomForm.description.trim(),
    }

    setProperties((current) =>
      current.map((property) => {
        if (property.id !== propertyId) return property
        const rooms = editingRoomId
          ? property.rooms.map((room) =>
              room.id === editingRoomId ? { ...room, ...roomData } : room,
            )
          : [...property.rooms, { ...roomData, id: `room-${Date.now()}` }]
        return { ...property, rooms }
      }),
    )
    setRoomForm({ name: "", price: "", description: "" })
    setRoomFormErrors({})
    setEditingRoomId(null)
  }

  const startRoomEdit = (room: HostRoom) => {
    setEditingRoomId(room.id)
    setRoomFormErrors({})
    setRoomForm({
      name: room.name,
      price: String(room.price),
      description: room.description,
    })
  }

  const updateRoomFormField = (field: keyof typeof roomForm, value: string) => {
    setRoomForm((current) => ({ ...current, [field]: value }))
    setRoomFormErrors((current) => ({ ...current, [field]: "" }))
  }

  const addCategory = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const category = newCategory.trim()
    if (!category) {
      setNewCategoryError("Category name is required.")
      return
    }
    if (categories.some((item) => item.toLowerCase() === category.toLowerCase())) {
      setNewCategoryError("This category already exists.")
      return
    }
    setCategories((current) => [...current, category])
    setNewCategory("")
    setNewCategoryError("")
  }

  const saveCategory = (oldName: string) => {
    const category = categoryDraft.trim()
    if (!category) {
      setCategoryDraftError("Category name is required.")
      return
    }
    if (
      categories.some(
        (item) => item !== oldName && item.toLowerCase() === category.toLowerCase(),
      )
    ) {
      setCategoryDraftError("This category already exists.")
      return
    }
    setCategories((current) => current.map((item) => (item === oldName ? category : item)))
    setProperties((current) =>
      current.map((property) =>
        property.category === oldName ? { ...property, category } : property,
      ),
    )
    setCategoryDraftError("")
    if (categoryFilter === oldName) setCategoryFilter(category)
    setEditingCategory(null)
  }

  const toggleUnavailableDate = (date: string) => {
    const dateId = `${selectedAvailabilityRoom?.id ?? availabilityRoomId}:${date}`
    setUnavailableDates((current) =>
      current.includes(dateId) ? current.filter((item) => item !== dateId) : [...current, dateId],
    )
  }

  const savePeakRate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setRateError("")

    const errors: FieldErrors = {}
    if (!rateForm.name.trim()) errors.name = "Rate name is required."
    if (!rateForm.startDate) errors.startDate = "Start date is required."
    if (!rateForm.endDate) {
      errors.endDate = "End date is required."
    } else if (rateForm.startDate && rateForm.endDate < rateForm.startDate) {
      errors.endDate = "End date must be on or after the start date."
    }

    const rateValue = Number(rateForm.value)
    if (!rateForm.value.trim()) {
      errors.value = "Rate increase is required."
    } else if (!Number.isFinite(rateValue) || rateValue <= 0) {
      errors.value = "Enter a rate increase greater than 0."
    }

    setRateFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    if (!selectedAvailabilityProperty || !selectedAvailabilityRoom) {
      setRateError("Add a room before setting seasonal rates.")
      return
    }

    setPeakRates((current) => [
      ...current,
      {
        id: `rate-${Date.now()}`,
        propertyId: selectedAvailabilityProperty.id,
        roomId: selectedAvailabilityRoom.id,
        name: rateForm.name.trim(),
        startDate: rateForm.startDate,
        endDate: rateForm.endDate,
        adjustment: rateForm.adjustment,
        value: rateValue,
      },
    ])
    setRateForm({
      name: "",
      startDate: "",
      endDate: "",
      adjustment: "percentage",
      value: "",
    })
    setRateFieldErrors({})
  }

  const daysInMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + 1,
    0,
  ).getDate()
  const mondayOffset =
    (new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).getDay() + 6) % 7
  const calendarCells = [
    ...Array.from({ length: mondayOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]

  return (
    <main className="mx-auto min-h-[75svh] max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex items-start justify-between gap-3 sm:items-center sm:gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-muted-foreground">Host workspace</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            {user.name}&apos;s Properties
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Keep your listings, rooms, and seasonal pricing in one place.
          </p>
          <span className="mt-3 inline-flex rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            Design preview - changes are temporary
          </span>
        </div>
        <Link
          to={paths.profile}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-border text-sm font-semibold transition-colors hover:bg-muted sm:w-auto sm:gap-2 sm:px-4"
        >
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt=""
              className="size-10 rounded-full object-cover sm:size-6"
            />
          ) : (
            <span className="grid size-10 place-items-center rounded-full bg-muted text-xs sm:size-6">
              {user.name.charAt(0).toUpperCase()}
            </span>
          )}
          <span className="hidden sm:inline">{user.name}</span>
        </Link>
      </header>

      <section className="mt-7 grid gap-3 sm:grid-cols-3">
        <MetricCard label="Properties" value={properties.length} detail="Active listings" />
        <MetricCard
          label="Room types"
          value={properties.reduce((sum, property) => sum + property.rooms.length, 0)}
          detail="Across your properties"
        />
        <MetricCard label="Categories" value={categories.length} detail="Organize your stays" />
      </section>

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

      {propertyModalOpen && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPropertyModalOpen(false)
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="property-form-title"
            className="max-h-[90svh] w-full max-w-xl overflow-y-auto rounded-3xl border border-border bg-background p-6 shadow-xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Property details</p>
                <h2 id="property-form-title" className="mt-1 text-2xl font-bold">
                  {editingPropertyId ? "Edit property" : "Add a property"}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setPropertyModalOpen(false)}
                className="grid size-9 place-items-center rounded-full border border-border text-lg hover:bg-muted"
              >
                ×
              </button>
            </div>
            <form noValidate className="mt-6 space-y-4" onSubmit={saveProperty}>
              <label className="grid gap-1.5 text-sm font-medium">
                Property name
                <input
                  required
                  autoFocus
                  value={propertyForm.name}
                  aria-invalid={Boolean(propertyFormErrors.name)}
                  aria-describedby={
                    propertyFormErrors.name ? "property-name-error" : undefined
                  }
                  onChange={(event) => updatePropertyFormField("name", event.target.value)}
                  placeholder="e.g. The Garden House"
                  className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                />
                <FieldErrorMessage
                  id="property-name-error"
                  message={propertyFormErrors.name}
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-sm font-medium">
                  Category
                  <select
                    required
                    value={propertyForm.category}
                    aria-invalid={Boolean(propertyFormErrors.category)}
                    aria-describedby={
                      propertyFormErrors.category ? "property-category-error" : undefined
                    }
                    onChange={(event) =>
                      updatePropertyFormField("category", event.target.value)
                    }
                    className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                  >
                    {categories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                  <FieldErrorMessage
                    id="property-category-error"
                    message={propertyFormErrors.category}
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  City or area
                  <input
                    required
                    value={propertyForm.location}
                    aria-invalid={Boolean(propertyFormErrors.location)}
                    aria-describedby={
                      propertyFormErrors.location ? "property-location-error" : undefined
                    }
                    onChange={(event) => updatePropertyFormField("location", event.target.value)}
                    placeholder="e.g. Yogyakarta"
                    className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                  />
                  <FieldErrorMessage
                    id="property-location-error"
                    message={propertyFormErrors.location}
                  />
                </label>
              </div>
              <label className="grid gap-1.5 text-sm font-medium">
                Description
                <textarea
                  rows={4}
                  value={propertyForm.description}
                  onChange={(event) =>
                    setPropertyForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Tell guests what makes this property special."
                  className="resize-y rounded-xl border border-input bg-background px-3 py-2 outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">
                Property photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) =>
                    setPropertyForm((current) => ({
                      ...current,
                      pictureName: event.target.files?.[0]?.name ?? "",
                    }))
                  }
                  className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-muted file:px-4 file:py-2 file:text-sm file:font-semibold file:text-foreground"
                />
                <span className="text-xs font-normal text-muted-foreground">
                  {propertyForm.pictureName || "Choose an image to represent your property."}
                </span>
              </label>
              <div className="flex justify-end gap-3 border-t border-border pt-5">
                <button
                  type="button"
                  onClick={() => setPropertyModalOpen(false)}
                  className="h-10 rounded-full border border-border px-5 text-sm font-semibold hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
                >
                  {editingPropertyId ? "Save property" : "Create property"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  )
}

function MetricCard({ label, value, detail }: { label: string; value: number; detail: string }) {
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

function PropertyCard({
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
  roomForm: { name: string; price: string; description: string }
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
