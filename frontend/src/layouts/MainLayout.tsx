import React from 'react'
import '../styles/tokens.css'
import { Topbar } from './Topbar'
import { Sidebar } from './Sidebar'

export const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-background">
      <Topbar />
      <Sidebar />
      <div className="p-4 overflow-auto">
        {children}
      </div>
    </div>
  )
}