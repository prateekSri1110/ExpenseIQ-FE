import { useEffect, useRef, useState } from 'react'
import {
  categories,
  metrics,
  navigationItems,
} from '../data/dashboardData.js'
import { fetchTransactions, uploadTransactions } from '../api/transactions.js'
import './Dashboard.css'

function Sidebar({ activeItem, onNavigate }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#dashboard" aria-label="ExpenseIQ home">
        Expense<span>IQ</span>
      </a>
      <nav className="primary-nav" aria-label="Primary navigation">
        {navigationItems.map((item) => (
          <button
            className={`nav-item${activeItem === item ? ' is-active' : ''}`}
            key={item}
            onClick={() => onNavigate(item)}
            type="button"
          >
            {item}
          </button>
        ))}
      </nav>
      <button
        className={`nav-item settings-link${activeItem === 'Settings' ? ' is-active' : ''}`}
        onClick={() => onNavigate('Settings')}
        type="button"
      >
        Settings
      </button>
    </aside>
  )
}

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

function ExpenseAssistant() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState(
    'Your spending is on track. Food is your biggest category this month.',
  )

  function handleSubmit(event) {
    event.preventDefault()
    if (!question.trim()) return
    setAnswer(
      'You have spent ₹28,400 this month and saved ₹23,600. Food accounts for 38% of your spending.',
    )
    setQuestion('')
  }

  return (
    <article className="panel assistant-panel">
      <h2 className="panel-title">Ask ExpenseIQ</h2>
      <p className="assistant-answer" aria-live="polite">
        {answer}
      </p>
      <form className="assistant-form" onSubmit={handleSubmit}>
        <label className="visually-hidden" htmlFor="assistant-question">
          Ask a question about your expenses
        </label>
        <input
          id="assistant-question"
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Compare this month with October"
          value={question}
        />
        <button className="button button-purple" type="submit">
          Ask
        </button>
      </form>
    </article>
  )
}

function TransactionDialog({ onClose, onSave }) {
  const [merchant, setMerchant] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')

  function handleSubmit(event) {
    event.preventDefault()
    const parsedAmount = Number(amount)
    if (!merchant.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) return
    onSave({ merchant: merchant.trim(), amount: -parsedAmount, category, color: 'mint' })
  }

  return (
    <div className="dialog-backdrop" onMouseDown={onClose}>
      <section
        aria-labelledby="transaction-dialog-title"
        aria-modal="true"
        className="transaction-dialog"
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="dialog-heading">
          <h2 id="transaction-dialog-title">Add transaction</h2>
          <button aria-label="Close dialog" className="dialog-close" onClick={onClose} type="button">
            ×
          </button>
        </div>
        <form className="transaction-form" onSubmit={handleSubmit}>
          <label>
            Merchant
            <input
              autoFocus
              onChange={(event) => setMerchant(event.target.value)}
              placeholder="e.g. Grocery store"
              required
              value={merchant}
            />
          </label>
          <label>
            Amount (₹)
            <input
              min="1"
              onChange={(event) => setAmount(event.target.value)}
              required
              step="1"
              type="number"
              value={amount}
            />
          </label>
          <label>
            Category
            <select onChange={(event) => setCategory(event.target.value)} value={category}>
              {categories.map((item) => (
                <option key={item.label}>{item.label}</option>
              ))}
            </select>
          </label>
          <button className="button button-primary" type="submit">
            Save transaction
          </button>
        </form>
      </section>
    </div>
  )
}

function Dashboard() {
  const [activeItem, setActiveItem] = useState('Dashboard')
  const [transactions, setTransactions] = useState([])
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(true)
  const [transactionsError, setTransactionsError] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [importMessage, setImportMessage] = useState('')
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const fileInputRef = useRef(null)

  async function loadTransactions(signal) {
    setIsLoadingTransactions(true)
    setTransactionsError('')
    try {
      const fetchedTransactions = await fetchTransactions(signal)
      setTransactions(fetchedTransactions)
      return true
    } catch (error) {
      if (error.name === 'AbortError') return false
      setTransactionsError(error.message || 'Unable to load transactions.')
      return false
    } finally {
      if (!signal?.aborted) setIsLoadingTransactions(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    fetchTransactions(controller.signal)
      .then((fetchedTransactions) => {
        if (!controller.signal.aborted) setTransactions(fetchedTransactions)
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setTransactionsError(error.message || 'Unable to load transactions.')
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoadingTransactions(false)
      })
    return () => controller.abort()
  }, [])

  function addTransaction(transaction) {
    setTransactions((currentTransactions) => [transaction, ...currentTransactions])
    setIsDialogOpen(false)
  }

  async function handleFileUpload(file) {
    setIsUploading(true)
    setImportMessage('')
    try {
      await uploadTransactions(file)
      const refreshed = await loadTransactions()
      setImportMessage(
        refreshed
          ? `${file.name} uploaded successfully.`
          : `${file.name} uploaded, but transactions could not be refreshed.`,
      )
    } catch (error) {
      setImportMessage(error.message || 'Unable to upload the CSV file.')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="app-shell" id="dashboard">
      <Sidebar activeItem={activeItem} onNavigate={setActiveItem} />
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="welcome-title">Good morning, Prateek</p>
            <p className="date-caption">December 2026 · INR</p>
          </div>
          <div className="header-actions">
            <input
              aria-hidden="true"
              accept=".csv,text/csv"
              className="visually-hidden"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (file) handleFileUpload(file)
                event.target.value = ''
              }}
              ref={fileInputRef}
              tabIndex={-1}
              type="file"
            />
            <button
              className="button button-secondary"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              type="button"
            >
              {isUploading ? 'Uploading…' : 'Import CSV'}
            </button>
            <button
              className="button button-primary"
              onClick={() => setIsDialogOpen(true)}
              type="button"
            >
              <span aria-hidden="true">+</span> Add transaction
            </button>
          </div>
        </header>
        {importMessage && (
          <p className="import-message" role="status">
            {importMessage}
          </p>
        )}

        <section aria-label="Monthly summary" className="metrics-grid">
          {metrics.map((metric) => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </section>

        <CashFlowChart />

        <section aria-label="Spending details" className="details-grid">
          <CategoryBreakdown />
          <div aria-hidden="true" className="details-spacer" />
          <RecentTransactions
            error={transactionsError}
            isLoading={isLoadingTransactions}
            transactions={transactions}
          />
          <ExpenseAssistant />
        </section>
      </main>
      {isDialogOpen && (
        <TransactionDialog onClose={() => setIsDialogOpen(false)} onSave={addTransaction} />
      )}
    </div>
  )
}

export default Dashboard
