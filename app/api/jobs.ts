import { supabase } from "@/lib/supabase"
import { Database } from "@/lib/database.types"

type JobInsert = Database['public']['Tables']['jobs']['Insert']
type JobUpdate = Database['public']['Tables']['jobs']['Update']

export const createJobs = async (job: JobInsert) => {
    const { data, error } = await supabase
        .from('jobs')
        .insert(job)
        .select()
        .single()

    if (error) throw error
    return data
}

export const getJobs = async () => {
    const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .order('created_at', { ascending: false })

    if (error) throw error
    return data
}

export const getJobById = async (id: string) => {
    const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', id)
        .single()

    if (error) {
        console.error('[getJobById] Supabase error:', error.message, error.code)
        throw error
    }
    return data
}

export const updateJob = async (id: string, job: JobUpdate) => {
    const { data, error } = await supabase
        .from('jobs')
        .update(job)
        .eq('id', id)
        .select()
        .single()

    if (error) throw error
    return data
}

export const deleteJob = async (id: string) => {
    const { error } = await supabase
        .from('jobs')
        .delete()
        .eq('id', id)

    if (error) throw error
}