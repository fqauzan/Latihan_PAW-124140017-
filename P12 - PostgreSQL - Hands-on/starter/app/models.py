from sqlalchemy import ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base

class Mahasiswa(Base):
    __tablename__ = "mahasiswa"

    id: Mapped[int] = mapped_column(primary_key=True)
    nim: Mapped[str] = mapped_column(String(20), unique=True)
    nama: Mapped[str] = mapped_column(String(100))

    krs_list: Mapped[list["Krs"]] = relationship(back_populates="mahasiswa")

class Matkul(Base):
    __tablename__ = "matkul"

    id: Mapped[int] = mapped_column(primary_key=True)
    kode: Mapped[str] = mapped_column(String(20), unique=True)
    nama: Mapped[str] = mapped_column(String(100))
    sks: Mapped[int] = mapped_column(Integer)

    krs_list: Mapped[list["Krs"]] = relationship(back_populates="matkul")

class Krs(Base):
    __tablename__ = "krs"

    id: Mapped[int] = mapped_column(primary_key=True)
    mahasiswa_id: Mapped[int] = mapped_column(ForeignKey("mahasiswa.id"))
    matkul_id: Mapped[int] = mapped_column(ForeignKey("matkul.id"))
    semester: Mapped[int] = mapped_column(Integer)

    mahasiswa: Mapped["Mahasiswa"] = relationship(back_populates="krs_list")
    matkul: Mapped["Matkul"] = relationship(back_populates="krs_list")