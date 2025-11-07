'use client'
import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { getUserLayouts, createLayout, updateLayout, deleteLayout, fetchCurrentUser, userLogoutRequest } from '../../_data-access/api-routes'

export default function LayoutsDashboard() {
  const [layouts, setLayouts] = useState([])
  
  // Load layouts from database and check authentication
  useEffect(() => {
    const loadLayouts = async () => {
      // Check authentication using HttpOnly cookies
      try {
        const authResp = await fetchCurrentUser()
        if (authResp.status === 401) {
          window.location.href = '/profile/login'
          return
        }
        
        // If authenticated, load layouts
        const userLayouts = await getUserLayouts()
        setLayouts(userLayouts)
      } catch (error) {
        console.error('Failed to load layouts:', error)
        // If there's an error, show empty state
        setLayouts([])
      }
    }
    
    loadLayouts()
  }, [])

  // Load custom room names from localStorage
  useEffect(() => {
    const savedCustomRooms = localStorage.getItem('customRoomNames')
    if (savedCustomRooms) {
      try {
        setCustomRoomNames(JSON.parse(savedCustomRooms))
      } catch (error) {
        console.error('Failed to load custom room names:', error)
      }
    }
  }, [])
  
  const [isCreating, setIsCreating] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [editingLayoutId, setEditingLayoutId] = useState(null)
  const [gridSize, setGridSize] = useState({ rows: 20, cols: 20 })
  const [grid, setGrid] = useState([])
  const [rooms, setRooms] = useState([])
  const [currentRoom, setCurrentRoom] = useState(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [showRoomNameModal, setShowRoomNameModal] = useState(false)
  const [showRoomEditModal, setShowRoomEditModal] = useState(false)
  const [roomName, setRoomName] = useState('')
  const [editingRoomId, setEditingRoomId] = useState(null)
  const [layoutName, setLayoutName] = useState('')
  const [showGridSizeModal, setShowGridSizeModal] = useState(false)
  const [tempGridSize, setTempGridSize] = useState({ rows: 20, cols: 20 })
  const [selectedPredefinedRoom, setSelectedPredefinedRoom] = useState('')
  const [customRoomNames, setCustomRoomNames] = useState([])

  // Base predefined room names
  const basePredefinedRooms = [
    'Corridor',
    'Classroom',
    'The Lunch Room',
    'Toilets',
    'Staff Room',
    'Reception',
    'School Doctor',
    'PE Changing Room',
    'Hall (PE only)',
    'Hall (assembly+PE)'
  ]

  // Combined predefined rooms (base + custom)
  const predefinedRooms = [...basePredefinedRooms, ...customRoomNames]

  useEffect(() => {
    if (!isEditing && !isCreating) {
      const newGrid = Array(gridSize.rows).fill(null).map(() => 
        Array(gridSize.cols).fill(null)
      )
      setGrid(newGrid)
    }
  }, [gridSize, isEditing, isCreating])

  const handleNewLayout = () => {
    setIsCreating(true)
    setIsEditing(false)
    setEditingLayoutId(null)
    setRooms([])
    setCurrentRoom(null)
    setSelectedRoom(null)
    setLayoutName('')
    setIsDrawing(false)
    setIsDeleting(false)
    setShowRoomNameModal(false)
    setShowRoomEditModal(false)
    setShowGridSizeModal(false)
    setRoomName('')
    setEditingRoomId(null)
    setTempGridSize(gridSize) // Use current gridSize instead of hardcoded value
    const newGrid = Array(gridSize.rows).fill(null).map(() => 
      Array(gridSize.cols).fill(null)
    )
    setGrid(newGrid)
  }

  const handleEditLayout = (layout) => {
    setIsCreating(true)
    setIsEditing(true)
    setEditingLayoutId(layout.id)
    setLayoutName(layout.name)
    setRooms(layout.rooms || [])
    
    const newGridSize = layout.grid_size || { rows: 20, cols: 20 }
    setGridSize(newGridSize)
    
    // Reconstruct grid from rooms data
    const newGrid = Array(newGridSize.rows).fill(null).map(() => 
      Array(newGridSize.cols).fill(null)
    )
    
    // Fill grid with room data
    if (layout.rooms) {
      layout.rooms.forEach(room => {
        room.cells.forEach(cell => {
          if (cell.row < newGrid.length && cell.col < newGrid[0].length) {
            newGrid[cell.row][cell.col] = room.id
          }
        })
      })
    }
    
    setGrid(newGrid)
    setCurrentRoom(null)
    setSelectedRoom(null)
    setIsDrawing(false)
    setIsDeleting(false)
    setShowRoomNameModal(false)
    setShowRoomEditModal(false)
    setShowGridSizeModal(false)
    setRoomName('')
    setEditingRoomId(null)
    setTempGridSize(newGridSize)
  }

  const handleDeleteLayout = async (layoutId) => {
    try {
      await deleteLayout(layoutId)
      setLayouts(prev => prev.filter(layout => layout.id !== layoutId))
    } catch (error) {
      console.error('Failed to delete layout:', error)
      alert('Failed to delete layout. Please try again.')
    }
  }

  const handleCellMouseDown = (row, col, event) => {
    if (!isCreating) return

    // Right click - start deleting
    if (event.button === 2) {
      setIsDeleting(true)
      const cellValue = grid[row][col]
      if (cellValue) {
        const newGrid = [...grid]
        newGrid[row][col] = null
        setGrid(newGrid)
        
        // Update the room's cells array
        const room = rooms.find(r => r.id === cellValue)
        if (room) {
          const updatedRoom = {
            ...room,
            cells: room.cells.filter(cell => !(cell.row === row && cell.col === col))
          }
          
          // If room has no cells left, remove it entirely
          if (updatedRoom.cells.length === 0) {
            setRooms(prev => prev.filter(r => r.id !== cellValue))
          } else {
            setRooms(prev => prev.map(r => r.id === cellValue ? updatedRoom : r))
          }
        }
      }
      return
    }

    // Left click - start drawing or expand existing room
    if (event.button === 0) {
      const cellValue = grid[row][col]
      
      if (cellValue) {
        // Clicking on an existing room - expand it
        const existingRoom = rooms.find(r => r.id === cellValue)
        if (existingRoom) {
          setCurrentRoom(existingRoom)
          setIsDrawing(true)
        }
      } else {
        // Clicking on empty space - create new room
        const newRoomId = rooms.length + 1
        const newRoom = {
          id: newRoomId,
          name: '',
          cells: [{ row, col }],
          color: getRandomColor() // Will be updated when room name is set
        }
        
        const newGrid = [...grid]
        newGrid[row][col] = newRoomId
        setGrid(newGrid)
        
        setCurrentRoom(newRoom)
        setIsDrawing(true)
      }
    }
  }

  const handleCellMouseEnter = (row, col, event) => {
    if (isDrawing && currentRoom) {
      const newGrid = [...grid]
      if (!newGrid[row][col]) {
        newGrid[row][col] = currentRoom.id
        setGrid(newGrid)
        
        const updatedRoom = {
          ...currentRoom,
          cells: [...currentRoom.cells, { row, col }]
        }
        setCurrentRoom(updatedRoom)
      }
    }
    
    if (isDeleting) {
      const cellValue = grid[row][col]
      if (cellValue) {
        const newGrid = [...grid]
        newGrid[row][col] = null
        setGrid(newGrid)
        
        // Update the room's cells array
        const room = rooms.find(r => r.id === cellValue)
        if (room) {
          const updatedRoom = {
            ...room,
            cells: room.cells.filter(cell => !(cell.row === row && cell.col === col))
          }
          
          // If room has no cells left, remove it entirely
          if (updatedRoom.cells.length === 0) {
            setRooms(prev => prev.filter(r => r.id !== cellValue))
          } else {
            setRooms(prev => prev.map(r => r.id === cellValue ? updatedRoom : r))
          }
        }
      }
    }
  }

  const handleMouseUp = () => {
    if (isDrawing && currentRoom) {
      setIsDrawing(false)
      
      // Check if this is a new room or expanding an existing one
      const existingRoomIndex = rooms.findIndex(r => r.id === currentRoom.id)
      
      if (existingRoomIndex === -1) {
        // This is a new room
        setRooms(prev => [...prev, currentRoom])
        setShowRoomNameModal(true)
      } else {
        // This is an existing room being expanded - update it
        setRooms(prev => prev.map(r => r.id === currentRoom.id ? currentRoom : r))
      }
      
      setCurrentRoom(null)
    }
    
    if (isDeleting) {
      setIsDeleting(false)
    }
  }

  const getRandomColor = () => {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
      '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
      '#FF8A80', '#80CBC4', '#81D4FA', '#A5D6A7',
      '#FFF59D', '#CE93D8', '#80CEE1', '#FFCC80'
    ]
    
    // Get colors already used by existing rooms
    const usedColors = rooms.map(room => room.color)
    
    // Find available colors (not used yet)
    const availableColors = colors.filter(color => !usedColors.includes(color))
    
    // If all colors are used, return a random one (fallback)
    if (availableColors.length === 0) {
      return colors[Math.floor(Math.random() * colors.length)]
    }
    
    // Return a random color from available colors
    return availableColors[Math.floor(Math.random() * availableColors.length)]
  }

  const handlePredefinedRoomSelect = (roomType) => {
    setSelectedPredefinedRoom(roomType)
    setRoomName(roomType)
  }

  const addCustomRoomName = (roomName) => {
    if (roomName && roomName.trim() && !basePredefinedRooms.includes(roomName.trim()) && !customRoomNames.includes(roomName.trim())) {
      const newCustomRooms = [...customRoomNames, roomName.trim()]
      setCustomRoomNames(newCustomRooms)
      // Save to localStorage
      localStorage.setItem('customRoomNames', JSON.stringify(newCustomRooms))
    }
  }

  const handleSaveRoomName = () => {
    const finalRoomName = roomName.trim() || selectedPredefinedRoom || `Room ${rooms[rooms.length - 1].id}`
    
    // Add custom room name to the list if it's not already there
    if (roomName.trim() && !basePredefinedRooms.includes(roomName.trim())) {
      addCustomRoomName(roomName.trim())
    }
    
    const updatedRooms = rooms.map(room => 
      room.id === rooms[rooms.length - 1].id 
        ? { ...room, name: finalRoomName }
        : room
    )
    setRooms(updatedRooms)
    setRoomName('')
    setSelectedPredefinedRoom('')
    setShowRoomNameModal(false)
  }

  const handleSaveLayout = async () => {
    console.log('=== SAVE LAYOUT DEBUG ===')
    console.log('Layout name:', layoutName)
    console.log('Layout name trimmed:', layoutName.trim())
    console.log('Rooms length:', rooms.length)
    console.log('Rooms:', rooms)
    console.log('Is editing:', isEditing)
    console.log('Editing layout ID:', editingLayoutId)
    console.log('Grid size:', gridSize)
    
    if (!layoutName.trim()) {
      console.error('SAVE FAILED: Layout name is empty')
      alert('Please enter a layout name')
      return
    }
    
    if (rooms.length === 0) {
      console.error('SAVE FAILED: No rooms to save')
      alert('Please add at least one room before saving')
      return
    }
    
    try {
      const layoutData = {
        name: layoutName,
        grid_size: gridSize,
        rooms: rooms
      }
      
      console.log('Layout data to save:', layoutData)
      
      if (isEditing) {
        console.log('Updating existing layout with ID:', editingLayoutId)
        // Update existing layout
        const updatedLayout = await updateLayout(editingLayoutId, layoutData)
        console.log('Updated layout response:', updatedLayout)
        setLayouts(prev => prev.map(layout => 
          layout.id === editingLayoutId ? updatedLayout : layout
        ))
      } else {
        console.log('Creating new layout')
        // Create new layout
        const newLayout = await createLayout(layoutData)
        console.log('New layout response:', newLayout)
        setLayouts(prev => [...prev, newLayout])
      }
      
      console.log('Save successful, resetting form')
      setIsCreating(false)
      setIsEditing(false)
      setEditingLayoutId(null)
      setLayoutName('')
      setRooms([])
      setGrid([])
    } catch (error) {
      console.error('SAVE FAILED with error:', error)
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        response: error.response
      })
      alert(`Failed to save layout: ${error.message}`)
    }
  }

  const handleRoomClick = (roomId) => {
    // Toggle selection - if clicking the same room, deselect it
    setSelectedRoom(prevSelectedRoom => prevSelectedRoom === roomId ? null : roomId)
  }

  const handleEditRoomName = (roomId) => {
    const room = rooms.find(r => r.id === roomId)
    if (room) {
      setEditingRoomId(roomId)
      setRoomName(room.name === `Room ${room.id}` ? '' : room.name)
      setSelectedPredefinedRoom('')
      setShowRoomEditModal(true)
    }
  }

  const handleSaveRoomEdit = () => {
    const finalRoomName = roomName.trim() || selectedPredefinedRoom || `Room ${editingRoomId}`
    
    // Add custom room name to the list if it's not already there
    if (roomName.trim() && !basePredefinedRooms.includes(roomName.trim())) {
      addCustomRoomName(roomName.trim())
    }
    
    const updatedRooms = rooms.map(room => 
      room.id === editingRoomId 
        ? { ...room, name: finalRoomName }
        : room
    )
    setRooms(updatedRooms)
    setRoomName('')
    setSelectedPredefinedRoom('')
    setEditingRoomId(null)
    setShowRoomEditModal(false)
  }

  const handleDeleteRoom = (roomId) => {
    const newGrid = grid.map(row => 
      row.map(cell => cell === roomId ? null : cell)
    )
    setGrid(newGrid)
    setRooms(prev => prev.filter(room => room.id !== roomId))
    setSelectedRoom(null)
  }

  const handleChangeGridSize = () => {
    setShowGridSizeModal(true)
    setTempGridSize(gridSize)
  }

  const handleSaveGridSize = () => {
    // Validate grid size
    if (tempGridSize.rows < 5 || tempGridSize.rows > 100 || tempGridSize.cols < 5 || tempGridSize.cols > 100) {
      alert('Grid size must be between 5x5 and 100x100')
      return
    }

    // Create new grid with new size
    const newGrid = Array(tempGridSize.rows).fill(null).map(() => 
      Array(tempGridSize.cols).fill(null)
    )

    // If we're editing an existing layout, try to preserve existing rooms
    if (rooms.length > 0) {
      rooms.forEach(room => {
        room.cells.forEach(cell => {
          if (cell.row < tempGridSize.rows && cell.col < tempGridSize.cols) {
            newGrid[cell.row][cell.col] = room.id
          }
        })
      })
      
      // Remove rooms that are completely outside the new grid
      const validRooms = rooms.filter(room => 
        room.cells.some(cell => cell.row < tempGridSize.rows && cell.col < tempGridSize.cols)
      )
      
      // Update rooms to only include cells within the new grid
      const updatedRooms = validRooms.map(room => ({
        ...room,
        cells: room.cells.filter(cell => cell.row < tempGridSize.rows && cell.col < tempGridSize.cols)
      }))
      
      setRooms(updatedRooms)
    }

    setGridSize(tempGridSize)
    setGrid(newGrid)
    setShowGridSizeModal(false)
  }

  const createRoomNameToNumberMapping = (rooms) => {
    const mapping = {}
    let nextNumber = 2 // Start from 2 (0 = inaccessible, 1 = corridor)
    
    // First pass: identify corridors and assign them number 1
    const corridors = rooms.filter(room => 
      room.name.toLowerCase().includes('corridor') || 
      room.name.toLowerCase().includes('hallway') ||
      room.name.toLowerCase().includes('passage')
    )
    
    corridors.forEach(room => {
      if (!mapping[room.name]) {
        mapping[room.name] = 1
      }
    })
    
    // Second pass: assign numbers to other rooms
    rooms.forEach(room => {
      if (!mapping[room.name]) {
        mapping[room.name] = nextNumber
        nextNumber++
      }
    })
    
    return mapping
  }

  const exportLayoutToCSV = (layout) => {
    const { rows, cols } = layout.grid_size
    
    // Create room name to number mapping
    const roomNameToNumber = createRoomNameToNumberMapping(layout.rooms)
    
    // Initialize matrix with all 0s (inaccessible)
    const matrix = Array(rows).fill().map(() => Array(cols).fill(0))
    
    // Fill matrix with room numbers
    layout.rooms.forEach(room => {
      const roomNumber = roomNameToNumber[room.name]
      room.cells.forEach(cell => {
        if (cell.row >= 0 && cell.row < rows && cell.col >= 0 && cell.col < cols) {
          matrix[cell.row][cell.col] = roomNumber
        }
      })
    })
    
    // Create CSV content with raw matrix first, then descriptive text and legend
    let csvContent = ''
    
    // Add raw matrix data first (no descriptive text)
    matrix.forEach(row => {
      csvContent += row.join(',') + '\n'
    })
    
    // Add separator and descriptive information
    csvContent += '\n\nFLOORPLAN INFORMATION\n'
    csvContent += `Grid Size: ${rows}x${cols}\n`
    
    // Add legend section
    csvContent += '\nFLOORPLAN LEGEND\n'
    csvContent += 'Number,Room Name,Description\n'
    csvContent += '0,Inaccessible,Areas that cannot be accessed\n'
    csvContent += '1,Corridor,Passageways and hallways\n'
    
    // Add room legend entries
    const sortedRooms = Object.entries(roomNameToNumber)
      .filter(([name, number]) => number > 1) // Skip corridors (already added)
      .sort((a, b) => a[1] - b[1]) // Sort by number
    
    sortedRooms.forEach(([roomName, number]) => {
      csvContent += `${number},"${roomName}",Room or functional area\n`
    })
    
    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `${layout.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_floorplan_matrix.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const exportCurrentLayoutToCSV = () => {
    if (!layoutName.trim() || rooms.length === 0) {
      alert('Please save the layout first before exporting')
      return
    }
    
    const currentLayout = {
      name: layoutName,
      grid_size: gridSize,
      rooms: rooms,
      grid: grid
    }
    
    exportLayoutToCSV(currentLayout)
  }

  const getCellColor = (cellValue) => {
    if (!cellValue) return 'bg-gray-100'
    const room = rooms.find(r => r.id === cellValue)
    return room ? `bg-[${room.color}]` : 'bg-gray-100'
  }

  const getCellStyle = (cellValue) => {
    if (!cellValue) return { backgroundColor: '#f3f4f6' }
    const room = rooms.find(r => r.id === cellValue)
    return room ? { backgroundColor: room.color } : { backgroundColor: '#f3f4f6' }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with navigation and user info */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="text-blue-600 hover:text-blue-700 font-medium">
                ← Back to Dashboard
              </Link>
              <div className="h-6 w-px bg-gray-300"></div>
              <h1 className="text-2xl font-bold text-gray-900">FloorPlanner</h1>
              <div className="h-6 w-px bg-gray-300"></div>
              <span className="text-gray-500">Layouts</span>
            </div>
            
            {/* User Info and Logout */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-medium">U</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">User</p>
                  <p className="text-xs text-gray-500">Authenticated</p>
                </div>
                
                <button
                  onClick={async () => {
                    try {
                      const resp = await userLogoutRequest()
                      if (resp.status === 200) {
                        window.location.href = '/profile/login'
                      } else {
                        console.error('Logout failed:', resp.status)
                        // Still redirect on error
                        window.location.href = '/profile/login'
                      }
                    } catch (error) {
                      console.error('Logout error:', error)
                      // Still redirect on error
                      window.location.href = '/profile/login'
                    }
                  }}
                  className="bg-gray-100 text-gray-700 px-3 py-2 rounded-lg text-sm hover:bg-gray-200 transition-colors"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto p-8">
        {!isCreating ? (
          // Layouts List View
          <>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900">Layouts</h1>
              <button 
                onClick={handleNewLayout}
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                + New Layout
              </button>
            </div>
            
            <div className="bg-white rounded-lg shadow">
              <div className="p-6">
                <h2 className="text-lg font-medium mb-4">Saved Layouts</h2>
                
                <div className="space-y-4">
                  {layouts.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500 text-lg">No layouts created yet</p>
                      <p className="text-gray-400 text-sm mt-2">Click "New Layout" to create your first floor plan</p>
                    </div>
                  ) : (
                    layouts.map((layout) => (
                    <div key={layout.id} className="flex items-center justify-between p-4 border rounded">
                      <span className="text-gray-900">{layout.name}</span>
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => exportLayoutToCSV(layout)}
                          className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                          title="Export to CSV"
                        >
                          Export
                        </button>
                        <button 
                          onClick={() => handleEditLayout(layout)}
                          className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDeleteLayout(layout.id)}
                          className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
                </div>
              </div>
            </div>
          </>
        ) : (
          // Floor Plan Creation View
          <>
            <div className="flex justify-between items-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900">
                {isEditing ? 'Edit Floor Plan' : 'Create New Floor Plan'}
              </h1>
                               <div className="flex space-x-4">
                   <input
                     type="text"
                     placeholder="Enter layout name"
                     value={layoutName}
                     onChange={(e) => setLayoutName(e.target.value)}
                     className="px-4 py-2 border rounded-lg border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none text-gray-900 placeholder-gray-500"
                   />
                                 <button 
                   onClick={handleSaveLayout}
                   disabled={!layoutName.trim() || rooms.length === 0}
                   className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:bg-gray-400"
                 >
                   {isEditing ? 'Update Layout' : 'Save Layout'}
                 </button>
                 <button 
                   onClick={exportCurrentLayoutToCSV}
                   disabled={!layoutName.trim() || rooms.length === 0}
                   className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 disabled:bg-gray-400"
                   title="Export current layout to CSV"
                 >
                   Export
                 </button>
                <button 
                  onClick={() => {
                    setIsCreating(false)
                    setIsEditing(false)
                    setEditingLayoutId(null)
                    setLayoutName('')
                  }}
                  className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </div>

            <div className="flex gap-8">
              {/* Grid Canvas */}
              <div className="flex-1">
                <div className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-medium">Floor Plan Grid</h2>
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-gray-600">
                        Current size: {gridSize.rows} × {gridSize.cols}
                      </span>
                      <button
                        onClick={handleChangeGridSize}
                        className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
                      >
                        Change Size
                      </button>
                    </div>
                  </div>
                  <div className="mb-4">
                    <p className="text-sm text-gray-700 mb-2 font-medium">
                      Click and drag to create rooms. Each room will be assigned a random color.
                    </p>
                    <div className="flex items-center space-x-2 text-xs text-gray-700 font-medium">
                      <span>• Left click and drag to create/expand rooms</span>
                      <span>• Right click and drag to delete cells</span>
                      <span>• Release to finish</span>
                    </div>
                  </div>
                  
                                     <div 
                     className="grid gap-0 border border-gray-300 select-none"
                     style={{
                       gridTemplateColumns: `repeat(${gridSize.cols}, 20px)`,
                       gridTemplateRows: `repeat(${gridSize.rows}, 20px)`
                     }}
                     onMouseUp={handleMouseUp}
                   >
                    {grid.map((row, rowIndex) => 
                      row.map((cell, colIndex) => (
                                                 <div
                           key={`${rowIndex}-${colIndex}`}
                           className={`w-5 h-5 border border-gray-300 cursor-crosshair transition-all duration-150 hover:scale-110 ${
                             selectedRoom === cell ? 'ring-2 ring-blue-500 ring-offset-1' : ''
                           }`}
                           style={getCellStyle(cell)}
                           onMouseDown={(e) => handleCellMouseDown(rowIndex, colIndex, e)}
                           onMouseEnter={(e) => handleCellMouseEnter(rowIndex, colIndex, e)}
                           onContextMenu={(e) => e.preventDefault()}
                         />
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* Rooms Panel */}
              <div className="w-80">
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-lg font-medium mb-4">Rooms</h2>
                  
                                     {rooms.length === 0 ? (
                     <p className="text-gray-700 text-sm font-medium">No rooms created yet. Start drawing on the grid!</p>
                   ) : (
                    <div className="space-y-3">
                      {rooms.map((room) => (
                        <div 
                          key={room.id}
                          className={`p-3 rounded border cursor-pointer transition-colors ${
                            selectedRoom === room.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                          }`}
                          onClick={() => handleRoomClick(room.id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                                           <div 
                               className="w-4 h-4 rounded border border-gray-300 shadow-sm"
                               style={{ backgroundColor: room.color }}
                             />
                              <span className="font-medium">
                                {room.name}
                              </span>
                            </div>
                            <div className="flex space-x-1">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleEditRoomName(room.id)
                                }}
                                className="text-blue-600 hover:text-blue-800 text-sm px-1"
                                title="Edit room name"
                              >
                                ✎
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  handleDeleteRoom(room.id)
                                }}
                                className="text-red-600 hover:text-red-800 text-sm px-1"
                                title="Delete room"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                                                     <p className="text-xs text-gray-700 mt-1 font-medium">
                             {room.cells.length} cells
                           </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Room Name Modal */}
        {showRoomNameModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96">
              <h3 className="text-lg font-medium mb-4">Name Your Room</h3>
              <p className="text-sm text-gray-600 mb-4">Choose from predefined options or enter a custom name</p>
              
              {/* Predefined Room Types */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quick Select:
                </label>
                <div className="grid grid-cols-3 gap-2 max-h-32 overflow-y-auto border rounded-lg p-2">
                  {predefinedRooms.map((roomType) => {
                    const isCustomRoom = customRoomNames.includes(roomType)
                    return (
                      <button
                        key={roomType}
                        onClick={() => handlePredefinedRoomSelect(roomType)}
                        className={`px-3 py-2 text-xs rounded border transition-colors ${
                          selectedPredefinedRoom === roomType
                            ? 'bg-blue-100 border-blue-500 text-blue-700'
                            : isCustomRoom
                            ? 'bg-green-50 border-green-300 text-green-700 hover:bg-green-100'
                            : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                        }`}
                        title={isCustomRoom ? 'Your custom room name' : 'Predefined room type'}
                      >
                        {roomType}
                        {isCustomRoom && <span className="ml-1 text-green-600">★</span>}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Custom Room Name Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Custom Name:
                </label>
                <input
                  type="text"
                  placeholder="Enter custom room name"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  className="w-full px-4 py-3 border rounded-lg border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none text-gray-900 placeholder-gray-500 text-lg"
                  autoFocus
                />
              </div>

              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => {
                    setShowRoomNameModal(false)
                    setRoomName('')
                    setSelectedPredefinedRoom('')
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveRoomName}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Room Edit Modal */}
        {showRoomEditModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96">
              <h3 className="text-lg font-medium mb-4">Edit Room Name</h3>
              <p className="text-sm text-gray-600 mb-4">Choose from predefined options or enter a custom name</p>
              
              {/* Predefined Room Types */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quick Select:
                </label>
                <div className="grid grid-cols-3 gap-2 max-h-32 overflow-y-auto border rounded-lg p-2">
                  {predefinedRooms.map((roomType) => {
                    const isCustomRoom = customRoomNames.includes(roomType)
                    return (
                      <button
                        key={roomType}
                        onClick={() => handlePredefinedRoomSelect(roomType)}
                        className={`px-3 py-2 text-xs rounded border transition-colors ${
                          selectedPredefinedRoom === roomType
                            ? 'bg-blue-100 border-blue-500 text-blue-700'
                            : isCustomRoom
                            ? 'bg-green-50 border-green-300 text-green-700 hover:bg-green-100'
                            : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                        }`}
                        title={isCustomRoom ? 'Your custom room name' : 'Predefined room type'}
                      >
                        {roomType}
                        {isCustomRoom && <span className="ml-1 text-green-600">★</span>}
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Custom Room Name Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Custom Name:
                </label>
                <input
                  type="text"
                  placeholder="Enter custom room name"
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  className="w-full px-4 py-3 border rounded-lg border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none text-gray-900 placeholder-gray-500 text-lg"
                  autoFocus
                />
              </div>

              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => {
                    setShowRoomEditModal(false)
                    setRoomName('')
                    setSelectedPredefinedRoom('')
                    setEditingRoomId(null)
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveRoomEdit}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Save
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Grid Size Modal */}
        {showGridSizeModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96">
              <h3 className="text-lg font-medium mb-4">Change Grid Size</h3>
              <p className="text-sm text-gray-600 mb-4">
                Set the dimensions for your floor plan grid. Minimum: 5×5, Maximum: 100×100
              </p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Rows
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={tempGridSize.rows}
                    onChange={(e) => setTempGridSize(prev => ({ ...prev, rows: parseInt(e.target.value) || 5 }))}
                    className="w-full px-4 py-3 border rounded-lg border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none text-gray-900"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Columns
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="100"
                    value={tempGridSize.cols}
                    onChange={(e) => setTempGridSize(prev => ({ ...prev, cols: parseInt(e.target.value) || 5 }))}
                    className="w-full px-4 py-3 border rounded-lg border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 focus:outline-none text-gray-900"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 mt-6">
                <button
                  onClick={() => {
                    setShowGridSizeModal(false)
                    setTempGridSize(gridSize)
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveGridSize}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Apply Changes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
