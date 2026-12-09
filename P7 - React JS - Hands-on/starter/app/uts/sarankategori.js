"use client";
import { useRef, useState } from "react";

const API = "http://localhost:8000";

export default function SaranKategori({ deskripsi, onTerima }) {
  const [memuat, setMemuat] = useState(false);
  const [kategori, setKategori] = useState("");
  const [alasan, setAlasan] = useState("");
  const [galat, setGalat] = useState("");
  const kendali = useRef(null);

  async function minta() {
    kendali.current = new AbortController();
    setMemuat(true); setGalat(""); setKategori(""); setAlasan("");
    try {
      const r = await fetch(`${API}/saran-kategori`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deskripsi }),
        signal: kendali.current.signal,
      });
      if (!r.ok) throw new Error(String(r.status));
      const data = await r.json();
      setKategori(data.kategori);
      setAlasan(data.alasan);
    } catch (e) {
      if (e.name === "AbortError") return;
      if (e.message === "502" || e.message === "503")
        setGalat("Layanan AI sedang bermasalah (" + e.message + "). Pilih kategori sendiri.");
      else if (e.message === "422")
        setGalat("Deskripsi minimal 20 karakter.");
      else
        setGalat("Tidak dapat menghubungi server. Pastikan server berjalan.");
    } finally {
      setMemuat(false);
    }
  }

  return (
    <div style={{ marginTop: 8 }}>
      <button type="button" onClick={minta} disabled={memuat || deskripsi.length < 20}>
        Saran kategori AI
      </button>
      {memuat && <button type="button" onClick={() => kendali.current?.abort()}>Batal</button>}

      {memuat && <p role="status">Meminta saran AI...</p>}
      {galat && <p role="alert" style={{ color: "crimson" }}>{galat}</p>}

      {kategori && (
        <div>
          <p><strong>Saran AI, periksa sebelum dipakai</strong></p>
          <input value={kategori} onChange={(e) => setKategori(e.target.value)} />
          <textarea rows={2} style={{ width: "100%" }} value={alasan}
            onChange={(e) => setAlasan(e.target.value)} />
          <button type="button" onClick={() => onTerima?.(kategori)}>Pakai saran ini</button>
        </div>
      )}
    </div>
  );
}