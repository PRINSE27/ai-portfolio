from fastapi import APIRouter

from app.schemas import ContactIn, ContactOut

router = APIRouter()


@router.post("/contact", response_model=ContactOut, status_code=201)
def create_contact(data: ContactIn):
    # Step 18 will save this message in PostgreSQL.
    return ContactOut(ok=True, detail="Message received")