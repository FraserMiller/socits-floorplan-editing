'use client'
import Link from 'next/link'

export default function LayoutsDashboard() {
  // Mock data for layouts
  const layouts = [
    { id: 1, name: "Office Floor Plan" },
    { id: 2, name: "Kitchen Layout" },
    { id: 3, name: "Living Room Plan" },
    { id: 4, name: "Bedroom Suite" }
  ]

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Layouts</h1>
          <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            + New Layout
          </button>
        </div>
        
        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            <h2 className="text-lg font-medium mb-4">Saved Layouts</h2>
            
            <div className="space-y-4">
              {layouts.map((layout) => (
                <div key={layout.id} className="flex items-center justify-between p-4 border rounded">
                  <span className="text-gray-900">{layout.name}</span>
                  <div className="flex space-x-2">
                    <button className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700">
                      Edit
                    </button>
                    <button className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700">
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
