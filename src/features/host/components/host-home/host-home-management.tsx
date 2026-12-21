import type { Dispatch, SetStateAction } from "react"
import { Link } from "react-router"
import { paths } from "@/lib/paths"
import { PropertiesTab } from "./properties-tab"
import { CategoriesTab } from "./categories-tab"
import { AvailabilityTab } from "./availability-tab"
import type { HostProperty, HostRoom } from "../../types"
import type { UserPropertyCategory } from "../../api/categories"
import type { CategoryDetails, ManagementTab, PeakRate } from "./types"
import type { CategoryValues, CategoryEditValues, SeasonalRateValues } from "../../schemas"

type Setter<T> = Dispatch<SetStateAction<T>>

export type HostHomeManagementProps = {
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
  propertyCategoryOptions: UserPropertyCategory[]
  setPropertyCategoryOptions: Setter<UserPropertyCategory[]>
  propertyCategoryLoadError: string
  categoryDetails: Record<string, CategoryDetails>
  setCategoryDetails: Setter<Record<string, CategoryDetails>>
  properties: HostProperty[]
  setProperties: Setter<HostProperty[]>
  isLoadingProperties: boolean
  propertiesLoadError: string
  totalProperties: number
  filteredProperties: HostProperty[]
  visibleProperties: HostProperty[]
  page: number
  setPage: Setter<number>
  pageCount: number
  openPropertyDetails: (property: HostProperty) => void
  removeProperty: (property: HostProperty) => void
  isCreatingCategory: boolean
  addCategory: (values: CategoryValues) => Promise<string | void>
  editingCategory: string | null
  setEditingCategory: Setter<string | null>
  isSavingCategory: boolean
  saveCategory: (oldName: string, values: CategoryEditValues) => Promise<string | void>
  setAvailabilityPropertyId: Setter<string>
  setAvailabilityRoomId: Setter<string>
  selectedAvailabilityProperty: HostProperty | undefined
  selectedAvailabilityRoom: HostRoom | undefined
  calendarMonth: Date
  setCalendarMonth: Setter<Date>
  calendarCells: (number | null)[]
  unavailableDates: string[]
  toggleUnavailableDate: (date: string) => void
  savePeakRate: (values: SeasonalRateValues) => string | void
  visiblePeakRates: PeakRate[]
  setPeakRates: Setter<PeakRate[]>
}

export function HostHomeManagement(props: HostHomeManagementProps) {
  const { activeTab, setActiveTab } = props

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

      {activeTab === "properties" && <PropertiesTab {...props} />}
      {activeTab === "categories" && <CategoriesTab {...props} />}
      {activeTab === "availability" && <AvailabilityTab {...props} />}
    </section>
  )
}
