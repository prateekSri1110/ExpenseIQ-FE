export const navigationItems = [
  'Dashboard',
  'Transactions',
  'Budgets & goals',
  'Analytics',
  'Imports',
  'Recurring',
  'AI assistant',
]

export const metrics = [
  {
    label: 'Total balance',
    value: '₹84,250',
    note: '▲ 10% this month',
    tone: 'positive',
  },
  { label: 'Income', value: '₹52,000', progress: 80, tone: 'income' },
  { label: 'Expenses', value: '₹28,400', progress: 58, tone: 'expenses' },
  { label: 'Savings goal', value: '62%', progress: 62, tone: 'savings' },
]

export const categories = [
  { label: 'Food', percent: 38, color: '#2ed2a0' },
  { label: 'Bills', percent: 29, color: '#8b72ff' },
  { label: 'Travel', percent: 18, color: '#ffbf24' },
  { label: 'Other', percent: 15, color: '#ff6680' },
]

export const initialTransactions = [
  { merchant: 'Grocery store', category: 'Food', amount: -2450, color: 'mint' },
  { merchant: 'Monthly salary', category: 'Income', amount: 52000, color: 'purple' },
  { merchant: 'Coffee & Co.', category: 'Food', amount: -680, color: 'gold' },
]
