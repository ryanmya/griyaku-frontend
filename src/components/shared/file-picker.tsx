import { useEffect, useId, useState, type DragEvent } from "react"
import { Cancel01Icon, CloudUploadIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type Props = {
  value: File | null
  onChange: (file: File | null) => void
  /** MIME types, e.g. ["image/jpeg", "image/png"]. */
  accept?: string[]
  /** Max size in bytes. */
  maxSize?: number
  /** Helper text under the title, e.g. "JPG atau PNG, maks. 1MB". */
  hint?: string
  disabled?: boolean
  className?: string
}

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.round(bytes / 1024)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function FilePicker({
  value,
  onChange,
  accept,
  maxSize,
  hint,
  disabled,
  className,
}: Props) {
  const inputId = useId()
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  // Object URL for image preview; revoked when the file changes to avoid leaks.
  useEffect(() => {
    if (!value || !value.type.startsWith("image/")) {
      setPreviewUrl(null)
      return
    }
    const url = URL.createObjectURL(value)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [value])

  function pick(file: File | undefined) {
    if (!file) return
    if (accept && !accept.includes(file.type)) {
      setError("Format file tidak didukung")
      return
    }
    if (maxSize && file.size > maxSize) {
      setError(`Ukuran file maksimal ${formatBytes(maxSize)}`)
      return
    }
    setError(null)
    onChange(file)
  }

  function handleDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault()
    setDragging(false)
    if (!disabled) pick(e.dataTransfer.files[0])
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {value ? (
        <div className="flex items-center gap-4 rounded-2xl border-2 border-border bg-card p-3">
          {previewUrl ? (
            <img src={previewUrl} alt="" className="size-16 shrink-0 rounded-xl object-cover" />
          ) : (
            <div className="size-16 shrink-0 rounded-xl bg-muted" />
          )}
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-semibold">{value.name}</span>
            <span className="text-sm text-muted-foreground">{formatBytes(value.size)}</span>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            aria-label="Hapus file"
            disabled={disabled}
            onClick={() => onChange(null)}
          >
            <HugeiconsIcon icon={Cancel01Icon} />
          </Button>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          onDragOver={(e) => {
            e.preventDefault()
            if (!disabled) setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-border p-6 text-center transition-colors",
            "hover:border-primary/50 hover:bg-primary/5",
            "has-focus-visible:ring-2 has-focus-visible:ring-ring/30",
            dragging && "border-primary bg-primary/10",
            disabled && "pointer-events-none opacity-50",
          )}
        >
          <HugeiconsIcon icon={CloudUploadIcon} className="size-8 text-primary" />
          <span className="font-semibold">
            <span className="lg:hidden">Ketuk untuk pilih file</span>
            <span className="hidden lg:inline">Klik atau seret file ke sini</span>
          </span>
          {hint && <span className="text-sm text-muted-foreground">{hint}</span>}
          <input
            id={inputId}
            type="file"
            accept={accept?.join(",")}
            disabled={disabled}
            className="sr-only"
            onChange={(e) => {
              pick(e.target.files?.[0])
              e.target.value = "" // allow re-picking the same file
            }}
          />
        </label>
      )}
      {error && <span className="text-sm text-destructive">{error}</span>}
    </div>
  )
}
