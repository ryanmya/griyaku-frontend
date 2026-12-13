import { useEffect, useState, type FormEvent } from "react"
import { Link, Navigate, useNavigate } from "react-router"
import { paths } from "@/lib/paths"
import { useAuthStore } from "@/lib/auth"
import { getIndonesianRegencies, type IndonesianRegency } from "../api"
import { PropertyFormStep } from "../components/add-property/property-form-step"
import {
  PropertyCreationStepper,
  PropertyPreview,
} from "../components/add-property/property-preview"
import { RoomTypeStep } from "../components/add-property/room-type-step"
import type {
  FieldErrors,
  PropertyDraft,
  PropertyStep,
  RoomDraft,
} from "../components/add-property/types"
import {
  createRoomDraft,
  propertyCategories,
  validatePropertyFields,
  validateRoomFields,
} from "../components/add-property/utils"
import type { HostProperty } from "../types"

export default function AddPropertyPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState<PropertyStep>(1)
  const [property, setProperty] = useState<PropertyDraft>({
    name: "",
    category: propertyCategories[0] ?? "",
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

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (currentStep === 1) {
      const errors = validatePropertyFields(property, provinceQuery, cityQuery)
      setFieldErrors(errors)
      if (Object.keys(errors).length > 0) return
      setCurrentStep(2)
      return
    }

    if (currentStep === 2) {
      const errors = validateRoomFields(rooms)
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
          <PropertyFormStep
            property={property}
            provinceQuery={provinceQuery}
            cityQuery={cityQuery}
            pictureNames={pictureNames}
            fieldErrors={fieldErrors}
            provinces={provinces}
            cities={cities}
            isLoadingRegencies={isLoadingRegencies}
            regenciesError={regenciesError}
            onPropertyFieldChange={updatePropertyField}
            onProvinceQueryChange={handleProvinceQueryChange}
            onProvinceSelect={handleProvinceChange}
            onCityQueryChange={handleCityQueryChange}
            onCitySelect={handleCityChange}
            onRetryRegencies={() => setRegenciesRetry((attempt) => attempt + 1)}
            onPictureNamesChange={setPictureNames}
          />
        )}

        {currentStep === 2 && (
          <RoomTypeStep
            rooms={rooms}
            fieldErrors={fieldErrors}
            onAddRoom={() => setRooms((current) => [...current, createRoomDraft()])}
            onRemoveRoom={(roomId) =>
              setRooms((current) => current.filter((room) => room.id !== roomId))
            }
            onUpdateRoom={updateRoom}
          />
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
