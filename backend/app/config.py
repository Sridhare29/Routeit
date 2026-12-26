from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    google_maps_api_key: str = "AIzaSyApb-55uo-Q7zvPDwP9bjSITOyfZlP59NU"
    demo_mode: bool = False
    cors_origins: str = "http://localhost:5173"
    routes_api_url: str = "https://routes.googleapis.com/directions/v2:computeRoutes"
    request_timeout_seconds: float = 15.0
    potholes_db_path: str = "potholes.db"

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
