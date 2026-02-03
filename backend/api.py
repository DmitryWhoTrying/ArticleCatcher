from fastapi import FastAPI
from Article import article_router
from model import Article
from fastapi.openapi.utils import get_openapi
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

@app.get("/")
async def welcome() -> dict:
	return {"message" : "Hello bro"}

# Разрешаем конкретные origins
origins = [
    "http://localhost:8080",  #локальный сервер с HTML
    "http://127.0.0.1:8080",
    "null"
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type"],
)

app.include_router(article_router)
