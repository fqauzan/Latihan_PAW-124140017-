"use client";
import SaranKategori from "./SaranKategori";
import { useEffect, useState } from "react";

const API = "http://localhost:8000";

export default function HalamanUTS() {
  const [kategori, setKategori] = useState([]);
  const [item, setItem] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");
  const [pesan, setPesan] = useState("");

  const [editId, setEditId] = useState(null);
  const [kategoriId, setKategoriId] = useState("");
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("");
  const [deskripsi, setDeskripsi] = useState("");

  const muatData = async () => {
    setMemuat(true);
    try {
      const [resKategori, resItem] = await Promise.all([
        fetch(`${API}/kategori`),
        fetch(`${API}/item`),
      ]);
      setKategori(await resKategori.json());
      setItem(await resItem.json());
      setGalat("");
    } catch {
      setGalat("Gagal memuat data dari API. Pastikan server FastAPI berjalan di port 8000.");
    } finally {
      setMemuat(false);
    }
  };

  useEffect(() => {
    muatData();
  }, []);

  const resetForm = () => {
    setEditId(null);
    setKategoriId("");
    setKode("");
    setNama("");
    setSks("");
    setDeskripsi("");
  };

  const simpan = async (e) => {
    e.preventDefault();
    setPesan("");
    const body = {
      kategori_id: Number(kategoriId),
      kode,
      nama,
      sks: Number(sks),
      deskripsi: deskripsi || null,
    };
    const url = editId ? `${API}/item/${editId}` : `${API}/item`;
    const method = editId ? "PUT" : "POST";
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setPesan("Gagal: " + (err.detail || `HTTP ${res.status}`));
        return;
      }
      setPesan(editId ? "Item berhasil diperbarui" : "Item berhasil ditambahkan");
      resetForm();
      muatData();
    } catch {
      setPesan("Gagal terhubung ke API");
    }
  };

  const mulaiEdit = (it) => {
    setEditId(it.id);
    setKategoriId(it.kategori_id);
    setKode(it.kode);
    setNama(it.nama);
    setSks(it.sks);
    setDeskripsi(it.deskripsi || "");
    setPesan("");
  };

  const hapus = async (id) => {
    if (!window.confirm("Hapus item ini?")) return;
    try {
      const res = await fetch(`${API}/item/${id}`, { method: "DELETE" });
      if (res.status === 204) {
        setPesan("Item berhasil dihapus");
        muatData();
      } else {
        setPesan("Gagal menghapus item");
      }
    } catch {
      setPesan("Gagal terhubung ke API");
    }
  };

  const namaKategori = (id) => kategori.find((k) => k.id === id)?.nama || "-";

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: 24, fontFamily: "system-ui" }}>
      <h1>Katalog Mata Kuliah (UTS)</h1>
      <p style={{ color: "#555" }}>
        Data diambil lewat <code>fetch</code> ke FastAPI. Tidak memakai localStorage.
      </p>

      <section style={{ border: "1px solid #ddd", borderRadius: 8, padding: 16, marginBottom: 24 }}>
        <h2 style={{ marginTop: 0 }}>{editId ? `Ubah Item #${editId}` : "Tambah Item"}</h2>
        <form onSubmit={simpan}>
          <div style={{ marginBottom: 8 }}>
            <label>Kategori: </label>
            <select value={kategoriId} onChange={(e) => setKategoriId(e.target.value)} required>
              <option value="">-- pilih kategori --</option>
              {kategori.map((k) => (
                <option key={k.id} value={k.id}>{k.nama}</option>
              ))}
            </select>
          </div>
          <div style={{ marginBottom: 8 }}>
            <label>Kode: </label>
            <input value={kode} onChange={(e) => setKode(e.target.value)} required placeholder="IF25-23001" />
          </div>
          <div style={{ marginBottom: 8 }}>
            <label>Nama: </label>
            <input value={nama} onChange={(e) => setNama(e.target.value)} required placeholder="Nama mata kuliah" />
          </div>
          <div style={{ marginBottom: 8 }}>
            <label>SKS: </label>
            <input type="number" min="1" max="6" value={sks} onChange={(e) => setSks(e.target.value)} required />
          </div>
          <div style={{ marginBottom: 8 }}>
            <label>Deskripsi: </label>
            <input value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)} placeholder="Opsional" />
          </div>

          <SaranKategori
            deskripsi={deskripsi}
            onTerima={(namaKat) => {
              const k = kategori.find((x) => x.nama === namaKat);
              if (k) setKategoriId(String(k.id));
            }}
          />

          <div style={{ marginTop: 12 }}>
            <button type="submit">{editId ? "Simpan Perubahan" : "Tambah"}</button>
            {editId && (
              <button type="button" onClick={resetForm} style={{ marginLeft: 8 }}>
                Batal
              </button>
            )}
          </div>
        </form>
        {pesan && <p role="status" style={{ color: pesan.startsWith("Gagal") ? "#b00020" : "#0a7d32" }}>{pesan}</p>}
      </section>

      {memuat && <p>Memuat data...</p>}
      {galat && <p role="alert" style={{ color: "#b00020" }}>{galat}</p>}

      {!memuat && !galat && (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "2px solid #333" }}>
              <th style={{ padding: 8 }}>Kategori</th>
              <th style={{ padding: 8 }}>Kode</th>
              <th style={{ padding: 8 }}>Nama</th>
              <th style={{ padding: 8 }}>SKS</th>
              <th style={{ padding: 8 }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {item.map((it) => (
              <tr key={it.id} style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: 8 }}>{namaKategori(it.kategori_id)}</td>
                <td style={{ padding: 8 }}>{it.kode}</td>
                <td style={{ padding: 8 }}>{it.nama}</td>
                <td style={{ padding: 8 }}>{it.sks}</td>
                <td style={{ padding: 8 }}>
                  <button onClick={() => mulaiEdit(it)}>Ubah</button>
                  <button onClick={() => hapus(it.id)} style={{ marginLeft: 8, color: "#b00020" }}>
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
            {item.length === 0 && (
              <tr>
                <td colSpan={5} style={{ padding: 8, color: "#777" }}>Belum ada item.</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </main>
  );
}