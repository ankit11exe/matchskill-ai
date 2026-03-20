from pydantic import BaseModel, EmailStr, Field

#Data expecting from user login
class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)

#Data expecting send back after user login
class Token(BaseModel):
    access_token: str
    token_type: str

#Data stored inside JWT
class TokenData(BaseModel):
    user_id: int | None = None

class PasswordChange(BaseModel):
    current_password: str
    new_password: str

#Data send back as reponse to the user
class UserOut(BaseModel):
    id: int
    email: str

    class Config:
        from_attributes = True

