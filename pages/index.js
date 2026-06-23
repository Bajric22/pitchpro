import { useState } from 'react'
import Link from 'next/link'
import Head from 'next/head'

export default function Home() {
  return (
    <>
      <Head>
        <title>PitchPro — Win more clients with AI-written proposals</title>
        <meta name="description" content="Generate winning proposals, pitches and brand deals in seconds. Used by freelancers, small businesses and creators." />
      </Head>
      <div style={{ minHeight: '100vh', background: '#fff' }}>
        <nav style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 40px', borderBottom: '1px solid #f0efeb' }}>
          <span style={{ fontWeight: 700, fontSize: 20, letterSpacing: '-0.5px' }}>PitchPro</span>
          <div style={{ display: 'flex', gap: 12 }}>
            <Link href="/login"><button className="btn-outline" style={{ padding: '8px 18px' }}>Log in</button></Link>
            <Link href="/signup"><button className="btn-primary" style={{ padding: '8px 18px' }}>Start free</button></Link>
          </div>
        </nav>

        <main>
          <section style={{ textAlign: 'center', padding: '80px 24px 60px', maxWidth: 700, margin: '0 auto' }}>
            <div style={{ display: 'inline-block', background: '#eff6ff', color: '#2563eb', fontSize: 13, fontWeight: 500, padding: '4px 14px', borderRadius: 20, marginBottom: 24 }}>
              AI-powered proposals in seconds
            </div>
            <h1 style={{ fontSize: 'clamp(36px, 6vw, 60px)', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-2px', marginBottom: 20, color: '#0f0f0f' }}>
              Stop losing clients<br />to better proposals
            </h1>
            <p style={{ fontSize: 18, color: '#555', maxWidth: 500, margin: '0 auto 36px', lineHeight: 1.7 }}>
              PitchPro writes tailored, professional proposals for freelancers, small businesses, and content creators — in under 30 seconds.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link href="/signup"><button className="btn-primary" style={{ padding: '14px 32px', fontSize: 16 }}>Generate your first proposal free</button></Link>
            </div>
            <p style={{ marginTop: 14, fontSize: 13, color: '#999' }}>No credit card required · 3 free proposals</p>
          </section>

          <section style={{ background: '#f7f6f3', padding: '60px 24px' }}>
            <div style={{ maxWidth: 900, margin: '0 auto' }}>
              <h2 style={{ textAlign: 'center', fontSize: 28, fontWeight: 700, letterSpacing: '-0.5px', marginBottom: 40 }}>Built for three kinds of winners</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
                {[
                  { icon: '💼', title: 'Freelancers', desc: 'Designers, developers, writers — win more contracts with proposals that actually get read.' },
                  { icon: '🏢', title: 'Small businesses', desc: 'Pitch new clients confidently. Close deals faster with a polished, professional pitch every time.' },
                  { icon: '🎥', title: 'Content creators', desc: 'Land brand deals with pitches that show your value and make brands say yes.' },
                ].map(item => (
                  <div key={item.title} className="card" style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: 36, marginBottom: 12 }}>{item.icon}</div>
                    <h3 style={{ fontWeight: 600, marginBottom: 8 }}>{item.title}</h3>
                    <p style={{ fontSize: 14, color: '#666', lineHeight: 1.6 }}>{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section style={{ padding: '60px 24px', maxWidth: 700, margin: '0 auto', textAlign: 'center' }}>
            <h2 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.5px', marginBottom: 40 }}>Simple, honest pricing</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
              <div className="card" style={{ textAlign: 'left' }}>
                <p style={{ fontWeight: 600, fontSize: 13, color: '#888', marginBottom: 8 }}>FREE</p>
                <p style={{ fontSize: 36, fontWeight: 800, marginBottom: 4 }}>$0</p>
                <p style={{ fontSize: 14, color: '#888', marginBottom: 20 }}>Get started today</p>
                <ul style={{ listStyle: 'none', fontSize: 14, color: '#444', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <li>✓ 3 AI proposals</li>
                  <li>✓ All proposal types</li>
                  <li>✓ Copy & download</li>
                </ul>
              </div>
              <div className="card" style={{ textAlign: 'left', border: '2px solid #2563eb', position: 'relative' }}>
                <div style={{ position: 'absolute', top: -12, left: 20, background: '#2563eb', color: 'white', fontSize: 11, fontWeight: 600, padding: '3px 12px', borderRadius: 20 }}>MOST POPULAR</div>
                <p style={{ fontWeight: 600, fontSize: 13, color: '#2563eb', marginBottom: 8 }}>PRO</p>
                <p style={{ fontSize: 36, fontWeight: 800, marginBottom: 4 }}>$19<span style={{ fontSize: 16, fontWeight: 400, color: '#888' }}>/mo</span></p>
                <p style={{ fontSize: 14, color: '#888', marginBottom: 20 }}>For serious closers</p>
                <ul style={{ listStyle: 'none', fontSize: 14, color: '#444', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <li>✓ Unlimited proposals</li>
                  <li>✓ All proposal types</li>
                  <li>✓ Priority generation</li>
                  <li>✓ Cancel anytime</li>
                </ul>
              </div>
            </div>
          </section>
        </main>

        <footer style={{ borderTop: '1px solid #f0efeb', padding: '24px 40px', textAlign: 'center', fontSize: 13, color: '#999' }}>
          © {new Date().getFullYear()} PitchPro · <Link href="/signup">Get started free</Link>
        </footer>
      </div>
    </>
  )
}
