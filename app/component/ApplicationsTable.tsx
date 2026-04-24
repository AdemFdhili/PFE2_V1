import { Table, Avatar } from 'antd'
import { useRouter } from 'next/navigation'
import type { ColumnsType } from 'antd/es/table'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import acceptIcon from '@/app/assets/acceptIcon.jpg'
import refuseIcon from '@/app/assets/refuseIcon.jpg'
import viewIcon from '@/app/assets/viewIcon.jpg'

const titleClass = 'font-medium text-[12.5px] leading-[18px] tracking-normal text-[#667085]'

const getPaginationItems = (page: number, totalPages: number): (number | 'ellipsis')[] => {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
        .filter(p => {
            if (totalPages <= 7) return true
            if (p <= 3 || p >= totalPages - 1) return true
            if (Math.abs(p - page) <= 1) return true
            return false
        })
        .reduce<(number | 'ellipsis')[]>((acc, p, idx, arr) => {
            if (idx > 0 && p - (arr[idx - 1] as number) > 1) acc.push('ellipsis')
            acc.push(p)
            return acc
        }, [])
}

interface ApplicationsTableProps {
    data: any[]
    total: number
    page: number
    pageSize: number
    isLoading: boolean
    onPageChange: (page: number) => void
    onView: (record: any) => void
    onAccept: (record: any) => void
    onDelete: (record: any) => void
}

const ApplicationsTable = ({
    data,
    total,
    page,
    pageSize,
    isLoading,
    onPageChange,
    onView,
    onAccept,
    onDelete,
}: ApplicationsTableProps) => {
    const totalPages = Math.ceil(total / pageSize)

    const columns: ColumnsType<any> = [
        {
            title: <span className={titleClass}>Name</span>,
            key: 'name',
            render: (_, r) => (
                <div className="flex items-center gap-3">
                    <Avatar size={40}>{r.user_name?.[0]?.toUpperCase()}</Avatar>
                    <div>
                        <p className="font-medium text-[14px] leading-5 text-[#101828] m-0">{r.user_name ?? '—'}</p>
                        <p className="font-normal text-[14px] text-[#667085] m-0">{r.job_name ?? '—'}</p>
                    </div>
                </div>
            ),
        },
        {
            title: <span className={titleClass}>Email Address</span>,
            dataIndex: 'user_email',
            key: 'user_email',
            render: (v: string) => <span className="font-normal text-[14px] text-[#667085]">{v ?? '—'}</span>,
        },
        {
            title: <span className={titleClass}>Submission Date</span>,
            dataIndex: 'applied_at',
            key: 'applied_at',
            render: (d: string) => (
                <span className="font-normal text-sm text-[#667085]">
                    {new Date(d).toLocaleDateString('en-US', {
                        month: '2-digit', day: '2-digit', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                    })}
                </span>
            ),
        },
        {
            title: <span className={titleClass}>Status</span>,
            dataIndex: 'status',
            key: 'status',
            render: (status: string) => (
                <span className={`text-sm font-medium w-[65px] h-[23px] p-3 rounded-[15px] flex items-center justify-center
                    ${status === 'accepted' ? 'bg-[#ECFDF3] text-[#32a71b]' : 'bg-[#FFFAEB] text-[#B54708]'}`}>
                    {status === 'accepted' ? 'Accepted' : 'Pending'}
                </span>
            ),
        },
        {
            title: <span className={titleClass}>Action</span>,
            key: 'actions',
            render: (_, record) => (
                <div className="flex items-center gap-3">
                    <img
                        src={viewIcon.src}
                        alt="view"
                        className="w-8 h-8 cursor-pointer hover:opacity-70 transition rounded-[8px]"
                        onClick={() => onView(record)}
                    />
                    {record.status === 'pending' && (
                        <img
                            src={acceptIcon.src}
                            alt="accept"
                            className="w-8 h-8 cursor-pointer hover:scale-110 transition rounded-[8px]"
                            onClick={() => onAccept(record)}
                        />
                    )}
                    <img
                        src={refuseIcon.src}
                        alt="delete"
                        className="w-8 h-8 cursor-pointer hover:scale-110 transition rounded-[8px]"
                        onClick={() => onDelete(record)}
                    />
                </div>
            ),
        },
    ]

    return (
        <div className="fd fd-5 bg-white rounded-xl border border-gray-200  shadow-sm flex flex-col flex-1 overflow-hidden min-h-0">
            <div className="px-6 py-4 border-b border-gray-200  flex-shrink-0">
                <h2 className="text-base font-semibold text-slate-800 m-0">Latest Registrations</h2>
            </div>

            <div className="flex-1 overflow-auto border-b border-gray-200 ">
                <Table
                    dataSource={data}
                    columns={columns}
                    rowKey="id"
                    loading={isLoading}
                    pagination={false}
                    locale={{ emptyText: 'No applications found.' }}
                    rowSelection={{ type: 'checkbox' }}
                />
            </div>

            {/* Pagination footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 flex-shrink-0">
                <button
                    onClick={() => onPageChange(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700
                               hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                    <LeftOutlined className="text-xs" /> Previous
                </button>

                <div className="flex items-center gap-1">
                    {getPaginationItems(page, totalPages).map((item, idx) =>
                        item === 'ellipsis' ? (
                            <span key={`ellipsis-${idx}`} className="px-2 text-slate-400 select-none">…</span>
                        ) : (
                            <button
                                key={item}
                                onClick={() => onPageChange(item as number)}
                                className={`w-9 h-9 rounded-lg text-sm font-medium transition
                                    ${page === item
                                        ? 'bg-[#f4f0fd] text-[#7f56d9]'
                                        : 'text-slate-600 hover:bg-slate-50'
                                    }`}
                            >
                                {item}
                            </button>
                        )
                    )}
                </div>

                <button
                    onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages || totalPages === 0}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700
                               hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                    Next <RightOutlined className="text-xs" />
                </button>
            </div>
        </div>
    )
}

export default ApplicationsTable