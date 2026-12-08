import { supabase } from '@/lib/supabase'
import type { Certificate, Project, TechStack } from '@/types/portfolio'

export const fetchProjects = async (): Promise<Project[]> => {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('display_order', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: true })

  if (error) throw error
  return (data as Project[]) || []
}

export const fetchCertificates = async (): Promise<Certificate[]> => {
  const { data, error } = await supabase
    .from('certificates')
    .select('*')
    .order('created_at', {
      ascending: true,
    })

  if (error) throw error
  return (data as Certificate[]) || []
}

export const fetchTechStacks = async (): Promise<TechStack[]> => {
  const { data, error } = await supabase
    .from('tech_stack')
    .select('*')
    .order('created_at', {
      ascending: true,
    })

  if (error) throw error
  return (data as TechStack[]) || []
}
