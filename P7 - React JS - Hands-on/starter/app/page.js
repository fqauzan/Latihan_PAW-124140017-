"use client";
import { useEffect, useState } from "react";

export default function Beranda() {
  const [pesan, setPesan] = useState("Memuat...");
  const [galat, setGalat] = useState("");

  useEffect(() => {
    fetch("http://localhost:8000/")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data) => setPesan(data.pesan))
      .catch((err) => setGalat(String(err)));
  }, []);

  return (
    <main>
      <h1>Mata kuliah</h1>
      {galat ? <p role="alert">Gagal memuat: {galat}</p> : <p>{pesan}</p>}
    </main>
  );
}