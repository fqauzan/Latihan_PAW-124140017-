from sqlalchemy import select
from sqlalchemy.orm import Session
from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    baru = Matkul(kode="IF25-21030", nama="Kecerdasan Buatan", sks=3)
    db.add(baru)
    db.commit()
    db.refresh(baru)
    print("Berhasil menambah:", baru.id, baru.kode, baru.nama)

    semua = db.scalars(select(Matkul).order_by(Matkul.id)).all()
    for m in semua:
        print(m.id, m.kode, "-", m.nama)