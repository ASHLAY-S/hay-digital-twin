import './App.css'
import Scene3D from './Scene3D'

export default function App() {
  return (
    <main className="simulation">
      <Scene3D />
      <header className="simulation-header">
        <span className="status-dot" />
        <span>LIVE SIMULATION</span>
      </header>
    </main>
  )
}
