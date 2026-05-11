from datetime import datetime, timedelta, timezone
from passlib.context import CryptContext
from jose import JWTError, jwt
from fastapi import HTTPException, status, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.core.config import settings

# Contexto bcrypt para verificar passwords
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Esquema Bearer para extraer el token del header Authorization
bearer_scheme = HTTPBearer()


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def hash_password(plain: str) -> str:
    return pwd_context.hash(plain)


def create_access_token(data: dict) -> str:
    """
    Genera un JWT con:
    - sub: ID del usuario
    - roles: lista de roles
    - session_id: ID de la sesión en BD
    - exp: expiración
    """
    payload = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    payload.update({"exp": expire})
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_token(token: str) -> dict:
    """Decodifica y valida el JWT"""
    try:
        payload = jwt.decode(
            token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM]
        )
        return payload
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token inválido o expirado",
            headers={"WWW-Authenticate": "Bearer"},
        )


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme),
) -> dict:
    """
    Dependencia de FastAPI que extrae y valida el token JWT.
    Retorna el payload: {sub, roles, session_id}
    Usar con: current_user = Depends(get_current_user)
    """
    return decode_token(credentials.credentials)


def require_roles(*roles: str):
    """
    Fábrica de dependencias para RBAC.
    Uso: Depends(require_roles("admin", "medico"))
    """
    async def checker(current_user: dict = Depends(get_current_user)):
        user_roles: list = current_user.get("roles", [])
        if not any(r in user_roles for r in roles):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Se requiere uno de estos roles: {', '.join(roles)}",
            )
        return current_user
    return checker