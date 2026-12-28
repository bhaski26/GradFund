from app.database.session import Base, engine
from app.models import Budget, Expense, Income, User  # noqa: F401


def init_db() -> None:
    """Create database tables non-destructively if they do not exist."""
    Base.metadata.create_all(bind=engine)
