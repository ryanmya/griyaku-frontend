import { useFieldArray, useFormContext, useWatch } from "react-hook-form"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import type { AddPropertyValues } from "../../schemas"
import { createRoomDraft, formatPriceInput } from "./utils"

export function RoomTypeStep() {
  const { control } = useFormContext<AddPropertyValues>()
  const { fields, append, remove } = useFieldArray({
    control,
    name: "rooms",
    keyName: "fieldKey",
  })
  const rooms = useWatch({ control, name: "rooms" })

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">Room Type</h2>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Add each room type separately. A property can include multiple rooms available to rent.
          </p>
        </div>
        <button
          type="button"
          onClick={() => append(createRoomDraft())}
          className="h-9 shrink-0 rounded-full border border-border px-4 text-sm font-semibold transition-colors hover:bg-muted"
        >
          + Add room type
        </button>
      </div>

      <div className="mt-5 space-y-4">
        {fields.map((room, index) => (
          <section
            key={room.fieldKey}
            aria-labelledby={`room-title-${room.id}`}
            className="rounded-2xl border border-border bg-background p-4 sm:p-5"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">
                  ROOM {String(index + 1).padStart(2, "0")}
                </p>
                <h3 id={`room-title-${room.id}`} className="mt-1 font-bold">
                  {rooms[index]?.name || "New room type"}
                </h3>
              </div>
              {fields.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={`Remove room ${index + 1}`}
                  className="grid size-9 place-items-center rounded-full text-lg text-muted-foreground transition-colors hover:bg-destructive/5 hover:text-destructive"
                >
                  ×
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={control}
                name={`rooms.${index}.name` as const}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Room type or name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="e.g. Deluxe King"
                        className="h-11 rounded-xl bg-background px-3 text-sm"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`rooms.${index}.price` as const}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price per night (IDR)</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        inputMode="numeric"
                        onChange={(event) => field.onChange(event.target.value.replace(/\D/g, ""))}
                        value={formatPriceInput(field.value)}
                        placeholder="450.000"
                        className="h-11 rounded-xl bg-background px-3 text-sm"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`rooms.${index}.capacity` as const}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Capacity (guests)</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        min="1"
                        step="1"
                        placeholder="2"
                        className="h-11 rounded-xl bg-background px-3 text-sm"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`rooms.${index}.description` as const}
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Description (optional)</FormLabel>
                    <FormControl>
                      <textarea
                        {...field}
                        rows={3}
                        placeholder="Describe the beds, room amenities, and view."
                        className="resize-y rounded-xl border border-input bg-background px-3 py-2 text-sm font-normal outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name={`rooms.${index}.pictureFiles` as const}
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Room pictures (max 5)</FormLabel>
                    <FormControl>
                      <Input
                        type="file"
                        accept="image/*"
                        multiple
                        onBlur={field.onBlur}
                        onChange={(event) =>
                          field.onChange(Array.from(event.currentTarget.files ?? []))
                        }
                        className="h-auto min-h-11 rounded-xl bg-background px-3 py-1.5"
                      />
                    </FormControl>
                    <p className="text-xs font-normal text-muted-foreground">
                      {field.value.length > 0
                        ? `${field.value.length} of 5 pictures selected`
                        : "Select up to 5 images for this room."}
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </section>
        ))}
      </div>
    </section>
  )
}
