const bagianTamu = document.querySelector("#bagian-tamu");
const bagianMasuk = document.querySelector("#bagian-masuk");
const statusEl = document.querySelector("#status");

// Pesan di halaman (tanpa alert)
function tampilStatus(teks, sukses) {
  statusEl.textContent = teks;
  if (!teks) {
    statusEl.className = "status";
    return;
  }
  statusEl.className = "status " + (sukses ? "sukses" : "gagal");
}

function bersihkanGalat() {
  document.querySelectorAll(".galat").forEach(function (el) {
    el.textContent = "";
  });
}

function tampilGalat(prefiks, detail) {
  for (const field in detail) {
    const el = document.querySelector("#galat-" + prefiks + "-" + field);
    if (el) el.textContent = detail[field];
  }
}

// Satu fungsi untuk semua request ke API
async function kirim(url, method, data) {
  const opsi = { method: method, headers: {} };
  if (data) {
    opsi.headers["Content-Type"] = "application/json";
    opsi.body = JSON.stringify(data);
  }

  let res;
  try {
    res = await fetch(url, opsi);
  } catch (err) {
    return {
      ok: false,
      status: 0,
      isi: { error: "Server tidak dapat dihubungi" }
    };
  }

  const isi = res.status === 204 ? null : await res.json();
  return { ok: res.ok, status: res.status, isi: isi };
}

// Tantangan opsional: Tombol tampilkan / sembunyikan password
document.querySelectorAll(".btn-toggle").forEach(function (btn) {
  btn.addEventListener("click", function () {
    const targetId = btn.getAttribute("data-target");
    const input = document.querySelector("#" + targetId);
    if (!input) return;

    if (input.type === "password") {
      input.type = "text";
      btn.textContent = "Sembunyikan";
    } else {
      input.type = "password";
      btn.textContent = "Lihat";
    }
  });
});

// Tantangan opsional: Indikator kekuatan password di sisi browser
const inputDaftarPassword = document.querySelector("#daftar-password");
const kekuatanEl = document.querySelector("#kekuatan-password");

inputDaftarPassword.addEventListener("input", function () {
  const pw = inputDaftarPassword.value;
  if (!pw) {
    kekuatanEl.textContent = "";
    kekuatanEl.className = "kekuatan";
    return;
  }

  let skor = 0;
  if (pw.length >= 8) skor++;
  if (pw.length >= 12) skor++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) skor++;
  if (/[0-9]/.test(pw)) skor++;
  if (/[^a-zA-Z0-9]/.test(pw)) skor++;

  if (pw.length < 8 || skor <= 2) {
    kekuatanEl.textContent = "Kekuatan password: Lemah";
    kekuatanEl.className = "kekuatan lemah";
  } else if (skor <= 3) {
    kekuatanEl.textContent = "Kekuatan password: Sedang";
    kekuatanEl.className = "kekuatan sedang";
  } else {
    kekuatanEl.textContent = "Kekuatan password: Kuat";
    kekuatanEl.className = "kekuatan kuat";
  }
});

// Tampilan menyesuaikan status login
function tampilkanSesuaiLogin(pengguna) {
  if (pengguna) {
    document.querySelector("#nama-pengguna").textContent = pengguna.username;
    bagianTamu.hidden = true;
    bagianMasuk.hidden = false;
  } else {
    bagianTamu.hidden = false;
    bagianMasuk.hidden = true;
  }
}

async function periksaLogin() {
  const hasil = await kirim("/api/saya", "GET");
  if (hasil.status === 0) tampilStatus(hasil.isi.error, false);
  tampilkanSesuaiLogin(hasil.ok ? hasil.isi : null);
}

// Form Daftar (dengan pengecekan ulangi password sebelum dikirim)
const formDaftar = document.querySelector("#form-daftar");
formDaftar.addEventListener("submit", async function (event) {
  event.preventDefault();
  bersihkanGalat();

  const username = document.querySelector("#daftar-username").value;
  const password = inputDaftarPassword.value;
  const ulangiPassword = document.querySelector("#daftar-ulangi-password").value;

  if (password !== ulangiPassword) {
    document.querySelector("#galat-daftar-ulangi").textContent =
      "Konfirmasi password tidak cocok";
    tampilStatus("Periksa kembali konfirmasi password", false);
    return;
  }

  const hasil = await kirim("/api/register", "POST", {
    username: username,
    password: password
  });

  if (hasil.ok) {
    tampilStatus("Pendaftaran berhasil. Silakan masuk.", true);
    formDaftar.reset();
    kekuatanEl.textContent = "";
    kekuatanEl.className = "kekuatan";
  } else {
    tampilStatus(hasil.isi.error, false);
    if (hasil.isi.detail) tampilGalat("daftar", hasil.isi.detail);
  }
});

// Form Masuk
const formMasuk = document.querySelector("#form-masuk");
formMasuk.addEventListener("submit", async function (event) {
  event.preventDefault();
  bersihkanGalat();

  const hasil = await kirim("/api/login", "POST", {
    username: document.querySelector("#masuk-username").value,
    password: document.querySelector("#masuk-password").value
  });

  if (hasil.ok) {
    tampilStatus("Berhasil masuk", true);
    formMasuk.reset();
    tampilkanSesuaiLogin(hasil.isi);
  } else {
    tampilStatus(hasil.isi.error, false);
  }
});

// Tantangan opsional: Form Ganti Password
const formGantiPassword = document.querySelector("#form-ganti-password");
formGantiPassword.addEventListener("submit", async function (event) {
  event.preventDefault();

  const hasil = await kirim("/api/password", "PUT", {
    passwordLama: document.querySelector("#password-lama").value,
    passwordBaru: document.querySelector("#password-baru").value
  });

  if (hasil.ok) {
    tampilStatus(hasil.isi.pesan, true);
    formGantiPassword.reset();
  } else {
    tampilStatus(hasil.isi.error, false);
  }
});

// Tombol Keluar
document.querySelector("#btn-keluar").addEventListener("click", async function () {
  const hasil = await kirim("/api/logout", "POST");
  if (hasil.ok) {
    tampilStatus("Berhasil keluar", true);
    tampilkanSesuaiLogin(null);
  } else {
    tampilStatus(hasil.isi.error, false);
  }
});

periksaLogin();
