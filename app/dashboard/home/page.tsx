"use client"
import { useState } from 'react'
import { Button, Typography, Avatar, Input, Table, Pagination } from 'antd'
import { useAuth } from '@/lib/auth'
import { useRouter } from 'next/navigation'
import { columns, statCards } from '@/lib/M_data'
import SearchIcon from '@/app/assets/SearchIcon.jpg'
import Image from 'next/image'
import { Header } from 'antd/es/layout/layout'
import { useRole } from '@/lib/useRole'

const { Text, Title } = Typography

const Page = () => {
  const { role, user } = useAuth()
  const { isAdmin } = useRole()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)

  return (
    <div>
      <Header className="fd fd-1 !p-0 !bg-white flex items-center justify-between px-6">
        <Title level={2} className="mt-4 ml-8">Home</Title>
        {isAdmin && 
        <div className="flex items-center relative mr-5">
          {open && (
            <Input
              autoFocus
              placeholder="Search..."
              className="mr-2 w-48 transition-all"
              onBlur={() => setOpen(false)}
            />
          )}
          <Button
            type="text"
            icon={<Image src={SearchIcon} alt="search" className="w-4" />}
            onClick={() => setOpen(true)}
          />
        </div>}
      </Header>

      <div className="flex gap-8 p-8">
        
        <div className="flex-1">
          <div className="grid grid-cols-3 gap-4 mb-6">
            {statCards.map(({ label, value }, i) => (
              <div
                key={label}
                className={`fd fd-${i + 2} bg-white border border-gray-200 rounded-[8px] px-5 py-4 shadow-xs`}
              >
                <p className="font-semibold text-[9.91px] leading-[14.87px] text-[#101828] mb-5">{label}</p>
                <p className="font-[550] text-[22.31px] leading-[27.26px] tracking-[-0.02em] text-[#101828] -mb-2">{value}</p>
              </div>
            ))}
          </div>
           {isAdmin && 
          <div className="fd fd-5 h-full border border-gray-200 rounded-[8px] py-4 shadow-sm flex flex-col flex-1">
            <h2 className="font-semibold text-[18px] leading-[28px] tracking-[0%] text-[#101828] ml-3 mb-2">Recent activity</h2>
            
            <Table
              dataSource={[]}
              columns={columns}
              rowSelection={{ type: 'checkbox' }}
              className="flex-1"
              pagination={false}
            />
            <div className="flex items-center justify-center pt-4 border-t border-gray-200">
              <Pagination
                current={currentPage}
                pageSize={8}
                total={80}
                showSizeChanger={false}
                onChange={(page) => setCurrentPage(page)}
                itemRender={(page, type, originalElement) => {
                  if (type === 'prev') {
                    return (
                      <button className="!border !border-gray-200 !rounded-lg px-4 py-2 bg-white !font-medium !text-[14px] !leading-5 !tracking-normal !text-[#344054] hover:!border-[#7f56d9] hover:!text-[#7f56d9] transition-colors cursor-pointer -mt-2">
                        ← Previous
                      </button>
                    )
                  }
                  if (type === 'next') {
                    return (
                      <button className="!border !border-gray-200 !rounded-lg px-4 py-2 bg-white !font-medium !text-[14px] !leading-5 !tracking-normal !text-[#344054] hover:!border-[#7f56d9] hover:!text-[#7f56d9] transition-colors cursor-pointer -mt-2">
                        Next →
                      </button>
                    )
                  }
                  return originalElement
                }}
              />
            </div>
          </div>}
        </div>

        <div className="fd fd-6 w-[296px] shrink-0 flex flex-col items-center gap-4 pt-2">
          <Avatar size={120} src={user?.user_metadata?.avatar_url} className="!bg-[#7f56d9] !text-4xl">
            {user?.user_metadata?.name?.[0]?.toUpperCase()}
          </Avatar>
          <div className="text-center">
            <Title level={4} className="!font-medium !text-[24px] !leading-[32px] !text-[#101828] !text-center">
              {user?.user_metadata?.name}
            </Title>
            <Text className="!font-normal !text-[16px] !leading-[24px] !text-[#667085] !text-center capitalize">
              {role}
            </Text>
          </div>
          <div className="flex gap-2 w-full justify-center -mr-4">
            <Button
              onClick={() => router.push('/dashboard/settings')}
              className="!w-[88px] !h-[40px] !bg-white !border-gray-200 !text-gray-700 hover:!border-[#7f56d9] hover:!text-[#7f56d9]"
            >
              Settings
            </Button>
            <Button
              onClick={() => router.push('/dashboard/profile')}
              className="!w-[112px] !h-[40px] !bg-[#7f56d9] hover:!bg-[#6f4cc9] !text-white !border-0"
            >
              View profile
            </Button>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Page