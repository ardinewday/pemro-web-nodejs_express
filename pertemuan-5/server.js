const express = require("express");

const app = express();
const PORT = 3000;

// Middleware logger buatan sendiri: mencatat method dan URL setiap request
app.use(function (req, res, next) {
  const jam = new Date().toLocaleTimeString("id-ID");
  console.log(jam + " " + req.method + " " + req.url);
  next();
});

// Middleware bawaan Express untuk membaca request body berformat JSON
app.use(express.json());

// Data awal in-memory (hilang ketika server dimatikan)
const mahasiswa = [
  { nim: "2301001", nama: "Sari Wulandari", prodi: "Sains Data" },
  { nim: "2301002", nama: "Budi Santoso", prodi: "Sains Data" },
  { nim: "2302001", nama: "Dewi Lestari", prodi: "Informatika" }
];

// Route root informasi API
app.get("/", function (req, res) {
  res.json({
    pesan: "API Mahasiswa Pertemuan 5 aktif",
    endpoint: [
      "GET /api/mahasiswa",
      "GET /api/mahasiswa?prodi=...",
      "GET /api/mahasiswa/:nim",
      "POST /api/mahasiswa"
    ]
  });
});

// GET /api/mahasiswa -> semua data, atau filter query ?prodi=... (case-insensitive)
app.get("/api/mahasiswa", function (req, res) {
  const prodi = req.query.prodi;
  if (prodi) {
    const hasil = mahasiswa.filter(function (m) {
      return m.prodi.toLowerCase() === String(prodi).toLowerCase();
    });
    return res.json(hasil);
  }
  res.json(mahasiswa);
});

// GET /api/mahasiswa/:nim -> satu data mahasiswa, atau 404
app.get("/api/mahasiswa/:nim", function (req, res) {
  const data = mahasiswa.find(function (m) {
    return m.nim === req.params.nim;
  });

  if (!data) {
    return res.status(404).json({ error: "Mahasiswa dengan NIM tersebut tidak ditemukan" });
  }

  res.json(data);
});

// POST /api/mahasiswa -> tambah data baru; validasi nim & nama wajib, tolak NIM duplikat (409)
app.post("/api/mahasiswa", function (req, res) {
  const body = req.body || {};
  const nim = body.nim !== undefined && body.nim !== null ? String(body.nim).trim() : "";
  const nama = typeof body.nama === "string" ? body.nama.trim() : "";
  const prodi = typeof body.prodi === "string" && body.prodi.trim() !== ""
    ? body.prodi.trim()
    : "Sains Data";

  if (!nim || !nama) {
    return res.status(400).json({ error: "Field 'nim' dan 'nama' wajib diisi" });
  }

  const sudahAda = mahasiswa.some(function (m) {
    return m.nim === nim;
  });

  if (sudahAda) {
    return res.status(409).json({ error: "NIM sudah terdaftar" });
  }

  const baru = { nim: nim, nama: nama, prodi: prodi };
  mahasiswa.push(baru);
  res.status(201).json(baru);
});

// Middleware 404 untuk rute tidak dikenal (diletakkan paling akhir sebelum app.listen)
app.use(function (req, res) {
  res.status(404).json({ error: "Rute tidak ditemukan: " + req.method + " " + req.url });
});

app.listen(PORT, function () {
  console.log("Server Pertemuan 5 berjalan di http://localhost:" + PORT);
});
