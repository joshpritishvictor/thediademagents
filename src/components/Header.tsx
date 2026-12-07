import { Menu, X } from 'lucide-react'
import {
  AnimatePresence,
  m,
  useMotionValueEvent,
  useScroll,
} from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { applyLink, navLinks, solidHeaderPaths } from '../content/site'
import { easeOutExpo } from '../lib/motion'
import Logo from './Logo'

/** Home page sections the nav links to (links to other pages have no #) */
const sectionIds = navLinks.flatMap(({ to }) =>
  to.includes('#') ? [to.slice(to.indexOf('#') + 1)] : [],
)

/** Which home page section is currently on screen, for the nav highlight */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) return
    const ratios = new Map<string, number>()
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.intersectionRatio)
        }
        let best: string | null = null
        let bestRatio = 0.15
        for (const [id, ratio] of ratios) {
          if (ratio > bestRatio) {
            best = id
            bestRatio = ratio
          }
        }
        setActive(best)
      },
      { threshold: [0.15, 0.3, 0.5, 0.7], rootMargin: '-15% 0px -35% 0px' },
    )
    // The sections are in a lazily loaded page; look for them once it has rendered
    let attempts = 0
    const observe = () => {
      const found = sectionIds
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => el !== null)
      if (found.length === 0 && attempts++ < 20) {
        timer = window.setTimeout(observe, 150)
        return
      }
      found.forEach((el) => observer.observe(el))
    }
    let timer = window.setTimeout(observe, 0)
    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
    }
  }, [enabled])

  return enabled ? active : null
}

export default function Header() {
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [pastHero, setPastHero] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { pathname } = useLocation()
  const [menuPath, setMenuPath] = useState(pathname)
  const activeSection = useActiveSection(pathname === '/')
  const barRef = useRef<HTMLDivElement>(null)

  // Publish the bar's real height so anchor links and section snapping land
  // flush beneath it whatever the zoom level or pixel density (see index.css).
  // The bar alone, never the open mobile menu: counting the menu would grow
  // the page's top padding while it is open, shifting the page, which reads
  // as a scroll and shuts the menu again
  useEffect(() => {
    const bar = barRef.current
    if (!bar) return
    const publish = () => {
      document.documentElement.style.setProperty(
        '--header-h',
        `${Math.floor(bar.getBoundingClientRect().height)}px`,
      )
    }
    publish()
    // The bar is set in a web font: measure again once it has loaded
    void document.fonts.ready.then(publish)
    const observer = new ResizeObserver(publish)
    observer.observe(bar)
    return () => observer.disconnect()
  }, [])

  // Close the mobile menu after navigating
  if (menuPath !== pathname) {
    setMenuPath(pathname)
    setMenuOpen(false)
  }

  useMotionValueEvent(scrollY, 'change', (y) => {
    setScrolled(y > 24)
    setPastHero(y > window.innerHeight * 0.5)
  })

  // The open menu drops down from the bar while the page stays scrollable
  // beneath it: a scroll of more than a few pixels means the visitor has moved
  // on to the page, so the menu gets out of the way
  useEffect(() => {
    if (!menuOpen) return
    const start = window.scrollY
    const onScroll = () => {
      if (Math.abs(window.scrollY - start) > 12) setMenuOpen(false)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [menuOpen])

  // The home page's opening section has its own Apply button, so the bar's
  // copy stays away there and fades in once that section is scrolled past
  const showApply = pathname !== '/' || pastHero

  // Every page but the light ones opens on a dark hero: the bar starts transparent, with no line under it, and becomes solid navy once scrolled (fully opaque, so whatever passes beneath never tints it)
  const solid = scrolled || menuOpen || solidHeaderPaths.includes(pathname)

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 text-on-dark transition-[background-color] duration-500 ease-out-expo ${
        solid ? 'bg-brand-950' : 'bg-transparent'
      }`}
    >
      <div
        ref={barRef}
        className="relative container-page flex h-[4.25rem] items-center justify-between gap-4 md:h-[4.5rem] lg:gap-6"
      >
        <Logo light withTag={false} />

        {/* Centred on the bar itself, not in the space beside the logo */}
        <nav
          aria-label="Main"
          className="hidden items-center gap-4 whitespace-nowrap lg:absolute lg:top-1/2 lg:left-1/2 lg:flex lg:-translate-x-1/2 lg:-translate-y-1/2 xl:gap-6 2xl:gap-7"
        >
          {navLinks.map(({ to, label }) => {
            const hash = to.indexOf('#')
            // A section link lights up while its section is on screen; a page link while on that page
            const active =
              hash >= 0 ? activeSection === to.slice(hash + 1) : pathname === to
            return (
              <Link
                key={to}
                to={to}
                aria-current={active ? 'location' : undefined}
                onClick={() => setMenuOpen(false)}
                className={`relative py-2 font-display text-sm font-semibold transition-colors ${
                  active
                    ? 'text-gold-400'
                    : 'text-on-dark/65 hover:text-on-dark'
                }`}
              >
                {label}
                {active && (
                  <m.span
                    layoutId="nav-line"
                    className="absolute inset-x-0 -bottom-0.5 h-px bg-gold-500"
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                  />
                )}
              </Link>
            )
          })}
        </nav>

        {/* Desktop: the call to action at the right end of the bar (phones have it in the menu) */}
        <Link
          to={applyLink.to}
          className={`btn-gold hidden px-4 py-2.5 text-[0.68rem] tracking-[0.14em] whitespace-nowrap lg:inline-flex xl:px-5 xl:text-[0.72rem] ${
            showApply ? 'opacity-100' : 'invisible opacity-0'
          }`}
        >
          <span>{applyLink.label}</span>
        </Link>

        <button
          type="button"
          className="p-2 text-on-dark lg:hidden"
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <m.nav
            id="mobile-menu"
            aria-label="Main"
            className="overflow-hidden border-t border-gold-500/20 lg:hidden"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: easeOutExpo }}
          >
            <div className="container-page flex flex-col py-6">
              {navLinks.map(({ to, label }, i) => {
                const hash = to.indexOf('#')
                // The current page (or the home section on screen) is shown in gold, as in the bar
                const active =
                  hash >= 0
                    ? activeSection === to.slice(hash + 1)
                    : pathname === to
                return (
                  <m.div
                    key={to}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i, duration: 0.4 }}
                  >
                    <Link
                      to={to}
                      onClick={() => setMenuOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center justify-between border-b border-on-dark/10 py-4 font-display text-2xl ${
                        active ? 'text-gold-400' : 'text-on-dark'
                      }`}
                    >
                      {label}
                      {active && (
                        <span
                          className="size-2 rounded-full bg-gold-500"
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  </m.div>
                )
              })}
              <m.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * navLinks.length + 0.05 }}
                className="pt-6"
              >
                <Link
                  to={applyLink.to}
                  onClick={() => setMenuOpen(false)}
                  className="btn-gold w-full"
                >
                  <span>{applyLink.label}</span>
                </Link>
              </m.div>
            </div>
          </m.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
