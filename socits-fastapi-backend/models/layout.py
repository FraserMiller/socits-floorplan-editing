from sqlmodel import SQLModel, Field
from typing import List, Optional
from datetime import datetime

class Layout_Cell(SQLModel):
    row: int
    col: int

class Layout_Room(SQLModel):
    id: int
    name: str
    color: str
    cells: List[Layout_Cell]

class Layout_Grid_Size(SQLModel):
    rows: int
    cols: int

class Layout_Create(SQLModel):
    name: str
    grid_size: Layout_Grid_Size
    rooms: List[Layout_Room]

class Layout_Update(SQLModel):
    name: Optional[str] = None
    grid_size: Optional[Layout_Grid_Size] = None
    rooms: Optional[List[Layout_Room]] = None

class Layout_Response(SQLModel):
    id: int
    name: str
    grid_size: Layout_Grid_Size
    rooms: List[Layout_Room]
    created_at: datetime
    updated_at: datetime
    user_id: int
