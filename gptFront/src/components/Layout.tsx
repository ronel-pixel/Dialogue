import { AppRoutes } from './Routes'
import './Layout.css'

export function Layout() {
  return (
    <div className="void">
      <div className="void__depth" aria-hidden="true" />
      <div className="void__light void__light--a" aria-hidden="true" />
      <div className="void__light void__light--b" aria-hidden="true" />
      <main className="void__stage">
        <AppRoutes />
      </main>
    </div>
  )
}
