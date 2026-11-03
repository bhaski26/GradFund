from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.database.dependencies import get_db
from app.core.security import (
    create_access_token,
    get_current_user
)

from app.models.user import User
from app.models.budget import Budget

from app.schemas.user import UserCreate

from app.utils.security import (
    hash_password,
    verify_password
)


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# --------------------------------------------------
# INITIALIZE CURRENT MONTH BUDGET
# --------------------------------------------------

def ensure_current_month_budget(
    db: Session,
    user_id: int
):
    today = date.today()

    current_month = today.strftime("%B")
    current_year = today.year

    existing_budget = (
        db.query(Budget)
        .filter(
            Budget.user_id == user_id,
            Budget.month == current_month,
            Budget.year == current_year
        )
        .first()
    )

    if existing_budget:
        return existing_budget

    new_budget = Budget(
        user_id=user_id,
        monthly_limit=0,
        month=current_month,
        year=current_year
    )

    db.add(new_budget)
    db.commit()
    db.refresh(new_budget)

    return new_budget


# --------------------------------------------------
# REGISTER
# --------------------------------------------------

@router.post("/register")
def register(
    user: UserCreate,
    db: Session = Depends(get_db)
):

    existing_user = (
        db.query(User)
        .filter(User.email == user.email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    hashed_password = hash_password(
        user.password
    )

    new_user = User(
        full_name=user.full_name,
        email=user.email,
        hashed_password=hashed_password
    )

    try:

        db.add(new_user)
        db.flush()

        ensure_current_month_budget(
            db,
            new_user.id
        )

        db.commit()
        db.refresh(new_user)

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to register user"
        )

    return {
        "id": new_user.id,
        "full_name": new_user.full_name,
        "email": new_user.email,
        "message": "User registered successfully"
    }


# --------------------------------------------------
# LOGIN
# --------------------------------------------------

@router.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):

    db_user = (
        db.query(User)
        .filter(
            User.email == form_data.username
        )
        .first()
    )

    if not db_user:

        raise HTTPException(
            status_code=401,
            detail="Invalid credentials"
        )

    if not verify_password(
        form_data.password,
        db_user.hashed_password
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid credentials"
        )

    try:

        ensure_current_month_budget(
            db,
            db_user.id
        )

    except Exception:

        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Failed to initialize monthly budget"
        )

    access_token = create_access_token(
        data={
            "sub": db_user.email
        }
    )

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


# --------------------------------------------------
# GET CURRENT USER
# --------------------------------------------------

@router.get("/me")
def get_me(
    current_user: User = Depends(
        get_current_user
    )
):

    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email
    }