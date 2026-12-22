import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { toNumberWithThousandsSeparator } from "@/lib/currency"
import type { PropertyDetailsEditor } from "../../../hooks/use-property-details-editor"

export function RoomEditForm({ editor }: { editor: PropertyDetailsEditor }) {
  const { roomForm } = editor
  const isSaving = roomForm.formState.isSubmitting

  return (
    <Form {...roomForm}>
      <form
        noValidate
        className="space-y-4"
        onSubmit={editor.saveRoomChanges}
        onChange={editor.clearRoomSaveFeedback}
      >
        <FormField
          control={roomForm.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Room name</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  maxLength={255}
                  disabled={isSaving}
                  className="h-11 rounded-xl bg-background px-3 text-sm"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={roomForm.control}
          name="basePrice"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Price per night (IDR)</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="text"
                  inputMode="numeric"
                  disabled={isSaving}
                  value={field.value ? toNumberWithThousandsSeparator(Number(field.value)) : ""}
                  onChange={(event) => field.onChange(event.target.value.replace(/\D/g, ""))}
                  className="h-11 rounded-xl bg-background px-3 text-sm"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={roomForm.control}
          name="capacity"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Capacity</FormLabel>
              <FormControl>
                <Input
                  {...field}
                  type="number"
                  min="1"
                  disabled={isSaving}
                  className="h-11 rounded-xl bg-background px-3 text-sm"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={roomForm.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <textarea
                  {...field}
                  rows={3}
                  disabled={isSaving}
                  className="w-full resize-y rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {editor.roomSaveError && (
          <p role="alert" className="text-sm text-destructive">
            {editor.roomSaveError}
          </p>
        )}
        {editor.roomSaveSuccess && (
          <p role="status" className="text-sm text-green-700">
            Room changes saved.
          </p>
        )}
        <Button type="submit" disabled={isSaving} className="w-full">
          {isSaving ? "Saving..." : "Save room changes"}
        </Button>
      </form>
    </Form>
  )
}
