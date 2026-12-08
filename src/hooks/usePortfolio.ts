'use client'

import { useEffect, useState } from 'react'
import {
  fetchCertificates,
  fetchProjects,
  fetchTechStacks,
} from '@/lib/portfolioService'
import { sortProjectsByDisplayOrder } from '@/lib/formatters'
import type { Certificate, Project, TechStack } from '@/types/portfolio'

function readCachedArray<T>(key: string): T[] | null {
  try {
    const raw = sessionStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as T[]) : null
  } catch {
    return null
  }
}

function writeCachedArray<T>(key: string, value: T[]) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export default function usePortfolio() {
  const [projects, setProjects] = useState<Project[]>([])
  const [certificates, setCertificates] = useState<Certificate[]>([])
  const [techStacks, setTechStacks] = useState<TechStack[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    const raf = requestAnimationFrame(() => {
      if (!active) return
      const cachedProjects = readCachedArray<Project>('portfolioProjects')
      const cachedCertificates = readCachedArray<Certificate>('portfolioCertificates')
      const cachedTechStacks = readCachedArray<TechStack>('portfolioTechStacks')

      if (cachedProjects) setProjects(sortProjectsByDisplayOrder(cachedProjects))
      if (cachedCertificates) setCertificates(cachedCertificates)
      if (cachedTechStacks) {
        setTechStacks([...cachedTechStacks].sort((a, b) => a.id - b.id))
      }

      if (cachedProjects || cachedCertificates || cachedTechStacks) {
        setLoading(false)
      }
    })

    const load = async () => {
      try {
        const [projectsData, certificatesData, techStacksData] = await Promise.all([
          fetchProjects(),
          fetchCertificates(),
          fetchTechStacks(),
        ])

        if (!active) return

        setProjects(projectsData)
        setCertificates(certificatesData)
        setTechStacks(techStacksData)
        setError(null)

        writeCachedArray('portfolioProjects', projectsData)
        writeCachedArray('portfolioCertificates', certificatesData)
        writeCachedArray('portfolioTechStacks', techStacksData)
      } catch (err) {
        console.error('Failed to load portfolio data:', err)
        if (active) {
          setError('Unable to load portfolio items right now.')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    load()

    return () => {
      active = false
      cancelAnimationFrame(raf)
    }
  }, [])

  return {
    projects,
    certificates,
    techStacks,
    loading,
    error,
  }
}
