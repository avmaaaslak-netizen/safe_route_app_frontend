function Dashboard({ data }) {
  if (!data) return null

  const { fastest, safest } = data
  const deltaKm = (safest.distance_km - fastest.distance_km).toFixed(2)
  const deltaPositive = deltaKm > 0

  return (
    <div className="dashboard">
      <div className="stat-card">
        <div className="stat-label">Standard Distance</div>
        <div className="stat-value">{fastest.distance_km} km</div>
        <div className="stat-delta neutral">Shortest path by length</div>
      </div>

      <div className="stat-card">
        <div className="stat-label">Safe Route Distance</div>
        <div className="stat-value">{safest.distance_km} km</div>
        <div className={`stat-delta ${deltaPositive ? 'negative' : 'positive'}`}>
          {deltaPositive ? `+${deltaKm} km safety detour` : 'Optimal match'}
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-label">Composite Risk Score</div>
        <div className="stat-value">{safest.risk_score}</div>
        <div className="stat-delta positive">Minimized via Dijkstra</div>
      </div>

      <div className="stat-card">
        <div className="stat-label">Incidents Along Route</div>
        <div className="stat-value">{safest.total_incidents}</div>
        <div className="stat-delta positive">Segment-level analysis</div>
      </div>
    </div>
  )
}

export default Dashboard
