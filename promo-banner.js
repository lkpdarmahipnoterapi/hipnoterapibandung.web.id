/*!
 * promo-banner.js — Popup banner promo (Hipnoterapi Bandung)
 * Pasang di setiap halaman: <script src="/promo-banner.js" defer></script>
 * Untuk ganti program, cukup edit bagian PROMO di bawah ini.
 */
(function () {
  "use strict";

  /* ===================== EDIT DI SINI ===================== */
  var PROMO = {
    aktif: true,                         // true = tampil, false = mati
    id: "promo-001",                     // GANTI id tiap program baru (supaya yang sudah menutup tetap melihat banner baru)

    // Tanggal otomatis (format YYYY-MM-DD). Kosongkan "" jika tidak dipakai.
    mulai: "",
    berakhir: "",

    link: "https://hipnoterapi.or.id/pelatihan-hipnoterapi-bandung", // halaman yang dipromosikan
    bukaDiTabBaru: false,

    // Mode 1 — pakai GAMBAR (isi path/URL gambar, mis. "/img/banner-promo.jpg").
    // Kosongkan "" untuk memakai Mode 2 (teks).
    gambar: "/images/banner_darma_web.jpg",
    gambarAlt: "Promo Hipnoterapi Bandung",

    // Mode 2 — pakai TEKS (dipakai jika gambar kosong)
    label: "Program Terbaru",
    judul: "Pelatihan Hipnoterapi",
    deskripsi: "Belajar Hipnoterapi Bersertifikat",
    tombol: "Lihat Program",

    tundaMuncul: 3,      // detik sebelum popup muncul
    sembunyiJam: 24,     // setelah ditutup, tidak muncul lagi selama sekian jam
    halamanDikecualikan: [] // mis. ["/program-3-sesi.html"] (tidak tampil di halaman promo itu sendiri)
  };
  /* ======================================================== */

  var STORAGE_KEY = "hb_promo_closed";

  function pathNorm(p) {
    return p.replace(/index\.html$/, "").replace(/\.html$/, "").replace(/\/+$/, "") || "/";
  }

  function dalamRentang() {
    var now = new Date();
    if (PROMO.mulai && now < new Date(PROMO.mulai + "T00:00:00")) return false;
    if (PROMO.berakhir && now > new Date(PROMO.berakhir + "T23:59:59")) return false;
    return true;
  }

  function sudahDitutup() {
    try {
      var d = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!d || d.id !== PROMO.id) return false;
      return Date.now() - d.t < PROMO.sembunyiJam * 3600 * 1000;
    } catch (e) { return false; }
  }

  function catatTutup() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ id: PROMO.id, t: Date.now() }));
    } catch (e) {}
  }

  function halamanDikecualikan() {
    var sekarang = pathNorm(location.pathname);
    // Jangan tampil di halaman yang sedang dipromosikan
    try {
      var tujuan = new URL(PROMO.link, location.href);
      if (tujuan.origin === location.origin && pathNorm(tujuan.pathname) === sekarang) return true;
    } catch (e) {}
    return PROMO.halamanDikecualikan.some(function (p) { return pathNorm(p) === sekarang; });
  }

  function esc(s) {
    var d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function pasangCSS() {
    var css = "\
#hb-promo{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(45,58,52,.55);opacity:0;pointer-events:none;transition:opacity .35s ease}\
#hb-promo.hb-show{opacity:1;pointer-events:auto}\
#hb-promo .hb-card{position:relative;width:100%;max-width:420px;background:#F2EEE6;border-radius:18px;overflow:hidden;box-shadow:0 20px 60px rgba(45,58,52,.35);transform:translateY(16px) scale(.98);transition:transform .35s ease;font-family:Inter,Manrope,system-ui,-apple-system,Segoe UI,Roboto,sans-serif}\
#hb-promo.hb-show .hb-card{transform:none}\
#hb-promo a.hb-link{display:block;color:inherit;text-decoration:none}\
#hb-promo img{display:block;width:100%;height:auto}\
#hb-promo .hb-body{padding:30px 26px 26px;text-align:center}\
#hb-promo .hb-label{display:inline-block;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#4F6B58;background:#A1B49A55;padding:5px 12px;border-radius:99px;margin-bottom:14px}\
#hb-promo .hb-judul{font-family:'Playfair Display',Cormorant,Georgia,serif;font-size:26px;line-height:1.25;color:#2D3A34;margin:0 0 10px}\
#hb-promo .hb-desk{font-size:15px;line-height:1.6;color:#2D3A34;opacity:.85;margin:0 0 20px}\
#hb-promo .hb-btn{display:inline-block;background:#4F6B58;color:#F2EEE6;font-weight:600;font-size:15px;padding:13px 28px;border-radius:99px}\
#hb-promo .hb-x{position:absolute;top:10px;right:10px;width:34px;height:34px;border:0;border-radius:50%;background:rgba(242,238,230,.92);color:#2D3A34;font-size:20px;line-height:1;cursor:pointer;z-index:2;box-shadow:0 2px 8px rgba(0,0,0,.18)}\
#hb-promo .hb-x:hover{background:#fff}\
@media (max-width:480px){#hb-promo .hb-judul{font-size:22px}}\
@media (prefers-reduced-motion:reduce){#hb-promo,#hb-promo .hb-card{transition:none}}";
    var s = document.createElement("style");
    s.textContent = css;
    document.head.appendChild(s);
  }

  function bangun() {
    var isi = PROMO.gambar
      ? '<img src="' + esc(PROMO.gambar) + '" alt="' + esc(PROMO.gambarAlt) + '">'
      : '<div class="hb-body">' +
          (PROMO.label ? '<span class="hb-label">' + esc(PROMO.label) + "</span>" : "") +
          '<h2 class="hb-judul">' + esc(PROMO.judul) + "</h2>" +
          '<p class="hb-desk">' + esc(PROMO.deskripsi) + "</p>" +
          '<span class="hb-btn">' + esc(PROMO.tombol) + "</span></div>";

    var el = document.createElement("div");
    el.id = "hb-promo";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", PROMO.judul || PROMO.gambarAlt);
    el.innerHTML =
      '<div class="hb-card">' +
      '<button class="hb-x" type="button" aria-label="Tutup">&times;</button>' +
      '<a class="hb-link" href="' + esc(PROMO.link) + '"' +
      (PROMO.bukaDiTabBaru ? ' target="_blank" rel="noopener"' : "") + ">" +
      isi + "</a></div>";
    document.body.appendChild(el);

    function tutup() {
      el.classList.remove("hb-show");
      catatTutup();
      setTimeout(function () { el.remove(); }, 400);
    }
    el.querySelector(".hb-x").addEventListener("click", tutup);
    el.addEventListener("click", function (e) { if (e.target === el) tutup(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") tutup(); });

    requestAnimationFrame(function () { el.classList.add("hb-show"); });
  }

  function mulai() {
    if (!PROMO.aktif || !dalamRentang() || sudahDitutup() || halamanDikecualikan()) return;
    pasangCSS();
    setTimeout(bangun, PROMO.tundaMuncul * 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mulai);
  } else {
    mulai();
  }
})();
