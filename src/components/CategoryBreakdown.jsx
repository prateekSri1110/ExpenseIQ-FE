import { categories } from '../data/dashboardData.js'

function CategoryBreakdown() {
  const gradient = categories
    .reduce((segments, category, index) => {
      const start = index === 0 ? 0 : segments[index - 1].end
      return [...segments, { end: start + category.percent, color: category.color }]
    }, [])
    .map((segment, index, segments) => {
      const start = index === 0 ? 0 : segments[index - 1].end
      return `${segment.color} ${start}% ${segment.end}%`
    })
    .join(', ')

  return (
    <article className="panel category-panel">
      <h2 className="panel-title">By category</h2>
      <div className="category-content">
        <div
          className="category-donut"
          style={{ background: `conic-gradient(${gradient})` }}
          role="img"
          aria-label="Spending by category"
        />
        <ul className="category-legend">
          {categories.map((category) => (
            <li key={category.label} style={{ '--category-color': category.color }}>
              <span>{category.label}</span>
              <strong>{category.percent}%</strong>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}

export default CategoryBreakdown
