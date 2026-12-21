import { Link } from "react-router"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm, useWatch } from "react-hook-form"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { paths } from "@/lib/paths"
import { formatCurrency, toDateKey } from "./utils"
import type { HostHomeManagementProps } from "./host-home-management"
import { seasonalRateSchema, type SeasonalRateValues } from "../../schemas"

export function AvailabilityTab(props: HostHomeManagementProps) {
  const {
    selectedAvailabilityProperty,
    selectedAvailabilityRoom,
    properties,
    setAvailabilityPropertyId,
    setAvailabilityRoomId,
    calendarMonth,
    setCalendarMonth,
    calendarCells,
    unavailableDates,
    toggleUnavailableDate,
    savePeakRate,
    visiblePeakRates,
    setPeakRates,
    setActiveTab,
  } = props
  const rateForm = useForm<SeasonalRateValues>({
    resolver: zodResolver(seasonalRateSchema),
    defaultValues: {
      name: "",
      startDate: "",
      endDate: "",
      adjustment: "percentage",
      value: "",
    },
  })
  const rateAdjustment = useWatch({ control: rateForm.control, name: "adjustment" })

  return (
    <section className="mt-6">
      {selectedAvailabilityProperty ? (
        <>
          <div className="flex flex-wrap gap-3 rounded-2xl border border-border bg-card p-4">
            <label className="grid min-w-52 flex-1 gap-1.5 text-xs font-semibold text-muted-foreground">
              Property
              <select
                value={selectedAvailabilityProperty.id}
                onChange={(event) => {
                  const nextProperty = properties.find(
                    (property) => property.id === event.target.value,
                  )
                  setAvailabilityPropertyId(event.target.value)
                  setAvailabilityRoomId(nextProperty?.rooms[0]?.id ?? "")
                }}
                className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground"
              >
                {properties.map((property) => (
                  <option key={property.id} value={property.id}>
                    {property.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid min-w-52 flex-1 gap-1.5 text-xs font-semibold text-muted-foreground">
              Room type
              <select
                value={selectedAvailabilityRoom?.id ?? ""}
                onChange={(event) => setAvailabilityRoomId(event.target.value)}
                disabled={selectedAvailabilityProperty.rooms.length === 0}
                className="h-10 rounded-xl border border-input bg-background px-3 text-sm font-normal text-foreground disabled:opacity-50"
              >
                {selectedAvailabilityProperty.rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {selectedAvailabilityRoom ? (
            <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(340px,0.9fr)]">
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold">Room availability</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Select a date to toggle it between available and unavailable.
                    </p>
                  </div>
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-success" /> Available
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2 rounded-full bg-destructive" /> Unavailable
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <h3 className="font-semibold">
                    {calendarMonth.toLocaleDateString("en-US", {
                      month: "long",
                      year: "numeric",
                    })}
                  </h3>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      aria-label="Previous month"
                      onClick={() =>
                        setCalendarMonth(
                          (current) => new Date(current.getFullYear(), current.getMonth() - 1, 1),
                        )
                      }
                      className="grid size-9 place-items-center rounded-full border border-border hover:bg-muted"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      aria-label="Next month"
                      onClick={() =>
                        setCalendarMonth(
                          (current) => new Date(current.getFullYear(), current.getMonth() + 1, 1),
                        )
                      }
                      className="grid size-9 place-items-center rounded-full border border-border hover:bg-muted"
                    >
                      ›
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                    <span key={day} className="py-2 font-semibold text-muted-foreground">
                      {day}
                    </span>
                  ))}
                  {calendarCells.map((day, index) => {
                    if (day === null) {
                      return <span key={`empty-${index}`} />
                    }
                    const date = new Date(
                      calendarMonth.getFullYear(),
                      calendarMonth.getMonth(),
                      day,
                    )
                    const dateId = `${selectedAvailabilityRoom.id}:${toDateKey(date)}`
                    const isUnavailable = unavailableDates.includes(dateId)
                    return (
                      <button
                        key={dateId}
                        type="button"
                        aria-label={`${date.toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                        })}: ${isUnavailable ? "unavailable" : "available"}`}
                        aria-pressed={isUnavailable}
                        onClick={() => toggleUnavailableDate(toDateKey(date))}
                        className={`grid aspect-square min-h-10 place-items-center rounded-xl border text-sm transition-colors ${
                          isUnavailable
                            ? "border-destructive/25 bg-destructive/5 text-destructive"
                            : "border-transparent bg-background text-foreground hover:border-primary/30 hover:bg-primary/5"
                        }`}
                      >
                        {day}
                      </button>
                    )
                  })}
                </div>
                <p className="mt-4 text-xs leading-5 text-muted-foreground">
                  Calendar changes are temporary in this design preview and are not saved to a
                  server.
                </p>
              </section>

              <div className="space-y-5">
                <Form {...rateForm}>
                  <form
                    noValidate
                    className="rounded-2xl border border-border bg-card p-5 sm:p-6"
                    onSubmit={rateForm.handleSubmit((values) => {
                      const error = savePeakRate(values)
                      if (error) rateForm.setError("root.server", { message: error })
                      else
                        rateForm.reset({
                          name: "",
                          startDate: "",
                          endDate: "",
                          adjustment: "percentage",
                          value: "",
                        })
                    })}
                  >
                    <div>
                      <h2 className="text-lg font-bold">Peak season pricing</h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Set a higher rate for holidays, long weekends, or selected dates.
                      </p>
                    </div>
                    <FormField
                      control={rateForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem className="mt-4">
                          <FormLabel>Rate name</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="e.g. Year-end holiday"
                              className="h-10 rounded-xl bg-background px-3 text-sm"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <FormField
                        control={rateForm.control}
                        name="startDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Start date</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="date"
                                className="h-10 min-w-0 rounded-xl px-2 text-xs"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={rateForm.control}
                        name="endDate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>End date</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="date"
                                className="h-10 min-w-0 rounded-xl px-2 text-xs"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <FormField
                        control={rateForm.control}
                        name="adjustment"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Increase by</FormLabel>
                            <FormControl>
                              <select
                                {...field}
                                className="h-10 rounded-xl border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30"
                              >
                                <option value="percentage">Percentage</option>
                                <option value="amount">Fixed amount</option>
                              </select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={rateForm.control}
                        name="value"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>
                              {rateAdjustment === "percentage" ? "Percent" : "Amount (IDR)"}
                            </FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="number"
                                min="1"
                                placeholder={rateAdjustment === "percentage" ? "15" : "100000"}
                                className="h-10 min-w-0 rounded-xl bg-background px-3 text-sm"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    {rateForm.formState.errors.root?.server?.message && (
                      <p role="alert" className="mt-3 text-sm text-destructive">
                        {rateForm.formState.errors.root.server.message}
                      </p>
                    )}
                    <button
                      type="submit"
                      className="mt-4 h-10 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
                    >
                      Add seasonal rate
                    </button>
                  </form>
                </Form>

                <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold">Rate rules</h2>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Base price: {formatCurrency(selectedAvailabilityRoom.price)} / night
                      </p>
                    </div>
                    <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold">
                      {visiblePeakRates.length} active
                    </span>
                  </div>
                  <div className="mt-4 space-y-3">
                    {visiblePeakRates.map((rate) => (
                      <div
                        key={rate.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-border p-3"
                      >
                        <div>
                          <p className="font-semibold">{rate.name}</p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {rate.startDate} – {rate.endDate}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-primary">
                            +
                            {rate.adjustment === "percentage"
                              ? `${rate.value}%`
                              : formatCurrency(rate.value)}
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              setPeakRates((current) =>
                                current.filter((item) => item.id !== rate.id),
                              )
                            }
                            className="mt-1 text-xs font-medium text-destructive hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                    {visiblePeakRates.length === 0 && (
                      <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                        No seasonal rates yet. Add one above.
                      </p>
                    )}
                  </div>
                </section>
              </div>
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-dashed border-border px-6 py-10 text-center">
              <p className="font-semibold">Add a room to manage availability</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Room calendars and seasonal rates are managed separately for each room type.
              </p>
              <button
                type="button"
                onClick={() => setActiveTab("properties")}
                className="mt-4 h-10 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Go to properties
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-2xl border border-dashed border-border px-6 py-12 text-center">
          <p className="font-semibold">Add a property to get started</p>
          <Link
            to={paths.hostAddProperty}
            className="mt-4 inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
          >
            Add property
          </Link>
        </div>
      )}
    </section>
  )
}
