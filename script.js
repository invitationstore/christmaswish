
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};

let C = {};
let order = [];
let page = 0;
let first = 0;
let galleryTimer;

// MEDIA URL
const mediaURL = path => {
  if (!path) return '';
  return new URL(path, document.baseURI).href;
};

// NAVIGATION
const show = i => {
  page = Math.max(0, Math.min(order.length - 1, i));

  $$('section').forEach(s =>
    s.classList.toggle('on', s.id === 's' + order[page])
  );

  $('#bar').max = order.length;
  $('#bar').value = page + 1;

  $('#prev').hidden = page === 0;
  $('nav .next').hidden = page === order.length - 1;

  $('#video').pause();

  window.scrollTo(0, 0);
};

// IMAGE LOADING
function loadImage(img, path) {
  if (!path) {
    img.hidden = true;
    return;
  }

  img.hidden = false;

  img.onerror = () => {
    console.error('IMAGE FAILED:', path);
    img.classList.add('media-missing');
  };

  img.onload = () => {
    img.classList.remove('media-missing');
  };

  img.src = mediaURL(path);
}

// GALLERY
function photos() {
  const list = C.photos || [];
  const gallery = $('#gallery');

  gallery.textContent = '';

  if (!list.length) {
    gallery.textContent = 'Our memories will appear here ❤️';
    return;
  }

  for (let i = 0; i < Math.min(4, list.length); i++) {
    const item = list[(first + i) % list.length];

    const [src, caption = ''] =
      item.split('|').map(v => v.trim());

    const img = el('img', {
      alt: caption || 'Our memory',
      loading: 'lazy'
    });

    loadImage(img, src);

    const figure = el(
      'figure',
      { className: 'polaroid', tabIndex: 0 },
      img,
      el('figcaption', { textContent: caption })
    );

    const open = () => {
      if (!img.src || img.classList.contains('media-missing')) return;

      $('#viewer img').src = img.src;
      $('#viewer p').textContent = caption;
      $('#viewer').showModal();
    };

    figure.onclick = open;

    figure.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    };

    gallery.append(figure);
  }
}

// VIDEO LOADER
function loadVideo() {
  const video = $('#video');
  const videoError = $('#videoError');

  videoError.hidden = true;
  video.pause();

  video.removeAttribute('src');
  video.removeAttribute('poster');

  video.load();

  if (!C.video) {
    videoError.textContent = 'No video filename provided in content.json.';
    videoError.hidden = false;
    return;
  }

  if (C.poster) {
    video.poster = mediaURL(C.poster);
  }

  const videoPath = mediaURL(C.video);

  console.log('Loading video:', videoPath);

  video.onerror = () => {
    const error = video.error;

    const messages = {
      1: 'Video loading was cancelled.',
      2: 'Network error. Check the video URL and GitHub Pages.',
      3: 'Video decoding failed. Convert to H.264 MP4.',
      4: 'Video format or URL is not supported.'
    };

    videoError.textContent =
      (messages[error?.code] || 'Unknown video error') +
      ' File: ' + C.video;

    videoError.hidden = false;

    console.error('VIDEO ERROR:', {
      code: error?.code,
      message: error?.message,
      url: video.currentSrc
    });
  };

  video.onloadedmetadata = () => {
    console.log('VIDEO METADATA LOADED');
    console.log('Duration:', video.duration);
    console.log('Resolution:', video.videoWidth, video.videoHeight);

    videoError.hidden = true;
  };

  video.oncanplay = () => {
    console.log('VIDEO READY TO PLAY');
    videoError.hidden = true;
  };

  video.src = videoPath;
  video.load();
}

// MUSIC LOADER
function loadMusic() {
  const audio = $('#audio');

  audio.pause();
  audio.removeAttribute('src');
  audio.load();

  if (!C.music) {
    console.warn('No music file specified.');
    return;
  }

  audio.src = mediaURL(C.music);
  audio.load();

  audio.onerror = () => {
    console.error('MUSIC ERROR:', {
      file: C.music,
      url: audio.currentSrc,
      code: audio.error?.code
    });
  };
}

// MAIN CONTENT
async function initialize() {
  try {
    const response = await fetch(
      mediaURL('content.json'),
      { cache: 'no-store' }
    );

    if (!response.ok) {
      throw new Error('content.json not found: ' + response.status);
    }

    C = await response.json();

    order = (C.order || '1,2,3,4,5,6,7,8,9,10,11,12')
      .split(',')
      .map(Number);

    // TEXT CONTENT
    $$('[data-t]').forEach(e => {
      e.textContent = C[e.dataset.t] ?? '';
    });

    // IMAGES
    $$('[data-img]').forEach(img => {
      loadImage(img, C[img.dataset.img]);
    });

    // TIMELINE AND FUN
    [
      ['timeline', 'timeline'],
      ['fun', 'fun']
    ].forEach(([id, key]) => {
      const target = $('#' + id);
      target.textContent = '';

      (C[key] || []).forEach((item, i) => {
        const li = el('li', { textContent: item });

        li.style.setProperty('--i', i);
        target.append(li);
      });
    });

    // GIFT GAME
    $('#gifts').textContent = '';

    (C.gifts || []).forEach((message, i) => {
      const button = el('button', {
        textContent: '🎁',
        ariaLabel: 'Gift ' + (i + 1)
      });

      button.onclick = () => {
        button.textContent = '💝';
        button.className = 'open';
        $('#reveal').textContent = message;
      };

      $('#gifts').append(button);
    });

    // VIDEO
    loadVideo();

    // MUSIC
    loadMusic();

    // BACKGROUND IMAGES
    for (const [id, path] of Object.entries(C.backgrounds || {})) {
      if (path) {
        const section = $('#s' + id);

        if (section) {
          section.style.backgroundImage =
            `linear-gradient(#080D2099,#080D2099),url("${mediaURL(path)}")`;
        }
      }
    }

    // GALLERY
    photos();

    // FIRST SECTION
    show(0);

    // AUTO GALLERY
    clearInterval(galleryTimer);

    galleryTimer = setInterval(() => {
      if (
        $('#s3').classList.contains('on') &&
        !$('#viewer').open &&
        (C.photos || []).length > 4
      ) {
        first = (first + 1) % C.photos.length;
        photos();
      }
    }, 5000);

    console.log('CHRISTMAS WEBSITE LOADED SUCCESSFULLY ❤️');

  } catch (error) {
    console.error('WEBSITE ERROR:', error);

    document.body.innerHTML =
      '<h2>Unable to load Christmas website content.</h2>' +
      '<p>Please check content.json and GitHub Pages.</p>';
  }
}

// NAVIGATION BUTTONS
$$('.next').forEach(button => {
  button.onclick = () => show(page + 1);
});

$('#prev').onclick = () => show(page - 1);

$('#home').onclick = $('#again').onclick = () => show(0);

// GALLERY BUTTONS
$('#gn').onclick = () => {
  if (C.photos?.length) {
    first = (first + 1) % C.photos.length;
    photos();
  }
};

$('#gp').onclick = () => {
  if (C.photos?.length) {
    first = (first - 1 + C.photos.length) % C.photos.length;
    photos();
  }
};

// GIFT RESET
$('#replay').onclick = () => {
  $$('#gifts button').forEach(button => {
    button.textContent = '🎁';
    button.className = '';
  });

  $('#reveal').textContent = '';
};

// LOVE LETTER
$('#env').onclick = () => {
  $('#letter').hidden = false;
  $('#env').hidden = true;
};

// SNOW GLOBE
function shakeGlobe() {
  const globe = $('#globe');

  globe.classList.remove('shake');
  void globe.offsetWidth;
  globe.classList.add('shake');

  for (let i = 0; i < 35; i++) {
    const dot = el('i', { textContent: '•' });

    dot.style.cssText =
      `position:absolute;left:${Math.random() * 100}%;top:0;color:#E9BC73`;

    globe.append(dot);

    dot.animate(
      [{ top: '0' }, { top: '100%' }],
      { duration: 1500 + Math.random() * 2000 }
    ).onfinish = () => dot.remove();
  }
}

$('#globe').onclick = shakeGlobe;

$('#globe').onkeydown = e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    shakeGlobe();
  }
};

// FORGIVENESS ANSWERS
$$('[data-a]').forEach(button => {
  button.onclick = () => {
    $('#answer').textContent = C[button.dataset.a] || '';
  };
});

// MUSIC CONTROLS
const audio = $('#audio');
const musicButton = $('#music');
const volume = $('#vol');

audio.volume = Number(volume.value);

volume.oninput = e => {
  audio.volume = Number(e.target.value);
};

musicButton.onclick = async () => {
  if (audio.paused) {
    try {
      await audio.play();

      musicButton.textContent = '❚❚';
      musicButton.setAttribute('aria-label', 'Pause music');

    } catch (error) {
      alert('Music could not play. Check music.mp3.');
      console.error(error);
    }
  } else {
    audio.pause();

    musicButton.textContent = '♫';
    musicButton.setAttribute('aria-label', 'Play music');
  }
};

audio.onpause = () => {
  musicButton.textContent = '♫';
};

audio.onplay = () => {
  musicButton.textContent = '❚❚';
};

// SNOW, HEARTS AND FIREWORKS
const canvas = $('#sky');
const ctx = canvas.getContext('2d');

let W, H;
let sparks = [];

const random = Math.random;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);

  W = window.innerWidth;
  H = window.innerHeight;

  canvas.width = W * ratio;
  canvas.height = H * ratio;

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}

resizeCanvas();

window.addEventListener('resize', resizeCanvas);

const particles = Array.from({ length: 110 }, (_, i) => ({
  x: random(),
  y: random(),
  r: 1 + random() * 2,
  k: i < 80 ? 'snow' : i < 92 ? 'heart' : 'gold'
}));

function draw() {
  ctx.clearRect(0, 0, W, H);

  for (const p of particles) {
    p.y += p.k === 'snow' ? p.r * .0006 : -.0007;
    p.y = (p.y + 1) % 1;

    const px = p.x * W + Math.sin(p.y * 20) * 12;
    const py = p.y * H;

    ctx.fillStyle =
      p.k === 'snow' ? '#F8FAFFcc' :
      p.k === 'gold' ? '#E9BC73' :
      '#FF4D8D99';

    if (p.k === 'heart') {
      ctx.font = p.r * 7 + 'px serif';
      ctx.fillText('♥', px, py);
    } else {
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if ($('#s11').classList.contains('on') && random() < .03) {
    const cx = random() * W;
    const cy = random() * H * .4;

    const color = random() < .5 ? '#FF76AD' : '#E9BC73';

    for (let i = 0; i < 50; i++) {
      const angle = i / 50 * Math.PI * 2;
      const speed = 1 + random() * 2;

      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        t: 70,
        color
      });
    }
  }

  sparks = sparks.filter(s => s.t-- > 0);

  for (const s of sparks) {
    s.x += s.vx;
    s.y += s.vy += .02;

    ctx.fillStyle = s.color;
    ctx.fillRect(s.x, s.y, 3, 3);
  }

  requestAnimationFrame(draw);
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  draw();
}

// START WEBSITE
initialize();
