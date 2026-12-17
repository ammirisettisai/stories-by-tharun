const RAW_CLIPS = [
  {
    title: "Midnight Rain Over Neon Asphalt",
    timecode: "00:04:18:12",
    specs: "RED V-Raptor • 35mm T1.5 • 48fps • R3D RAW • IPP2 Log",
    thumb: "https://images.unsplash.com/photo-1514565131-fce0801e5785?auto=format&fit=crop&w=1000&q=80"
  },
  {
    title: "Golden Hour Coastal Mist",
    timecode: "00:11:02:21",
    specs: "Sony FX6 • 50mm f/1.2 • 24fps • XAVC S-I • S-Log3",
    thumb: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80"
  },
  {
    title: "Darkroom Amber Contact Study",
    timecode: "00:19:45:04",
    specs: "ARRI Alexa Mini LF • 24mm • 60fps • ARRIRAW • LogC4",
    thumb: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1000&q=80"
  }
];

const STILLS_PHOTOS = [
  { exif: "35mm • f/1.8 • ISO 200 • 1/500s", src: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80" },
  { exif: "50mm • f/1.4 • ISO 400 • 1/320s", src: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=900&q=80" },
  { exif: "24mm • f/2.8 • ISO 160 • 1/1000s", src: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=900&q=80" },
  { exif: "85mm • f/2.0 • ISO 640 • 1/250s", src: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80" },
  { exif: "35mm • f/2.2 • ISO 800 • 1/160s", src: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80" },
  { exif: "50mm • f/1.8 • ISO 320 • 1/400s", src: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=900&q=80" }
];

let shutterEnabled = false;
let audioCtx = null;

function playShutterClick() {
  if (!shutterEnabled) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1400, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, audioCtx.currentTime + 0.045);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.045);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
  } catch (_) {}
}

const shutterBtn = document.getElementById("shutterToggle");
shutterBtn.addEventListener("click", () => {
  shutterEnabled = !shutterEnabled;
  shutterBtn.textContent = shutterEnabled ? "SHUTTER: ON" : "SHUTTER: OFF";
  shutterBtn.setAttribute("aria-pressed", String(shutterEnabled));
  shutterBtn.classList.toggle("is-on", shutterEnabled);
  playShutterClick();
});

const preloader = document.getElementById("aperturePreloader");
function finishIntro() {
  if (preloader.classList.contains("is-done")) return;
  preloader.classList.add("is-opening");
  document.body.classList.add("hero-focused");
  setTimeout(() => preloader.classList.add("is-done"), 950);
}
document.getElementById("skipIntroBtn").addEventListener("click", finishIntro);
setTimeout(finishIntro, 1800);

let frames = 14 * 24 + 8;
setInterval(() => {
  frames = (frames + 1) % (24 * 60 * 60);
  const ff = String(frames % 24).padStart(2, "0");
  const ss = String(Math.floor(frames / 24) % 60).padStart(2, "0");
  const mm = String(Math.floor(frames / (24 * 60)) % 60).padStart(2, "0");
  document.getElementById("heroTimecode").textContent = `00:${mm}:${ss}:${ff}`;
}, 1000 / 24);

const rawSection = document.getElementById("raw-vault");
const stillsSection = document.getElementById("contact-sheet");
document.querySelectorAll(".dial-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    playShutterClick();
    document.querySelectorAll(".dial-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const mode = btn.dataset.filter;
    rawSection.style.display = (mode === "all" || mode === "raw") ? "" : "none";
    stillsSection.style.display = (mode === "all" || mode === "stills") ? "" : "none";
  });
});

const rawGrid = document.getElementById("rawGrid");
const rawModal = document.getElementById("rawModal");
let slowMo = false;

RAW_CLIPS.forEach((clip) => {
  const card = document.createElement("article");
  card.className = "raw-card";
  card.innerHTML = `
    <div class="raw-frame">
      <img src="${clip.thumb}" alt="${clip.title}" loading="lazy" />
      <div class="raw-scrub-line"></div>
    </div>
    <div class="raw-card-body">
      <div class="raw-card-top">
        <h3>${clip.title}</h3>
        <span class="raw-timecode">${clip.timecode}</span>
      </div>
      <div class="raw-specs-line">${clip.specs}</div>
    </div>
  `;

  const imgEl = card.querySelector("img");
  const scrubLine = card.querySelector(".raw-scrub-line");
  const tcEl = card.querySelector(".raw-timecode");

  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    scrubLine.style.width = `${(ratio * 100).toFixed(1)}%`;
    const scale = 1 + ratio * 0.14;
    const panX = (ratio - 0.5) * -4;
    imgEl.style.transform = `scale(${scale.toFixed(3)}) translateX(${panX.toFixed(2)}%)`;
    const sec = String(Math.floor(ratio * 59)).padStart(2, "0");
    const frm = String(Math.floor((ratio * 23) % 24)).padStart(2, "0");
    tcEl.textContent = `00:01:${sec}:${frm}`;
  });

  card.addEventListener("mouseleave", () => {
    scrubLine.style.width = "0%";
    imgEl.style.transform = "scale(1) translateX(0%)";
    tcEl.textContent = clip.timecode;
  });

  card.addEventListener("click", () => {
    playShutterClick();
    document.getElementById("rawModalTitle").textContent = clip.title;
    document.getElementById("rawModalSpecs").textContent = clip.specs;
    document.getElementById("rawCompareImg").src = clip.thumb;
    document.getElementById("gradedCompareImg").src = clip.thumb;
    rawModal.classList.add("open");
    rawModal.setAttribute("aria-hidden", "false");
  });

  rawGrid.appendChild(card);
});

const splitSlider = document.getElementById("splitSlider");
const rawClipWrap = document.getElementById("rawClipWrap");
splitSlider.addEventListener("input", () => {
  rawClipWrap.style.width = `${splitSlider.value}%`;
});

const speedBtn = document.getElementById("speedToggleBtn");
speedBtn.addEventListener("click", () => {
  slowMo = !slowMo;
  speedBtn.textContent = slowMo ? "Speed: 0.5x" : "Speed: 1.0x";
  const s = slowMo ? 1.06 : 1.0;
  document.getElementById("rawCompareImg").style.transform = `scale(${s})`;
  document.getElementById("gradedCompareImg").style.transform = `scale(${s})`;
});

function closeRaw() {
  rawModal.classList.remove("open");
  rawModal.setAttribute("aria-hidden", "true");
}
document.getElementById("closeRawModal").addEventListener("click", closeRaw);

const contactGrid = document.getElementById("contactGrid");
const lightboxModal = document.getElementById("lightboxModal");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxExif = document.getElementById("lightboxExif");
let currentPhotoIdx = 0;

function openPhoto(idx) {
  currentPhotoIdx = (idx + STILLS_PHOTOS.length) % STILLS_PHOTOS.length;
  const item = STILLS_PHOTOS[currentPhotoIdx];
  lightboxImg.src = item.src;
  lightboxImg.alt = item.exif;
  lightboxExif.textContent = `FRAME 0${currentPhotoIdx + 1} • ${item.exif}`;
  lightboxModal.classList.add("open");
  lightboxModal.setAttribute("aria-hidden", "false");
}

STILLS_PHOTOS.forEach((photo, idx) => {
  const shot = document.createElement("figure");
  shot.className = "contact-shot";
  shot.innerHTML = `
    <img src="${photo.src}" alt="${photo.exif}" loading="lazy" />
    <figcaption class="viewfinder-overlay">
      <span class="exif-pill">${photo.exif}</span>
    </figcaption>
  `;
  shot.addEventListener("click", () => {
    playShutterClick();
    openPhoto(idx);
  });
  contactGrid.appendChild(shot);
});

const borderBtn = document.getElementById("filmBorderToggle");
borderBtn.addEventListener("click", () => {
  contactGrid.classList.toggle("film-borders");
  const active = contactGrid.classList.contains("film-borders");
  borderBtn.textContent = active ? "Film Border: ON" : "Film Border: OFF";
});

document.getElementById("prevPhotoBtn").addEventListener("click", () => openPhoto(currentPhotoIdx - 1));
document.getElementById("nextPhotoBtn").addEventListener("click", () => openPhoto(currentPhotoIdx + 1));
function closeLb() {
  lightboxModal.classList.remove("open");
  lightboxModal.setAttribute("aria-hidden", "true");
}
document.getElementById("closeLightbox").addEventListener("click", closeLb);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    finishIntro();
    closeRaw();
    closeLb();
  }
  if (lightboxModal.classList.contains("open")) {
    if (e.key === "ArrowLeft") openPhoto(currentPhotoIdx - 1);
    if (e.key === "ArrowRight") openPhoto(currentPhotoIdx + 1);
  }
});

const gearDrawer = document.getElementById("gearDrawer");
const toggleGearBtn = document.getElementById("toggleGearDrawer");
toggleGearBtn.addEventListener("click", () => {
  const hidden = gearDrawer.style.display === "none";
  gearDrawer.style.display = hidden ? "block" : "none";
  toggleGearBtn.textContent = hidden ? "Collapse Specs" : "Expand Specs";
});

function updateClock() {
  const now = new Date();
  document.getElementById("localClock").textContent = "LOCAL TIME " + now.toLocaleTimeString();
}
setInterval(updateClock, 1000);
updateClock();

document.getElementById("bookingForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const type = document.getElementById("projectType").value;
  const date = document.getElementById("shootDate").value;
  const loc = document.getElementById("shootLocation").value.trim();
  document.getElementById("bookingStatus").textContent =
    `Inquiry logged for ${type} on ${date} (${loc}) — Stories by Tharun.`;
  e.target.reset();
});
