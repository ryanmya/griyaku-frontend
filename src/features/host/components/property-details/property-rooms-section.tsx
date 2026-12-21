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
import type { HostPropertyDetails } from "../../api/properties"
import { PhotoUploadSlots } from "./photo-upload-slots"
import type { PropertyDetailsEditor } from "../../hooks/use-property-details-editor"

export function PropertyRoomsSection({
  property,
  editor,
}: {
  property: HostPropertyDetails
  editor: PropertyDetailsEditor
}) {
  return (
    <div className="space-y-5">
      <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">Room types</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Room information for this property.
            </p>
          </div>
          <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold">
            {property.rooms.length}
          </span>
        </div>
        {property.rooms.length > 0 ? (
          <div className="mt-4 space-y-3">
            {property.rooms.map((room) => {
              const roomPicture = room.pictures.find(
                (picture) => !(editor.removedRoomPictureIds[room.id] ?? []).includes(picture.id),
              )

              return (
                <div
                  key={room.id}
                  className={`flex w-full flex-wrap items-center gap-3 rounded-2xl border p-3 transition-colors ${
                    editor.selectedRoomId === room.id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-background"
                  }`}
                >
                  {roomPicture ? (
                    <img
                      src={roomPicture.pictureUrl}
                      alt=""
                      className="size-16 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-muted text-xs text-muted-foreground">
                      No photo
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{room.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">Capacity {room.capacity}</p>
                    <p className="mt-2 text-sm font-semibold">
                      {toNumberWithThousandsSeparator(room.basePrice)}
                      <span className="font-normal text-muted-foreground"> / night</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => editor.toggleRoomManager(room)}
                      aria-expanded={editor.selectedRoomId === room.id}
                      className="min-w-[78px] border-amber-600/50 bg-transparent text-amber-700 opacity-70 hover:bg-amber-500/10 hover:text-amber-800"
                    >
                      {editor.selectedRoomId === room.id ? "Close" : "Manage"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => editor.setRoomToDelete(room)}
                      className="min-w-[78px] border-destructive/50 bg-transparent text-destructive opacity-70 hover:bg-destructive/5 hover:text-destructive"
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          <p className="mt-4 rounded-xl bg-muted p-4 text-sm text-muted-foreground">
            No room types are listed for this property.
          </p>
        )}
      </section>

      {editor.selectedRoom && <RoomManager editor={editor} room={editor.selectedRoom} />}
      <DeleteRoomDialog editor={editor} />
    </div>
  )
}

function RoomManager({
  editor,
  room,
}: {
  editor: PropertyDetailsEditor
  room: HostPropertyDetails["rooms"][number]
}) {
  const roomPhotos = editor.visibleSelectedRoomPictures

  return (
    <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-5">
        <p className="text-xs font-semibold tracking-wide text-primary uppercase">
          Room management
        </p>
        <h2 className="mt-1 text-lg font-bold">{room.name}</h2>
      </div>
      <div className="grid gap-6 md:grid-cols-2 md:items-start">
        <div>
          <div className="relative h-56 overflow-hidden rounded-2xl bg-muted">
            {editor.activeRoomPicture ? (
              <img
                src={editor.activeRoomPicture.pictureUrl}
                alt={`${room.name} room`}
                className="size-full object-cover"
              />
            ) : (
              <div className="grid size-full place-items-center text-sm text-muted-foreground">
                No room photos
              </div>
            )}
            {roomPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous room photo"
                  onClick={() =>
                    editor.setActiveRoomPictureIndex(
                      (index) => (index - 1 + roomPhotos.length) % roomPhotos.length,
                    )
                  }
                  className="absolute top-1/2 left-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-background/90 text-2xl shadow hover:bg-background"
                >
                  <span aria-hidden="true">‹</span>
                </button>
                <button
                  type="button"
                  aria-label="Next room photo"
                  onClick={() =>
                    editor.setActiveRoomPictureIndex((index) => (index + 1) % roomPhotos.length)
                  }
                  className="absolute top-1/2 right-3 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-background/90 text-2xl shadow hover:bg-background"
                >
                  <span aria-hidden="true">›</span>
                </button>
              </>
            )}
            {editor.activeRoomPicture && (
              <>
                <span className="absolute bottom-3 left-3 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold">
                  Photo {editor.activeRoomPictureIndex + 1} of {roomPhotos.length}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={editor.removeActiveRoomPicture}
                  className="absolute top-3 right-3 border-destructive/30 bg-white text-destructive shadow-md hover:bg-white/90 hover:text-destructive"
                >
                  Remove photo
                </Button>
              </>
            )}
          </div>
          <PhotoUploadSlots
            title="Add room photo"
            files={editor.newRoomPhotoFiles[room.id] ?? [null, null, null, null, null]}
            maxFiles={5}
            existingCount={roomPhotos.length}
            onChange={(index, file) =>
              editor.setNewRoomPhotoFiles((current) => {
                const files = current[room.id] ?? [null, null, null, null, null]
                return {
                  ...current,
                  [room.id]: files.map((item, slot) => (slot === index ? file : item)),
                }
              })
            }
          />
        </div>
        <RoomEditForm editor={editor} />
      </div>
    </section>
  )
}

function RoomEditForm({ editor }: { editor: PropertyDetailsEditor }) {
  const { roomForm } = editor

  return (
    <Form {...roomForm}>
      <form noValidate className="space-y-4" onSubmit={(event) => event.preventDefault()}>
        <FormField
          control={roomForm.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Room name</FormLabel>
              <FormControl>
                <Input {...field} className="h-11 rounded-xl bg-background px-3 text-sm" />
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
                  className="w-full resize-y rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <p className="text-xs leading-5 text-muted-foreground">
          Room updates and photo changes cannot be saved until the update API is confirmed.
        </p>
        <Button type="submit" disabled className="w-full">
          Save room changes
        </Button>
      </form>
    </Form>
  )
}

function DeleteRoomDialog({ editor }: { editor: PropertyDetailsEditor }) {
  return (
    <Dialog
      open={editor.roomToDelete !== null}
      onOpenChange={(open) => {
        if (!open) editor.setRoomToDelete(null)
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete room type?</DialogTitle>
          <DialogDescription>
            "{editor.roomToDelete?.name}" will be removed from this editor. Backend deletion is not
            connected yet, so this change will not persist after leaving the page.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => editor.setRoomToDelete(null)}>
            Cancel
          </Button>
          <Button type="button" variant="destructive" onClick={editor.confirmDeleteRoom}>
            Delete room
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
