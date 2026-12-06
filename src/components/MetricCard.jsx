function MetricCard({ label, value, note, progress, tone }) {
  return (
    <article className="panel metric-card">
      <p className="metric-label">{label}</p>
      <strong className="metric-value">{value}</strong>
      {note ? (
        <p className="metric-note">{note}</p>
      ) : (
        <div className="progress-track" aria-label={`${progress}%`}>
          <span className={`progress-fill ${tone}`} style={{ width: `${progress}%` }} />
        </div>
      )}
    </article>
  )
}

export default MetricCard
