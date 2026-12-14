import './App.css'
import Scene3D from './Scene3D.jsx'

export default function App() {
  return (
    <main className="simulation">
      <Scene3D />
      <header className="simulation-header">
        <span className="status-dot" />
        <span>LIVE SIMULATION</span>
      </header>
      <div className="simulation-footer">HAY DEVELOPMENTS <span>/</span> NEW ADMINISTRATIVE CAPITAL, EGYPT</div>
    </main>
  )
}
