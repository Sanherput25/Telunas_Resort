const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Data kamar dan aktivitas
const rooms = [
    { id: "room", name: "Overwater Room", usd: 71, idr: "1.300.000", max: 5 },
    { id: "bungalow", name: "Overwater Bungalow", usd: 122, idr: "2.250.000", max: 5 },
    { id: "three", name: "3-Bedroom Bungalow", usd: 285, idr: "5.250.000", max: 5 },
];
const activities = [
    ["Pottery", "Creative"],
    ["Shrimping", "Adventure"],
    ["Deck Jumping", "Adventure"],
    ["Sea Kayaking", "On the Water"],
    ["Village Tour", "Culture"],
    ["Waterfall Hike", "On the Island"],
];
// Deskripsi singkat aktivitas
const descriptions = {
    "Pottery": "Membuat tembikar bersama potter residen di studio tengah hutan.",
    "Shrimping": "Mencoba menangkap udang di perairan sekitar resort.",
    "Deck Jumping": "Melompat dari dek langsung ke laut.",
    "Sea Kayaking": "Mendayung kayak menyusuri perairan di sekitar pulau.",
    "Village Tour": "Mengunjungi desa sekitar dan mengenal kehidupan warganya.",
    "Waterfall Hike": "Berjalan menyusuri alam menuju air terjun.",
};

// Kotak gambar kartu (file gambarnya diatur di css/style.css)
function art(id) {
    return `<div class="art" data-img="${id}"></div>`;
}

// Nilai awal pemesanan
const state = { room: "room", nights: 2, guests: 2 };
const limits = { nights: [2, 30], guests: [1, 5] };
let sent = false;

/* Daftar kamar dan aktivitas */
$("#home-rooms").innerHTML = rooms
    .map(
        (r) => `
  <a class="card" href="#booking" data-room="${r.id}">${art(r.id)}<div><h3>${r.name}</h3>
  <p>From USD ${r.usd} (IDR ${r.idr}) / malam, 2 dewasa</p><p><b>Up to ${r.max} guests</b></p></div></a>`,
    )
    .join("");

// Fitur: tampilkan dan filter kamar
function showRooms(filter) {
    // 0 = semua; 5 = kapasitas s.d. 5; 12 = kapasitas 6–12
    const list = rooms.filter((r) => !filter || (filter === 5 ? r.max <= 5 : r.max > 5 && r.max <= 12));
    $("#room-list").innerHTML =
        list
            .map(
                (r) => `
    <article class="room">${art(r.id)}<div>
      <div><h2>${r.name}</h2><b>Harga dasar untuk 2 dewasa - hingga ${r.max} tamu</b></div>
      <div class="row"><div><small>Mulai dari / malam</small><span class="price">USD ${r.usd} (IDR ${r.idr})</span></div>
      <a class="btn" href="#booking" data-room="${r.id}">Pesan kamar ini</a></div>
    </div></article>`,
            )
            .join("") ||
        '<p class="info">Belum ada tipe kamar untuk kapasitas ini. Silakan hubungi stay@telunasresorts.com.</p>';
}

// Fitur: tampilkan aktivitas
function showActivities(el, category = "Semua") {
    // Saat satu kategori dipilih: kartu diperbesar dan banner Pottery Studio disembunyikan
    const filtered = category !== "Semua";
    el.classList.toggle("featured", filtered);
    const banner = el.closest("#activities")?.querySelector(".banner");
    if (banner) banner.hidden = filtered;

    el.innerHTML = activities
        .filter((a) => category === "Semua" || a[1] === category)
        .map(
            ([name, cat]) => `
    <article class="card">${art(name.toLowerCase().replaceAll(" ", "-"))}<div><small>${cat.toUpperCase()}</small><h3>${name}</h3>${filtered ? `<p>${descriptions[name]}</p><a class="btn light" href="#booking">Book Your Stay</a>` : ""}</div></article>`,
        )
        .join("");
}

$("#act-filter").innerHTML = ["Semua", ...new Set(activities.map((a) => a[1]))]
    .map((c, i) => `<button class="${i ? "" : "active"}" data-c="${c}">${c}</button>`)
    .join("");

// Fitur: tombol filter
function activate(button) {
    $$("button", button.parentElement).forEach((b) => b.classList.toggle("active", b === button));
}
$("#room-filter").onclick = (e) => {
    const b = e.target.closest("button");
    if (b) {
        activate(b);
        showRooms(+b.dataset.f);
    }
};
$("#act-filter").onclick = (e) => {
    const b = e.target.closest("button");
    if (b) {
        activate(b);
        showActivities($("#activities .grid"), b.dataset.c);
    }
};

/* Pemesanan: dihitung dalam sen agar bebas galat pembulatan */
const money = (cents) => "USD " + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 });

function renderBooking() {
    const room = rooms.find((r) => r.id === state.room);
    const base = room.usd * state.nights * 100;
    const tax = Math.round((base * 10) / 100);
    const service = Math.round((base * 9) / 100);
    const line = (label, value, cls = "") =>
        `<div class="row ${cls}"><span>${label}</span><b>${money(value)}</b></div>`;

    $("#room-pick").innerHTML = rooms
        .map(
            (r) =>
                `<button type="button" data-id="${r.id}" class="${r.id === state.room ? "active" : ""}" aria-pressed="${r.id === state.room}">${r.name}</button>`,
        )
        .join("");
    $$(".step").forEach((s) => {
        const k = s.dataset.k,
            [min, max] = limits[k];
        $("output", s).textContent = state[k];
        $('[data-d="-1"]', s).disabled = state[k] <= min;
        $('[data-d="1"]', s).disabled = state[k] >= max;
    });
    $("#summary").innerHTML = `<p>Ringkasan Perkiraan</p><h2>${room.name}</h2>
    ${line(`USD ${room.usd} × ${state.nights} malam`, base)}
    ${line("Pajak 10%", tax)}${line("Service 9%", service)}
    ${line("Total", base + tax + service, "total")}
    <b>Meal plan dan transfer dibayar terpisah</b>`;
}

// Fitur: pilih kamar
$("#room-pick").onclick = (e) => {
    const b = e.target.closest("button");
    if (b) {
        state.room = b.dataset.id;
        renderBooking();
    }
};
// Fitur: tombol tambah/kurang malam dan tamu
$$(".step").forEach(
    (s) =>
        (s.onclick = (e) => {
            const b = e.target.closest("button");
            if (!b) return;
            const k = s.dataset.k,
                [min, max] = limits[k];
            state[k] = Math.min(max, Math.max(min, state[k] + +b.dataset.d));
            renderBooking();
        }),
);

// Fitur: pesan kamar dari kartu
document.addEventListener("click", (e) => {
    const link = e.target.closest("[data-room]");
    if (link) {
        state.room = link.dataset.room;
        renderBooking();
    }
});

// Tanggal hari ini menurut waktu lokal
const now = new Date();
const today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
$$("input[type=date]").forEach((i) => (i.min = today));

// Fitur: cek ketersediaan
$("#quick").onsubmit = (e) => {
    e.preventDefault();
    const f = e.target.elements;
    state.nights = Math.round(+f.nights.value);
    state.guests = Math.round(+f.guests.value);
    $("#book").elements.date.value = f.date.value;
    renderBooking();
    location.hash = "booking";
};

// Fitur: kirim permintaan
$("#book").onsubmit = (e) => {
    e.preventDefault();
    // Tanpa database: data tidak dikirim ke mana pun
    sent = true;
    e.target.reset();
    Object.assign(state, { room: "room", nights: 2, guests: 2 });
    renderBooking();
    location.hash = "success";
};

// Fitur: newsletter
$("#news").onsubmit = (e) => {
    e.preventDefault();
    e.target.reset();
    $("#news-msg").textContent = "Terima kasih sudah mendaftar!";
};

/* Navigasi */
function route() {
    let id = location.hash.slice(1) || "home";
    const target = document.getElementById(id);
    const page = target?.closest(".page") || (id === "contact" ? $(".page.active") : null) || $("#home");
    if (page.id === "success" && !sent) {
        location.hash = "booking";
        return;
    }

    $$(".page").forEach((p) => p.classList.toggle("active", p === page));
    document.body.classList.toggle("done", page.id === "success");
    $("nav").classList.remove("open");
    $(".burger").setAttribute("aria-expanded", false);

    if (id === "getting-here" || id === "contact") target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
}

// Fitur: menu HP
$(".burger").onclick = (e) => {
    e.currentTarget.setAttribute("aria-expanded", $("nav").classList.toggle("open"));
};

// Jalankan saat halaman dibuka
showRooms(0);
$$(".activities").forEach((el) => showActivities(el));
renderBooking();
window.addEventListener("hashchange", route);
route();
