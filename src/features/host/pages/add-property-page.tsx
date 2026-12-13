import { useEffect, useState, type FormEvent } from "react"
import { Link, Navigate, useNavigate } from "react-router"
import { paths } from "@/lib/paths"
import { useAuthStore } from "@/lib/auth"
import { getIndonesianRegencies, type IndonesianRegency } from "../api"
import type { HostProperty } from "../types"

type PropertyDraft = {
  name: string
  category: string
  description: string
  province: string
  city: string
  latitude: string
  longitude: string
}

type RoomDraft = {
  id: string
  name: string
  price: string
  description: string
  capacity: string
  pictureNames: string[]
}

type PropertyStep = 1 | 2 | 3
type FieldErrors = Record<string, string>

const categories = ["Villa", "Guest House", "Apartment"]

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount)

const formatPriceInput = (value: string) =>
  value.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".")

function createRoomDraft(): RoomDraft {
  return {
    id: `room-draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: "",
    price: "",
    description: "",
    capacity: "",
    pictureNames: [],
  }
}

export default function AddPropertyPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState<PropertyStep>(1)
  const [property, setProperty] = useState<PropertyDraft>({
    name: "",
    category: categories[0] ?? "",
    description: "",
    province: "",
    city: "",
    latitude: "",
    longitude: "",
  })
  const [provinceQuery, setProvinceQuery] = useState("")
  const [cityQuery, setCityQuery] = useState("")
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [pictureNames, setPictureNames] = useState<string[]>([])
  const [rooms, setRooms] = useState<RoomDraft[]>([createRoomDraft()])
  const [regencies, setRegencies] = useState<IndonesianRegency[]>([])
  const [isLoadingRegencies, setIsLoadingRegencies] = useState(true)
  const [regenciesError, setRegenciesError] = useState("")
  const [regenciesRetry, setRegenciesRetry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setIsLoadingRegencies(true)
    setRegenciesError("")

    getIndonesianRegencies(controller.signal)
      .then(setRegencies)
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        console.error("Unable to load Indonesian regencies:", error)
        setRegenciesError("Unable to load the province and city list.")
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingRegencies(false)
      })

    return () => controller.abort()
  }, [regenciesRetry])

  const provinces = Array.from(new Set(regencies.map((regency) => regency.parent_name_en))).sort(
    (first, second) => first.localeCompare(second),
  )
  const cities = regencies
    .filter((regency) => regency.parent_name_en === property.province)
    .sort((first, second) => first.name_en.localeCompare(second.name_en))

  if (!user || user.role !== "TENANT") {
    return <Navigate to={paths.home} replace />
  }

  const clearFieldError = (field: string) => {
    setFieldErrors((current) => {
      if (!current[field]) return current
      const next = { ...current }
      delete next[field]
      return next
    })
  }

  const updatePropertyField = (field: keyof PropertyDraft, value: string) => {
    setProperty((current) => ({ ...current, [field]: value }))
    clearFieldError(field)
  }

  const handleProvinceChange = (province: string) => {
    setProvinceQuery(province)
    setCityQuery("")
    setProperty((current) => ({ ...current, province, city: "", latitude: "", longitude: "" }))
    for (const field of ["province", "city", "latitude", "longitude"]) {
      clearFieldError(field)
    }
  }

  const handleProvinceQueryChange = (query: string) => {
    setProvinceQuery(query)
    setCityQuery("")
    setProperty((current) => ({ ...current, province: "", city: "", latitude: "", longitude: "" }))
    for (const field of ["province", "city", "latitude", "longitude"]) {
      clearFieldError(field)
    }
  }

  const handleCityChange = (city: string) => {
    const selectedCity = cities.find((regency) => regency.name_en === city)
    setCityQuery(city)
    setProperty((current) => ({
      ...current,
      city,
      latitude: selectedCity ? String(selectedCity.lat) : "",
      longitude: selectedCity ? String(selectedCity.lon) : "",
    }))
    for (const field of ["city", "latitude", "longitude"]) {
      clearFieldError(field)
    }
  }

  const handleCityQueryChange = (query: string) => {
    setCityQuery(query)
    setProperty((current) => ({ ...current, city: "", latitude: "", longitude: "" }))
    for (const field of ["city", "latitude", "longitude"]) {
      clearFieldError(field)
    }
  }

  const updateRoom = (roomId: string, updates: Partial<RoomDraft>) => {
    setRooms((current) =>
      current.map((room) => (room.id === roomId ? { ...room, ...updates } : room)),
    )
    Object.keys(updates).forEach((field) => clearFieldError(`${roomId}.${field}`))
  }

  const validatePropertyFields = () => {
    const errors: FieldErrors = {}
    if (!property.name.trim()) errors.name = "Property name is required."
    if (!property.category.trim()) errors.category = "Category is required."
    if (!property.province.trim()) {
      errors.province = provinceQuery.trim()
        ? "Choose a province from the suggestions."
        : "Province is required."
    }
    if (!property.city.trim()) {
      errors.city = cityQuery.trim() ? "Choose a city from the suggestions." : "City is required."
    }
    if (!property.description.trim()) errors.description = "Description is required."

    const longitude = Number(property.longitude)
    if (!property.longitude.trim()) {
      errors.longitude = "Longitude is required."
    } else if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      errors.longitude = "Enter a valid longitude between -180 and 180."
    }

    const latitude = Number(property.latitude)
    if (!property.latitude.trim()) {
      errors.latitude = "Latitude is required."
    } else if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      errors.latitude = "Enter a valid latitude between -90 and 90."
    }

    return errors
  }

  const validateRoomFields = () => {
    const errors: FieldErrors = {}
    rooms.forEach((room) => {
      if (!room.name.trim()) errors[`${room.id}.name`] = "Room type or name is required."
      if (!room.description.trim()) errors[`${room.id}.description`] = "Description is required."

      const price = Number(room.price)
      if (!room.price.trim()) {
        errors[`${room.id}.price`] = "Price is required."
      } else if (!Number.isFinite(price) || price <= 0) {
        errors[`${room.id}.price`] = "Enter a price greater than 0."
      }

      const capacity = Number(room.capacity)
      if (!room.capacity.trim()) {
        errors[`${room.id}.capacity`] = "Capacity is required."
      } else if (!Number.isInteger(capacity) || capacity < 1) {
        errors[`${room.id}.capacity`] = "Enter capacity of 1 room."
      }
    })
    return errors
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (currentStep === 1) {
      const errors = validatePropertyFields()
      setFieldErrors(errors)
      if (Object.keys(errors).length > 0) return
      setCurrentStep(2)
      return
    }

    if (currentStep === 2) {
      const errors = validateRoomFields()
      setFieldErrors(errors)
      if (Object.keys(errors).length > 0) return
      setCurrentStep(3)
      return
    }

    const newProperty: HostProperty = {
      id: `property-${Date.now()}`,
      name: property.name.trim(),
      category: property.category,
      description: property.description.trim(),
      province: property.province.trim(),
      city: property.city.trim(),
      latitude: Number(property.latitude),
      longitude: Number(property.longitude),
      location: `${property.city.trim()}, ${property.province.trim()}`,
      pictureName: pictureNames[0] ?? "",
      pictureNames,
      rooms: rooms.map((room) => ({
        id: room.id.replace("room-draft-", "room-"),
        name: room.name.trim(),
        price: Number(room.price),
        description: room.description.trim(),
        capacity: Number(room.capacity),
        pictureNames: room.pictureNames,
      })),
    }

    navigate(paths.hostHome, { state: { createdProperty: newProperty } })
  }

  return (
    <main className="mx-auto min-h-[75svh] max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="flex items-start justify-between gap-4">
        <div>
          <Link
            to={paths.hostHome}
            className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
          >
            <span aria-hidden="true">←</span>
            Back to properties
          </Link>
          <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">Add a property</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Add the property details and room types you want to make available for booking.
          </p>
        </div>
        <Link
          to={paths.profile}
          aria-label={`Open ${user.name}'s profile`}
          className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-muted text-sm font-semibold"
        >
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="size-full object-cover" />
          ) : (
            user.name.charAt(0).toUpperCase()
          )}
        </Link>
      </header>

      <div className="mt-5 inline-flex rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
        Design preview - changes are temporary
      </div>

      <PropertyCreationStepper currentStep={currentStep} />

      <form noValidate className="mt-6 space-y-6" onSubmit={handleSubmit}>
        {currentStep === 1 && (
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
          <div className="mb-5">
            <h2 className="text-lg font-bold">Property</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Tell guests about your property and where it is located.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
              Property name
              <input
                autoFocus
                required
                value={property.name}
                onChange={(event) => updatePropertyField("name", event.target.value)}
                placeholder="e.g. The Garden House"
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? "property-name-error" : undefined}
                className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
              />
              <FieldWarning id="property-name-error" message={fieldErrors.name} />
            </label>

            <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
              Category
              <select
                required
                value={property.category}
                onChange={(event) => updatePropertyField("category", event.target.value)}
                aria-invalid={Boolean(fieldErrors.category)}
                aria-describedby={fieldErrors.category ? "property-category-error" : undefined}
                className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
              >
                {categories.map((category) => (
                  <option key={category}>{category}</option>
                ))}
              </select>
              <FieldWarning id="property-category-error" message={fieldErrors.category} />
            </label>

            <label className="grid gap-1.5 text-sm font-medium">
              Province
              <LocationReferenceInput
                id="property-province"
                value={provinceQuery}
                options={provinces}
                placeholder="Type a province name"
                disabled={isLoadingRegencies || Boolean(regenciesError)}
                error={fieldErrors.province}
                errorId="property-province-error"
                onChange={handleProvinceQueryChange}
                onSelect={handleProvinceChange}
              />
              <FieldWarning id="property-province-error" message={fieldErrors.province} />
            </label>

            <label className="grid gap-1.5 text-sm font-medium">
              City
              <LocationReferenceInput
                id="property-city"
                value={cityQuery}
                options={cities.map((city) => city.name_en)}
                placeholder={property.province ? "Type a city name" : "Type a province first"}
                disabled={!property.province || isLoadingRegencies || Boolean(regenciesError)}
                error={fieldErrors.city}
                errorId="property-city-error"
                onChange={handleCityQueryChange}
                onSelect={handleCityChange}
              />
              <FieldWarning id="property-city-error" message={fieldErrors.city} />
            </label>

            {isLoadingRegencies && (
              <p className="text-xs font-normal text-muted-foreground sm:col-span-2">
                Loading province and city data...
              </p>
            )}
            {regenciesError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 text-sm text-destructive sm:col-span-2"
              >
                <span>{regenciesError}</span>
                <button
                  type="button"
                  onClick={() => setRegenciesRetry((attempt) => attempt + 1)}
                  className="rounded-full border border-destructive/30 px-3 py-1.5 font-semibold hover:bg-destructive/5"
                >
                  Retry
                </button>
              </div>
            )}

            <label className="grid gap-1.5 text-sm font-medium">
              Longitude
              <input
                type="number"
                readOnly
                required
                value={property.longitude}
                placeholder="Filled from selected city"
                aria-readonly="true"
                aria-invalid={Boolean(fieldErrors.longitude)}
                aria-describedby={fieldErrors.longitude ? "property-longitude-error" : undefined}
                className="h-11 rounded-xl border border-input bg-muted px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
              />
              <FieldWarning id="property-longitude-error" message={fieldErrors.longitude} />
            </label>

            <label className="grid gap-1.5 text-sm font-medium">
              Latitude
              <input
                type="number"
                readOnly
                required
                value={property.latitude}
                placeholder="Filled from selected city"
                aria-readonly="true"
                aria-invalid={Boolean(fieldErrors.latitude)}
                aria-describedby={fieldErrors.latitude ? "property-latitude-error" : undefined}
                className="h-11 rounded-xl border border-input bg-muted px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
              />
              <FieldWarning id="property-latitude-error" message={fieldErrors.latitude} />
            </label>

            <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
              Description
              <textarea
                required
                rows={4}
                value={property.description}
                onChange={(event) => updatePropertyField("description", event.target.value)}
                placeholder="Describe the property, its location, and what makes it special."
                aria-invalid={Boolean(fieldErrors.description)}
                aria-describedby={
                  fieldErrors.description ? "property-description-error" : undefined
                }
                className="resize-y rounded-xl border border-input bg-background px-3 py-2 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
              />
              <FieldWarning id="property-description-error" message={fieldErrors.description} />
            </label>

            <label className="grid gap-2 text-sm font-medium sm:col-span-2">
              Property pictures
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(event) =>
                  setPictureNames(
                    Array.from(event.currentTarget.files ?? []).map((file) => file.name),
                  )
                }
                className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-muted file:px-4 file:py-2 file:text-sm file:font-semibold file:text-foreground"
              />
              <span className="text-xs font-normal text-muted-foreground">
                {pictureNames.length > 0
                  ? `${pictureNames.length} picture${pictureNames.length === 1 ? "" : "s"} selected`
                  : "You can select multiple images."}
              </span>
            </label>
          </div>
          </section>
        )}

        {currentStep === 2 && (
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold">Room Type</h2>
              <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                Add each room type separately. A property can include multiple rooms available to
                rent.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRooms((current) => [...current, createRoomDraft()])}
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
                      onClick={() =>
                        setRooms((current) => current.filter((item) => item.id !== room.id))
                      }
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
                      onChange={(event) => updateRoom(room.id, { name: event.target.value })}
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
                        updateRoom(room.id, { price: event.target.value.replace(/\D/g, "") })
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
                        updateRoom(room.id, { capacity: event.target.value })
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
                        updateRoom(room.id, { description: event.target.value })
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
                        updateRoom(room.id, {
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
        )}

        {currentStep === 3 && (
          <PropertyPreview
            property={property}
            pictureNames={pictureNames}
            rooms={rooms}
            onEditProperty={() => setCurrentStep(1)}
            onEditRooms={() => setCurrentStep(2)}
          />
        )}

        <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/95 px-4 py-4 backdrop-blur sm:static sm:mx-0 sm:justify-end sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:backdrop-blur-none">
          <Link
            to={paths.hostHome}
            className="inline-flex h-11 items-center justify-center rounded-full border border-border px-5 text-sm font-semibold transition-colors hover:bg-muted"
          >
            Cancel
          </Link>
          <div className="flex gap-2">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={() => setCurrentStep((current) => (current === 3 ? 2 : 1))}
                className="h-11 rounded-full border border-border px-5 text-sm font-semibold transition-colors hover:bg-muted"
              >
                Back
              </button>
            )}
            <button
              type="submit"
              className="h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85"
            >
              {currentStep === 1
                ? "Continue to room type"
                : currentStep === 2
                  ? "Preview property"
                  : "Create property"}
            </button>
          </div>
        </div>
      </form>
    </main>
  )
}

function PropertyCreationStepper({ currentStep }: { currentStep: PropertyStep }) {
  const steps: { number: PropertyStep; label: string }[] = [
    { number: 1, label: "Property" },
    { number: 2, label: "Room Type" },
    { number: 3, label: "Preview" },
  ]

  return (
    <nav aria-label="Property creation progress" className="mt-7 rounded-2xl border border-border bg-card px-3 py-5 sm:px-8">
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

function PropertyPreview({
  property,
  pictureNames,
  rooms,
  onEditProperty,
  onEditRooms,
}: {
  property: PropertyDraft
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
          <PreviewDetail label="Category" value={property.category} />
          <PreviewDetail
            label="Coordinates"
            value={`${property.latitude}, ${property.longitude}`}
          />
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
                <PictureNames names={room.pictureNames} emptyText="No room pictures selected." />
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
      <p className="mt-1 whitespace-pre-wrap text-sm leading-5">{value}</p>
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

function FieldWarning({ id, message }: { id: string; message?: string }) {
  if (!message) return null

  return (
    <span id={id} className="text-xs font-normal text-destructive">
      {message}
    </span>
  )
}

function LocationReferenceInput({
  id,
  value,
  options,
  placeholder,
  disabled,
  error,
  errorId,
  onChange,
  onSelect,
}: {
  id: string
  value: string
  options: string[]
  placeholder: string
  disabled: boolean
  error?: string
  errorId: string
  onChange: (value: string) => void
  onSelect: (value: string) => void
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const normalizedValue = value.trim().toLocaleLowerCase()
  const suggestions = normalizedValue
    ? options
        .filter((option) => option.toLocaleLowerCase().includes(normalizedValue))
        .slice(0, 8)
    : []
  const listboxId = `${id}-suggestions`

  const selectSuggestion = (suggestion: string) => {
    onSelect(suggestion)
    setIsOpen(false)
    setActiveIndex(-1)
  }

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={isOpen && !disabled && Boolean(value.trim())}
        aria-controls={isOpen ? listboxId : undefined}
        aria-activedescendant={
          isOpen && activeIndex >= 0 && suggestions[activeIndex]
            ? `${listboxId}-option-${activeIndex}`
            : undefined
        }
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        autoComplete="off"
        disabled={disabled}
        value={value}
        placeholder={placeholder}
        onFocus={() => {
          if (value.trim()) setIsOpen(true)
        }}
        onBlur={() => setIsOpen(false)}
        onChange={(event) => {
          onChange(event.target.value)
          setActiveIndex(-1)
          setIsOpen(Boolean(event.target.value.trim()))
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && suggestions.length > 0) {
            event.preventDefault()
            setIsOpen(true)
            setActiveIndex((current) =>
              current < 0 || current === suggestions.length - 1 ? 0 : current + 1,
            )
          } else if (event.key === "ArrowUp" && suggestions.length > 0) {
            event.preventDefault()
            setIsOpen(true)
            setActiveIndex((current) =>
              current <= 0 ? suggestions.length - 1 : current - 1,
            )
          } else if (event.key === "Enter" && isOpen && suggestions.length > 0) {
            event.preventDefault()
            const suggestion = suggestions[activeIndex] ?? suggestions[0]
            if (suggestion) selectSuggestion(suggestion)
          } else if (event.key === "Escape") {
            setIsOpen(false)
          }
        }}
        className="h-11 w-full rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
      />
      {isOpen && !disabled && value.trim() && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-border bg-card p-1 shadow-lg"
        >
          {suggestions.length > 0 ? (
            suggestions.map((suggestion, index) => (
              <button
                key={suggestion}
                id={`${listboxId}-option-${index}`}
                type="button"
                role="option"
                aria-selected={activeIndex === index}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => selectSuggestion(suggestion)}
                className={`w-full rounded-lg px-3 py-2 text-left text-sm ${
                  activeIndex === index ? "bg-muted" : "hover:bg-muted"
                }`}
              >
                {suggestion}
              </button>
            ))
          ) : (
            <p role="status" className="px-3 py-2 text-sm text-muted-foreground">
              No matching locations found.
            </p>
          )}
        </div>
      )}
    </div>
  )
}