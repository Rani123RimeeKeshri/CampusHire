import os
from dotenv import load_dotenv
from fastapi import FastAPI
from motor.motor_asyncio import AsyncIOMotorClient

load_dotenv()

app = FastAPI(title="Autonomous RAG Studio API")

client = AsyncIOMotorClient(os.getenv("MONGO_URI"))
db = client[os.getenv("DB_NAME")]


@app.get("/")
async def health_check():
  return {"status": "online", "database": os.getenv("DB_NAME")}


@app.post("/test-user")
async def create_test_user():
  sample_user = {
      "name": "Test Admin",
      "role": "workspace_owner",
      "token_quota": 50000,
  }
  result = await db["users"].insert_one(sample_user)
  return {"message": "User saved!", "inserted_id": str(result.inserted_id)}