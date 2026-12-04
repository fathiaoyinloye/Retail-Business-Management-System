import React from 'react'
import './tokens.css'

export const PrimaryButton = ({ children, onClick, disabled, className }: {
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  className?: string
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2 bg-primary text-white rounded hover:bg-primary-dark transition-colors ${className}`}
    >
      {children}
    </button>
  )
}

export const SecondaryButton = ({ children, onClick, disabled, className }: {
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  className?: string
}) => {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`px-4 py-2 bg-background border border-primary text-primary rounded hover:bg-primary-transition transition-colors ${className}`}
    >
      {children}
    </button>
  )
}