"""Application configuration loaded from environment variables."""
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """MongoDB and JWT settings."""

    mongodb_uri: str = "mongodb://localhost:27017"
    db_name: str = "furniture_layout"
    jwt_secret: str
    jwt_algorithm: str = "HS256"
    jwt_exp_hours: int = 72
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
