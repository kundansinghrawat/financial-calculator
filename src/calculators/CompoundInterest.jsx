import { useState, useMemo } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid
} from 'recharts'
import { fmt } from '../utils/format'

const FREQ_OPTIONS = [
  { label: 'Annually',    value: 1 },
  { label: 'Semi-annually', value: 2 },
  { label: 'Quarterly',   value: 4 },
  { label: 'Monthly',     value: 12 },
  { label: 'Daily',       value: 365 },
]

export default function CompoundInterest() {
  const [principal, setPrincipal] = useState(100000)
  const [rate,      setRate]      = useState(12)
  const [years,     setYears]     = useState(10)
  const [freq,      setFreq]      = useState(12)

  const { finalAmount, totalInterest, chartData } = useMemo(() => {
    const data = []
    for (let y = 0; y <= years; y++) {
      const amount = principal * Math.pow(1 + rate / 100 / freq, freq * y)
      data.push({
        year: `Y${y}`,
        Principal: Math.round(principal),
        Interest:  Math.round(amount - principal),
      })
    }
    const finalAmount    = data[years].Principal + data[years].Interest
    const totalInterest  = data[years].Interest
    return { finalAmount, totalInterest, chartData: data }
  }, [principal, rate, years, freq])

  return (
    <div className="calc-grid">
      <div className="card">
        <h2>Compound Interest</h2>

        <div className="field">
          <label>Principal Amount (₹)</label>
          <input type="number" value={principal} onChange={e => setPrincipal(+e.target.value)} />
          <div className="slider-row" style={{ marginTop: '0.5rem' }}>
            <input type="range" min={1000} max={10000000} step={1000}
              value={principal} onChange={e => setPrincipal(+e.target.value)} />
            <span>{fmt(principal)}</span>
          </div>
        </div>

        <div className="field">
          <label>Annual Interest Rate (%)</label>
          <div className="slider-row">
            <input type="range" min={1} max={36} step={0.5}
              value={rate} onChange={e => setRate(+e.target.value)} />
            <span>{rate}%</span>
          </div>
        </div>

        <div className="field">
          <label>Time Period (Years)</label>
          <div className="slider-row">
            <input type="range" min={1} max={40} step={1}
              value={years} onChange={e => setYears(+e.target.value)} />
            <span>{years} yr</span>
          </div>
        </div>

        <div className="field">
          <label>Compounding Frequency</label>
          <select value={freq} onChange={e => setFreq(+e.target.value)}>
            {FREQ_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        <div className="stats">
          <div className="stat">
            <div className="label">Principal</div>
            <div className="value">{fmt(principal)}</div>
          </div>
          <div className="stat">
            <div className="label">Final Amount</div>
            <div className="value green">{fmt(finalAmount)}</div>
          </div>
          <div className="stat">
            <div className="label">Total Interest</div>
            <div className="value">{fmt(totalInterest)}</div>
          </div>
          <div className="stat">
            <div className="label">Growth</div>
            <div className="value green">
              {((finalAmount / principal - 1) * 100).toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <h2>Growth Over Time</h2>
        <ResponsiveContainer width="100%" height={420}>
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 5 }}>
            <defs>
              <linearGradient id="colorPrincipal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#38bdf8" stopOpacity={0.6} />
                <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.1} />
              </linearGradient>
              <linearGradient id="colorInterest" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#34d399" stopOpacity={0.6} />
                <stop offset="95%" stopColor="#34d399" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
            <XAxis dataKey="year" tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <YAxis tickFormatter={v => `${(v / 100000).toFixed(0)}L`} tick={{ fill: '#94a3b8', fontSize: 11 }} />
            <Tooltip formatter={v => fmt(v)} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
            <Legend />
            <Area type="monotone" dataKey="Principal" stackId="1"
              stroke="#38bdf8" fill="url(#colorPrincipal)" />
            <Area type="monotone" dataKey="Interest" stackId="1"
              stroke="#34d399" fill="url(#colorInterest)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
