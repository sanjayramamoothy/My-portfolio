'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

import AnimatedBackground from '@/components/AnimatedBackground'
import Navbar from '@/components/ui/Navbar'
import Hero from '@/components/sections/Hero'
import About from '@/components/sections/About'
import PortfolioShowcase from '@/components/sections/PortfolioShowcase'
import ContactSection from '@/components/sections/contact/ContactSection'
import WelcomeScreen from '@/components/WelcomeScreen'

import usePortfolio from '@/hooks/usePortfolio'
import { hasPlayedIntro, setIntroPlayed } from '@/lib/introState'

export default function Home() {
  const [showWelcome, setShowWelcome] = useState(false)
  const [showApp, setShowApp] = useState(true)
  const { projects, certificates, techStacks, loading, error } = usePortfolio()

  useEffect(() => {
    const currentHash = window.location.hash
    const pathname = window.location.pathname
    const skipIntroOnce = sessionStorage.getItem('skipIntroOnce') === 'true'

    if (skipIntroOnce) {
      sessionStorage.removeItem('skipIntroOnce')
    }

    if (currentHash === '#portfolio' || skipIntroOnce) {
      const raf = requestAnimationFrame(() => {
        setShowWelcome(false)
        setShowApp(true)
      })
      return () => cancelAnimationFrame(raf)
    }

    const navEntries = performance.getEntriesByType('navigation')
    const navigationType =
      navEntries.length > 0
        ? (navEntries[0] as PerformanceNavigationTiming).type
        : null

    const isReload = navigationType === 'reload'

    if (isReload && pathname === '/') {
      sessionStorage.removeItem('introPlayed')
      sessionStorage.removeItem('heroPlayed')

      if (window.location.hash) {
        history.replaceState(null, '', '/')
      }

      window.scrollTo({
        top: 0,
        behavior: 'instant',
      })
    }

    if (!hasPlayedIntro()) {
      const raf = requestAnimationFrame(() => {
        setShowWelcome(true)
        setShowApp(false)
      })

      const timer = setTimeout(() => {
        setShowWelcome(false)
        setShowApp(true)
        setIntroPlayed()
      }, 2800)

      return () => {
        cancelAnimationFrame(raf)
        clearTimeout(timer)
      }
    } else {
      const raf = requestAnimationFrame(() => {
        setShowWelcome(false)
        setShowApp(true)
      })
      return () => cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <main style={{ position: 'relative', overflowX: 'clip' }}>
      <AnimatedBackground />

      <div style={{ position: 'relative', zIndex: 2 }}>
        <Navbar />
        <Hero showApp={showApp} />
        <About
          projectCount={projects.length}
          certificateCount={certificates.length}
        />
        <PortfolioShowcase
          projects={projects}
          certificates={certificates}
          techStacks={techStacks}
          loading={loading}
          error={error}
        />
        <ContactSection />
      </div>

      <AnimatePresence>
        {showWelcome && (
          <motion.div
            initial={{ y: 0 }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            onAnimationStart={(definition) => {
              if (definition === 'exit') {
                setShowApp(true)
              }
            }}
            transition={{
              duration: 1.2,
              ease: [0.76, 0, 0.24, 1],
            }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 9999,
            }}
          >
            <WelcomeScreen />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
