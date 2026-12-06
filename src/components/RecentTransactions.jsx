function RecentTransactions({ transactions, isLoading, error }) {
  return (
    <article aria-busy={isLoading} className="panel transactions-panel">
      <h2 className="panel-title">Recent transactions</h2>
      {isLoading ? (
        <p className="transactions-state" role="status">
          <span aria-hidden="true" className="loading-spinner" />
          Loading transactions…
        </p>
      ) : error ? (
        <p className="transactions-state transactions-error" role="alert">
          {error}
        </p>
      ) : transactions.length ? (
        <ul className="transaction-list">
          {transactions.slice(0, 4).map((transaction, index) => (
            <li
              className="transaction-row"
              key={transaction.transactionId ?? `${transaction.merchant}-${index}`}
            >
              <span className={`transaction-icon ${transaction.color}`} aria-hidden="true" />
              <span className="transaction-description">
                <strong>{transaction.merchant}</strong>
                <small>{transaction.category}</small>
              </span>
              <strong
                className={`transaction-amount${transaction.amount > 0 ? ' amount-positive' : ''}`}
              >
                {transaction.amount > 0 ? '+' : '−'}
                {new Intl.NumberFormat('en-IN', {
                  style: 'currency',
                  currency: 'INR',
                  maximumFractionDigits: 0,
                }).format(Math.abs(transaction.amount))}
              </strong>
            </li>
          ))}
        </ul>
      ) : (
        <p className="transactions-state">No transactions found for this date range.</p>
      )}
    </article>
  )
}

export default RecentTransactions
