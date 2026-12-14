import './App.css'

export default function App() {
  return (
    <main className="simulation">
      <iframe
        className="simulation-frame"
        src="/simulation.html"
        title="HAY Developments — Boulevard Riyadh City Live Simulation"
      />
      <header className="simulation-header">
        <span className="status-dot" />
        <span>LIVE SIMULATION</span>
      </header>
    </main>
  )
}
