import { useState, useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid
} from 'recharts'
import { fmt } from '../utils/format'

export default function MortgageCalculator() {
  const [homeValue,    setHomeValue]    = useState(5000000)
  const [downPct,      setDownPct]      = useState(20)
  const [rate,         setRate]         = useState(8.5)
  const [tenure,       setTenure]       = useState(20)
  const [propertyTax,  setPropertyTax]  = useState(12000)
  const [insurance,    setInsurance]    = useState(5000)

  const loanAmount = homeValue * (1 - downPct / 100)

  const { emi, totalInterest, monthlyTotal, yearlyBreakdown } = useMemo(() => {
    const r = rate / 12 / 100
    const n = tenure * 12
    const emi = r === 0
      ? loanAmount / n
      : (loanAmount * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)

    const totalInterest = emi * n - loanAmount
    const monthlyTotal = emi + propertyTax / 12 + insurance / 12

    // yearly summary for chart
    let balance = loanAmount
    const yearlyBreakdown = []
    for (let yr = 1; yr <= tenure; yr++) {
      let yPrincipal = 0, yInterest = 0
      for (let m = 0; m < 12; m++) {
        const interest = balance * r
        const princ = emi - interest
        yInterest += interest
        yPrincipal += princ
        balance = Math.max(0, balance - princ)
      }
      yearlyBreakdown.push({ year: `Y${yr}`, Principal: Math.round(yPrincipal), Interest: Math.round(yInterest) })
    }

    return { emi, totalInterest, monthlyTotal, yearlyBreakdown }
  }, [loanAmount, rate, tenure, propertyTax, insurance])

  return (
    <div className="calc-grid">
      <div className="card">
        <h2>Mortgage Calculator</h2>

        <div className="field">
          <label>Home Value (₹)</label>
          <input type="number" value={homeValue} onChange={e => setHomeValue(+e.target.value)} />
          <div className="slider-row" style={{ marginTop: '0.5rem' }}>
            <input type="range" min={500000} max={50000000} step={100000}
              value={homeValue} onChange={e => setHomeValue(+e.target.value)} />
            <span>{fmt(homeValue)}</span>
          </div>
        </div>

        <div className="field">
          <label>Down Payment ({downPct}%)</label>
          <div className="slider-row">
            <input type="range" min={5} max={80} step={1}
              value={downPct} onChange={e => setDownPct(+e.target.value)} />
            <span>{fmt(homeValue * downPct / 100)}</span>
          </div>
        </div>

        <div className="field">
          <label>Interest Rate (%)</label>
          <div className="slider-row">
            <input type="range" min={1} max={20} step={0.1}
              value={rate} onChange={e => setRate(+e.target.value)} />
            <span>{rate}%</span>
          </div>
        </div>

        <div className="field">
          <label>Loan Tenure (Years)</label>
          <div className="slider-row">
            <input type="range" min={1} max={30} step={1}
              value={tenure} onChange={e => setTenure(+e.target.value)} />
            <span>{tenure} yr</span>
          </div>
        </div>

        <div className="field">
          <label>Annual Property Tax (₹)</label>
          <input type="number" value={propertyTax} onChange={e => setPropertyTax(+e.target.value)} />
        </div>

        <div className="field">
          <label>Annual Insurance (₹)</label>
          <input type="number" value={insurance} onChange={e => setInsurance(+e.target.value)} />
        </div>

        <div className="stats">
          <div className="stat">
            <div className="label">Loan Amount</div>
            <div className="value">{fmt(loanAmount)}</div>
          </div>
          <div className="stat">
            <div className="label">Monthly EMI</div>
            <div className="value">{fmt(emi)}</div>
          </div>
          <div className="stat">
            <div className="label">Total Monthly</div>
            <div className="value green">{fmt(monthlyTotal)}</div>
          </div>
          <div className="stat">
            <div className="label">Total Interest</div>
            <div className="value red">{fmt(totalInterest)}</div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Yearly Principal vs Interest</h2>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={yearlyBreakdown} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="year" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis tickFormatter={v => `${(v / 100000).toFixed(0)}L`} tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip formatter={v => fmt(v)} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
            <Legend />
            <Bar dataKey="Principal" fill="#38bdf8" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Interest"  fill="#f87171" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
