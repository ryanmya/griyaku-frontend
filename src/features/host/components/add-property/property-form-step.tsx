import { useFormContext, useWatch } from "react-hook-form"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import type { UserPropertyCategory } from "../../api/categories"
import type { IndonesianRegency } from "@/lib/external-api/indonesian-regencies"
import type { AddPropertyValues } from "../../schemas"
import { LocationReferenceInput } from "./location-reference-input"

type PropertyFormStepProps = {
  categories: UserPropertyCategory[]
  isLoadingCategories: boolean
  categoriesError: string
  onRetryCategories: () => void
  provinceQuery: string
  cityQuery: string
  provinces: string[]
  cities: IndonesianRegency[]
  isLoadingRegencies: boolean
  regenciesError: string
  onProvinceQueryChange: (query: string) => void
  onProvinceSelect: (province: string) => void
  onCityQueryChange: (query: string) => void
  onCitySelect: (city: string) => void
  onRetryRegencies: () => void
}

export function PropertyFormStep({
  categories,
  isLoadingCategories,
  categoriesError,
  onRetryCategories,
  provinceQuery,
  cityQuery,
  provinces,
  cities,
  isLoadingRegencies,
  regenciesError,
  onProvinceQueryChange,
  onProvinceSelect,
  onCityQueryChange,
  onCitySelect,
  onRetryRegencies,
}: PropertyFormStepProps) {
  const { control, formState } = useFormContext<AddPropertyValues>()
  const province = useWatch({ control, name: "province" })

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
      <div className="mb-5">
        <h2 className="text-lg font-bold">Property</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Tell guests about your property and where it is located.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          control={control}
          name="name"
          render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>Property name</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  autoFocus
                  placeholder="e.g. The Garden House"
                  className="h-11 rounded-xl bg-background px-3 text-sm"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="category"
          render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>Category</FormLabel>
              <FormControl>
                <select
                  {...field}
                  value={field.value ?? ""}
                  disabled={
                    isLoadingCategories || Boolean(categoriesError) || categories.length === 0
                  }
                  className="h-11 rounded-xl border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                >
                  <option value="">
                    {isLoadingCategories ? "Loading categories..." : "Select a category"}
                  </option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name} - {category.categoryType}
                    </option>
                  ))}
                </select>
              </FormControl>
              {categoriesError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center gap-3 text-sm text-destructive"
                >
                  <span>{categoriesError}</span>
                  <button
                    type="button"
                    onClick={onRetryCategories}
                    className="font-semibold underline underline-offset-2"
                  >
                    Retry
                  </button>
                </div>
              )}
              {!isLoadingCategories && !categoriesError && categories.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  Create a property category before adding a property.
                </p>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="address"
          render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>Address</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  placeholder="Street address, building, or area"
                  className="h-11 rounded-xl bg-background px-3 text-sm"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="province"
          render={({ field }) => (
            <FormItem>
              <FormLabel htmlFor="property-province">Province</FormLabel>
              <LocationReferenceInput
                id="property-province"
                value={provinceQuery}
                options={provinces}
                placeholder="Type a province name"
                disabled={isLoadingRegencies || Boolean(regenciesError)}
                error={Boolean(formState.errors.province)}
                errorId="property-province-error"
                inputRef={field.ref}
                onBlur={field.onBlur}
                onChange={(query) => {
                  field.onChange("")
                  onProvinceQueryChange(query)
                }}
                onSelect={(value) => {
                  field.onChange(value)
                  onProvinceSelect(value)
                }}
              />
              <FormMessage id="property-province-error" />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="city"
          render={({ field }) => (
            <FormItem>
              <FormLabel htmlFor="property-city">City</FormLabel>
              <LocationReferenceInput
                id="property-city"
                value={cityQuery}
                options={cities.map((city) => city.name_en)}
                placeholder={province ? "Type a city name" : "Type a province first"}
                disabled={!province || isLoadingRegencies || Boolean(regenciesError)}
                error={Boolean(formState.errors.city)}
                errorId="property-city-error"
                inputRef={field.ref}
                onBlur={field.onBlur}
                onChange={(query) => {
                  field.onChange("")
                  onCityQueryChange(query)
                }}
                onSelect={(value) => {
                  field.onChange(value)
                  onCitySelect(value)
                }}
              />
              <FormMessage id="property-city-error" />
            </FormItem>
          )}
        />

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

        <FormField
          control={control}
          name="description"
          render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>Description</FormLabel>
              <FormControl>
                <textarea
                  {...field}
                  rows={4}
                  placeholder="Describe the property, its location, and what makes it special."
                  className="resize-y rounded-xl border border-input bg-background px-3 py-2 text-sm font-normal outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="pictureFiles"
          render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel>Property pictures (max 3)</FormLabel>
              <FormControl>
                <Input
                  type="file"
                  accept="image/*"
                  multiple
                  onBlur={field.onBlur}
                  onChange={(event) => field.onChange(Array.from(event.currentTarget.files ?? []))}
                  className="h-auto min-h-11 rounded-xl bg-background px-3 py-1.5"
                />
              </FormControl>
              <p className="text-xs font-normal text-muted-foreground">
                {field.value.length > 0
                  ? `${field.value.length} of 3 pictures selected`
                  : "Select up to 3 images."}
              </p>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>
    </section>
  )
}
