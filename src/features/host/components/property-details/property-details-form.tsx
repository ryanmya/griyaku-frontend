import { Button } from "@/components/ui/button"
import { FeedbackMessage } from "@/components/feedback/feedback-message"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import type { PropertyDetailsEditor } from "../../hooks/use-property-details-editor"
import { LocationReferenceInput } from "../add-property/location-reference-input"

export function PropertyDetailsForm({ editor }: { editor: PropertyDetailsEditor }) {
  const { form, categoryData, locationData, isSavingProperty } = editor

  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-7">
      <div className="mb-6">
        <h2 className="text-xl font-bold">Property details</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Keep your listing information accurate and up to date.
        </p>
      </div>

      <Form {...form}>
        <form
          noValidate
          className="space-y-5"
          onSubmit={editor.savePropertyChanges}
          onChange={editor.clearPropertySaveFeedback}
        >
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Property name</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="Property name"
                    disabled={isSavingProperty}
                    className="h-11 rounded-xl bg-background px-3 text-sm"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="categoryId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category type</FormLabel>
                <FormControl>
                  <select
                    {...field}
                    value={field.value ?? ""}
                    disabled={
                      categoryData.isLoadingCategories ||
                      Boolean(categoryData.categoryLoadError) ||
                      categoryData.categories.length === 0 ||
                      isSavingProperty
                    }
                    className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-80 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                  >
                    <option value="">
                      {categoryData.isLoadingCategories
                        ? "Loading categories..."
                        : "Select a category"}
                    </option>
                    {categoryData.categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name} - {category.categoryType}
                      </option>
                    ))}
                  </select>
                </FormControl>
                {categoryData.categoryLoadError && (
                  <div
                    role="alert"
                    className="flex flex-wrap items-center gap-3 text-sm text-destructive"
                  >
                    <span>{categoryData.categoryLoadError}</span>
                    <button
                      type="button"
                      onClick={categoryData.retry}
                      className="font-semibold underline underline-offset-2"
                    >
                      Retry
                    </button>
                  </div>
                )}
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <textarea
                    {...field}
                    rows={4}
                    placeholder="Describe what makes this property special."
                    disabled={isSavingProperty}
                    className="w-full resize-y rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="space-y-5">
            <FormField
              control={form.control}
              name="province"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Province</FormLabel>
                  <FormControl>
                    <LocationReferenceInput
                      id="property-province"
                      value={locationData.provinceQuery}
                      options={locationData.provinces}
                      placeholder="Type a province name"
                      disabled={
                        isSavingProperty ||
                        locationData.isLoadingRegencies ||
                        Boolean(locationData.regenciesError)
                      }
                      error={Boolean(form.formState.errors.province)}
                      errorId="property-province-error"
                      inputRef={field.ref}
                      onBlur={field.onBlur}
                      onChange={(query) => {
                        field.onChange("")
                        locationData.setProvinceQuery(query)
                        locationData.setCityQuery("")
                        form.setValue("city", "")
                        form.clearErrors(["province", "city"])
                      }}
                      onSelect={(value) => {
                        field.onChange(value)
                        locationData.setProvinceQuery(value)
                        locationData.setCityQuery("")
                        form.setValue("city", "")
                        form.clearErrors(["province", "city"])
                      }}
                    />
                  </FormControl>
                  <FormMessage id="property-province-error" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>City</FormLabel>
                  <FormControl>
                    <LocationReferenceInput
                      id="property-city"
                      value={locationData.cityQuery}
                      options={locationData.cities.map((city) => city.name_en)}
                      placeholder={
                        locationData.province ? "Type a city name" : "Choose a province first"
                      }
                      disabled={
                        isSavingProperty ||
                        !locationData.province ||
                        locationData.isLoadingRegencies ||
                        Boolean(locationData.regenciesError)
                      }
                      error={Boolean(form.formState.errors.city)}
                      errorId="property-city-error"
                      inputRef={field.ref}
                      onBlur={field.onBlur}
                      onChange={(query) => {
                        field.onChange("")
                        locationData.setCityQuery(query)
                        form.clearErrors("city")
                      }}
                      onSelect={(value) => {
                        field.onChange(value)
                        locationData.setCityQuery(value)
                        form.clearErrors("city")
                      }}
                    />
                  </FormControl>
                  <FormMessage id="property-city-error" />
                </FormItem>
              )}
            />
            {locationData.isLoadingRegencies && (
              <p role="status" className="text-xs text-muted-foreground">
                Loading province and city data...
              </p>
            )}
            {locationData.regenciesError && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 text-sm text-destructive"
              >
                <span>{locationData.regenciesError}</span>
                <button
                  type="button"
                  onClick={locationData.retry}
                  className="rounded-full border border-destructive/30 px-3 py-1.5 font-semibold hover:bg-destructive/5"
                >
                  Retry
                </button>
              </div>
            )}
          </div>
          <FormField
            control={form.control}
            name="address"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Street address</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="Full property address"
                    disabled={isSavingProperty}
                    className="h-11 rounded-xl bg-background px-3 text-sm"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          {editor.propertySaveError && (
            <FeedbackMessage message={editor.propertySaveError} type="error" />
          )}
          {editor.propertySaveSuccess && (
            <FeedbackMessage message="Property changes saved." type="success" />
          )}
          <div className="flex justify-end">
            <Button type="submit" disabled={isSavingProperty}>
              {isSavingProperty ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </form>
      </Form>
    </section>
  )
}
