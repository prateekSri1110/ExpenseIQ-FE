import { useEffect, useRef, useState } from 'react'
import { fetchTransactions, uploadTransactions } from '../api/transactions.js'
import { metrics } from '../data/dashboardData.js'
import CategoryBreakdown from './CategoryBreakdown.jsx'
import CashFlowChart from './CashFlowChart.jsx'
import ExpenseAssistant from './ExpenseAssistant.jsx'
import MetricCard from './MetricCard.jsx'
import RecentTransactions from './RecentTransactions.jsx'
import Sidebar from './Sidebar.jsx'
import TransactionDialog from './TransactionDialog.jsx'
import { useToast } from './useToast.js'
import './Dashboard.css'

function Dashboard({ onLogout }) {
  const { showToast } = useToast()
  const [activeItem, setActiveItem] = useState('Dashboard')
  const [transactions, setTransactions] = useState([])
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(true)
  const [transactionsError, setTransactionsError] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const fileInputRef = useRef(null)
  const initialTransactionsRequest = useRef(null)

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
    let isCurrent = true
    if (!initialTransactionsRequest.current) {
      initialTransactionsRequest.current = fetchTransactions()
    }

    initialTransactionsRequest.current
      .then((fetchedTransactions) => {
        if (isCurrent) setTransactions(fetchedTransactions)
      })
      .catch((error) => {
        if (isCurrent) {
          setTransactionsError(error.message || 'Unable to load transactions.')
        }
      })
      .finally(() => {
        if (isCurrent) setIsLoadingTransactions(false)
      })

    return () => {
      isCurrent = false
    }
  }, [])

  function addTransaction(transaction) {
    setTransactions((currentTransactions) => [transaction, ...currentTransactions])
    setIsDialogOpen(false)
  }

  async function handleFileUpload(file) {
    setIsUploading(true)
    try {
      await uploadTransactions(file)
      const refreshed = await loadTransactions()
      showToast(
        refreshed
          ? `${file.name} uploaded successfully.`
          : `${file.name} uploaded, but transactions could not be refreshed.`,
        refreshed ? 'success' : 'warning',
      )
    } catch (error) {
      showToast(error.message || 'Unable to upload the CSV file.', 'error')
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
            <button
              className="button button-secondary"
              disabled={isLoggingOut}
              onClick={() => {
                setIsLoggingOut(true)
                onLogout()
              }}
              type="button"
            >
              {isLoggingOut ? 'Logging out…' : 'Log out'}
            </button>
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
