import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
import { PhotoUploadSlots } from "../photo-upload-slots"

export function AddRoomDialog({ editor }: { editor: PropertyDetailsEditor }) {
  const { addRoomForm } = editor

  return (
    <Dialog
      open={editor.addRoomDialogOpen}
      onOpenChange={(open) => {
        if (open) editor.openAddRoomDialog()
        else editor.closeAddRoomDialog()
      }}
    >
      <DialogContent className="max-h-[90svh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add room type</DialogTitle>
          <DialogDescription>
            Add a room type to this property. Room photos are optional.
          </DialogDescription>
        </DialogHeader>
        <Form {...addRoomForm}>
          <form noValidate className="space-y-4" onSubmit={editor.submitAddRoom}>
            <FormField
              control={addRoomForm.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Room name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      disabled={addRoomForm.formState.isSubmitting}
                      className="h-11 rounded-xl bg-background px-3 text-sm"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={addRoomForm.control}
              name="basePrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price per night (IDR)</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="text"
                      inputMode="numeric"
                      disabled={addRoomForm.formState.isSubmitting}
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
              control={addRoomForm.control}
              name="capacity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Capacity</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      min="1"
                      disabled={addRoomForm.formState.isSubmitting}
                      className="h-11 rounded-xl bg-background px-3 text-sm"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={addRoomForm.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (optional)</FormLabel>
                  <FormControl>
                    <textarea
                      {...field}
                      rows={3}
                      disabled={addRoomForm.formState.isSubmitting}
                      className="w-full resize-y rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <PhotoUploadSlots
              title="Room photo"
              files={editor.addRoomPhotoFiles}
              maxFiles={5}
              existingCount={0}
              disabled={addRoomForm.formState.isSubmitting}
              onChange={editor.setAddRoomPhotoFile}
            />
            {editor.addRoomError && (
              <p role="alert" className="text-sm text-destructive">
                {editor.addRoomError}
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={addRoomForm.formState.isSubmitting}
                onClick={editor.closeAddRoomDialog}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={addRoomForm.formState.isSubmitting}>
                {addRoomForm.formState.isSubmitting ? "Adding..." : "Add room"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
