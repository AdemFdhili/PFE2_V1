import { supabase } from '@/lib/supabase'


export const checkJobSeatAvailability = async (jobId: string): Promise<boolean> => {
    const [{ data: job }, { count }] = await Promise.all([
        supabase.from('jobs').select('seats_number').eq('id', jobId).single(),
        supabase.from('applications').select('*', { count: 'exact', head: true }).eq('job_id', jobId).eq('status', 'accepted')
    ])

    if (job?.seats_number == null) return true
    return (count ?? 0) < job.seats_number
}




export const applyToJob = async (jobId: string, jobName: string | null) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Not authenticated')

    const hasAvailableSeat = await checkJobSeatAvailability(jobId)
    if (!hasAvailableSeat) throw new Error('No seats available for this job.')

    const { data, error } = await supabase
        .from('applications')
        .insert({
            user_id: user.id,
            job_id: jobId,
            job_name: jobName,
            user_name: user.user_metadata?.full_name ?? user.email,
            user_email: user.email,
        })
        .select()
        .single()

    if (error) throw error
    return data
}






export const getMyApplication = async (jobId: string) => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data, error } = await supabase
        .from('applications')
        .select('*')
        .eq('job_id', jobId)
        .eq('user_id', user.id)
        .maybeSingle()

    if (error) throw error
    return data
}





export const getAllApplications = async (
    page = 1,
    limit = 5,
    searchTerm = '',
    status?: string       
): Promise<{ data: any[]; total: number }> => {
    const from = (page - 1) * limit
    const to = from + limit - 1

    let query = supabase
        .from('applications')
        .select('*', { count: 'exact' })
        .order('applied_at', { ascending: false })
        .range(from, to)

    if (status) {
        query = query.eq('status', status)   
    }

    if (searchTerm) {
        query = query.or(
            `user_name.ilike.%${searchTerm}%,user_email.ilike.%${searchTerm}%,job_name.ilike.%${searchTerm}%,status.ilike.%${searchTerm}%`
        )
    }

    const { data, error, count } = await query
    if (error) throw error
    return { data: data || [], total: count || 0 }
}





export const getJobMembers = async (jobId: string) => {
    const { data, error } = await supabase
        .from('applications')
        .select('*')
        .eq('job_id', jobId)
        .eq('status', 'accepted')
        .order('applied_at', { ascending: false })
    if (error) throw error
    return data
}




export const updateApplicationStatus = async (
    applicationId: string,
    status: 'accepted' | 'pending',
    hiring_date?: string,
    department?: string,
    rate_per_month?: number
) => {
    const { data, error } = await supabase
        .from('applications')
        .update({ status, hiring_date, department, rate_per_month })
        .eq('id', applicationId)
        .select()
        .single()
    if (error) throw error
    return data
}





export const deleteApplication = async (applicationId: string) => {
    const { error } = await supabase
        .from('applications')
        .delete()
        .eq('id', applicationId)
    if (error) throw error
}