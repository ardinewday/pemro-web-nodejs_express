require("dotenv").config();
const express = require("express");
const session = require("express-session");
const bcrypt = require("bcryptjs");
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

// Session: server mengingat pengguna yang login lewat cookie berisi id sesi
app.use(
  session({
    secret: process.env.SESSION_SECRET || "rahasia-pengembangan-lokal-ganti-di-env",
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: "lax", maxAge: 1000 * 60 * 60 }
  })
);

// Menyajikan halaman statis dari folder public (setelah session, sebelum route)
app.use(express.static(path.join(__dirname, "public")));

// Validasi pendaftaran pengguna baru
function validasiDaftar(body) {
  const galat = {};
  const bersih = {};

  if (typeof body.username !== "string" || body.username.trim() === "") {
    galat.username = "Username wajib diisi";
  } else if (!/^[a-zA-Z0-9_]{3,30}$/.test(body.username.trim())) {
    galat.username = "Username 3 sampai 30 karakter: huruf, angka, atau garis bawah";
  } else {
    bersih.username = body.username.trim();
  }

  // Password TIDAK di-trim: spasi boleh menjadi bagian dari password
  if (typeof body.password !== "string" || body.password === "") {
    galat.password = "Password wajib diisi";
  } else if (body.password.length < 8 || body.password.length > 72) {
    galat.password = "Password harus 8 sampai 72 karakter";
  } else {
    bersih.password = body.password;
  }

  return { galat: galat, bersih: bersih };
}

function adaGalat(galat) {
  return Object.keys(galat).length > 0;
}

// POST /api/register -> mendaftarkan pengguna baru dengan password ter-hash
app.post("/api/register", async function (req, res) {
  const { galat, bersih } = validasiDaftar(req.body || {});
  if (adaGalat(galat)) {
    return res.status(400).json({ error: "Data tidak valid", detail: galat });
  }

  const hash = await bcrypt.hash(bersih.password, 10);

  try {
    const [hasil] = await pool.query(
      "INSERT INTO users (username, password_hash) VALUES (?, ?)",
      [bersih.username, hash]
    );
    res.status(201).json({ id: hasil.insertId, username: bersih.username });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        error: "Username sudah dipakai",
        detail: { username: "Username sudah dipakai" }
      });
    }
    throw err;
  }
});

// POST /api/login -> memeriksa password dan membuat sesi
app.post("/api/login", async function (req, res) {
  const { username, password } = req.body || {};
  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    username.trim() === "" ||
    password === ""
  ) {
    return res.status(400).json({ error: "Username dan password wajib diisi" });
  }

  const [rows] = await pool.query(
    "SELECT id, username, password_hash FROM users WHERE username = ?",
    [username.trim()]
  );

  // Pesan sama untuk username tidak ada dan password salah
  const cocok = rows.length > 0 && (await bcrypt.compare(password, rows[0].password_hash));
  if (!cocok) {
    return res.status(401).json({ error: "Username atau password salah" });
  }

  req.session.userId = rows[0].id;
  req.session.username = rows[0].username;
  res.json({ id: rows[0].id, username: rows[0].username });
});

// GET /api/saya -> memeriksa pengguna yang sedang login
app.get("/api/saya", function (req, res) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Belum login" });
  }
  res.json({ id: req.session.userId, username: req.session.username });
});

// PUT /api/password -> (Tantangan opsional) ganti password pengguna yang sedang login
app.put("/api/password", async function (req, res) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Anda harus login terlebih dahulu" });
  }

  const { passwordLama, passwordBaru } = req.body || {};
  if (typeof passwordLama !== "string" || passwordLama === "") {
    return res.status(400).json({ error: "Password lama wajib diisi" });
  }

  if (
    typeof passwordBaru !== "string" ||
    passwordBaru.length < 8 ||
    passwordBaru.length > 72
  ) {
    return res.status(400).json({ error: "Password baru harus 8 sampai 72 karakter" });
  }

  const [rows] = await pool.query(
    "SELECT password_hash FROM users WHERE id = ?",
    [req.session.userId]
  );

  if (rows.length === 0) {
    return res.status(401).json({ error: "Sesi pengguna tidak valid" });
  }

  const cocok = await bcrypt.compare(passwordLama, rows[0].password_hash);
  if (!cocok) {
    return res.status(401).json({ error: "Password lama salah" });
  }

  const hashBaru = await bcrypt.hash(passwordBaru, 10);
  await pool.query(
    "UPDATE users SET password_hash = ? WHERE id = ?",
    [hashBaru, req.session.userId]
  );

  res.json({ pesan: "Password berhasil diperbarui" });
});

// POST /api/logout -> menghapus sesi di server dan cookie di browser
app.post("/api/logout", function (req, res, next) {
  req.session.destroy(function (err) {
    if (err) return next(err);
    res.clearCookie("connect.sid");
    res.status(204).end();
  });
});

// Rute tidak dikenal
app.use(function (req, res) {
  res.status(404).json({ error: "Rute tidak ditemukan: " + req.method + " " + req.url });
});

// Penangkap galat terpusat
app.use(function (err, req, res, next) {
  console.error(err);
  res.status(500).json({ error: "Terjadi kesalahan pada server" });
});

app.listen(PORT, function () {
  console.log("Server Pertemuan 9 berjalan di http://localhost:" + PORT);
});
