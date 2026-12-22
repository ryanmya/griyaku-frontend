import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { PropertyDetailsEditor } from "../../../hooks/use-property-details-editor"

export function DeleteRoomDialog({ editor }: { editor: PropertyDetailsEditor }) {
  return (
    <Dialog
      open={editor.roomToDelete !== null}
      onOpenChange={(open) => {
        if (!open && !editor.isDeletingRoom) editor.setRoomToDelete(null)
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete room type?</DialogTitle>
          <DialogDescription>
            "{editor.roomToDelete?.name}" will be permanently deleted from this property.
          </DialogDescription>
        </DialogHeader>
        {editor.deleteRoomError && (
          <p role="alert" className="text-sm text-destructive">
            {editor.deleteRoomError}
          </p>
        )}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={editor.isDeletingRoom}
            onClick={() => editor.setRoomToDelete(null)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={editor.isDeletingRoom}
            onClick={editor.confirmDeleteRoom}
          >
            {editor.isDeletingRoom ? "Deleting..." : "Delete room"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
