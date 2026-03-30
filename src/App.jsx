import { useState } from 'react'
import LoanCalculator from './calculators/LoanCalculator'
import CompoundInterest from './calculators/CompoundInterest'
import SIPCalculator from './calculators/SIPCalculator'
import MortgageCalculator from './calculators/MortgageCalculator'
import './App.css'

const tabs = [
  { id: 'loan', label: 'Loan / EMI' },
  { id: 'mortgage', label: 'Mortgage' },
  { id: 'compound', label: 'Compound Interest' },
  { id: 'sip', label: 'SIP / Investment' },
]

export default function App() {
  const [active, setActive] = useState('loan')

  return (
    <div className="app">
      <header className="app-header">
        <h1>Financial Calculator</h1>
        <p>Plan smarter. Invest better.</p>
      </header>

      <nav className="tab-nav">
        {tabs.map(t => (
          <button
            key={t.id}
            className={`tab-btn ${active === t.id ? 'active' : ''}`}
            onClick={() => setActive(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="app-main">
        {active === 'loan'     && <LoanCalculator />}
        {active === 'mortgage' && <MortgageCalculator />}
        {active === 'compound' && <CompoundInterest />}
        {active === 'sip'      && <SIPCalculator />}
      </main>
    </div>
  )
}
