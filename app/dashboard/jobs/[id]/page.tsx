'use client'
import { useParams, useRouter } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button, Spin, Tabs, Tag, App as AntApp } from 'antd'
import { getJobById } from '@/app/api/jobs'
import { applyToJob, getMyApplication, getJobMembers, deleteApplication } from '@/app/api/applications'
import { EllipsisOutlined, ArrowLeftOutlined, PlusOutlined, SendOutlined, LockOutlined } from '@ant-design/icons'
import Image from 'next/image'
import { useRole } from '@/lib/useRole'
import { useState } from 'react'
import DeleteApplicationModal from '@/app/component/deleteModal'
import JobMembersTable from '@/app/component/Jobmemtable'

const JobDetailPage = () => {
    const { id } = useParams()
    const router = useRouter()
    const { isAdmin, isUser } = useRole()
    const queryClient = useQueryClient()
    const { message } = AntApp.useApp()

    const [deleteOpen, setDeleteOpen] = useState(false)
    const [deleteRecord, setDeleteRecord] = useState<any>(null)
    const [membersPage, setMembersPage] = useState(1)
    const membersPageSize = 10

    const { data: job, isLoading } = useQuery({
        queryKey: ['job', id],
        queryFn: () => getJobById(id as string),
        enabled: !!id,
    })

    const { data: myApplication, isLoading: checkingApplication } = useQuery({
        queryKey: ['my-application', id],
        queryFn: () => getMyApplication(id as string),
        enabled: !!id && isUser,
    })

    const { data: members = [], isLoading: membersLoading } = useQuery({
        queryKey: ['job-members', id],
        queryFn: () => getJobMembers(id as string),
        enabled: !!id,
    })

    const applyMutation = useMutation({
        mutationFn: () => applyToJob(id as string, job?.job_name ?? ''),
        onSuccess: () => {
            message.success('Application submitted!')
            queryClient.invalidateQueries({ queryKey: ['my-application', id] })
        },
        onError: (err: any) => {
            message.error(err?.message ?? 'Failed to apply.')
        },
    })

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteApplication(id),
        onSuccess: () => {
            message.success('Member removed.')
            queryClient.invalidateQueries({ queryKey: ['job-members', id] })
            setDeleteOpen(false)
        },
        onError: () => message.error('Failed to remove.'),
    })

    if (isLoading) return <div className="flex justify-center py-20"><Spin size="large" /></div>
    if (!job) return <div className="p-8 text-slate-500">Job not found.</div>

    const membersArray = members as any[]
    const isFull = job.seats_number != null && membersArray.length >= job.seats_number

    const paginatedMembers = membersArray.slice(
        (membersPage - 1) * membersPageSize,
        membersPage * membersPageSize
    )

    const briefContent = (
        <>
            <div className="bg-purple-50 rounded-lg p-4 mb-6 fd fd-4">
                <p className="text-[#7f56d9] text-sm leading-relaxed m-0">{job.description}</p>
            </div>
            <h2 className="text-base font-semibold text-slate-800 mb-3 fd fd-5">About the Job</h2>
            <p className="text-[#667085] !font-normal !text-[14px] mb-4 fd fd-5">{job.description}</p>
            <p className="text-slate-700 font-medium text-sm fd fd-6">Available Seats: {job.seats_number}</p>
            {job.deadline && (
                <p className="text-slate-500 text-sm mt-1 fd fd-6">
                    Deadline: {new Date(job.deadline).toLocaleString()}
                </p>
            )}
        </>
    )

    return (
        <div className="px-8 py-6">
            <Button
                icon={<ArrowLeftOutlined />}
                onClick={() => router.back()}
                className="mb-6 hover:!text-[#7f56d9] hover:!border-[#7f56d9] fd fd-1"
            >
                Go Back
            </Button>

            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4 fd fd-2">
                    <div className="w-14 h-14 rounded-full bg-[#7f56d9] shrink-0 overflow-hidden">
                        {job.cover_img && (
                            <Image
                                src={job.cover_img}
                                alt={job.job_name ?? 'job'}
                                width={56}
                                height={56}
                                className="object-cover w-full h-full"
                            />
                        )}
                    </div>
                    <h1 className="text-2xl font-semibold text-slate-800">{job.job_name}</h1>
                </div>

                <div className="flex items-center gap-3 fd fd-2">
                    <Button icon={<EllipsisOutlined />} />
                    {isAdmin && (
                        <Button
                            icon={<PlusOutlined />}
                            className="!bg-[#7f56d9] !text-white !border-0 hover:!bg-[#6f4cc9]"
                        >
                            View Portfolio
                        </Button>
                    )}
                    {isUser && (
                        checkingApplication || membersLoading ? null :
                        myApplication?.status === 'accepted' ? <Tag color="success">✓ Accepted</Tag> :
                        myApplication?.status === 'pending'  ? <Tag color="warning">⏳ Pending</Tag> :
                        isFull
                            ? (
                                    <Button
                                        icon={<LockOutlined />}
                                        disabled
                                        className="!border-red-300 !text-red-400 !bg-red-50"
                                    >
                                        Seats Full
                                    </Button>
                                )
                            : (
                                <Button
                                    icon={<SendOutlined />}
                                    loading={applyMutation.isPending}
                                    onClick={() => applyMutation.mutate()}
                                    className="!bg-[#7f56d9] !text-white !border-0 hover:!bg-[#6f4cc9]"
                                >
                                    Apply Now
                                </Button>
                            )
                    )}
                </div>
            </div>

            <div className="flex items-start justify-between mb-2 fd fd-3">
                <div>
                    <h2 className="text-base font-semibold text-slate-800">Job overview</h2>
                    <p className="mb-5 text-[#667085] line-clamp-2 !font-normal !text-[14px] !leading-5">
                        {job.description}
                    </p>
                </div>
                <EllipsisOutlined className="text-slate-400 text-lg cursor-pointer rotate-90" />
            </div>

            {isAdmin ? (
                <Tabs
                    defaultActiveKey="brief"
                    className="mb-4 fd fd-4"
                    items={[
                        {
                            key: 'brief',
                            label: 'Job brief',
                            children: briefContent,
                        },
                        {
                            key: 'members',
                            label: `Members${membersArray.length ? ` (${membersArray.length})` : ''}`,
                            children: (
                                <JobMembersTable
                                    data={paginatedMembers}
                                    total={membersArray.length}
                                    page={membersPage}
                                    pageSize={membersPageSize}
                                    onPageChange={setMembersPage}
                                    onDelete={(record) => { setDeleteRecord(record); setDeleteOpen(true) }}
                                />
                            ),
                        },
                    ]}
                />
            ) : (
                briefContent
            )}

            <DeleteApplicationModal
                open={deleteOpen}
                record={deleteRecord}
                loading={deleteMutation.isPending}
                onCancel={() => setDeleteOpen(false)}
                onClick={() => deleteMutation.mutate(deleteRecord?.id)}
            />
        </div>
    )
}

export default JobDetailPage