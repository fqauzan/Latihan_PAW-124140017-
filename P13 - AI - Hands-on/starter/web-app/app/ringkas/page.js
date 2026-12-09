"use client";
import { useRef, useState } from "react";

const API = "http://localhost:8000";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [hasil, setHasil] = useState("");
  const [kategori, setKategori] = useState("");
  const [galat, setGalat] = useState("");
  const kendali = useRef(null);

  async function ringkas() {
    kendali.current = new AbortController();
    setMemuat(true); setGalat(""); setHasil(""); setKategori("");
    try {
      const r = await fetch(`${API}/ringkas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: kendali.current.signal,
      });
      if (!r.ok) throw new Error(String(r.status));
      const data = await r.json();
      setHasil(data.poin.map((p) => "- " + p).join("\n"));
      setKategori(data.kategori);
    } catch (e) {
      if (e.name === "AbortError") return;
      if (e.message === "502" || e.message === "503")
        setGalat("Layanan AI sedang bermasalah (" + e.message + "). Coba lagi nanti.");
      else if (e.message === "422")
        setGalat("Teks harus 50 karakter atau lebih.");
      else
        setGalat("Tidak dapat menghubungi server. Pastikan server berjalan, lalu coba lagi.");
    } finally {
      setMemuat(false);
    }
  }

  return (
    <main style={{ maxWidth: 640, margin: "2rem auto", padding: "0 1rem" }}>
      <h1>Ringkas pengumuman</h1>
      <textarea rows={8} style={{ width: "100%" }} value={teks}
        onChange={(e) => setTeks(e.target.value)}
        placeholder="Tempel pengumuman (minimal 50 karakter)" />
      <div style={{ marginTop: 8 }}>
        <button onClick={ringkas} disabled={memuat || teks.length < 50}>Ringkas</button>
        {memuat && <button onClick={() => kendali.current?.abort()}>Batal</button>}
      </div>

      {memuat && <p role="status">Meringkas, biasanya 5 sampai 15 detik...</p>}
      {galat && <p role="alert" style={{ color: "crimson" }}>{galat}</p>}

      {hasil && (
        <section>
          <p><strong>Dibuat AI, periksa sebelum dipakai</strong> (kategori: {kategori})</p>
          <textarea rows={5} style={{ width: "100%" }} value={hasil}
            onChange={(e) => setHasil(e.target.value)} />
        </section>
      )}
    </main>
  );
}
