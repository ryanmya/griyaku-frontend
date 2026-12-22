import { Button } from "@/components/ui/button"
import type { HostPropertyDetails } from "../../api/properties"
import type { PropertyDetailsEditor } from "../../hooks/use-property-details-editor"
import { PhotoUploadSlots } from "./photo-upload-slots"

export function PropertyPhotosSection({
  property,
  editor,
}: {
  property: HostPropertyDetails
  editor: PropertyDetailsEditor
}) {
  return (
    <>
      <section className="mt-6">
        <div className="relative h-64 overflow-hidden rounded-3xl bg-gradient-to-br from-primary/20 via-amber-50 to-muted sm:h-[400px]">
          {editor.activePicture ? (
            <img
              src={editor.activePicture.pictureUrl}
              alt={`${property.name} photo ${editor.activePictureIndex + 1}`}
              className="size-full object-cover"
            />
          ) : (
            <div className="grid size-full place-items-center text-sm text-muted-foreground">
              No property photos
            </div>
          )}
          {editor.propertyPictures.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous property photo"
                onClick={() =>
                  editor.setActivePictureIndex(
                    (index) =>
                      (index - 1 + editor.propertyPictures.length) % editor.propertyPictures.length,
                  )
                }
                className="absolute top-1/2 left-4 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-background/90 text-2xl shadow transition-colors hover:bg-background"
              >
                <span aria-hidden="true">‹</span>
              </button>
              <button
                type="button"
                aria-label="Next property photo"
                onClick={() =>
                  editor.setActivePictureIndex(
                    (index) => (index + 1) % editor.propertyPictures.length,
                  )
                }
                className="absolute top-1/2 right-4 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-background/90 text-2xl shadow transition-colors hover:bg-background"
              >
                <span aria-hidden="true">›</span>
              </button>
            </>
          )}
          {editor.activePicture && (
            <span
              aria-live="polite"
              className="absolute bottom-4 left-4 rounded-full bg-background/90 px-3 py-1 text-xs font-semibold"
            >
              Photo {editor.activePictureIndex + 1} of {editor.propertyPictures.length}
            </span>
          )}
          {editor.activePicture && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={editor.removeActivePropertyPicture}
              disabled={editor.isSavingProperty}
              className="absolute top-4 right-4 border-destructive/30 bg-white text-destructive shadow-md hover:bg-white/90 hover:text-destructive"
            >
              Remove photo
            </Button>
          )}
        </div>
      </section>

      <section className="mt-4 rounded-3xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-lg font-bold">Property photos</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Remove the selected photo above or add up to{" "}
          {Math.max(0, 3 - editor.propertyPictures.length)} more.
        </p>
        <PhotoUploadSlots
          title="Add property photo"
          files={editor.newPropertyPhotoFiles}
          maxFiles={3}
          existingCount={editor.propertyPictures.length}
          disabled={editor.isSavingProperty}
          onChange={(index, file) =>
            editor.setNewPropertyPhotoFiles((current) =>
              current.map((item, slot) => (slot === index ? file : item)),
            )
          }
        />
      </section>
    </>
  )
}
