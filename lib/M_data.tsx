"use client"
import Image from 'next/image'
import homeIcon from '@/app/assets/HomeIcon.png'
import employeeIcon from '@/app/assets/EmployeeIcon.png'
import jobsIcon from '@/app/assets/JobsIcon.png'
import leavesIcon from '@/app/assets/LeavesIcon.png'
import recordingIcon from '@/app/assets/RecordingIcon.png'
import registrationIcon from '@/app/assets/RegistrationsIcon.png'


export const stepItems = [
    {
      title: 'Enter your Email',
      content: 'Please provide your name and email',
      
    },
    {
      title: 'Check your email',
      content: 'Choose a secure password',
    },
    {
      title: 'Set new password',
      content: 'Start collaborating with your team',
    },
    {
      title: 'Continue to Dashboard',
      content: 'Start collaborating with your team',
    },
  ]


  export const stepItems_email = [
  {
    title: 'Check your email',
    content: 'We sent a verification code to your email',
  },
  {
    title: 'Verify Code',
    content: 'Enter the 6-digit code',
  },
  {
    title: 'Continue to login',
    content: 'Your email is verified',
  },
]

export const menuItems = [
  {
    key: '/dashboard/home',
    icon: <Image src={homeIcon} alt="home" className="w-[18px] h-[18px]" />,
    label: 'Home',
    badge: 10,
  },
  {
    key: '/dashboard/registrations',
    icon: <Image src={registrationIcon} alt="registrations" className="w-[17.5px] h-[18px] ml-0.5" />,
    label: 'Registrations',
  },
  {
    key: '/dashboard/leaves',
    icon: <Image src={leavesIcon} alt="leaves" className="w-[17.5px] h-[17px]" />,
    label: 'Leaves',
  },
  {
    key: '/dashboard/employee',
    icon: <Image src={employeeIcon} alt="employee" className="w-[26px] h-[21px] -ml-1.5" />,
    label: 'Employee',
  },
  {
    key: '/dashboard/jobs',
    icon: <Image src={jobsIcon} alt="jobs" className="w-[19.5px] h-[19px]" />,
    label: 'Jobs',
  },
  {
    key: '/dashboard/recordings',
    icon: <Image src={recordingIcon} alt="recordings" className="w-[18px] h-[18px]" />,
    label: 'Recordings',
  },
]

export const statCards = [
  { label: 'Registration requests', value: 43 },
  { label: 'Leave requests', value: 34 },
  { label: 'Job submissions', value: 23 },
]

export const columns = [
  {
    title: 'Submission Date',
    dataIndex: 'name',
    key: 'name',
    onHeaderCell: () => ({ className: ' !text-[#667085] !font-normal !text-[13.5px] w-sm ' }),
  },
  {
    title: 'Date',
    dataIndex: 'date',
    key: 'date',
    onHeaderCell: () => ({ className: '!text-[#667085] !font-normal !text-[13.5px]' }),
  },
  {
    title: 'Activity',
    dataIndex: 'activity',
    key: 'activity',
    onHeaderCell: () => ({ className: '!text-[#667085] !font-normal !text-[13.5px]' }),
  },
]