import FilePicker from "@/components/shared/file-picker"

export function PhotoUploadSlots({
  title,
  files,
  maxFiles,
  existingCount,
  onChange,
  disabled = false,
}: {
  title: string
  files: (File | null)[]
  maxFiles: number
  existingCount: number
  onChange: (index: number, file: File | null) => void
  disabled?: boolean
}) {
  const pendingCount = files.filter((file) => file !== null).length
  const availableSlots = Math.max(0, maxFiles - existingCount)
  const visibleSlotCount = Math.min(availableSlots, pendingCount + 1)

  return (
    <div className="mt-4 space-y-3">
      {visibleSlotCount > 0 ? (
        files.slice(0, visibleSlotCount).map((file, index) => (
          <div key={index}>
            <p className="mb-1.5 text-xs font-medium text-muted-foreground">
              {title} {index + 1}
            </p>
            <FilePicker
              value={file}
              onChange={(nextFile) => onChange(index, nextFile)}
              accept={["image/jpeg", "image/png"]}
              hint="JPG, JPEG, atau PNG"
              disabled={disabled}
            />
          </div>
        ))
      ) : (
        <p className="text-sm text-muted-foreground">Maximum of {maxFiles} photos reached.</p>
      )}
    </div>
  )
}
