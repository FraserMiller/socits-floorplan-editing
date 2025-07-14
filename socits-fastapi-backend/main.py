from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

# Model for handling login
class LoginQuery(BaseModel):
    username: str
    password: str

@app.get("/")
async def root():
    return {"message": "Hello World"}

@app.post("/login/")
async def login(log_q: LoginQuery):
    print(f'Username:{log_q.username} Password:{log_q.password}') 
    return 'request received'
