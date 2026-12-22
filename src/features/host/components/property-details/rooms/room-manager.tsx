import { Button } from "@/components/ui/button"
import type { HostPropertyDetails } from "../../../api/properties"
import type { PropertyDetailsEditor } from "../../../hooks/use-property-details-editor"
import { PhotoUploadSlots } from "../photo-upload-slots"
import { RoomEditForm } from "./room-edit-form"

export function RoomManager({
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
                  disabled={editor.roomForm.formState.isSubmitting}
                  onClick={editor.requestRemoveActiveRoomPicture}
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
            disabled={editor.roomForm.formState.isSubmitting}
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
