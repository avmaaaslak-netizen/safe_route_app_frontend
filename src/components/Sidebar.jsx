function Sidebar({
  cities,
  selectedCity,
  onCityChange,
  origin,
  destination,
  onOriginChange,
  onDestinationChange,
  timeOfDay,
  onTimeChange,
  onCalculate,
  loading,
}) {
  const locations = cities[selectedCity]?.locations || {}
  const locationKeys = Object.keys(locations)

  const getTimeLabel = (hour) => {
    if (hour >= 6 && hour < 18) return { text: 'Day', cls: 'day' }
    if (hour >= 18 && hour < 20) return { text: 'Evening', cls: 'evening' }
    return { text: 'Night', cls: 'night' }
  }

  const formatHour = (h) => {
    const suffix = h >= 12 ? 'PM' : 'AM'
    const display = h === 0 ? 12 : h > 12 ? h - 12 : h
    return `${display}:00 ${suffix}`
  }

  const timeInfo = getTimeLabel(timeOfDay)

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1>
          <span className="shield">🛡️</span>
          SafeRoute AI
        </h1>
        <p>Risk-weighted routing engine for women's safety. Powered by OSMnx, NetworkX & dynamic crime analysis.</p>
      </div>

      <div className="sidebar-section">
        <h3>Region</h3>
        <div className="form-group">
          <label>City</label>
          <select
            value={selectedCity}
            onChange={(e) => onCityChange(e.target.value)}
          >
            {Object.keys(cities).map((city) => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="sidebar-section">
        <h3>Route Configuration</h3>
        <div className="form-group">
          <label>Origin</label>
          <select
            value={origin?.name || ''}
            onChange={(e) => {
              const name = e.target.value
              onOriginChange({ name, coords: locations[name] })
            }}
          >
            {locationKeys.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Destination</label>
          <select
            value={destination?.name || ''}
            onChange={(e) => {
              const name = e.target.value
              onDestinationChange({ name, coords: locations[name] })
            }}
          >
            {locationKeys.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="sidebar-section">
        <h3>Environmental Factors</h3>
        <div className="form-group">
          <label>Time of Day</label>
          <div className="time-slider-container">
            <div className="time-display">
              <span className="time-value">{formatHour(timeOfDay)}</span>
              <span className={`time-label ${timeInfo.cls}`}>{timeInfo.text}</span>
            </div>
            <input
              type="range"
              className="time-slider"
              min="0"
              max="23"
              value={timeOfDay}
              onChange={(e) => onTimeChange(parseInt(e.target.value))}
            />
          </div>
        </div>
      </div>

      <div className="sidebar-section">
        <button
          className={`calculate-btn ${loading ? 'loading' : ''}`}
          onClick={onCalculate}
          disabled={loading}
        >
          {loading ? 'Compiling Route...' : '⚡ Calculate Optimal Route'}
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
