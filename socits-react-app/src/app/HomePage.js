import Link from 'next/link'

function Home() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">FloorPlanner</h1>
        <p className="text-gray-600 mb-8">Create and manage your floor plans</p>
        
        <div className="space-x-4">
          <Link 
            href="/dashboard" 
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
          >
            Dashboard
          </Link>
          <Link 
            href="/profile/login" 
            className="bg-gray-600 text-white px-6 py-2 rounded hover:bg-gray-700"
          >
            Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Home;
