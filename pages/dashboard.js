import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Head from 'next/head'
import Link from 'next/link'

const TYPES = [
  { id: 'freelance', label: 'Freelance proposal', desc: 'Pitch a client for a project' },
  { id: 'business', label: 'Business pitch', desc: 'Win a new business client' },
  { id: 'brand', label: 'Brand deal pitch', desc: 'Land a creator sponsorship' },
]

export default function Dashboard() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [type, setType] = useState('freelance')
  const [form, setForm] = useState({ yourName: '', yourRole: '', clientName: '', projectDescription: '', budget: '', timeline: '', yourStrengths: '' })
  const [proposal, setProposal] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [upgrading, setUpgrading] = useState(false)

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      if (d.error) router.push('/login')
      else setUser(d.user)
    })
  }, [])

  useEffect(() => {
    if (router.query.upgraded) {
      fetch('/api/auth/me').then(r => r.json()).then(d => { if (d.user) setUser(d.user) })
    }
  }, [router.query])

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  async function generate() {
    setLoading(true)
    setError('')
    setProposal('')
    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, ...form })
    })
    const data = await res.json()
    if (!res.ok) setError(data.error)
    else {
      setProposal(data.proposal)
      setUser(u => ({ ...u, proposalsUsed: u.proposalsUsed + 1 }))
    }
    setLoading(false)
  }

  async function upgrade() {
    setUpgrading(true)
    const res = await fetch('/api/stripe/checkout', { method: 'POST' })
    const data = await res.json()
    if (data.url) window.location.href = data.url
    else setUpgrading(false)
  }

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/')
  }

  function copy() {
    navigator.clipboard.writeText(proposal)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!user) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: '#888' }}>Loading...</div>

  const atLimit = user.plan === 'free' && user.proposalsUsed >= user.proposalsLimit
  const fields = {
    freelance: [
      { key: 'yourName', label: 'Your name', placeholder: 'Jane Smith' },
      { key: 'yourRole', label: 'Your role / service', placeholder: 'Freelance web designer' },
      { key: 'clientName', label: 'Client / company name', placeholder: 'Acme Co' },
      { key: 'projectDescription', label: 'Project description *', placeholder: 'Redesign their e-commerce website. They need a modern look, better UX, and improved checkout flow.', multiline: true },
      { key: 'budget', label: 'Your rate / budget', placeholder: '$3,500 fixed or $85/hr' },
      { key: 'timeline', label: 'Timeline', placeholder: '3–4 weeks' },
      { key: 'yourStrengths', label: 'Your key strengths / relevant experience', placeholder: '5 years experience, 3 similar e-commerce projects, fast turnaround', multiline: true },
    ],
    business: [
      { key: 'yourName', label: 'Your business name', placeholder: 'Smith Digital Solutions' },
      { key: 'yourRole', label: 'Your service', placeholder: 'Digital marketing agency' },
      { key: 'clientName', label: 'Prospect / company name', placeholder: 'Local Cafe Group' },
      { key: 'projectDescription', label: 'What you are pitching *', placeholder: 'Monthly social media management and Google Ads. They want more foot traffic and online orders.', multiline: true },
      { key: 'budget', label: 'Investment / pricing', placeholder: '$1,200/month' },
      { key: 'timeline', label: 'Start date / timeline', placeholder: 'Can start next Monday' },
      { key: 'yourStrengths', label: 'Why you / proof points', placeholder: 'Grew 3 similar cafes by 40% in 6 months, local knowledge, no lock-in contracts', multiline: true },
    ],
    brand: [
      { key: 'yourName', label: 'Your creator name / handle', placeholder: '@janesmith' },
      { key: 'yourRole', label: 'Your niche / platform', placeholder: 'Lifestyle & fitness, Instagram + TikTok' },
      { key: 'clientName', label: 'Brand name', placeholder: 'NutriBar Australia' },
      { key: 'projectDescription', label: 'Campaign / collab idea *', placeholder: 'A 30-day challenge series featuring their protein bars, 3 reels + 5 stories + 1 YouTube integration.', multiline: true },
      { key: 'budget', label: 'Your rate', placeholder: '$1,500 per campaign' },
      { key: 'timeline', label: 'Proposed timeline', placeholder: 'Filming in 2 weeks, live end of month' },
      { key: 'yourStrengths', label: 'Your audience & engagement', placeholder: '42K followers, 6.2% engagement rate, 80% female 25–34 in AU/NZ', multiline: true },
    ],
  }

  return (
    <>
      <Head><title>Dashboard — PitchPro</title></Head>
      <div style={{ minHeight: '100vh', background: '#f7f6f3' }}>
        <nav style={{ background: '#fff', borderBottom: '1px solid #e5e4df', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 56 }}>
          <span style={{ fontWeight: 700, fontSize: 18, letterSpacing: '-0.5px' }}>PitchPro</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {user.plan === 'free' && (
              <span style={{ fontSize: 13, color: '#888' }}>{user.proposalsUsed}/{user.proposalsLimit} free proposals used</span>
            )}
            {user.plan === 'pro' && (
              <span style={{ fontSize: 13, background: '#eff6ff', color: '#2563eb', padding: '3px 10px', borderRadius: 20, fontWeight: 500 }}>Pro</span>
            )}
            <span style={{ fontSize: 13, color: '#888' }}>{user.email}</span>
            <button className="btn-outline" onClick={logout} style={{ padding: '6px 14px', fontSize: 13 }}>Log out</button>
          </div>
        </nav>

        <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px', display: 'grid', gridTemplateColumns: proposal ? '1fr 1fr' : '1fr', gap: 24 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Generate a proposal</h1>
            <p style={{ fontSize: 14, color: '#888', marginBottom: 24 }}>Fill in the details and get a tailored proposal in seconds.</p>

            <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
              {TYPES.map(t => (
                <button key={t.id} onClick={() => { setType(t.id); setProposal(''); setError('') }}
                  style={{ flex: 1, padding: '10px 8px', fontSize: 13, borderRadius: 10, border: type === t.id ? '2px solid #2563eb' : '1px solid #e5e4df', background: type === t.id ? '#eff6ff' : '#fff', color: type === t.id ? '#2563eb' : '#444', fontWeight: type === t.id ? 600 : 400, cursor: 'pointer', transition: 'all 0.15s' }}>
                  {t.label}
                </button>
              ))}
            </div>

            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {fields[type].map(f => (
                <div key={f.key}>
                  <label>{f.label}</label>
                  {f.multiline
                    ? <textarea value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} />
                    : <input type="text" value={form[f.key]} onChange={e => set(f.key, e.target.value)} placeholder={f.placeholder} />
                  }
                </div>
              ))}

              {atLimit ? (
                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 10, padding: 16, textAlign: 'center' }}>
                  <p style={{ fontSize: 14, fontWeight: 500, marginBottom: 8 }}>You've used all 3 free proposals</p>
                  <p style={{ fontSize: 13, color: '#666', marginBottom: 14 }}>Upgrade to Pro for unlimited proposals — $19/month, cancel anytime.</p>
                  <button className="btn-primary" onClick={upgrade} disabled={upgrading} style={{ width: '100%' }}>
                    {upgrading ? 'Redirecting to checkout...' : 'Upgrade to Pro — $19/mo'}
                  </button>
                </div>
              ) : (
                <button className="btn-primary" onClick={generate} disabled={loading || !form.projectDescription} style={{ marginTop: 4 }}>
                  {loading ? 'Writing your proposal...' : 'Generate proposal'}
                </button>
              )}

              {error && <p className="error">{error}</p>}
            </div>
          </div>

          {proposal && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h2 style={{ fontSize: 18, fontWeight: 600 }}>Your proposal</h2>
                <button className="btn-secondary" onClick={copy} style={{ fontSize: 13, padding: '6px 14px' }}>
                  {copied ? '✓ Copied!' : 'Copy'}
                </button>
              </div>
              <div className="card" style={{ whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.8, color: '#333', maxHeight: '80vh', overflowY: 'auto' }}>
                {proposal}
              </div>
              {user.plan === 'free' && (
                <p style={{ fontSize: 13, color: '#888', marginTop: 12, textAlign: 'center' }}>
                  {user.proposalsLimit - user.proposalsUsed} free proposal{user.proposalsLimit - user.proposalsUsed !== 1 ? 's' : ''} remaining · <button onClick={upgrade} style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', fontSize: 13, padding: 0 }}>Upgrade for unlimited</button>
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  )
}
