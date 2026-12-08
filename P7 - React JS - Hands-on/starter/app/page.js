"use client";
import { useEffect, useState } from "react";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    fetch("http://localhost:8000/matkul")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => {
        setMatkul(data);
        setMemuat(false);
      })
      .catch((err) => {
        setGalat(String(err));
        setMemuat(false);
      });
  }, []);

  return (
    <main>
      <h1>Mata kuliah</h1>
      {memuat && <p>Memuat mata kuliah...</p>}
      {galat && <p role="alert">Gagal memuat: {galat}</p>}
      {!memuat && !galat && (
        <ul>
          {matkul.map((m) => (
            <li key={m.kode}>
              {m.kode} - {m.nama} ({m.sks} SKS)
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}