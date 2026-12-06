const TRANSACTIONS_URL = 'http://localhost:8080/api/transactions'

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
  const response = await fetch(`${TRANSACTIONS_URL}?${query}`, { signal })
  if (!response.ok) {
    throw new Error(await getErrorMessage(response))
  }

  const data = await response.json()
  if (!Array.isArray(data)) {
    throw new Error('The transactions response must be an array.')
  }

  return data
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

  const response = await fetch(`${TRANSACTIONS_URL}/upload`, {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    throw new Error(await getErrorMessage(response))
  }
}
