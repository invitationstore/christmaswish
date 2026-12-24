
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

let content = {};
let currentPage = 1;
let musicPlaying = false;

const mediaURL = (filename) => {
  if (!filename) return "";
  return new URL(filename, document.baseURI).href;
};

function setText(id, value) {
  const element = document.getElementById(id);
  if (element && value !== undefined && value !== null) {
    element.textContent = value;
  }
}

function showPage(number) {
  const target = document.getElementById(`page${number}`);
  if (!target) return;

  $$(".page").forEach(page => page.classList.remove("active"));
  target.classList.add("active");
  currentPage = number;

  window.scrollTo({ top: 0, behavior: "smooth" });

  if (number === 5) {
    $("#letterPaper")?.classList.remove("show");
    $("#env")?.classList.remove("opened");
  }
}

function loadText() {
  const keys = [
    "h1", "name", "intro", "open", "h2", "welcome", "closing",
    "h3", "memories", "h4", "story", "h6", "videoText",
    "h7", "always", "h8", "guess", "hint", "h9", "future",
    "futureCaption", "h10", "final", "love", "finale",
    "holidays", "h12", "end"
  ];

  keys.forEach(key => {
    const element = document.getElementById(key);
    if (!element || content[key] === undefined) return;

    if (key === "h1" || key === "h2") {
      element.innerHTML = String(content[key])
        .split("\n")
        .map(line => escapeHTML(line))
        .join("<br>");
    } else {
      element.textContent = content[key];
    }
  });

  const openButton = $("#openButton");
  if (openButton && content.open) {
    openButton.textContent = content.open;
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function loadImages() {
  $$("[data-img]").forEach(img => {
    const key = img.dataset.img;
    const filename = content[key];

    if (!filename) {
      img.hidden = true;
      return;
    }

    img.hidden = false;
    img.onerror = () => {
      img.hidden = true;
      console.error(`Image could not be loaded: ${filename}`);
      if (key === "cartoon") {
        setText("cartoonStatus", `Cartoon image not found: ${filename}`);
      }
    };

    img.onload = () => {
      if (key === "cartoon") {
        setText("cartoonStatus", "");
      }
    };

    img.src = mediaURL(filename);
  });
}

function loadGallery() {
  const gallery = $("#gallery");
  if (!gallery) return;

  gallery.innerHTML = "";

  (content.photos || []).forEach((entry, index) => {
    const parts = String(entry).split("|");
    const filename = (parts[0] || "").trim();
    const caption = (parts[1] || `Memory ${index + 1}`).trim();

    if (!filename) return;

    const card = document.createElement("div");
    card.className = "photo-card";
    card.style.setProperty("--tilt", `${index % 2 === 0 ? -2 : 2}deg`);

    const image = document.createElement("img");
    image.src = mediaURL(filename);
    image.alt = caption;
    image.loading = "lazy";

    image.onerror = () => {
      image.alt = `Could not load ${filename}`;
      image.style.display = "none";
      const error = document.createElement("p");
      error.textContent = `Image not found: ${filename}`;
      card.appendChild(error);
    };

    const label = document.createElement("p");
    label.textContent = caption;

    card.append(image, label);
    gallery.appendChild(card);
  });
}

function loadTimeline() {
  const timeline = $("#timeline");
  if (!timeline) return;

  timeline.innerHTML = "";

  (content.timeline || []).forEach(item => {
    const element = document.createElement("div");
    element.className = "timeline-item";
    element.textContent = item;
    timeline.appendChild(element);
  });
}

function loadFun() {
  const container = $("#fun");
  if (!container) return;

  container.innerHTML = "";

  (content.fun || []).forEach(item => {
    const element = document.createElement("div");
    element.className = "wish-item";
    element.textContent = item;
    container.appendChild(element);
  });
}

function loadLetter() {
  const letter = $("#letter");
  if (!letter) return;

  letter.innerHTML = "";

  const paragraphs = String(content.letter || "").split("\n\n");

  paragraphs.forEach(paragraph => {
    const p = document.createElement("p");
    p.textContent = paragraph;
    letter.appendChild(p);
  });
}

function loadGifts() {
  const container = $("#gifts");
  if (!container) return;

  container.innerHTML = "";

  (content.gifts || []).forEach((gift, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "gift-choice";
    button.textContent = `🎁 ${gift}`;

    button.addEventListener("click", () => {
      $$(".gift-choice").forEach(item => item.classList.remove("selected"));
      button.classList.add("selected");

      const result = $("#giftResult");
      if (result) {
        result.textContent = "A little gift from my heart, just for you. ❤️";
      }

      createHeartBurst();
    });

    container.appendChild(button);
  });
}

function loadVideo() {
  const video = $("#video");
  if (!video) return;

  if (!content.video) {
    setText("videoStatus", "No video filename was provided in content.json.");
    return;
  }

  video.src = mediaURL(content.video);

  if (content.poster) {
    video.poster = mediaURL(content.poster);
  }

  video.addEventListener("error", () => {
    const error = video.error;
    const reason = error
      ? `Video error code: ${error.code}`
      : "The video could not be loaded.";

    setText(
      "videoStatus",
      `${reason} Check that ${content.video} exists in the repository root and is an MP4 video.`
    );
  });

  video.addEventListener("loadedmetadata", () => {
    setText("videoStatus", "Your special video is ready. ❤️");
  });

  video.load();
}

function loadMusic() {
  const audio = $("#audio");
  if (!audio) return;

  if (!content.music) {
    setText("musicLabel", "No song selected");
    return;
  }

  audio.src = mediaURL(content.music);
  audio.load();

  audio.addEventListener("error", () => {
    setText("musicLabel", "Song file not found");
    console.error("Could not load music:", content.music);
  });
}

async function toggleMusic() {
  const audio = $("#audio");
  if (!audio || !audio.src) return;

  if (musicPlaying) {
    audio.pause();
    musicPlaying = false;
    setText("musicIcon", "♫");
    setText("musicLabel", "Play music");
    return;
  }

  try {
    await audio.play();
    musicPlaying = true;
    setText("musicIcon", "❚❚");
    setText("musicLabel", "Pause music");
  } catch (error) {
    console.error("Music playback failed:", error);
    setText("musicLabel", "Tap to try again");
  }
}

function openLetter() {
  const envelope = $("#env");
  const paper = $("#letterPaper");

  envelope?.classList.add("opened");
  paper?.classList.add("show");

  createHeartBurst();
}

function setupNavigation() {
  $$("[data-next]").forEach(button => {
    button.addEventListener("click", () => {
      const next = Number(button.dataset.next);
      if (next >= 1 && next <= 12) showPage(next);
    });
  });
}

function setupAnswers() {
  $("#yesButton")?.addEventListener("click", () => {
    setText("answerResult", content.yes || "Thank you. ❤️");
    createHeartBurst();
  });

  $("#maybeButton")?.addEventListener("click", () => {
    setText("answerResult", content.maybe || "Take all the time you need. ♡");
  });

  $("#skipButton")?.addEventListener("click", () => {
    setText("answerResult", content.skip || "No answer needed. ♡");
  });
}

/* Floating heart animation */
function createHeartBurst() {
  const symbols = ["❤️", "💕", "💗", "♡", "✨"];

  for (let i = 0; i < 14; i++) {
    const heart = document.createElement("span");
    heart.className = "floating-heart";
    heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];

    heart.style.left = `${35 + Math.random() * 30}%`;
    heart.style.top = `${45 + Math.random() * 20}%`;
    heart.style.setProperty("--drift", `${(Math.random() - 0.5) * 260}px`);
    heart.style.setProperty("--duration", `${1.8 + Math.random() * 1.5}s`);

    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 3500);
  }
}

/* Small glowing particles in the background */
function setupCanvas() {
  const canvas = $("#sky");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let particles = [];

  function resize() {
    width = canvas.width = window.innerWidth * devicePixelRatio;
    height = canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;

    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);

    particles = Array.from({ length: 45 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: Math.random() * 2 + 0.5,
      speed: Math.random() * 0.5 + 0.15,
      alpha: Math.random() * 0.6 + 0.2
    }));
  }

  function animate() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    particles.forEach(particle => {
      particle.y -= particle.speed;

      if (particle.y < -5) {
        particle.y = window.innerHeight + 5;
        particle.x = Math.random() * window.innerWidth;
      }

      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 220, 160, ${particle.alpha})`;
      ctx.fill();
    });

    requestAnimationFrame(animate);
  }

  window.addEventListener("resize", resize);
  resize();
  animate();
}

async function startWebsite() {
  try {
    const response = await fetch(mediaURL("content.json"), { cache: "no-cache" });

    if (!response.ok) {
      throw new Error(`Could not load content.json: ${response.status}`);
    }

    content = await response.json();

    loadText();
    loadImages();
    loadGallery();
    loadTimeline();
    loadFun();
    loadLetter();
    loadGifts();
    loadVideo();
    loadMusic();

    setupNavigation();
    setupAnswers();

    $("#music")?.addEventListener("click", toggleMusic);
    $("#env")?.addEventListener("click", openLetter);

    showPage(1);
    setupCanvas();

  } catch (error) {
    console.error(error);
    document.body.insertAdjacentHTML(
      "beforeend",
      '<p style="position:fixed;bottom:10px;left:10px;right:10px;z-index:99;background:#651b38;padding:12px;border-radius:8px;color:white;text-align:center">Website content could not load. Please check that content.json is valid and uploaded beside index.html.</p>'
    );
  }
}

document.addEventListener("DOMContentLoaded", startWebsite);
