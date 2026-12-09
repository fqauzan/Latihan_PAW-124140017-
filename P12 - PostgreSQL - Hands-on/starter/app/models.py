from sqlalchemy import ForeignKey, Integer, String, Text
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
    deskripsi: Mapped[str | None] = mapped_column(Text, nullable=True)

    krs_list: Mapped[list["Krs"]] = relationship(back_populates="matkul")

class Krs(Base):
    __tablename__ = "krs"

    id: Mapped[int] = mapped_column(primary_key=True)
    mahasiswa_id: Mapped[int] = mapped_column(ForeignKey("mahasiswa.id"))
    matkul_id: Mapped[int] = mapped_column(ForeignKey("matkul.id"))
    semester: Mapped[int] = mapped_column(Integer)

    mahasiswa: Mapped["Mahasiswa"] = relationship(back_populates="krs_list")
    matkul: Mapped["Matkul"] = relationship(back_populates="krs_list")

class Kategori(Base):
    __tablename__ = "kategori"

    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(50), unique=True)
    deskripsi: Mapped[str | None] = mapped_column(Text, nullable=True)

    item_list: Mapped[list["Item"]] = relationship(
        back_populates="kategori", cascade="all, delete-orphan", passive_deletes=True
    )

class Item(Base):
    __tablename__ = "item"

    id: Mapped[int] = mapped_column(primary_key=True)
    kategori_id: Mapped[int] = mapped_column(ForeignKey("kategori.id", ondelete="CASCADE"))
    kode: Mapped[str] = mapped_column(String(20), unique=True)
    nama: Mapped[str] = mapped_column(String(100))
    sks: Mapped[int] = mapped_column(Integer)
    deskripsi: Mapped[str | None] = mapped_column(Text, nullable=True)

    kategori: Mapped["Kategori"] = relationship(back_populates="item_list")