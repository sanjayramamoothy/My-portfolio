'use client'

import { useEffect, useRef } from 'react'

const AnimatedBackground = () => {
  const blobRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    let requestId: number | null = null

    const updatePositions = () => {
      const scroll = window.scrollY

      blobRefs.current.forEach((blob, index) => {
        if (!blob) return

        const xOffset = Math.sin(scroll / 120 + index * 0.6) * 100
        const yOffset = Math.cos(scroll / 120 + index * 0.6) * 35

        blob.style.transform = `translate3d(${xOffset}px, ${yOffset}px, 0)`
      })

      requestId = null
    }

    const handleScroll = () => {
      if (requestId === null) {
        requestId = requestAnimationFrame(updatePositions)
      }
    }

    updatePositions()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (requestId !== null) {
        cancelAnimationFrame(requestId)
      }
    }
  }, [])

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <div className="absolute inset-0">
        {/* top left */}
        <div
          ref={(ref) => {
            blobRefs.current[0] = ref
          }}
          className="absolute top-10 left-10 w-40 h-40 md:w-56 md:h-56 rounded-full bg-white blur-[90px] opacity-30 will-change-transform transition-transform duration-700 ease-out"
        />

        {/* top right */}
        <div
          ref={(ref) => {
            blobRefs.current[1] = ref
          }}
          className="absolute top-10 right-10 w-40 h-40 md:w-56 md:h-56 rounded-full bg-zinc-300 blur-[100px] opacity-25 will-change-transform transition-transform duration-700 ease-out"
        />

        {/* bottom left */}
        <div
          ref={(ref) => {
            blobRefs.current[2] = ref
          }}
          className="absolute bottom-10 left-10 w-44 h-44 md:w-60 md:h-60 rounded-full bg-zinc-400 blur-[110px] opacity-30 will-change-transform transition-transform duration-700 ease-out"
        />

        {/* bottom right */}
        <div
          ref={(ref) => {
            blobRefs.current[3] = ref
          }}
          className="absolute bottom-10 right-10 w-40 h-40 md:w-56 md:h-56 rounded-full bg-white blur-[100px] opacity-20 will-change-transform transition-transform duration-700 ease-out"
        />
      </div>

      {/* GRID */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:26px_26px]" />
    </div>
  )
}

export default AnimatedBackground
