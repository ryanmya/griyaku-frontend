import { Button } from "@/components/ui/button"
import { toNumberWithThousandsSeparator } from "@/lib/currency"
import type { HostPropertyDetails } from "../../../api/properties"
import type { PropertyDetailsEditor } from "../../../hooks/use-property-details-editor"
import { AddRoomDialog } from "./add-room-dialog"
import { DeleteRoomDialog } from "./delete-room-dialog"
import { DeleteRoomPictureDialog } from "./delete-room-picture-dialog"
import { RoomManager } from "./room-manager"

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
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold">
              {property.rooms.length}
            </span>
            <Button type="button" size="sm" onClick={editor.openAddRoomDialog}>
              Add room
            </Button>
          </div>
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
      <AddRoomDialog editor={editor} />
      <DeleteRoomDialog editor={editor} />
      <DeleteRoomPictureDialog editor={editor} />
    </div>
  )
}
