"use client";
import { useEffect, useState } from "react";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");

  // State formulir tambah
  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorUmum, setErrorUmum] = useState("");

  const muatMatkul = () => {
    setMemuat(true);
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
  };

  useEffect(() => {
    muatMatkul();
  }, []);

  const handleTambah = async (e) => {
    e.preventDefault();
    setFieldErrors({});
    setErrorUmum("");

    try {
      const res = await fetch("http://localhost:8000/matkul", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode,
          nama,
          sks: sks === "" ? "" : Number(sks),
        }),
      });

      if (res.status === 422) {
        const errData = await res.json();
        const errorsBaru = {};
        if (Array.isArray(errData.detail)) {
          errData.detail.forEach((item) => {
            const kolom = item.loc[item.loc.length - 1];
            errorsBaru[kolom] = item.msg;
          });
        }
        setFieldErrors(errorsBaru);
        return;
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setErrorUmum(errData.detail || `Error ${res.status}`);
        return;
      }

      setKode("");
      setNama("");
      setSks("");
      muatMatkul();
    } catch (err) {
      setErrorUmum("Gagal terhubung ke server");
    }
  };

  return (
    <main>
      <h1>Mata kuliah</h1>

      <form onSubmit={handleTambah} noValidate style={{ marginBottom: "24px" }}>
        <div style={{ marginBottom: "8px" }}>
          <label htmlFor="kode">Kode: </label>
          <input
            id="kode"
            type="text"
            value={kode}
            onChange={(e) => setKode(e.target.value)}
            placeholder="IF25-23001"
          />
          {fieldErrors.kode && (
            <div role="alert" style={{ fontSize: "0.875rem" }}>
              {fieldErrors.kode}
            </div>
          )}
        </div>

        <div style={{ marginBottom: "8px" }}>
          <label htmlFor="nama">Nama: </label>
          <input
            id="nama"
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Nama Mata Kuliah"
          />
          {fieldErrors.nama && (
            <div role="alert" style={{ fontSize: "0.875rem" }}>
              {fieldErrors.nama}
            </div>
          )}
        </div>

        <div style={{ marginBottom: "8px" }}>
          <label htmlFor="sks">SKS: </label>
          <input
            id="sks"
            type="number"
            value={sks}
            onChange={(e) => setSks(e.target.value)}
            placeholder="3"
          />
          {fieldErrors.sks && (
            <div role="alert" style={{ fontSize: "0.875rem" }}>
              {fieldErrors.sks}
            </div>
          )}
        </div>

        {errorUmum && <p role="alert">{errorUmum}</p>}
        <button type="submit">Tambah Mata Kuliah</button>
      </form>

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