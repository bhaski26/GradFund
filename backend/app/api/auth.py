from datetime import date
import logging

from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import create_access_token, get_current_user
from app.database.dependencies import get_db
from app.models.budget import Budget
from app.models.user import User
from app.schemas.user import UserCreate
from app.utils.security import hash_password, verify_password

logger = logging.getLogger("gradfund.auth")

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"],
)


# --------------------------------------------------
# INITIALIZE CURRENT MONTH BUDGET
# --------------------------------------------------

def ensure_current_month_budget(
    db: Session,
    user_id: int,
    *,
    commit: bool = True,
) -> Budget:
    today = date.today()
    current_month = today.strftime("%B")
    current_year = today.year

    existing_budget = (
        db.query(Budget)
        .filter(
            Budget.user_id == user_id,
            Budget.month == current_month,
            Budget.year == current_year,
        )
        .first()
    )

    if existing_budget:
        return existing_budget

    new_budget = Budget(
        user_id=user_id,
        monthly_limit=0.0,
        month=current_month,
        year=current_year,
    )

    db.add(new_budget)

    if commit:
        try:
            db.commit()
            db.refresh(new_budget)
        except IntegrityError:
            db.rollback()
            existing_budget = (
                db.query(Budget)
                .filter(
                    Budget.user_id == user_id,
                    Budget.month == current_month,
                    Budget.year == current_year,
                )
                .first()
            )
            if existing_budget:
                return existing_budget
            raise
    else:
        db.flush()

    return new_budget


# --------------------------------------------------
# REGISTER
# --------------------------------------------------

@router.post("/register")
def register(
    user: UserCreate,
    db: Session = Depends(get_db),
):
    normalized_email = str(user.email).strip().lower()

    existing_user = (
        db.query(User)
        .filter(User.email == normalized_email)
        .first()
    )

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered",
        )

    hashed_password = hash_password(user.password)

    new_user = User(
        full_name=user.full_name,
        email=normalized_email,
        hashed_password=hashed_password,
    )

    try:
        db.add(new_user)
        db.flush()

        ensure_current_month_budget(
            db,
            new_user.id,
            commit=False,
        )

        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Email already registered",
        )
    except Exception:
        db.rollback()
        logger.exception("Failed to register user")
        raise HTTPException(
            status_code=500,
            detail="Failed to register user",
        )

    return {
        "id": new_user.id,
        "full_name": new_user.full_name,
        "email": new_user.email,
        "message": "User registered successfully",
    }


# --------------------------------------------------
# LOGIN
# --------------------------------------------------

@router.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    normalized_email = form_data.username.strip().lower()

    db_user = (
        db.query(User)
        .filter(User.email == normalized_email)
        .first()
    )

    if not db_user or not verify_password(
        form_data.password,
        db_user.hashed_password,
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid credentials",
        )

    try:
        ensure_current_month_budget(
            db,
            db_user.id,
            commit=True,
        )
    except Exception:
        db.rollback()
        logger.exception("Failed to initialize monthly budget during login")
        raise HTTPException(
            status_code=500,
            detail="Failed to initialize monthly budget",
        )

    access_token = create_access_token(
        data={"sub": db_user.email}
    )

    return {
        "access_token": access_token,
        "token_type": "bearer",
    }


# --------------------------------------------------
# GET CURRENT USER
# --------------------------------------------------

@router.get("/me")
def get_me(
    current_user: User = Depends(get_current_user),
):
    return {
        "id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
    }
