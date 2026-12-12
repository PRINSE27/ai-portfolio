from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import contact

app = FastAPI(title="Portfolio API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://ai-portfolio-rosy-six.vercel.app",
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

app.include_router(contact.router)


@app.get("/health")
def health():
    return {"status": "ok"}