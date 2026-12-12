from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Message
from app.schemas import ContactIn, ContactOut

router = APIRouter()


@router.post("/contact", response_model=ContactOut, status_code=201)
def create_contact(data: ContactIn, db: Session = Depends(get_db)):
    db.add(Message(name=data.name, email=str(data.email), message=data.message))
    db.commit()
    return ContactOut(ok=True, detail="Message received")