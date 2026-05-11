import asyncpg
from app.core.config import settings

# Pool global — se inicializa al arrancar la app
_pool: asyncpg.Pool | None = None


async def init_db():
    """Crea el pool de conexiones. Se llama en el startup de FastAPI."""
    global _pool
    _pool = await asyncpg.create_pool(
        dsn=settings.DATABASE_URL,
        min_size=2,
        max_size=10,
        command_timeout=60,
    )


async def close_db():
    """Cierra el pool. Se llama en el shutdown de FastAPI."""
    global _pool
    if _pool:
        await _pool.close()


async def get_conn() -> asyncpg.Connection:
    async with _pool.acquire() as conn:
        yield conn