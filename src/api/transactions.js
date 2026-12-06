import { apiFetch } from './apiFetch.js'
import { API_BASE_URL } from './auth.js'

const TRANSACTIONS_URL = `${API_BASE_URL}/api/transactions`

const DATE_RANGE = {
  startDate: '2026-08-01',
  endDate: '2026-08-31',
}

async function getErrorMessage(response) {
  const message = await response.text()
  return message || `Request failed with status ${response.status}`
}

function normalizeTransaction(transaction) {
  const amount = Number(transaction.amount)
  if (!Number.isFinite(amount)) {
    throw new Error('The transactions response contains an invalid amount.')
  }

  const isIncoming = Boolean(transaction.received)
  const formattedDate = [transaction.date, transaction.time].filter(Boolean).join(' ')

  return {
    merchant:
      transaction.received ||
      transaction.paid ||
      (transaction.from && transaction.to
        ? `${transaction.from} → ${transaction.to}`
        : transaction.to || transaction.from || 'Transaction'),
    category: `${isIncoming ? 'Received' : transaction.paid ? 'Paid' : 'Transfer'}${
      formattedDate ? ` · ${formattedDate}` : ''
    }`,
    amount: isIncoming ? amount : -amount,
    color: isIncoming ? 'purple' : 'mint',
    transactionId: transaction.transactionId,
    date: transaction.date,
    time: transaction.time,
  }
}

export async function fetchTransactions(signal) {
  const query = new URLSearchParams(DATE_RANGE)
  const response = await apiFetch(`${TRANSACTIONS_URL}?${query}`, { signal })
  if (!response.ok) {
    throw new Error(await getErrorMessage(response))
  }

  const result = await response.json()
  const data = Array.isArray(result) ? result : result?.body
  if (!Array.isArray(data)) {
    throw new Error('The transactions response body must be an array.')
  }

  const seenTransactionIds = new Set()
  const uniqueTransactions = data.filter((transaction) => {
    if (transaction.transactionId == null) return true
    const transactionId = String(transaction.transactionId)
    if (seenTransactionIds.has(transactionId)) return false
    seenTransactionIds.add(transactionId)
    return true
  })

  return uniqueTransactions
    .map(normalizeTransaction)
    .sort((first, second) =>
      `${second.date ?? ''} ${second.time ?? ''}`.localeCompare(
        `${first.date ?? ''} ${first.time ?? ''}`,
      ),
    )
}

export async function uploadTransactions(file) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await apiFetch(`${TRANSACTIONS_URL}/upload`, {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    throw new Error(await getErrorMessage(response))
  }
}
