import { useState, useMemo } from 'react'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { fmt } from '../utils/format'

const COLORS = ['#38bdf8', '#f87171']

export default function LoanCalculator() {
  const [principal, setPrincipal] = useState(500000)
  const [rate, setRate]           = useState(10)
  const [tenure, setTenure]       = useState(5)
  const [tenureType, setTenureType] = useState('years')

  const months = tenureType === 'years' ? tenure * 12 : tenure

  const { emi, totalPayment, totalInterest, schedule } = useMemo(() => {
    const r = rate / 12 / 100
    if (r === 0) {
      const emi = principal / months
      return {
        emi,
        totalPayment: principal,
        totalInterest: 0,
        schedule: Array.from({ length: months }, (_, i) => ({
          month: i + 1,
          emi,
          interest: 0,
          principal: emi,
          balance: principal - emi * (i + 1),
        })),
      }
    }
    const emi = (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1)
    const totalPayment = emi * months
    const totalInterest = totalPayment - principal

    let balance = principal
    const schedule = []
    for (let i = 1; i <= months; i++) {
      const interest = balance * r
      const princ = emi - interest
      balance -= princ
      schedule.push({
        month: i,
        emi: emi,
        interest,
        principal: princ,
        balance: Math.max(0, balance),
      })
    }
    return { emi, totalPayment, totalInterest, schedule }
  }, [principal, rate, months])

  const pieData = [
    { name: 'Principal', value: Math.round(principal) },
    { name: 'Interest',  value: Math.round(totalInterest) },
  ]

  return (
    <div className="calc-grid">
      {/* Inputs */}
      <div className="card">
        <h2>Loan / EMI Calculator</h2>

        <div className="field">
          <label>Loan Amount (₹)</label>
          <input type="number" value={principal}
            onChange={e => setPrincipal(+e.target.value)} min={1000} />
          <div className="slider-row" style={{ marginTop: '0.5rem' }}>
            <input type="range" min={10000} max={10000000} step={10000}
              value={principal} onChange={e => setPrincipal(+e.target.value)} />
            <span>{fmt(principal)}</span>
          </div>
        </div>

        <div className="field">
          <label>Annual Interest Rate (%)</label>
          <div className="slider-row">
            <input type="range" min={1} max={30} step={0.1}
              value={rate} onChange={e => setRate(+e.target.value)} />
            <span>{rate}%</span>
          </div>
        </div>

        <div className="field">
          <label>Tenure</label>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input type="number" value={tenure}
              onChange={e => setTenure(+e.target.value)} min={1} style={{ flex: 1 }} />
            <select value={tenureType} onChange={e => setTenureType(e.target.value)}
              style={{ width: 'auto', padding: '0.6rem' }}>
              <option value="years">Years</option>
              <option value="months">Months</option>
            </select>
          </div>
          <div className="slider-row" style={{ marginTop: '0.5rem' }}>
            <input type="range" min={1} max={tenureType === 'years' ? 30 : 360} step={1}
              value={tenure} onChange={e => setTenure(+e.target.value)} />
            <span>{tenure} {tenureType === 'years' ? 'yr' : 'mo'}</span>
          </div>
        </div>

        {/* Summary stats */}
        <div className="stats">
          <div className="stat">
            <div className="label">Monthly EMI</div>
            <div className="value">{fmt(emi)}</div>
          </div>
          <div className="stat">
            <div className="label">Total Payment</div>
            <div className="value">{fmt(totalPayment)}</div>
          </div>
          <div className="stat">
            <div className="label">Principal</div>
            <div className="value green">{fmt(principal)}</div>
          </div>
          <div className="stat">
            <div className="label">Total Interest</div>
            <div className="value red">{fmt(totalInterest)}</div>
          </div>
        </div>

        {/* Pie chart */}
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
              dataKey="value" paddingAngle={3}>
              {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
            </Pie>
            <Tooltip formatter={v => fmt(v)} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Amortization table */}
      <div className="card">
        <h2>Amortization Schedule</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th>EMI</th>
                <th>Principal</th>
                <th>Interest</th>
                <th>Balance</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map(r => (
                <tr key={r.month}>
                  <td>{r.month}</td>
                  <td>{fmt(r.emi)}</td>
                  <td>{fmt(r.principal)}</td>
                  <td>{fmt(r.interest)}</td>
                  <td>{fmt(r.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
