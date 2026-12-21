require("dotenv").config();
const express = require("express");
const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware logger
app.use(function (req, res, next) {
  const jam = new Date().toLocaleTimeString("id-ID");
  console.log(jam + " " + req.method + " " + req.url);
  next();
});

app.use(express.json());

// GET /api/mahasiswa -> semua data, atau filter berdasarkan query ?prodi=...
app.get("/api/mahasiswa", async function (req, res) {
  const prodi = req.query.prodi;
  let rows;
  if (prodi) {
    [rows] = await pool.query(
      "SELECT id, nim, nama, prodi FROM mahasiswa WHERE prodi = ? ORDER BY nim",
      [prodi]
    );
  } else {
    [rows] = await pool.query("SELECT id, nim, nama, prodi FROM mahasiswa ORDER BY nim");
  }
  res.json(rows);
});

// GET /api/mahasiswa/:nim -> satu data mahasiswa, atau 404
app.get("/api/mahasiswa/:nim", async function (req, res) {
  const [rows] = await pool.query(
    "SELECT id, nim, nama, prodi FROM mahasiswa WHERE nim = ?",
    [req.params.nim]
  );

  if (rows.length === 0) {
    return res.status(404).json({ error: "Mahasiswa dengan NIM tersebut tidak ditemukan" });
  }

  res.json(rows[0]);
});

// POST /api/mahasiswa -> tambah data baru; validasi 400; NIM ganda 409
app.post("/api/mahasiswa", async function (req, res) {
  const body = req.body || {};
  const nim = body.nim !== undefined && body.nim !== null ? String(body.nim).trim() : "";
  const nama = typeof body.nama === "string" ? body.nama.trim() : "";
  const prodi = typeof body.prodi === "string" && body.prodi.trim() !== ""
    ? body.prodi.trim()
    : "Sains Data";

  if (!nim || !nama) {
    return res.status(400).json({ error: "Field 'nim' dan 'nama' wajib diisi" });
  }

  try {
    const [hasil] = await pool.query(
      "INSERT INTO mahasiswa (nim, nama, prodi) VALUES (?, ?, ?)",
      [nim, nama, prodi]
    );
    res.status(201).json({
      id: hasil.insertId,
      nim: nim,
      nama: nama,
      prodi: prodi
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ error: "NIM sudah terdaftar" });
    }
    throw err;
  }
});

// PUT /api/mahasiswa/:nim -> ubah nama dan prodi
app.put("/api/mahasiswa/:nim", async function (req, res) {
  const body = req.body || {};
  const nama = typeof body.nama === "string" ? body.nama.trim() : "";
  const prodi = typeof body.prodi === "string" && body.prodi.trim() !== ""
    ? body.prodi.trim()
    : "Sains Data";

  if (!nama) {
    return res.status(400).json({ error: "Field 'nama' wajib diisi" });
  }

  const [hasil] = await pool.query(
    "UPDATE mahasiswa SET nama = ?, prodi = ? WHERE nim = ?",
    [nama, prodi, req.params.nim]
  );

  if (hasil.affectedRows === 0) {
    return res.status(404).json({ error: "Mahasiswa dengan NIM tersebut tidak ditemukan" });
  }

  res.json({ nim: req.params.nim, nama: nama, prodi: prodi });
});

// DELETE /api/mahasiswa/:nim -> hapus data
app.delete("/api/mahasiswa/:nim", async function (req, res) {
  const [hasil] = await pool.query(
    "DELETE FROM mahasiswa WHERE nim = ?",
    [req.params.nim]
  );

  if (hasil.affectedRows === 0) {
    return res.status(404).json({ error: "Mahasiswa dengan NIM tersebut tidak ditemukan" });
  }

  res.status(204).end();
});

// Rute tidak dikenal
app.use(function (req, res) {
  res.status(404).json({ error: "Rute tidak ditemukan: " + req.method + " " + req.url });
});

// Penangkap galat terpusat (4 parameter)
app.use(function (err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  const pesan = status === 500 ? "Terjadi kesalahan pada server" : "Request tidak valid";
  res.status(status).json({ error: pesan });
});

app.listen(PORT, function () {
  console.log("Server Pertemuan 6 berjalan di http://localhost:" + PORT);
});
