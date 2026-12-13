import type { IndonesianRegency } from "../../api"
import { FieldWarning, LocationReferenceInput } from "./location-reference-input"
import type { FieldErrors, PropertyDraft } from "./types"
import { propertyCategories } from "./utils"

type PropertyFormStepProps = {
  property: PropertyDraft
  provinceQuery: string
  cityQuery: string
  pictureNames: string[]
  fieldErrors: FieldErrors
  provinces: string[]
  cities: IndonesianRegency[]
  isLoadingRegencies: boolean
  regenciesError: string
  onPropertyFieldChange: (field: keyof PropertyDraft, value: string) => void
  onProvinceQueryChange: (query: string) => void
  onProvinceSelect: (province: string) => void
  onCityQueryChange: (query: string) => void
  onCitySelect: (city: string) => void
  onRetryRegencies: () => void
  onPictureNamesChange: (names: string[]) => void
}

export function PropertyFormStep({
  property,
  provinceQuery,
  cityQuery,
  pictureNames,
  fieldErrors,
  provinces,
  cities,
  isLoadingRegencies,
  regenciesError,
  onPropertyFieldChange,
  onProvinceQueryChange,
  onProvinceSelect,
  onCityQueryChange,
  onCitySelect,
  onRetryRegencies,
  onPictureNamesChange,
}: PropertyFormStepProps) {
  return (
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
            onChange={(event) => onPropertyFieldChange("name", event.target.value)}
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
            onChange={(event) => onPropertyFieldChange("category", event.target.value)}
            aria-invalid={Boolean(fieldErrors.category)}
            aria-describedby={fieldErrors.category ? "property-category-error" : undefined}
            className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
          >
            {propertyCategories.map((category) => (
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
            onChange={onProvinceQueryChange}
            onSelect={onProvinceSelect}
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
            onChange={onCityQueryChange}
            onSelect={onCitySelect}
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
              onClick={onRetryRegencies}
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
            onChange={(event) => onPropertyFieldChange("description", event.target.value)}
            placeholder="Describe the property, its location, and what makes it special."
            aria-invalid={Boolean(fieldErrors.description)}
            aria-describedby={fieldErrors.description ? "property-description-error" : undefined}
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
              onPictureNamesChange(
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
  )
}
