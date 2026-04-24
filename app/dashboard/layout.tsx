"use client"
import React, { useState } from 'react'
import { Button, Avatar, Typography } from 'antd'
import { useAuth } from '@/lib/auth'
import { usePathname, useRouter } from 'next/navigation'
import { menuItems } from '@/lib/M_data'
import settingIcon from '@/app/assets/SettingIcon.png'
import Logo from '@/app/assets/logopic.png'
import signOutIcon from '@/app/assets/signoutIcon.jpg'
import Image from 'next/image'

const { Text } = Typography

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const { signOut, user } = useAuth()
  const pathname = usePathname()
  const router = useRouter()

  const navItemBase = 'flex items-center gap-3 px-3 py-2 mx-2 rounded-lg cursor-pointer transition-all duration-150'
  const navItemActive = 'bg-[#f9f5ff]'
  const navItemInactive = 'hover:bg-gray-50'
  const isActive = (key: string) => pathname === key

  return (
    <div className="flex min-h-screen">
      <div
        style={{ width: collapsed ? 80 : 243 }}
        className="h-screen sticky top-0 shrink-0 flex flex-col border-r border-gray-200 bg-white transition-all duration-200 z-10"
      >

        <div className="fd fd-1 flex items-center justify-center px-6 py-5">
          {!collapsed && (
            <Image src={Logo} alt="logo" className="w-25 -ml-25" />
          )}
        </div>

        <nav className="flex-1 flex flex-col py-2 overflow-y-auto [scrollbar-width:thin]">
          {menuItems.map(({ key, icon, label }, i) => (
            <div
              key={key}
              onClick={() => router.push(key)}
              className={`fd fd-${i + 2} ${navItemBase} ${isActive(key) ? navItemActive : navItemInactive}`}
            >
              <span className={`inline-flex items-center justify-center w-5 h-5 shrink-0 ${isActive(key) ? 'text-[#6941c6]' : 'text-[#667085]'}`}>
                {icon}
              </span>
              {!collapsed && (
                <span className={`font-medium text-[14px] leading-[20px] ${isActive(key) ? 'text-[#6941c6]' : 'text-[#344054]'}`}>
                  {label}
                </span>
              )}
            </div>
          ))}
        </nav>


        <div
          onClick={() => router.push('/dashboard/settings')}
          className={`fd fd-${menuItems.length + 2} ${navItemBase} ${isActive('/dashboard/settings') ? navItemActive : navItemInactive}`}
        >
          <span className="inline-flex items-center justify-center w-5 h-5 shrink-0">
            <Image src={settingIcon} alt="settings" className="w-[18px] h-[18px]" />
          </span>
          {!collapsed && (
            <span className={`font-medium text-[14px] leading-[20px] ${isActive('/dashboard/settings') ? 'text-[#6941c6]' : 'text-[#344054]'}`}>
              Settings
            </span>
          )}
        </div>


        <div className={`fd fd-${menuItems.length + 3} flex items-center gap-3 px-4 py-4 mt-2 border-t border-gray-200`}>
          <Avatar
            size={36}
            src={user?.user_metadata?.avatar_url}
            className="!bg-[#7f56d9] shrink-0"
          >
            {user?.user_metadata?.name?.[0]?.toUpperCase()}
          </Avatar>
          {!collapsed && (
            <>
              <div className="flex-1 min-w-0">
                <Text className="block text-sm font-medium text-gray-800 truncate">
                  {user?.user_metadata?.name}
                </Text>
                <Text className="block !font-normal !text-sm !leading-5 !tracking-normal !text-[#667085] truncate">
                  {user?.email}
                </Text>
              </div>
              <Button
                type="text"
                icon={<Image src={signOutIcon} alt='img' className='w-4' />}
                onClick={signOut}
                size="small"
                className="!text-gray-400 hover:!text-red-400"
              />
            </>
          )}
        </div>
      </div>


      <div className="flex-1 bg-white min-h-screen">
        {children}
      </div>

    </div>
  )
}