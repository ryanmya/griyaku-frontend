import { Outlet } from "react-router"

export default function PublicLayout() {
  return (
    <div className="min-h-svh">
      <h1>Griyaku</h1>
      <main className="p-8">
        <Outlet />
      </main>
    </div>
  )
}
