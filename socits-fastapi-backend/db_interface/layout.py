from sqlmodel import Field, SQLModel, Relationship, Column, JSON, select
from db_interface.session import get_session
from db_interface.user import User
from models import layout as layout_models
from datetime import datetime
from typing import List, Optional

class Layout(SQLModel, table=True):
    id: int | None = Field(primary_key=True, default=None)
    name: str = Field(max_length=100)
    grid_size: dict = Field(sa_column=Column(JSON))  # Store as JSON
    rooms: dict = Field(sa_column=Column(JSON))  # Store as JSON
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    user_id: int = Field(foreign_key="user.id")
    user: User = Relationship()

async def create_layout(user_id: int, layout_data: layout_models.Layout_Create) -> Layout:
    for sesh in get_session():
        layout = Layout(
            name=layout_data.name,
            grid_size=layout_data.grid_size.model_dump(),
            rooms=[room.model_dump() for room in layout_data.rooms],
            user_id=user_id
        )
        sesh.add(layout)
        sesh.commit()
        sesh.refresh(layout)
        return layout

async def get_user_layouts(user_id: int) -> List[Layout]:
    for sesh in get_session():
        statement = select(Layout).where(Layout.user_id == user_id).order_by(Layout.updated_at.desc())
        result = sesh.exec(statement).all()
        return result

async def get_layout_by_id(layout_id: int, user_id: int) -> Optional[Layout]:
    for sesh in get_session():
        statement = select(Layout).where(Layout.id == layout_id, Layout.user_id == user_id)
        result = sesh.exec(statement).first()
        return result

async def update_layout(layout_id: int, user_id: int, layout_data: layout_models.Layout_Update) -> Optional[Layout]:
    for sesh in get_session():
        statement = select(Layout).where(Layout.id == layout_id, Layout.user_id == user_id)
        layout = sesh.exec(statement).first()
        
        if not layout:
            return None
            
        # Update fields if provided
        if layout_data.name is not None:
            layout.name = layout_data.name
        if layout_data.grid_size is not None:
            layout.grid_size = layout_data.grid_size.model_dump()
        if layout_data.rooms is not None:
            layout.rooms = [room.model_dump() for room in layout_data.rooms]
            
        layout.updated_at = datetime.utcnow()
        sesh.add(layout)
        sesh.commit()
        sesh.refresh(layout)
        return layout

async def delete_layout(layout_id: int, user_id: int) -> bool:
    for sesh in get_session():
        statement = select(Layout).where(Layout.id == layout_id, Layout.user_id == user_id)
        layout = sesh.exec(statement).first()
        
        if not layout:
            return False
            
        sesh.delete(layout)
        sesh.commit()
        return True
