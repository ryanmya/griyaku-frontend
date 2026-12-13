import { useState } from "react"

export function FieldWarning({ id, message }: { id: string; message?: string }) {
  if (!message) return null

  return (
    <span id={id} className="text-xs font-normal text-destructive">
      {message}
    </span>
  )
}

export function LocationReferenceInput({
  id,
  value,
  options,
  placeholder,
  disabled,
  error,
  errorId,
  onChange,
  onSelect,
}: {
  id: string
  value: string
  options: string[]
  placeholder: string
  disabled: boolean
  error?: string
  errorId: string
  onChange: (value: string) => void
  onSelect: (value: string) => void
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const normalizedValue = value.trim().toLocaleLowerCase()
  const suggestions = normalizedValue
    ? options
        .filter((option) => option.toLocaleLowerCase().includes(normalizedValue))
        .slice(0, 8)
    : []
  const listboxId = `${id}-suggestions`

  const selectSuggestion = (suggestion: string) => {
    onSelect(suggestion)
    setIsOpen(false)
    setActiveIndex(-1)
  }

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={isOpen && !disabled && Boolean(value.trim())}
        aria-controls={isOpen ? listboxId : undefined}
        aria-activedescendant={
          isOpen && activeIndex >= 0 && suggestions[activeIndex]
            ? `${listboxId}-option-${activeIndex}`
            : undefined
        }
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        autoComplete="off"
        disabled={disabled}
        value={value}
        placeholder={placeholder}
        onFocus={() => {
          if (value.trim()) setIsOpen(true)
        }}
        onBlur={() => setIsOpen(false)}
        onChange={(event) => {
          onChange(event.target.value)
          setActiveIndex(-1)
          setIsOpen(Boolean(event.target.value.trim()))
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && suggestions.length > 0) {
            event.preventDefault()
            setIsOpen(true)
            setActiveIndex((current) =>
              current < 0 || current === suggestions.length - 1 ? 0 : current + 1,
            )
          } else if (event.key === "ArrowUp" && suggestions.length > 0) {
            event.preventDefault()
            setIsOpen(true)
            setActiveIndex((current) =>
              current <= 0 ? suggestions.length - 1 : current - 1,
            )
          } else if (event.key === "Enter" && isOpen && suggestions.length > 0) {
            event.preventDefault()
            const suggestion = suggestions[activeIndex] ?? suggestions[0]
            if (suggestion) selectSuggestion(suggestion)
          } else if (event.key === "Escape") {
            setIsOpen(false)
          }
        }}
        className="h-11 w-full rounded-xl border border-input bg-background px-3 font-normal outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-70 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
      />
      {isOpen && !disabled && value.trim() && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-xl border border-border bg-card p-1 shadow-lg"
        >
          {suggestions.length > 0 ? (
            suggestions.map((suggestion, index) => (
              <button
                key={suggestion}
                id={`${listboxId}-option-${index}`}
                type="button"
                role="option"
                aria-selected={activeIndex === index}
                onPointerDown={(event) => event.preventDefault()}
                onClick={() => selectSuggestion(suggestion)}
                className={`w-full rounded-lg px-3 py-2 text-left text-sm ${
                  activeIndex === index ? "bg-muted" : "hover:bg-muted"
                }`}
              >
                {suggestion}
              </button>
            ))
          ) : (
            <p role="status" className="px-3 py-2 text-sm text-muted-foreground">
              No matching locations found.
            </p>
          )}
        </div>
      )}
    </div>
  )
}
