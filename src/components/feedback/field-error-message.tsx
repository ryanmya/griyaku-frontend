export function FieldErrorMessage({ id, message }: { id: string; message?: string }) {
  if (!message) return null

  return (
    <span id={id} className="text-xs font-normal text-destructive">
      {message}
    </span>
  )
}
