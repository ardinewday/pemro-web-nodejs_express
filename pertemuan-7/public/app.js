const tabel = document.querySelector("#isi-tabel");
const form = document.querySelector("#form-mhs");
const statusEl = document.querySelector("#status");
const jumlahDataEl = document.querySelector("#jumlah-data");
const filterProdiEl = document.querySelector("#filter-prodi");

const inputNim = document.querySelector("#nim");
const inputNama = document.querySelector("#nama");
const inputProdi = document.querySelector("#prodi");

let nimDiedit = null; // null = mode tambah; berisi NIM = mode ubah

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
  ["nim", "nama", "prodi"].forEach(function (field) {
    document.querySelector("#galat-" + field).textContent = "";
  });
}

function tampilGalat(detail) {
  for (const field in detail) {
    const el = document.querySelector("#galat-" + field);
    if (el) el.textContent = detail[field];
  }
}

// Satu fungsi pembungkus untuk semua request ke API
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
      isi: { error: "Server tidak dapat dihubungi. Pastikan server Express berjalan." }
    };
  }

  const isi = res.status === 204 ? null : await res.json();
  return { ok: res.ok, status: res.status, isi: isi };
}

// Menampilkan daftar ke DOM secara aman (textContent mencegah XSS)
function buatSel(teks) {
  const td = document.createElement("td");
  td.textContent = teks;
  return td;
}

function buatTombol(teks, kelas, aksi) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = teks;
  btn.className = kelas;
  btn.addEventListener("click", aksi);
  return btn;
}

function buatBaris(m) {
  const tr = document.createElement("tr");
  tr.appendChild(buatSel(m.nim));
  tr.appendChild(buatSel(m.nama));
  tr.appendChild(buatSel(m.prodi));

  const aksi = document.createElement("td");
  aksi.appendChild(buatTombol("Ubah", "btn-edit", function () { mulaiUbah(m); }));
  aksi.appendChild(buatTombol("Hapus", "btn-delete", function () { hapus(m); }));
  tr.appendChild(aksi);

  return tr;
}

async function muatDaftar() {
  const prodiDipilih = filterProdiEl.value;
  const url = prodiDipilih
    ? "/api/mahasiswa?prodi=" + encodeURIComponent(prodiDipilih)
    : "/api/mahasiswa";

  const hasil = await kirim(url, "GET");
  if (!hasil.ok) {
    tampilStatus(hasil.isi.error, false);
    return;
  }

  tabel.replaceChildren();
  hasil.isi.forEach(function (m) {
    tabel.appendChild(buatBaris(m));
  });
  jumlahDataEl.textContent = "Total data: " + hasil.isi.length + " mahasiswa";
}

// Filter berdasarkan prodi
filterProdiEl.addEventListener("change", function () {
  muatDaftar();
});

// Mode tambah dan mode ubah
function mulaiUbah(m) {
  bersihkanGalat();
  nimDiedit = m.nim;
  inputNim.value = m.nim;
  inputNim.readOnly = true;
  inputNama.value = m.nama;
  inputProdi.value = m.prodi;
  document.querySelector("#judul-form").textContent = "Ubah Mahasiswa";
  document.querySelector("#btn-simpan").textContent = "Perbarui";
  document.querySelector("#btn-batal").hidden = false;
}

function kembaliModeTambah() {
  nimDiedit = null;
  form.reset();
  inputNim.readOnly = false;
  document.querySelector("#judul-form").textContent = "Tambah Mahasiswa";
  document.querySelector("#btn-simpan").textContent = "Simpan";
  document.querySelector("#btn-batal").hidden = true;
}

document.querySelector("#btn-batal").addEventListener("click", function () {
  bersihkanGalat();
  kembaliModeTambah();
});

// Simpan (POST untuk tambah atau PUT untuk ubah)
form.addEventListener("submit", async function (event) {
  event.preventDefault();
  bersihkanGalat();

  const data = {
    nim: inputNim.value,
    nama: inputNama.value,
    prodi: inputProdi.value
  };

  let hasil;
  if (nimDiedit === null) {
    hasil = await kirim("/api/mahasiswa", "POST", data);
  } else {
    hasil = await kirim("/api/mahasiswa/" + encodeURIComponent(nimDiedit), "PUT", data);
  }

  if (hasil.ok) {
    tampilStatus(nimDiedit === null ? "Data ditambahkan" : "Data diperbarui", true);
    kembaliModeTambah();
    await muatDaftar();
  } else {
    tampilStatus(hasil.isi.error, false);
    if (hasil.isi.detail) tampilGalat(hasil.isi.detail);
  }
});

// Hapus dengan konfirmasi
async function hapus(m) {
  if (!confirm("Hapus " + m.nama + " (" + m.nim + ")?")) return;

  const hasil = await kirim("/api/mahasiswa/" + encodeURIComponent(m.nim), "DELETE");
  if (hasil.ok) {
    if (nimDiedit === m.nim) {
      kembaliModeTambah();
    }
    tampilStatus("Data dihapus", true);
    await muatDaftar();
  } else {
    tampilStatus(hasil.isi.error, false);
  }
}

muatDaftar();
