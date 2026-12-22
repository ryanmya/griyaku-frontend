import { useEffect, useMemo, useState } from "react"
import { Link, Navigate, useLocation, useNavigate } from "react-router"
import GriyaLoader from "@/components/shared/griya-loader"
import { FeedbackMessage } from "@/components/feedback/feedback-message"
import { paths } from "@/lib/paths"
import { useAuthStore } from "@/lib/auth"
import { getErrorMessage } from "@/lib/api-client"
import {
  createCategory,
  getUserPropertyCategories,
  updateCategory,
  type UserPropertyCategory,
} from "../api/categories"
import { deletePropertyFromHost, getHostProperties } from "../api/properties"
import type { HostProperty } from "../types"
import { HostHomeManagement } from "../components/host-home/host-home-management"
import { DeletePropertyDialog } from "../components/host-home/delete-property-dialog"
import { MetricCard } from "../components/host-home/property-card"
import type { CategoryDetails, ManagementTab, PeakRate } from "../components/host-home/types"
import type { CategoryEditValues, CategoryValues, SeasonalRateValues } from "../schemas"

export default function HostHomePage() {
  const user = useAuthStore((state) => state.user)
  const location = useLocation()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<ManagementTab>("properties")
  const [properties, setProperties] = useState<HostProperty[]>([])
  const [propertiesPageLoaded, setPropertiesPageLoaded] = useState<number | null>(null)
  const [propertiesLoadFailure, setPropertiesLoadFailure] = useState<{
    page: number
    message: string
  } | null>(null)
  const [totalProperties, setTotalProperties] = useState(0)
  const [pageCount, setPageCount] = useState(1)
  const [categories, setCategories] = useState<string[]>([])
  const [propertyCategoryOptions, setPropertyCategoryOptions] = useState<UserPropertyCategory[]>([])
  const [propertyCategoryLoadError, setPropertyCategoryLoadError] = useState("")
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("All categories")
  const [sortBy, setSortBy] = useState<"name" | "price-low" | "price-high">("name")
  const [page, setPage] = useState(1)
  const isLoadingProperties = propertiesPageLoaded !== page
  const propertiesLoadError =
    propertiesLoadFailure?.page === page ? propertiesLoadFailure.message : ""
  const [propertyCreationError] = useState(() => {
    const navigationState = location.state as { propertyCreationError?: string } | null
    return navigationState?.propertyCreationError ?? ""
  })
  const [propertyDeleteFeedback, setPropertyDeleteFeedback] = useState<{
    message: string
    type: "success" | "error"
  } | null>(null)
  const [propertyToDelete, setPropertyToDelete] = useState<HostProperty | null>(null)
  const [isDeletingProperty, setIsDeletingProperty] = useState(false)
  const [propertyDeleteError, setPropertyDeleteError] = useState("")
  const [isCreatingCategory, setIsCreatingCategory] = useState(false)
  const [categoryDetails, setCategoryDetails] = useState<Record<string, CategoryDetails>>({})
  const [editingCategory, setEditingCategory] = useState<string | null>(null)
  const [isSavingCategory, setIsSavingCategory] = useState(false)
  const [availabilityPropertyId, setAvailabilityPropertyId] = useState("")
  const [availabilityRoomId, setAvailabilityRoomId] = useState("")
  const [calendarMonth, setCalendarMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1),
  )
  const [unavailableDates, setUnavailableDates] = useState<string[]>([])
  const [peakRates, setPeakRates] = useState<PeakRate[]>([])

  useEffect(() => {
    const controller = new AbortController()

    getUserPropertyCategories(controller.signal)
      .then((userCategories) => {
        setPropertyCategoryOptions(userCategories)
        setCategories(userCategories.map(({ name }) => name))
        setCategoryDetails(
          Object.fromEntries(
            userCategories.map(({ id, name, categoryType, description, propertyCount }) => [
              name,
              { id, name, categoryType, description: description ?? "", propertyCount },
            ]),
          ),
        )
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setPropertyCategoryLoadError(getErrorMessage(error, "Unable to load categories."))
        }
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    getHostProperties(page, controller.signal)
      .then(({ properties: loadedProperties, meta }) => {
        if (controller.signal.aborted) return
        setProperties(loadedProperties)
        setTotalProperties(meta.total)
        setPageCount(Math.max(1, meta.totalPages))
        setPropertiesLoadFailure(null)
        setPropertiesPageLoaded(page)
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setPropertiesLoadFailure({
            page,
            message: getErrorMessage(error, "Unable to load properties."),
          })
          setPropertiesPageLoaded(page)
        }
      })

    return () => controller.abort()
  }, [page])

  const filteredProperties = useMemo(() => {
    const filtered = properties.filter((property) => {
      const matchesSearch = `${property.name} ${property.location}`
        .toLowerCase()
        .includes(search.toLowerCase())
      const matchesCategory =
        categoryFilter === "All categories" ||
        (property.categoryLabel ?? property.category) === categoryFilter
      return matchesSearch && matchesCategory
    })

    return filtered.sort((first, second) => {
      if (sortBy === "name") return first.name.localeCompare(second.name)
      const firstPrice = first.rooms.length ? Math.min(...first.rooms.map((room) => room.price)) : 0
      const secondPrice = second.rooms.length
        ? Math.min(...second.rooms.map((room) => room.price))
        : 0
      return sortBy === "price-low" ? firstPrice - secondPrice : secondPrice - firstPrice
    })
  }, [categoryFilter, properties, search, sortBy])

  const visibleProperties = filteredProperties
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
    const navigationState = location.state as { propertyCreationError?: string } | null
    if (navigationState?.propertyCreationError) {
      navigate(paths.hostHome, { replace: true, state: null })
    }
  }, [location.key, location.state, navigate])

  if (!user || user.role !== "TENANT") {
    return <Navigate to={paths.home} replace />
  }

  if (isLoadingProperties && propertiesPageLoaded === null) {
    return (
      <main className="flex min-h-[75svh] items-center justify-center px-4 py-8">
        <GriyaLoader className="size-32" label="Loading host workspace..." />
      </main>
    )
  }

  const openPropertyDetails = (property: HostProperty) => {
    if (!property.apiId) return

    navigate(paths.hostPropertyDetails.replace(":propertyId", encodeURIComponent(property.apiId)))
  }

  const removeProperty = (property: HostProperty) => {
    setPropertyDeleteFeedback(null)
    setPropertyDeleteError("")
    setPropertyToDelete(property)
  }

  const confirmDeleteProperty = async () => {
    const property = propertyToDelete
    if (!property || isDeletingProperty) return

    if (!property.apiId) {
      setPropertyDeleteError("This property cannot be deleted because its ID is unavailable.")
      return
    }

    setIsDeletingProperty(true)
    setPropertyDeleteError("")
    try {
      const response = await deletePropertyFromHost(property.apiId)
      const remaining = properties.filter((item) => item.id !== property.id)
      setProperties(remaining)
      setTotalProperties((current) => Math.max(0, current - 1))
      if (availabilityPropertyId === property.id) {
        const nextProperty = remaining[0]
        setAvailabilityPropertyId(nextProperty?.id ?? "")
        setAvailabilityRoomId(nextProperty?.rooms[0]?.id ?? "")
      }
      if (remaining.length === 0 && page > 1) {
        setPage((current) => current - 1)
      }
      setPropertyDeleteFeedback({ message: response, type: "success" })
      setPropertyToDelete(null)
    } catch (error: unknown) {
      setPropertyDeleteError(getErrorMessage(error, "Unable to delete property."))
    } finally {
      setIsDeletingProperty(false)
    }
  }

  const addCategory = async (values: CategoryValues) => {
    setIsCreatingCategory(true)
    try {
      const id = await createCategory({
        categoryType: values.primaryCategory,
        name: values.name,
        description: values.description,
      })
      setCategories((current) => [...current, values.name])
      setCategoryDetails((current) => ({
        ...current,
        [values.name]: {
          id,
          name: values.name,
          description: values.description,
          categoryType: values.primaryCategory,
        },
      }))
      if (id) {
        setPropertyCategoryOptions((current) => [
          ...current,
          {
            id,
            name: values.name,
            categoryType: values.primaryCategory,
            description: values.description,
          },
        ])
      }
      return
    } catch (error) {
      return getErrorMessage(error, "Unable to add category.")
    } finally {
      setIsCreatingCategory(false)
    }
  }

  const saveCategory = async (oldName: string, values: CategoryEditValues) => {
    const details = categoryDetails[oldName]
    if (!details?.id) {
      return "This category cannot be updated because its ID is unavailable."
    }

    setIsSavingCategory(true)
    try {
      await updateCategory(details.id, {
        categoryType: details.categoryType,
        name: values.name,
        description: values.description,
      })
      setCategories((current) => current.map((item) => (item === oldName ? values.name : item)))
      setCategoryDetails((current) => {
        const next = { ...current }
        delete next[oldName]
        next[values.name] = { ...details, name: values.name, description: values.description }
        return next
      })
      setPropertyCategoryOptions((current) =>
        current.map((category) =>
          category.id === details.id ? { ...category, name: values.name } : category,
        ),
      )
      if (categoryFilter === `${oldName} - ${details.categoryType}`) {
        setCategoryFilter(`${values.name} - ${details.categoryType}`)
      }
      setEditingCategory(null)
      return
    } catch (error) {
      return getErrorMessage(error, "Unable to update category.")
    } finally {
      setIsSavingCategory(false)
    }
  }

  const toggleUnavailableDate = (date: string) => {
    const dateId = `${selectedAvailabilityRoom?.id ?? availabilityRoomId}:${date}`
    setUnavailableDates((current) =>
      current.includes(dateId) ? current.filter((item) => item !== dateId) : [...current, dateId],
    )
  }

  const savePeakRate = (values: SeasonalRateValues) => {
    if (!selectedAvailabilityProperty || !selectedAvailabilityRoom) {
      return "Add a room before setting seasonal rates."
    }

    setPeakRates((current) => [
      ...current,
      {
        id: `rate-${Date.now()}`,
        propertyId: selectedAvailabilityProperty.id,
        roomId: selectedAvailabilityRoom.id,
        name: values.name.trim(),
        startDate: values.startDate,
        endDate: values.endDate,
        adjustment: values.adjustment,
        value: Number(values.value),
      },
    ])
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

      {propertyCreationError && (
        <p
          role="alert"
          className="mt-5 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          Property creation failed: {propertyCreationError}
        </p>
      )}
      {propertyDeleteFeedback && (
        <FeedbackMessage
          message={propertyDeleteFeedback.message}
          type={propertyDeleteFeedback.type}
          className="mt-5"
        />
      )}

      <section className="mt-7 grid gap-3 sm:grid-cols-3">
        <MetricCard label="Properties" value={totalProperties} detail="Active listings" />
        <MetricCard
          label="Room types"
          value={properties.reduce(
            (sum, property) => sum + (property.roomCount ?? property.rooms.length),
            0,
          )}
          detail="On this page"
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
        propertyCategoryOptions={propertyCategoryOptions}
        setPropertyCategoryOptions={setPropertyCategoryOptions}
        propertyCategoryLoadError={propertyCategoryLoadError}
        categoryDetails={categoryDetails}
        setCategoryDetails={setCategoryDetails}
        properties={properties}
        setProperties={setProperties}
        isLoadingProperties={isLoadingProperties}
        propertiesLoadError={propertiesLoadError}
        totalProperties={totalProperties}
        filteredProperties={filteredProperties}
        visibleProperties={visibleProperties}
        page={page}
        setPage={setPage}
        pageCount={pageCount}
        openPropertyDetails={openPropertyDetails}
        removeProperty={removeProperty}
        isCreatingCategory={isCreatingCategory}
        addCategory={addCategory}
        editingCategory={editingCategory}
        setEditingCategory={setEditingCategory}
        isSavingCategory={isSavingCategory}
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
        savePeakRate={savePeakRate}
        visiblePeakRates={visiblePeakRates}
        setPeakRates={setPeakRates}
      />
      <DeletePropertyDialog
        property={propertyToDelete}
        isDeleting={isDeletingProperty}
        error={propertyDeleteError}
        onOpenChange={(open) => {
          if (!open && !isDeletingProperty) {
            setPropertyToDelete(null)
            setPropertyDeleteError("")
          }
        }}
        onConfirm={confirmDeleteProperty}
      />
    </main>
  )
}
