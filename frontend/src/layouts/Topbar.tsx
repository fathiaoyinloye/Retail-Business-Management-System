import React from 'react'
import '../styles/tokens.css'

export const Topbar = () => {
  return (
    <header className="h-16 bg-background border-b border-border flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <h1 className="text-heading-1 font-bold text-main-text">RBMS</h1>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-caption text-muted-text">Business Owner</span>
        <button className="px-3 py-1 bg-secondary rounded text-sm text-muted-text">
          Shop: Default
        </button>
        <button className="px-3 py-1 bg-secondary rounded text-sm text-muted-text">
          Logout
        </button>
      </div>
    </header>
  )
}