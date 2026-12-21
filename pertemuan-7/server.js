require("dotenv").config();
const express = require("express");
const path = require("path");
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
app.use(express.static(path.join(__dirname, "public")));

// Validasi input di sisi server (penjaga utama data)
function validasi(body, cekNim) {
  const galat = {};
  const bersih = {};

  if (cekNim) {
    if (typeof body.nim !== "string" || body.nim.trim() === "") {
      galat.nim = "NIM wajib diisi";
    } else if (!/^\d{7,15}$/.test(body.nim.trim())) {
      galat.nim = "NIM harus berupa 7 sampai 15 digit angka";
    } else {
      bersih.nim = body.nim.trim();
    }
  }

  if (typeof body.nama !== "string" || body.nama.trim() === "") {
    galat.nama = "Nama wajib diisi";
  } else if (body.nama.trim().length < 3 || body.nama.trim().length > 100) {
    galat.nama = "Nama harus 3 sampai 100 karakter";
  } else {
    bersih.nama = body.nama.trim();
  }

  const prodi = body.prodi === undefined || body.prodi === "" ? "Sains Data" : body.prodi;
  if (typeof prodi !== "string" || prodi.trim().length > 50) {
    galat.prodi = "Prodi harus berupa teks, maksimal 50 karakter";
  } else {
    bersih.prodi = prodi.trim() === "" ? "Sains Data" : prodi.trim();
  }

  return { galat: galat, bersih: bersih };
}

function adaGalat(galat) {
  return Object.keys(galat).length > 0;
}

// GET /api/mahasiswa -> semua data atau filter berdasarkan query ?prodi=...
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

// GET /api/mahasiswa/:nim -> satu data mahasiswa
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

// POST /api/mahasiswa -> tambah mahasiswa dengan validasi lengkap
app.post("/api/mahasiswa", async function (req, res) {
  const { galat, bersih } = validasi(req.body || {}, true);
  if (adaGalat(galat)) {
    return res.status(400).json({ error: "Data tidak valid", detail: galat });
  }

  try {
    const [hasil] = await pool.query(
      "INSERT INTO mahasiswa (nim, nama, prodi) VALUES (?, ?, ?)",
      [bersih.nim, bersih.nama, bersih.prodi]
    );
    res.status(201).json({
      id: hasil.insertId,
      nim: bersih.nim,
      nama: bersih.nama,
      prodi: bersih.prodi
    });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        error: "NIM sudah terdaftar",
        detail: { nim: "NIM sudah terdaftar" }
      });
    }
    throw err;
  }
});

// PUT /api/mahasiswa/:nim -> ubah nama dan prodi
app.put("/api/mahasiswa/:nim", async function (req, res) {
  const { galat, bersih } = validasi(req.body || {}, false);
  if (adaGalat(galat)) {
    return res.status(400).json({ error: "Data tidak valid", detail: galat });
  }

  const [hasil] = await pool.query(
    "UPDATE mahasiswa SET nama = ?, prodi = ? WHERE nim = ?",
    [bersih.nama, bersih.prodi, req.params.nim]
  );

  if (hasil.affectedRows === 0) {
    return res.status(404).json({ error: "Mahasiswa dengan NIM tersebut tidak ditemukan" });
  }

  res.json({ nim: req.params.nim, nama: bersih.nama, prodi: bersih.prodi });
});

// DELETE /api/mahasiswa/:nim -> hapus data mahasiswa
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

// Penangkap galat terpusat
app.use(function (err, req, res, next) {
  console.error(err);
  const status = err.status || 500;
  const pesan = status === 500 ? "Terjadi kesalahan pada server" : "Request tidak valid";
  res.status(status).json({ error: pesan });
});

app.listen(PORT, function () {
  console.log("Server Pertemuan 7 berjalan di http://localhost:" + PORT);
});
