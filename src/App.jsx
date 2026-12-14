
import './App.css'
import Scene3D from './Scene3D'

function App() {
  return (
    <main className="simulation">
      <Scene3D />

      <header className="simulation-header">
        <span className="status-dot" />
        <span>LIVE SIMULATION</span>
      </header>

      <div className="scene-label">
        <strong>HAY DEVELOPMENTS</strong>
        <span>RIYADH, SAUDI ARABIA</span>
      </div>
    </main>
  )
}

export default App
