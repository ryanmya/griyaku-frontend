import PageLoader from "@/components/shared/page-loader"
import { Button } from "@/components/ui/button"
import ButtonsShowcase from "../components/buttons-showcase"
import InputsShowcase from "../components/inputs-showcase"
import ListingCardShowcase from "../components/listing-card-showcase"
import StatusBadgesShowcase from "../components/status-badges-showcase"
import { useShowcaseItems } from "../hooks/use-showcase-items"

export default function ComponentsPage() {
  const { data, isPending, isError } = useShowcaseItems()

  if (isPending) return <PageLoader />

  if (isError) return <div>Error getting showcase items</div>

  if (!data.length) return <div>No items yet.</div>

  return (
    <div className="space-y-8 p-8">
      <h1 className="text-3xl font-bold">Components</h1>
      <ButtonsShowcase />
      <StatusBadgesShowcase />
      <InputsShowcase />
      <ListingCardShowcase />
      <section className="flex flex-wrap gap-3">
        {data.map((e) => (
          <Button key={e.name}>{e.name}</Button>
        ))}
      </section>
    </div>
  )
}
