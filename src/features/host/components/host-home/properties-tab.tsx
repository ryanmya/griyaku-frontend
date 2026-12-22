import { useState } from "react"
import GriyaLoader from "@/components/shared/griya-loader"
import { PropertyCard } from "./property-card"
import type { HostHomeManagementProps } from "./host-home-management"

export function PropertiesTab(props: HostHomeManagementProps) {
  const {
    search,
    setSearch,
    categoryFilter,
    setCategoryFilter,
    sortBy,
    setSortBy,
    propertyCategoryOptions,
    visibleProperties,
    page,
    setPage,
    pageCount,
    isLoadingProperties,
    propertiesLoadError,
    totalProperties,
    openPropertyDetails,
    removeProperty,
  } = props
  const [searchInput, setSearchInput] = useState(search)
  const applySearch = () => {
    setSearch(searchInput.trim())
    setPage(1)
  }

  return (
    <section className="mt-6" aria-label="Property list">
      <div className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_200px_190px_auto]">
        <div className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
          <label htmlFor="property-search">Search</label>
          <form
            className="flex"
            onSubmit={(event) => {
              event.preventDefault()
              applySearch()
            }}
          >
            <input
              id="property-search"
              type="search"
              placeholder="Property name or location"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              className="h-10 min-w-0 flex-1 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
            />
          </form>
        </div>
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
            <option value="All categories">All categories</option>
            {propertyCategoryOptions.map((category) => (
              <option key={category.id} value={`${category.name} - ${category.categoryType}`}>
                {category.name} - {category.categoryType}
              </option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-xs font-semibold text-muted-foreground">
          Sort by
          <select
            value={sortBy}
            onChange={(event) => {
              const value = event.target.value
              setSortBy(value === "price-low" || value === "price-high" ? value : "name")
            }}
            className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
          >
            <option value="name">Name (A to Z)</option>
            <option value="price-low">Lowest room price</option>
            <option value="price-high">Highest room price</option>
          </select>
        </label>
        <button
          type="button"
          onClick={applySearch}
          aria-label="Search properties"
          className="grid size-10 place-items-center self-end justify-self-end rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="size-5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
        </button>
      </div>

      {propertiesLoadError && (
        <p role="alert" className="mt-5 text-sm text-destructive">
          {propertiesLoadError}
        </p>
      )}

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {isLoadingProperties ? (
          <div className="col-span-full flex justify-center py-8">
            <GriyaLoader className="size-24" label="Loading properties..." />
          </div>
        ) : (
          visibleProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              categories={propertyCategoryOptions}
              onEdit={() => openPropertyDetails(property)}
              onDelete={() => removeProperty(property)}
            />
          ))
        )}
      </div>

      {!isLoadingProperties && !propertiesLoadError && visibleProperties.length === 0 && (
        <div className="mt-5 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
          <p className="font-semibold">No properties found</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try another search or add your first property.
          </p>
        </div>
      )}

      <div className="mt-5 flex items-center justify-between text-sm text-muted-foreground">
        <span>
          {totalProperties} total {totalProperties === 1 ? "property" : "properties"}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page === 1 || isLoadingProperties}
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
            disabled={page >= pageCount || isLoadingProperties}
            onClick={() => setPage((current) => current + 1)}
            className="h-9 rounded-full border border-border px-4 font-medium disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  )
}
