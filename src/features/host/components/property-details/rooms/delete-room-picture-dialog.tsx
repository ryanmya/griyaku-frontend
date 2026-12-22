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

export function DeleteRoomPictureDialog({ editor }: { editor: PropertyDetailsEditor }) {
  return (
    <Dialog
      open={editor.pictureToDelete !== null}
      onOpenChange={(open) => {
        if (!open) editor.setPictureToDelete(null)
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove room photo?</DialogTitle>
          <DialogDescription>
            This photo will be deleted when you save the room changes.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => editor.setPictureToDelete(null)}>
            Cancel
          </Button>
          <Button type="button" variant="destructive" onClick={editor.confirmDeleteRoomPicture}>
            Remove photo
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
