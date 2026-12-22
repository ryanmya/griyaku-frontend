import { Link, Navigate, useParams } from "react-router"
import { Button } from "@/components/ui/button"
import GriyaLoader from "@/components/shared/griya-loader"
import { useAuthStore } from "@/lib/auth"
import { paths } from "@/lib/paths"
import { PropertyDetailsForm } from "../components/property-details/property-details-form"
import { PropertyPhotosSection } from "../components/property-details/property-photos-section"
import { PropertyRoomsSection } from "../components/property-details/rooms/property-rooms-section"
import { usePropertyDetailsEditor } from "../hooks/use-property-details-editor"

const categoryTypeLabels = {
  VILLA: "Villa",
  APARTMENT: "Apartment",
  HOUSE: "House",
} as const

export default function PropertyDetailsPage() {
  const user = useAuthStore((state) => state.user)
  const { propertyId } = useParams()
  const editor = usePropertyDetailsEditor(propertyId)

  if (!user || user.role !== "TENANT") {
    return <Navigate to={paths.home} replace />
  }

  if (!propertyId) {
    return <Navigate to={paths.hostHome} replace />
  }

  const loadState = editor.currentLoadState
  if (loadState.status === "loading") {
    return (
      <main className="mx-auto min-h-[75svh] max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <BackToProperties />
        <div className="mt-6 flex min-h-64 flex-col items-center justify-center gap-3 text-sm text-muted-foreground">
          <GriyaLoader className="size-28" label="Loading property details..." />
          <span>Loading property details...</span>
        </div>
      </main>
    )
  }

  if (loadState.status === "error") {
    return (
      <main className="mx-auto min-h-[75svh] max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <BackToProperties />
        <section className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-6">
          <h1 className="text-lg font-bold">Property details unavailable</h1>
          <p role="alert" className="mt-2 text-sm text-destructive">
            {loadState.message}
          </p>
          <Button className="mt-5" variant="outline" onClick={editor.retryProperty}>
            Try again
          </Button>
        </section>
      </main>
    )
  }

  const { property } = loadState

  return (
    <main className="mx-auto min-h-[75svh] max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <BackToProperties />
      <header className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-primary">Host workspace</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">Edit property</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Update the listing details for {property.name}.
          </p>
        </div>
        <span className="inline-flex rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-sm font-semibold text-primary">
          {property.category.name} · {categoryTypeLabels[property.category.categoryType]}
        </span>
      </header>

      <PropertyPhotosSection property={property} editor={editor} />
      <div className="mt-6 space-y-6">
        <PropertyDetailsForm editor={editor} />
        <PropertyRoomsSection property={property} editor={editor} />
      </div>
    </main>
  )
}

function BackToProperties() {
  return (
    <Link
      to={paths.hostHome}
      className="text-sm font-semibold text-muted-foreground hover:text-foreground"
    >
      ← Back to properties
    </Link>
  )
}
