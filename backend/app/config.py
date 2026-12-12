from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env")

    database_url: str
    allowed_origins: list[str] = [
        "http://localhost:5173",
        "https://ai-portfolio-rosy-six.vercel.app",
    ]


settings = Settings()