from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatkulCreate(BaseModel):
    kode: str
    nama: str
    sks: int


class MatkulResponse(BaseModel):
    id: int
    kode: str
    nama: str
    sks: int

    class Config:
        from_attributes = True


@app.get("/matkul", response_model=list[MatkulResponse])
def get_matkul(db: Session = Depends(get_db)):
    return db.scalars(select(Matkul)).all()


@app.post("/matkul", response_model=MatkulResponse, status_code=201)
def create_matkul(payload: MatkulCreate, db: Session = Depends(get_db)):
    matkul_baru = Matkul(kode=payload.kode, nama=payload.nama, sks=payload.sks)
    db.add(matkul_baru)
    try:
        db.commit()
        db.refresh(matkul_baru)
        return matkul_baru
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")