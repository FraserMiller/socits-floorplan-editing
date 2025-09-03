'use client'
import Link from 'next/link'
import Cookies from 'js-cookie'
import {checkForCurrentUser} from '/src/app/_data-access/api-routes'
import {useState} from "react";

export default function Dashboard() {
  const [curUser, setCurUser] = useState(checkForCurrentUser())

  const identity = () => {
    let ident = ""
    if(curUser){
      curUser.then(() => ident.concat(`, ${curUser.username}`))
    }
    return ident
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard {identity()}</h1>
        
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Welcome to FloorPlanner</h2>
          <p className="text-gray-600 mb-6">Manage your floor plans and layouts.</p>
          
          <Link 
            href="/dashboard/layouts" 
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            View Layouts
          </Link>
        </div>
      </div>
    </div>
  )
}
