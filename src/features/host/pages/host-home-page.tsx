import { useEffect, useMemo, useState, type FormEvent } from "react"
import { Link, Navigate, useLocation, useNavigate } from "react-router"
import { paths } from "@/lib/paths"
import { useAuthStore } from "@/lib/auth"
import type { HostProperty, HostRoom } from "../types"
import { HostHomeManagement } from "../components/host-home/host-home-management"
import { PropertyEditModal } from "../components/host-home/property-edit-modal"
import { MetricCard } from "../components/host-home/property-card"
import type {
  FieldErrors,
  ManagementTab,
  PeakRate,
  PropertyForm,
  RateForm,
  RoomForm,
} from "../components/host-home/types"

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
  const [propertyForm, setPropertyForm] = useState<PropertyForm>({
    name: "",
    category: initialCategories[0] ?? "",
    location: "",
    description: "",
    pictureName: "",
  })
  const [propertyFormErrors, setPropertyFormErrors] = useState<FieldErrors>({})
  const [roomForm, setRoomForm] = useState<RoomForm>({ name: "", price: "", description: "" })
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
  const [rateForm, setRateForm] = useState<RateForm>({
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

      <HostHomeManagement
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        search={search}
        setSearch={setSearch}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
        categories={categories}
        setCategories={setCategories}
        properties={properties}
        setProperties={setProperties}
        filteredProperties={filteredProperties}
        visibleProperties={visibleProperties}
        page={page}
        setPage={setPage}
        pageCount={pageCount}
        expandedPropertyId={expandedPropertyId}
        setExpandedPropertyId={setExpandedPropertyId}
        openPropertyModal={openPropertyModal}
        removeProperty={removeProperty}
        roomForm={roomForm}
        setRoomForm={setRoomForm}
        roomFormErrors={roomFormErrors}
        setRoomFormErrors={setRoomFormErrors}
        editingRoomId={editingRoomId}
        setEditingRoomId={setEditingRoomId}
        updateRoomFormField={updateRoomFormField}
        saveRoom={saveRoom}
        startRoomEdit={startRoomEdit}
        newCategory={newCategory}
        setNewCategory={setNewCategory}
        newCategoryError={newCategoryError}
        setNewCategoryError={setNewCategoryError}
        addCategory={addCategory}
        editingCategory={editingCategory}
        setEditingCategory={setEditingCategory}
        categoryDraft={categoryDraft}
        setCategoryDraft={setCategoryDraft}
        categoryDraftError={categoryDraftError}
        setCategoryDraftError={setCategoryDraftError}
        saveCategory={saveCategory}
        setAvailabilityPropertyId={setAvailabilityPropertyId}
        setAvailabilityRoomId={setAvailabilityRoomId}
        selectedAvailabilityProperty={selectedAvailabilityProperty}
        selectedAvailabilityRoom={selectedAvailabilityRoom}
        calendarMonth={calendarMonth}
        setCalendarMonth={setCalendarMonth}
        calendarCells={calendarCells}
        unavailableDates={unavailableDates}
        toggleUnavailableDate={toggleUnavailableDate}
        rateForm={rateForm}
        setRateForm={setRateForm}
        rateFieldErrors={rateFieldErrors}
        setRateFieldErrors={setRateFieldErrors}
        rateError={rateError}
        setRateError={setRateError}
        savePeakRate={savePeakRate}
        visiblePeakRates={visiblePeakRates}
        setPeakRates={setPeakRates}
      />
      {propertyModalOpen && (
        <PropertyEditModal
          editingPropertyId={editingPropertyId}
          propertyForm={propertyForm}
          setPropertyForm={setPropertyForm}
          propertyFormErrors={propertyFormErrors}
          categories={categories}
          updatePropertyFormField={updatePropertyFormField}
          saveProperty={saveProperty}
          onClose={() => setPropertyModalOpen(false)}
        />
      )}
    </main>
  )
}
