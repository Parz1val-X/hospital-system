# backend/app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.db.database import init_db, close_db
from app.routers import auth, pacientes, personal, citas, consultas, farmacia


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: inicializar pool de BD
    await init_db()
    yield
    # Shutdown: cerrar pool
    await close_db()


app = FastAPI(
    title="Sistema de Gestión Hospitalaria",
    version="1.0.0",
    description="API REST para el sistema hospitalario",
    lifespan=lifespan,
)

# CORS — permite al frontend React en :5173 consumir la API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Registrar routers
app.include_router(auth.router,       prefix="/auth",       tags=["Autenticación"])
app.include_router(pacientes.router,  prefix="/pacientes",  tags=["Pacientes"])
app.include_router(personal.router,   prefix="/personal",   tags=["Personal"])
app.include_router(citas.router,      prefix="/citas",      tags=["Citas"])
app.include_router(consultas.router,  prefix="/consultas",  tags=["Consultas"])
app.include_router(farmacia.router,   prefix="/farmacia",   tags=["Farmacia"])


@app.get("/health", tags=["Sistema"])
async def health():
    return {"status": "ok", "sistema": "Hospital BD2"}