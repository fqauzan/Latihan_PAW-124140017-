# TUGAS 3 PEMWEB — Website UTS dengan PostgreSQL

> **Cara pakai file ini**
> 1. Isi bagian bertanda `[...]`.
> 2. Simpan semua screenshot ke folder `gambar/` (sudah dibuat), lalu sesuaikan nama file di bawah.
> 3. Export ke PDF bernama **`124140017_TUGAS3_PEMWEB.pdf`** (VS Code: ekstensi *Markdown PDF* → *Export (pdf)*, atau salin ke Google Docs/Word lalu *Download as PDF*).
> 4. Hapus blok "Cara pakai" ini sebelum export.

---

## Halaman Judul

- **Judul:** Tugas 3 Pemrograman Aplikasi Web — Website UTS dengan PostgreSQL
- **Nama:** Fauzan Habib Pratama
- **NIM:** 124140017
- **Kelas:** [isi kelas]
- **Mata Kuliah:** IF25-22014 Pengembangan Aplikasi Web
- **Tanggal:** [isi tanggal]

---

## Daftar Isi

1. Tautan Repositori
2. Diagram Tabel (ERD)
3. Bagian 3 — Alembic & Akses PostgreSQL dari FastAPI
4. Bagian 4 — Studi Kasus Website UTS
5. Daftar Migrasi Alembic
6. Cara Menjalankan
7. Lampiran Kode

---

## 1. Tautan Repositori

- **Repo GitHub:** [https://github.com/USERNAMA/NAMA-REPO](https://github.com/USERNAMA/NAMA-REPO)
- **Folder terkait:** `P12 - PostgreSQL - Hands-on/starter/` (API + Alembic) dan `P7 - React JS - Hands-on/starter/` (website).

---

## 2. Diagram Tabel (ERD)

Tema: **katalog mata kuliah (KRS)**. Relasi: satu **kategori** punya banyak **item**; **mahasiswa** mengambil banyak **matkul** lewat **krs**.

```
kategori 1 ───< item
mahasiswa 1 ───< krs >─── 1 matkul
```

![ERD](gambar/01-erd.png)

**DDL ringkas (untuk dbdiagram.io):**

```sql
Table mahasiswa {
  id   serial      [pk]
  nim  char(9)     [unique, not null]
  nama text        [not null]
}

Table matkul {
  id        serial       [pk]
  kode      varchar(12)  [unique, not null]
  nama      text         [not null]
  sks       int          [not null]
  deskripsi text
}

Table krs {
  id           serial [pk]
  mahasiswa_id int    [ref: > mahasiswa.id]
  matkul_id    int    [ref: > matkul.id]
  semester     int    [not null]
}

Table kategori {
  id       serial      [pk]
  nama     varchar(50) [unique, not null]
  deskripsi text
}

Table item {
  id          serial      [pk]
  kategori_id int         [ref: > kategori.id]
  kode        varchar(20) [unique, not null]
  nama        varchar(100) [not null]
  sks         int         [not null]
  deskripsi   text
}
```

---

## 3. Bagian 3 — Alembic & Akses PostgreSQL dari FastAPI

### 3.1 Inisialisasi Alembic & migrasi pertama tabel `matkul`
Alembic diinisialisasi (`alembic init alembic`). Pada `alembic/env.py` diatur `target_metadata = Base.metadata` (mengimpor `app.models`) serta `sqlalchemy.url` dibaca dari `DATABASE_URL` di `.env`, sehingga password tidak ditulis di kode.

```python
from app.database import Base
from app import models
load_dotenv()
config.set_main_option("sqlalchemy.url", os.environ["DATABASE_URL"])
target_metadata = Base.metadata
```

Migrasi awal dibuat dengan `alembic revision --autogenerate -m "buat tabel mahasiswa, matkul, krs"` lalu `alembic upgrade head`.

![Berkas migrasi awal](gambar/02-migrasi-awal.png)

### 3.2 Kolom `deskripsi`
Ditambahkan pada model `Matkul`:

```python
deskripsi: Mapped[str | None] = mapped_column(Text, nullable=True)
```

Dibuat migrasi `fd9aff469530_tambah_kolom_deskripsi_pada_matkul.py`:

```python
def upgrade() -> None:
    op.add_column('matkul', sa.Column('deskripsi', sa.Text(), nullable=True))

def downgrade() -> None:
    op.drop_column('matkul', 'deskripsi')
```

Isi berkas dibaca: operasi menambah **satu kolom** `deskripsi` bertipe `TEXT`, boleh `NULL`, tanpa default. Diterapkan dengan `alembic upgrade head`.

![Struktur tabel matkul](gambar/03-desk-matkul.png)

### 3.3 GET/POST `/matkul` dari PostgreSQL (+ Pengayaan PUT/DELETE 404)
List `DATA` pada P11 diganti query ke tabel PostgreSQL memakai sesi SQLAlchemy. Lihat `app/main.py`.

- `GET /matkul` → `select(Matkul)`
- `POST /matkul` → simpan + `db.commit()`, kode duplikat → `409`
- `PUT /matkul/{kode}` dan `DELETE /matkul/{kode}` → `404` bila kode tidak ditemukan (Pengayaan)

![Swagger /docs](gambar/04-docs.png)

### 3.4 Bukti persisten setelah restart
Data ditambahkan lewat `/docs`, server dimatikan (Ctrl+C) dan dinyalakan lagi, lalu `GET /matkul` menunjukkan data **masih ada**. Hal ini membuktikan data tersimpan permanen di PostgreSQL (bukan list memori seperti P11).

![Sebelum restart](gambar/05-sebelum-restart.png)
![Sesudah restart](gambar/06-sesudah-restart.png)

---

## 4. Bagian 4 — Studi Kasus Website UTS

### 4.1 Rancang tabel `kategori` & `item`
Dibuat migrasi `ce6bbcd99c07_tambah_tabel_kategori_dan_item.py` yang membuat dua tabel:

- `kategori(id PK, nama UNIQUE NOT NULL, deskripsi TEXT)`
- `item(id PK, kategori_id FK→kategori ON DELETE CASCADE, kode UNIQUE NOT NULL, nama NOT NULL, sks NOT NULL, deskripsi TEXT)`

![Struktur kategori & item](gambar/07-struktur-tabel.png)

### 4.2 API `item` + Alembic
Endpoint (SQLAlchemy, tabel dari migrasi Alembic):

| Method | Path | Keterangan |
|---|---|---|
| GET | `/kategori` | daftar kategori |
| POST | `/kategori` | tambah kategori (409 jika nama ada) |
| GET | `/item` | daftar item (`?kategori_id=` untuk filter) |
| GET | `/item/{id}` | detail item (404 jika tidak ada) |
| POST | `/item` | tambah item (409 kode dobel, 404 kategori salah) |
| PUT | `/item/{id}` | ubah item (404 jika tidak ada) |
| DELETE | `/item/{id}` | hapus item (204 / 404) |

![Endpoint item di /docs](gambar/08-docs-item.png)

### 4.3 Website fetch ke API (bukan localStorage)
Halaman `app/uts/page.js` mengambil data dengan `fetch('http://localhost:8000/kategori')` dan `fetch('.../item')`. Operasi tambah/ubah/hapus mengirim `POST`/`PUT`/`DELETE` ke API lalu memuat ulang dari server. Tidak ada `localStorage`; seluruh state berasal dari API. CORS API mengizinkan `http://localhost:3000`.

![Website /uts](gambar/09-website.png)

### 4.4 Laporan
Dokumen ini adalah laporan `NIM_TUGAS3_PEMWEB.pdf` yang memuat tautan repo, diagram tabel, tangkapan `/docs`, bukti data setelah restart, dan tangkapan layar website.

---

## 5. Daftar Migrasi Alembic

| Revisi | Deskripsi |
|---|---|
| `1e87902333f1` | buat tabel mahasiswa, matkul, krs |
| `fd9aff469530` | tambah kolom deskripsi pada matkul |
| `ce6bbcd99c07` | tambah tabel kategori dan item |

![Alembic history](gambar/10-alembic-history.png)

---

## 6. Cara Menjalankan

```bash
# 1) API (folder P12 .../starter)
pip install -r requirements.txt
# pastikan .env berisi DATABASE_URL (password hanya di .env)
alembic upgrade head
uvicorn app.main:app --reload         # http://localhost:8000/docs

# 2) Website (folder P7 .../starter)
npm install
npm run dev                           # http://localhost:3000/uts
```

---

## 7. Lampiran Kode

### `app/main.py` (potongan inti)
```python
@app.get("/matkul", response_model=list[MatkulResponse])
def get_matkul(db: Session = Depends(get_db)):
    return db.scalars(select(Matkul)).all()

@app.post("/matkul", response_model=MatkulResponse, status_code=201)
def create_matkul(payload: MatkulCreate, db: Session = Depends(get_db)):
    matkul_baru = Matkul(**payload.model_dump())
    db.add(matkul_baru)
    try:
        db.commit(); db.refresh(matkul_baru); return matkul_baru
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")
```

### `app/models.py` (potongan inti)
```python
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
```

---

## Checklist sebelum export PDF

- [ ] Tautan repo sudah benar & bisa diakses
- [ ] Gambar ERD (`gambar/01-erd.png`) sudah ada
- [ ] Screenshot migrasi, struktur tabel, `/docs` sudah ada
- [ ] Screenshot bukti **sebelum & sesudah restart**
- [ ] Screenshot website `/uts`
- [ ] Password DB **tidak** tampil di laporan (hanya di `.env`)
- [ ] Export PDF bernama `124140017_TUGAS3_PEMWEB.pdf`
