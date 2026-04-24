'use client'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Button, Form, Input, App as AntApp } from 'antd'
import { ExportOutlined, SearchOutlined } from '@ant-design/icons'
import { getAllApplications, updateApplicationStatus, deleteApplication } from '@/app/api/applications'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useDebounce } from 'use-debounce'
import dayjs from 'dayjs'
import { Header } from 'antd/es/layout/layout'
import Title from 'antd/es/typography/Title'
import ApplicationsTable from '@/app/component/ApplicationsTable'
import HiringApprovalModal from '@/app/component/HiringModal'
import DeleteApplicationModal from '@/app/component/deleteModal'
import { ConfirmAcceptModal } from '@/app/component/ConfirmModal'

const PAGE_SIZE = 10

const RegistrationsPage = () => {
    const queryClient = useQueryClient()
    const router = useRouter()
    const { message } = AntApp.useApp()
    const [search, setSearch] = useState('')
    const [debouncedSearch] = useDebounce(search, 400)
    const [form] = Form.useForm()
    const [showSearch, setShowSearch] = useState(false)
    const [page, setPage] = useState(1)

    const [hiringOpen, setHiringOpen] = useState(false)
    const [confirmOpen, setConfirmOpen] = useState(false)
    const [selectedRecord, setSelectedRecord] = useState<any>(null)
    const [formValues, setFormValues] = useState<any>(null)

    const [deleteOpen, setDeleteOpen] = useState(false)
    const [deleteRecord, setDeleteRecord] = useState<any>(null)

    const { data: result = { data: [], total: 0 }, isLoading } = useQuery({
        queryKey: ['all-applications', debouncedSearch, page, 'pending'],
        queryFn: () => getAllApplications(page, PAGE_SIZE, debouncedSearch, 'pending'),
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, status, hiring_date, department, rate_per_month }: {
            id: string
            status: 'accepted' | 'pending'
            hiring_date?: string
            department?: string
            rate_per_month?: number
        }) => updateApplicationStatus(id, status, hiring_date, department, rate_per_month),
        onSuccess: () => {
            message.success('Application accepted.')
            queryClient.invalidateQueries({ queryKey: ['all-applications'] })
            setConfirmOpen(false)
            setFormValues(null)
            form.resetFields()
        },
        onError: () => message.error('Action failed.'),
    })

    const deleteMutation = useMutation({
        mutationFn: (id: string) => deleteApplication(id),
        onSuccess: () => {
            message.success('Application deleted.')
            queryClient.invalidateQueries({ queryKey: ['all-applications'] })
            setDeleteOpen(false)
        },
        onError: () => message.error('Delete failed.'),
    })

    const handleHiringDone = () => {
        form.validateFields().then((values) => {
            setFormValues(values)
            setHiringOpen(false)
            setConfirmOpen(true)
        })
    }

    const handleConfirmSubmit = () => {
        updateMutation.mutate({
            id: selectedRecord.id,
            status: 'accepted',
            hiring_date: formValues?.hiring_date ? dayjs(formValues.hiring_date).format('YYYY-MM-DD') : undefined,
            department: formValues?.department,
            rate_per_month: Number(formValues?.rate_per_month),
        })
    }

    const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSearch(e.target.value)
        setPage(1)
    }

    return (
        <div className="flex flex-col h-screen overflow-hidden">
            <Header className="flex items-center justify-between mb-4 fd fd-1 flex-shrink-0">
                <Title level={2} className="mt-4 ml-8">Registrations</Title>
                <div className="flex items-center gap-3">
                    <Button
                        icon={<SearchOutlined />}
                        onClick={() => setShowSearch(!showSearch)}
                        className="hover:!text-[#7f56d9] hover:!border-[#7f56d9]"
                    />
                    <Button
                        icon={<ExportOutlined />}
                        className="hover:!text-[#7f56d9] hover:!border-[#7f56d9] mr-8"
                    >
                        Export
                    </Button>
                </div>
            </Header>

            <div className="fd fd-1 px-8 py-2 flex flex-col flex-1 overflow-hidden min-h-0">
                <div className="flex justify-between items-start mb-4 flex-shrink-0">
                    <div>
                        <Title className="fd fd-2 !text-[19px] !leading-7 !tracking-normal !text-[#101828]">
                            Latest Registrations
                        </Title>
                        <p className="fd fd-3 text-sm leading-5 tracking-normal text-[#667085] mt-2 m-0">
                            Manage all job applications and their statuses.
                        </p>
                    </div>
                    {showSearch && (
                        <Input
                            prefix={<SearchOutlined className="text-slate-400" />}
                            placeholder="Search by name, email, job..."
                            value={search}
                            onChange={handleSearchChange}
                            className="!w-80 h-10 transition-all duration-300"
                            allowClear
                        />
                    )}
                </div>

                <ApplicationsTable
                    data={result.data}
                    total={result.total}
                    page={page}
                    pageSize={PAGE_SIZE}
                    isLoading={isLoading}
                    onPageChange={setPage}
                    onView={(record) => router.push(`/dashboard/jobs/${record.job_id}`)}
                    onAccept={(record) => { setSelectedRecord(record); setHiringOpen(true) }}
                    onDelete={(record) => { setDeleteRecord(record); setDeleteOpen(true) }}
                />
            </div>

            <HiringApprovalModal
                open={hiringOpen}
                record={selectedRecord}
                loading={false}
                form={form}
                onCancel={() => { setHiringOpen(false); form.resetFields() }}
                onClick={handleHiringDone}
            />
            <ConfirmAcceptModal
                open={confirmOpen}
                record={selectedRecord}
                loading={updateMutation.isPending}
                onCancel={() => { setConfirmOpen(false); setHiringOpen(true) }}
                onConfirm={handleConfirmSubmit}
            />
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

export default RegistrationsPage