import type { Dispatch, FormEvent, SetStateAction } from "react"
import { FieldErrorMessage } from "@/components/feedback/field-error-message"
import type { FieldErrors, PropertyForm } from "./types"

type PropertyEditModalProps = {
  editingPropertyId: string | null
  propertyForm: PropertyForm
  setPropertyForm: Dispatch<SetStateAction<PropertyForm>>
  propertyFormErrors: FieldErrors
  categories: string[]
  updatePropertyFormField: (field: keyof PropertyForm, value: string) => void
  saveProperty: (event: FormEvent<HTMLFormElement>) => void
  onClose: () => void
}

export function PropertyEditModal({
  editingPropertyId,
  propertyForm,
  setPropertyForm,
  propertyFormErrors,
  categories,
  updatePropertyFormField,
  saveProperty,
  onClose,
}: PropertyEditModalProps) {
  return (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose()
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="property-form-title"
            className="max-h-[90svh] w-full max-w-xl overflow-y-auto rounded-3xl border border-border bg-background p-6 shadow-xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Property details</p>
                <h2 id="property-form-title" className="mt-1 text-2xl font-bold">
                  {editingPropertyId ? "Edit property" : "Add a property"}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => onClose()}
                className="grid size-9 place-items-center rounded-full border border-border text-lg hover:bg-muted"
              >
                ×
              </button>
            </div>
            <form noValidate className="mt-6 space-y-4" onSubmit={saveProperty}>
              <label className="grid gap-1.5 text-sm font-medium">
                Property name
                <input
                  required
                  autoFocus
                  value={propertyForm.name}
                  aria-invalid={Boolean(propertyFormErrors.name)}
                  aria-describedby={
                    propertyFormErrors.name ? "property-name-error" : undefined
                  }
                  onChange={(event) => updatePropertyFormField("name", event.target.value)}
                  placeholder="e.g. The Garden House"
                  className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                />
                <FieldErrorMessage
                  id="property-name-error"
                  message={propertyFormErrors.name}
                />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-sm font-medium">
                  Category
                  <select
                    required
                    value={propertyForm.category}
                    aria-invalid={Boolean(propertyFormErrors.category)}
                    aria-describedby={
                      propertyFormErrors.category ? "property-category-error" : undefined
                    }
                    onChange={(event) =>
                      updatePropertyFormField("category", event.target.value)
                    }
                    className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                  >
                    {categories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                  <FieldErrorMessage
                    id="property-category-error"
                    message={propertyFormErrors.category}
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  City or area
                  <input
                    required
                    value={propertyForm.location}
                    aria-invalid={Boolean(propertyFormErrors.location)}
                    aria-describedby={
                      propertyFormErrors.location ? "property-location-error" : undefined
                    }
                    onChange={(event) => updatePropertyFormField("location", event.target.value)}
                    placeholder="e.g. Yogyakarta"
                    className="h-11 rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                  />
                  <FieldErrorMessage
                    id="property-location-error"
                    message={propertyFormErrors.location}
                  />
                </label>
              </div>
              <label className="grid gap-1.5 text-sm font-medium">
                Description
                <textarea
                  rows={4}
                  value={propertyForm.description}
                  onChange={(event) =>
                    setPropertyForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Tell guests what makes this property special."
                  className="resize-y rounded-xl border border-input bg-background px-3 py-2 outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                />
              </label>
              <label className="grid gap-1.5 text-sm font-medium">
                Property photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) =>
                    setPropertyForm((current) => ({
                      ...current,
                      pictureName: event.target.files?.[0]?.name ?? "",
                    }))
                  }
                  className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-muted file:px-4 file:py-2 file:text-sm file:font-semibold file:text-foreground"
                />
                <span className="text-xs font-normal text-muted-foreground">
                  {propertyForm.pictureName || "Choose an image to represent your property."}
                </span>
              </label>
              <div className="flex justify-end gap-3 border-t border-border pt-5">
                <button
                  type="button"
                  onClick={() => onClose()}
                  className="h-10 rounded-full border border-border px-5 text-sm font-semibold hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-10 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
                >
                  {editingPropertyId ? "Save property" : "Create property"}
                </button>
              </div>
            </form>
          </section>
        </div>
  )
}
