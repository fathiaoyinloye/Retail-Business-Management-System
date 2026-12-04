import React from 'react'
import '../styles/tokens.css'

export const Sidebar = () => {
  return (
    <nav className="w-64 h-screen bg-surface border-r border-border flex-shrink-0">
      <div className="p-4 border-b border-border">
        <h2 className="text-heading-2 font-medium text-main-text">RBMS</h2>
      </div>
      <ul className="p-2 space-y-1">
        <li>
          <a href="#shop" className="flex items-center px-3 py-2 rounded hover:bg-primary-transition text-main-text">
            <span className="mr-2">Shops</span>
          </a>
        </li>
        <li>
          <a href="#product" className="flex items-center px-3 py-2 rounded hover:bg-primary-transition text-main-text">
            <span className="mr-2">Products</span>
          </a>
        </li>
        <li>
          <a href="#inventory" className="flex items-center px-3 py-2 rounded hover:bg-primary-transition text-main-text">
            <span className="mr-2">Inventory</span>
          </a>
        </li>
        <li>
          <a href="#sales" className="flex items-center px-3 py-2 rounded hover:bg-primary-transition text-main-text">
            <span className="mr-2">Sales</span>
          </a>
        </li>
        <li>
          <a href="#reports" className="flex items-center px-3 py-2 rounded hover:bg-primary-transition text-main-text">
            <span className="mr-2">Reports</span>
          </a>
        </li>
      </ul>
      <div className="p-4 border-t border-border mt-auto">
        <div className="text-caption text-muted-text">v1.0.0</div>
      </div>
    </nav>
  )
}