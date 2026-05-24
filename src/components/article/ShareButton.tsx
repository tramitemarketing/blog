'use client'
import { useState } from 'react'

interface ShareButtonProps {
  title: string
  url: string
}

export default function ShareButton({ title, url }: ShareButtonProps) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
      } catch {
        // user cancelled — ignore
      }
      return
    }
    setOpen(o => !o)
  }

  async function copyLink() {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    setOpen(false)
  }

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`
  const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`

  return (
    <div className="relative inline-block">
      <button
        onClick={handleShare}
        aria-label="Condividi articolo"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          fontFamily: 'var(--font-sans)',
          fontSize: 11,
          textTransform: 'uppercase',
          letterSpacing: '3px',
          fontWeight: 700,
          color: '#11296b',
          border: '2px solid #11296b',
          padding: '10px 22px',
          background: 'transparent',
          cursor: 'pointer',
          transition: 'background 0.18s ease, color 0.18s ease, transform 0.15s ease',
        }}
        onMouseEnter={e => {
          const el = e.currentTarget
          el.style.background = '#11296b'
          el.style.color = '#ffdb57'
          el.style.transform = 'translateY(-2px)'
        }}
        onMouseLeave={e => {
          const el = e.currentTarget
          el.style.background = 'transparent'
          el.style.color = '#11296b'
          el.style.transform = 'translateY(0)'
        }}
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
          <circle cx="11" cy="2.5" r="1.5" stroke="currentColor" strokeWidth="1.3"/>
          <circle cx="11" cy="11.5" r="1.5" stroke="currentColor" strokeWidth="1.3"/>
          <circle cx="3" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.3"/>
          <line x1="4.3" y1="6.2" x2="9.7" y2="3.3" stroke="currentColor" strokeWidth="1.3"/>
          <line x1="4.3" y1="7.8" x2="9.7" y2="10.7" stroke="currentColor" strokeWidth="1.3"/>
        </svg>
        Condividi
      </button>

      {open && (
        <div style={{
          position: 'absolute',
          bottom: 'calc(100% + 8px)',
          left: 0,
          background: '#fff',
          border: '2px solid #11296b',
          minWidth: 180,
          zIndex: 10,
          boxShadow: '4px 4px 0 #ffcb05',
        }}>
          {[
            { label: 'WhatsApp', href: whatsappUrl },
            { label: 'Telegram', href: telegramUrl },
          ].map(({ label, href }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '12px 20px',
                fontFamily: 'var(--font-sans)',
                fontSize: 11,
                textTransform: 'uppercase',
                letterSpacing: '3px',
                fontWeight: 700,
                color: '#11296b',
                textDecoration: 'none',
                borderBottom: '1px solid rgba(17,41,107,.1)',
                transition: 'background 0.15s ease, color 0.15s ease',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = '#11296b'
                e.currentTarget.style.color = '#ffdb57'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = '#fff'
                e.currentTarget.style.color = '#11296b'
              }}
            >
              {label}
            </a>
          ))}
          <button
            onClick={copyLink}
            style={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
              padding: '12px 20px',
              fontFamily: 'var(--font-sans)',
              fontSize: 11,
              textTransform: 'uppercase',
              letterSpacing: '3px',
              fontWeight: 700,
              color: copied ? '#fff' : '#11296b',
              background: copied ? '#11296b' : '#fff',
              border: 'none',
              cursor: 'pointer',
              transition: 'background 0.15s ease, color 0.15s ease',
            }}
            onMouseEnter={e => {
              if (!copied) {
                e.currentTarget.style.background = '#11296b'
                e.currentTarget.style.color = '#ffdb57'
              }
            }}
            onMouseLeave={e => {
              if (!copied) {
                e.currentTarget.style.background = '#fff'
                e.currentTarget.style.color = '#11296b'
              }
            }}
          >
            {copied ? '✓ Copiato!' : 'Copia link'}
          </button>
        </div>
      )}
    </div>
  )
}
