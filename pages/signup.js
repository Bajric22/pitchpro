import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/router'
import Head from 'next/head'

export default function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    })
    const data = await res.json()
    if (!res.ok) { setError(data.error); setLoading(false); return }
    router.push('/dashboard')
  }

  return (
    <>
      <Head><title>Sign up — PitchPro</title></Head>
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ width: '100%', maxWidth: 380 }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <Link href="/"><span style={{ fontWeight: 700, fontSize: 22, letterSpacing: '-0.5px' }}>PitchPro</span></Link>
            <h1 style={{ fontSize: 22, fontWeight: 700, marginTop: 20, marginBottom: 6 }}>Create your account</h1>
            <p style={{ fontSize: 14, color: '#888' }}>3 free proposals, no card required</p>
          </div>
          <div className="card">
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label>Email</label>
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
              </div>
              <div>
                <label>Password</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters" required />
              </div>
              {error && <p className="error">{error}</p>}
              <button type="submit" className="btn-primary" disabled={loading} style={{ marginTop: 4 }}>
                {loading ? 'Creating account...' : 'Create account'}
              </button>
            </form>
          </div>
          <p style={{ textAlign: 'center', fontSize: 14, color: '#888', marginTop: 20 }}>
            Already have an account? <Link href="/login">Log in</Link>
          </p>
        </div>
      </div>
    </>
  )
}
