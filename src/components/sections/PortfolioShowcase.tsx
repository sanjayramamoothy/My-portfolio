'use client'

import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ChevronDown, ChevronUp, Code2 } from 'lucide-react'
import { FaPython, FaLinux, FaGitAlt } from 'react-icons/fa'
import type { Certificate, Project, TechStack } from '@/types/portfolio'
import { sortProjectsByDisplayOrder } from '@/lib/formatters'
import PortfolioCard from './PortfolioCard'

const EXCLUDED_TECH_NAMES = new Set(['html', 'html5', 'css', 'css3', 'java'])
const CORE_TECH_NAMES = ['Python', 'Linux', 'Git'] as const

function renderFallbackTechIcon(name: string) {
  const normalized = name.trim().toLowerCase()
  if (normalized === 'python') {
    return <FaPython className="relative z-10 w-10 h-10 text-white/85" />
  }
  if (normalized === 'linux') {
    return <FaLinux className="relative z-10 w-10 h-10 text-white/85" />
  }
  if (normalized === 'git') {
    return <FaGitAlt className="relative z-10 w-10 h-10 text-white/85" />
  }
  return <Code2 className="relative z-10 w-8 h-8 text-white/70" />
}

const smoothEase: [number, number, number, number] = [0.22, 1, 0.36, 1]

interface PortfolioShowcaseProps {
  projects: Project[]
  certificates: Certificate[]
  techStacks: TechStack[]
  loading: boolean
  error?: string | null
}

export default function PortfolioShowcase({
  projects,
  certificates,
  techStacks,
  loading,
  error,
}: PortfolioShowcaseProps) {
  const [activeTab, setActiveTab] = useState<'techstack' | 'certificates' | 'projects'>('techstack')
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewImage, setPreviewImage] = useState('')
  const [previewTitle, setPreviewTitle] = useState('')
  const [showAllProjects, setShowAllProjects] = useState(false)

  useEffect(() => {
    if (!previewOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [previewOpen])

  const orderedProjects = useMemo(
    () => sortProjectsByDisplayOrder(projects),
    [projects]
  )

  const displayedProjects = showAllProjects
    ? orderedProjects
    : orderedProjects.slice(0, 3)

  const displayedTechStacks = useMemo(() => {
    const filtered = techStacks
      .filter((item) => !EXCLUDED_TECH_NAMES.has(item.name.trim().toLowerCase()))
      .sort((a, b) => a.id - b.id)

    const existingNames = new Set(
      filtered.map((item) => item.name.trim().toLowerCase())
    )
    const missingCore: TechStack[] = CORE_TECH_NAMES.filter(
      (name) => !existingNames.has(name.toLowerCase())
    ).map((name, idx) => ({
      id: Number.MAX_SAFE_INTEGER - CORE_TECH_NAMES.length + idx,
      name,
      logo_url: null,
      created_at: '',
    }))

    return [...filtered, ...missingCore]
  }, [techStacks])

  return (
    <>
      {/* PREVIEW */}
      <AnimatePresence>
        {previewOpen && previewImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPreviewOpen(false)}
            className="fixed inset-0 z-[999] bg-black/90 backdrop-blur-md flex items-center justify-center px-6"
          >
            <button
              aria-label="Close certificate preview"
              onClick={() => setPreviewOpen(false)}
              className="absolute top-6 right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
            >
              <X size={18} />
            </button>

            <motion.img
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              transition={{ duration: 0.35 }}
              onClick={(e) => e.stopPropagation()}
              src={previewImage}
              alt={previewTitle || 'Certificate preview'}
              className="max-w-[88vw] max-h-[88vh] rounded-3xl object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <section
        id="portfolio"
        className="w-full max-w-[1450px] mx-auto px-8 md:px-12 lg:px-20 pt-24 pb-24 text-white"
      >
        {/* HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 45 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl md:text-5xl font-bold mb-3">
            Portfolio Showcase
          </h1>

          <p className="text-white/55 max-w-xl mx-auto text-sm md:text-base">
            Explore my journey through projects, certifications, and technical
            expertise.
          </p>
        </motion.div>

        {/* TAB */}
        <div className="flex justify-center mb-10">
          <div className="w-full max-w-3xl rounded-full border border-white/10 bg-white/5 p-2 flex gap-2 backdrop-blur-xl">
            {(['techstack', 'certificates', 'projects'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab)
                  if (tab !== 'projects') {
                    setShowAllProjects(false)
                  }
                }}
                className={`flex-1 rounded-full py-3 text-sm transition-all duration-300 ${
                  activeTab === tab
                    ? 'bg-white/10 text-white'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                {tab === 'projects'
                  ? 'Projects'
                  : tab === 'certificates'
                  ? 'Certificates'
                  : 'Tech Stack'}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="text-center text-sm text-red-300/80 mb-6">
            {error}
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.45 }}
          >
            {/* TECH STACK */}
            {activeTab === 'techstack' && (
              <div className="min-h-[360px] flex justify-center">
                {loading ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 max-w-5xl w-full">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div
                        key={i}
                        className="rounded-[24px] border border-white/10 bg-white/[0.04] h-[125px] w-[125px] mx-auto animate-pulse"
                      />
                    ))}
                  </div>
                ) : displayedTechStacks.length === 0 ? (
                  <div className="w-full max-w-3xl rounded-[24px] border border-white/10 bg-white/[0.03] py-16 text-center text-sm text-white/40">
                    No technologies added yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5 max-w-5xl w-full">
                    {displayedTechStacks.map((item, index) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        whileInView={{ opacity: 1, scale: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.15 }}
                        transition={{ duration: 0.45, delay: index * 0.04 }}
                        whileHover={{ y: -5, scale: 1.04 }}
                        className="group rounded-[24px] border border-white/10 bg-white/[0.04] backdrop-blur-xl flex flex-col items-center justify-center gap-3 h-[125px] w-[125px] mx-auto"
                      >
                        <div className="relative flex items-center justify-center">
                          <div className="absolute w-[70px] h-[70px] rounded-full bg-white/20 blur-2xl opacity-0 group-hover:opacity-100 transition duration-500" />

                          {item.logo_url ? (
                            <img
                              src={item.logo_url}
                              alt={item.name}
                              loading="lazy"
                              className="relative z-10 w-[56px] h-[56px] object-contain"
                            />
                          ) : (
                            <div className="relative z-10 w-[56px] h-[56px] rounded-2xl bg-white/[0.06] border border-white/10 flex items-center justify-center">
                              {renderFallbackTechIcon(item.name)}
                            </div>
                          )}
                        </div>

                        <p className="text-[11px] text-white/80 text-center leading-tight px-2 line-clamp-1">
                          {item.name}
                        </p>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* CERTIFICATES */}
            {activeTab === 'certificates' && (
              loading ? (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 px-1">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div
                      key={i}
                      className="rounded-[26px] border border-white/10 bg-white/[0.04] h-72 animate-pulse"
                    />
                  ))}
                </div>
              ) : certificates.length === 0 ? (
                <div className="rounded-[26px] border border-white/10 bg-white/[0.03] py-16 text-center text-sm text-white/40">
                  No certificates added yet.
                </div>
              ) : (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 px-1">
                  {certificates.map((item, i) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 25, scale: 0.96 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.15 }}
                      transition={{ duration: 0.5, delay: i * 0.04 }}
                      whileHover={{ y: -4 }}
                      onClick={() => {
                        if (!item.image_url) return
                        setPreviewImage(item.image_url)
                        setPreviewTitle(item.title)
                        setPreviewOpen(true)
                      }}
                      className="group cursor-pointer rounded-[26px] border border-white/10 bg-white/5 p-4 backdrop-blur-xl"
                    >
                      <div className="rounded-2xl overflow-hidden border border-white/10 h-56 bg-white/[0.03]">
                        {item.image_url && (
                          <img
                            src={item.image_url}
                            alt={item.title}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          />
                        )}
                      </div>

                      <h3 className="mt-4 text-[15px] font-semibold text-center text-white/90">
                        {item.title}
                      </h3>
                    </motion.div>
                  ))}
                </div>
              )
            )}

            {/* PROJECTS */}
            {activeTab === 'projects' && (
              <div className="space-y-8">
                {loading ? (
                  <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 px-1">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div
                        key={i}
                        className="rounded-[26px] border border-white/10 bg-white/[0.04] h-[270px] animate-pulse"
                      />
                    ))}
                  </div>
                ) : orderedProjects.length === 0 ? (
                  <div className="rounded-[26px] border border-white/10 bg-white/[0.03] py-16 text-center text-sm text-white/40">
                    No projects added yet.
                  </div>
                ) : (
                  <motion.div
                    layout
                    transition={{
                      layout: { duration: 0.75, ease: smoothEase },
                    }}
                    className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 px-1"
                  >
                    <AnimatePresence mode="popLayout">
                      {displayedProjects.map((item, i) => (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 40, scale: 0.96 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -30, scale: 0.95 }}
                          transition={{
                            duration: 0.55,
                            delay: i * 0.04,
                            ease: smoothEase,
                          }}
                        >
                          <PortfolioCard
                            index={i}
                            title={item.title}
                            description={item.description}
                            image={item.image_url}
                            live_url={item.live_url}
                            id={item.id}
                          />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </motion.div>
                )}

                {/* SEE MORE / LESS */}
                {!loading && orderedProjects.length > 3 && (
                  <motion.div
                    layout
                    transition={{ duration: 0.6, ease: smoothEase }}
                    className="flex justify-center"
                  >
                    <motion.button
                      layout
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setShowAllProjects(!showAllProjects)}
                      className="px-6 py-3 rounded-full border border-white/10 bg-white/[0.05] backdrop-blur-xl text-sm text-white/75 hover:text-white transition flex items-center gap-2"
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={showAllProjects ? 'less' : 'more'}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.25 }}
                          className="flex items-center gap-2"
                        >
                          {showAllProjects ? (
                            <>
                              <ChevronUp size={16} />
                              See Less
                            </>
                          ) : (
                            <>
                              <ChevronDown size={16} />
                              See More
                            </>
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </motion.button>
                  </motion.div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </section>
    </>
  )
}
