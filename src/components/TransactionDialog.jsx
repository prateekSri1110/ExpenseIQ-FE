import { useState } from 'react'
import { categories } from '../data/dashboardData.js'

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

export default TransactionDialog
