'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { fetchCurrentUser } from '/src/app/_data-access/api-routes'

export default function Navigation() {
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function checkUser() {
      try {
        const resp = await fetchCurrentUser()
        if (resp.status === 200) {
          const data = await resp.json()
          setUser(data.current_user)
        }
      } catch (err) {
        // User not logged in, that's okay
        console.log('User not authenticated')
      } finally {
        setIsLoading(false)
      }
    }
    checkUser()
  }, [])

  const isAdmin = user?.role === 'Admin'

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link href={"/"} className="text-xl font-bold text-gray-900">
              FloorPlanner
            </Link>
            <div className="hidden md:flex space-x-6">
              <Link href={"/"} className="text-gray-600 hover:text-gray-900">Home</Link>
              <Link href={"/dashboard"} className="text-gray-600 hover:text-gray-900">Dashboard</Link>
              <Link href={"/dashboard/layouts"} className="text-gray-600 hover:text-gray-900">Layouts</Link>
              {!isLoading && isAdmin && (
                <Link href={"/dashboard/admin"} className="text-gray-600 hover:text-gray-900">
                  <span className="flex items-center">
                    Admin Panel
                    <svg className="w-4 h-4 ml-1 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </span>
                </Link>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {!isLoading && user ? (
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{user.email}</p>
                  <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                </div>
              </div>
            ) : (
              <Link href={"/profile/login"} className="text-gray-600 hover:text-gray-900">Login</Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

