import { toast } from "sonner"
import { Button } from "./components/ui/button"

export default function App() {
  return (
    <div className="flex items-center justify-center gap-4 p-10">
      <Button onClick={() => toast.success("it works! sheeeesh")}>Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="outline">Outlined</Button>
      <Button variant="secondary" disabled>
        disabled
      </Button>
    </div>
  )
}
