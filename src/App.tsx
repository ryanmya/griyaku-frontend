import { Link } from "react-router"
import { paths } from "./lib/paths"

export default function App() {
  return (
    <div className="flex items-center justify-center gap-4 p-10">
      <header>Home Page</header>
      <Link to={paths.components}>Components</Link>
    </div>
  )
}
