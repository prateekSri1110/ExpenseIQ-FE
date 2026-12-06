import { useState } from 'react'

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

export default ExpenseAssistant
