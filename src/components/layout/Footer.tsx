'use client'

const socialLinks = [
  {
    href: 'https://www.diocesisbt.org/san-savino/',
    label: 'Diocesi',
    icon: (
      <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <path d="M6 1v10M1 6h10M4 2.5C4 2.5 6 4 6 6s-2 3.5-2 3.5M8 2.5C8 2.5 6 4 6 6s2 3.5 2 3.5M1.5 3.5C1.5 3.5 3.5 5 6 5s4.5-1.5 4.5-1.5M1.5 8.5C1.5 8.5 3.5 7 6 7s4.5 1.5 4.5 1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    href: 'https://www.instagram.com/don.lanfranco/',
    label: 'Instagram',
    icon: (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" stroke="currentColor" strokeWidth="2"/>
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2"/>
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor"/>
      </svg>
    ),
  },
  {
    href: 'https://www.facebook.com/lanfranco.iachetti/',
    label: 'Facebook',
    icon: (
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
]

export default function Footer() {
  return (
    <footer
      className="site-footer"
      style={{
        background: '#0a1a47',
        color: 'rgba(255,255,255,.7)',
        borderTop: '1px solid rgba(255,219,87,.2)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontFamily: 'var(--font-sans)',
          fontSize: 10,
          letterSpacing: 4,
          textTransform: 'uppercase',
          fontWeight: 600,
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            background: '#ffdb57',
            borderRadius: '50%',
            flexShrink: 0,
          }}
        />
        IMMAGINARE · Note di Percorso · © {new Date().getFullYear()}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        {/* Social links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {socialLinks.map(({ href, label, icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 28,
                height: 28,
                borderRadius: '50%',
                border: '1px solid rgba(255,219,87,.25)',
                color: 'rgba(255,219,87,.65)',
                textDecoration: 'none',
                transition: 'border-color .2s, color .2s',
              }}
              onMouseEnter={e => {
                const el = e.currentTarget
                el.style.borderColor = 'rgba(255,219,87,.7)'
                el.style.color = '#ffdb57'
              }}
              onMouseLeave={e => {
                const el = e.currentTarget
                el.style.borderColor = 'rgba(255,219,87,.25)'
                el.style.color = 'rgba(255,219,87,.65)'
              }}
            >
              {icon}
            </a>
          ))}
        </div>

        {/* Made by */}
        <a
          href="https://tramite-marketing.pages.dev"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            textDecoration: 'none',
            opacity: .7,
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 18,
              height: 18,
              borderRadius: '50%',
              background: '#E8333A',
              flexShrink: 0,
            }}
          >
            <svg width="9" height="9" viewBox="0 0 10 10" fill="none" aria-hidden="true">
              <path d="M2 8L8 2M8 2H3.5M8 2V6.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: 10,
              letterSpacing: 3,
              textTransform: 'uppercase',
              fontWeight: 600,
              color: 'rgba(255,255,255,.7)',
            }}
          >
            Made by Tramite
          </span>
        </a>
      </div>
    </footer>
  )
}
