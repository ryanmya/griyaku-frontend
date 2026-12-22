import { useEffect, useState, type FormEvent } from "react"
import { Link, Navigate, useNavigate } from "react-router"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import { Form } from "@/components/ui/form"
import { paths } from "@/lib/paths"
import { useAuthStore } from "@/lib/auth"
import { getErrorMessage } from "@/lib/api-client"
import { createPropertyRooms } from "../api/properties"
import { getUserPropertyCategories, type UserPropertyCategory } from "../api/categories"
import {
  getIndonesianRegencies,
  type IndonesianRegency,
} from "@/lib/external-api/indonesian-regencies"
import { PropertyFormStep } from "../components/add-property/property-form-step"
import {
  PropertyCreationStepper,
  PropertyPreview,
} from "../components/add-property/property-preview"
import { RoomTypeStep } from "../components/add-property/room-type-step"
import type { PropertyStep } from "../components/add-property/types"
import { createRoomDraft } from "../components/add-property/utils"
import { addPropertySchema, type AddPropertyValues } from "../schemas"

export default function AddPropertyPage() {
  const user = useAuthStore((state) => state.user)
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState<PropertyStep>(1)
  const [isSubmittingProperty, setIsSubmittingProperty] = useState(false)
  const [initialRoom] = useState(createRoomDraft)
  const form = useForm<AddPropertyValues>({
    resolver: zodResolver(addPropertySchema),
    mode: "onSubmit",
    defaultValues: {
      name: "",
      category: "",
      description: "",
      address: "",
      province: "",
      city: "",
      latitude: "",
      longitude: "",
      pictureFiles: [],
      rooms: [initialRoom],
    },
  })
  const values = useWatch({ control: form.control }) as AddPropertyValues
  const [provinceQuery, setProvinceQuery] = useState("")
  const [cityQuery, setCityQuery] = useState("")
  const [regencies, setRegencies] = useState<IndonesianRegency[]>([])
  const [isLoadingRegencies, setIsLoadingRegencies] = useState(true)
  const [regenciesError, setRegenciesError] = useState("")
  const [regenciesRetry, setRegenciesRetry] = useState(0)
  const [categories, setCategories] = useState<UserPropertyCategory[]>([])
  const [isLoadingCategories, setIsLoadingCategories] = useState(true)
  const [categoriesError, setCategoriesError] = useState("")
  const [categoriesRetry, setCategoriesRetry] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setIsLoadingCategories(true)
    setCategoriesError("")

    getUserPropertyCategories(controller.signal)
      .then(setCategories)
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setCategoriesError(getErrorMessage(error, "Unable to load categories."))
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingCategories(false)
      })

    return () => controller.abort()
  }, [categoriesRetry])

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
    .filter((regency) => regency.parent_name_en === values.province)
    .sort((first, second) => first.name_en.localeCompare(second.name_en))
  const getCategoryLabel = (categoryId: string) => {
    const category = categories.find((item) => item.id === categoryId)
    return category ? `${category.name} - ${category.categoryType}` : ""
  }
  const submitButtonLabel = isSubmittingProperty
    ? "Creating property..."
    : currentStep === 1
      ? "Continue to room type"
      : currentStep === 2
        ? "Preview property"
        : "Create property"

  if (!user || user.role !== "TENANT") {
    return <Navigate to={paths.home} replace />
  }

  const handleProvinceSelect = (province: string) => {
    form.setValue("province", province, { shouldDirty: true, shouldValidate: true })
    form.setValue("city", "", { shouldDirty: true })
    form.setValue("latitude", "")
    form.setValue("longitude", "")
    form.clearErrors(["province", "city"])
    setProvinceQuery(province)
    setCityQuery("")
  }

  const handleProvinceQueryChange = (query: string) => {
    setProvinceQuery(query)
    setCityQuery("")
    form.setValue("province", "", { shouldDirty: true })
    form.setValue("city", "", { shouldDirty: true })
    form.setValue("latitude", "")
    form.setValue("longitude", "")
    form.clearErrors(["province", "city"])
  }

  const handleCitySelect = (city: string) => {
    const selectedCity = cities.find((regency) => regency.name_en === city)
    form.setValue("city", city, { shouldDirty: true, shouldValidate: true })
    form.setValue("latitude", selectedCity ? String(selectedCity.lat) : "")
    form.setValue("longitude", selectedCity ? String(selectedCity.lon) : "")
    form.clearErrors("city")
    setCityQuery(city)
  }

  const handleCityQueryChange = (query: string) => {
    setCityQuery(query)
    form.setValue("city", "", { shouldDirty: true })
    form.setValue("latitude", "")
    form.setValue("longitude", "")
    form.clearErrors("city")
  }

  const createProperty = async (property: AddPropertyValues) => {
    setIsSubmittingProperty(true)

    try {
      await createPropertyRooms({
        categoryId: property.category,
        name: property.name.trim(),
        description: property.description.trim(),
        province: property.province.trim(),
        city: property.city.trim(),
        address: property.address.trim(),
        latitude: property.latitude,
        longitude: property.longitude,
        propertyPictures: property.pictureFiles,
        rooms: property.rooms.map((room) => ({
          name: room.name.trim(),
          ...(room.description.trim() ? { description: room.description.trim() } : {}),
          basePrice: Number(room.price),
          capacity: Number(room.capacity),
          roomPictures: room.pictureFiles,
        })),
      })

      navigate(paths.hostHome, { replace: true })
    } catch (error) {
      console.error("Error creating property:", error)
      navigate(paths.hostHome, {
        state: {
          propertyCreationError:
            getErrorMessage(error, "Unable to create the property.") ||
            "Unable to create the property.",
        },
      })
    }
  }

  const submitStep = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (currentStep === 1) {
      if (!provinceQuery.trim()) {
        form.setError("province", { message: "Province is required." })
      }
      if (!cityQuery.trim()) {
        form.setError("city", { message: "City is required." })
      }
      const valid = await form.trigger([
        "name",
        "category",
        "address",
        "province",
        "city",
        "description",
        "pictureFiles",
      ])
      if (valid && provinceQuery.trim() && cityQuery.trim()) setCurrentStep(2)
      return
    }
    if (currentStep === 2) {
      if (await form.trigger("rooms")) setCurrentStep(3)
      return
    }
    await form.handleSubmit(createProperty)(event)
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

      <Form {...form}>
        <form noValidate className="mt-6 space-y-6" onSubmit={submitStep}>
          {currentStep === 1 && (
            <PropertyFormStep
              categories={categories}
              isLoadingCategories={isLoadingCategories}
              categoriesError={categoriesError}
              onRetryCategories={() => setCategoriesRetry((attempt) => attempt + 1)}
              provinceQuery={provinceQuery}
              cityQuery={cityQuery}
              provinces={provinces}
              cities={cities}
              isLoadingRegencies={isLoadingRegencies}
              regenciesError={regenciesError}
              onProvinceQueryChange={handleProvinceQueryChange}
              onProvinceSelect={handleProvinceSelect}
              onCityQueryChange={handleCityQueryChange}
              onCitySelect={handleCitySelect}
              onRetryRegencies={() => setRegenciesRetry((attempt) => attempt + 1)}
            />
          )}

          {currentStep === 2 && <RoomTypeStep />}

          {currentStep === 3 && (
            <PropertyPreview
              property={values}
              categoryLabel={getCategoryLabel(values.category)}
              pictureNames={values.pictureFiles.map((file) => file.name)}
              rooms={values.rooms.map((room) => ({
                ...room,
                pictureNames: room.pictureFiles.map((file) => file.name),
              }))}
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
                disabled={isSubmittingProperty}
                className="h-11 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/85 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitButtonLabel}
              </button>
            </div>
          </div>
        </form>
      </Form>
    </main>
  )
}
