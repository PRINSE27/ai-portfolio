from pydantic import BaseModel, ConfigDict, EmailStr, Field


class ContactIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    message: str = Field(min_length=10, max_length=2000)


class ContactOut(BaseModel):
    ok: bool
    detail: str