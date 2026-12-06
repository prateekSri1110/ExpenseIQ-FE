function CashFlowChart() {
  return (
    <article className="panel cash-flow-panel">
      <h2 className="panel-title">Cash flow</h2>
      <div className="chart" role="img" aria-label="Income and expenses trend over the month">
        <svg viewBox="0 0 640 190" preserveAspectRatio="none" aria-hidden="true">
          <path
            className="income-area"
            d="M0 143 C48 125 82 80 135 82 C185 84 225 128 276 109 C315 94 337 56 390 48 C443 39 455 69 498 67 C545 65 583 44 640 20 L640 190 L0 190 Z"
          />
          <path
            className="income-line"
            d="M0 143 C48 125 82 80 135 82 C185 84 225 128 276 109 C315 94 337 56 390 48 C443 39 455 69 498 67 C545 65 583 44 640 20"
          />
          <path
            className="expenses-line"
            d="M0 164 C50 157 87 140 135 141 C185 142 225 164 276 153 C320 144 341 120 390 117 C443 113 463 133 505 137 C554 142 590 114 640 105"
          />
        </svg>
      </div>
      <div className="chart-legend">
        <span className="legend-income">Income</span>
        <span className="legend-expenses">Expenses</span>
      </div>
    </article>
  )
}

export default CashFlowChart
