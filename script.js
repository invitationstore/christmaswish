
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};

let C = {}, order = [], page = 0, first = 0;
let galleryTimer;

const show = i => {
  page = Math.max(0, Math.min(order.length - 1, i));

  $$('section').forEach(s =>
    s.classList.toggle('on', s.id === 's' + order[page])
  );

  $('#bar').max = order.length;
  $('#bar').value = page + 1;

  $('#prev').hidden = !page;
  $('nav .next').hidden = page === order.length - 1;

  $('#video').pause();

  window.scrollTo(0, 0);
};

// IMAGE GALLERY
const photos = () => {
  const list = C.photos || [];
  const g = $('#gallery');

  g.textContent = '';

  if (!list.length) {
    g.textContent = 'Our memories will appear here ❤️';
    return;
  }

  const count = Math.min(4, list.length);

  for (let i = 0; i < count; i++) {
    const item = list[(first + i) % list.length];
    const [src, cap = ''] = item.split('|').map(x => x.trim());

    const img = el('img', {
      src,
      alt: cap || 'Our memory',
      loading: 'lazy'
    });

    img.onerror = () => {
      img.alt = 'Image could not be loaded';
      img.style.opacity = '.3';
    };

    const f = el(
      'figure',
      { className: 'polaroid', tabIndex: 0 },
      img,
      el('figcaption', { textContent: cap })
    );

    const openImage = () => {
      $('#viewer img').src = src;
      $('#viewer p').textContent = cap;
      $('#viewer').showModal();
    };

    f.onclick = openImage;

    f.onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openImage();
      }
    };

    g.append(f);
  }
};

// LOAD WEBSITE CONTENT
fetch('content.json', { cache: 'no-store' })
  .then(r => {
    if (!r.ok) throw new Error('content.json not found');
    return r.json();
  })
  .then(c => {
    C = c;

    order = (c.order || '1,2,3,4,5,6,7,8,9,10,11,12')
      .split(',')
      .map(Number);

    // TEXT CONTENT
    $$('[data-t]').forEach(e => {
      e.textContent = c[e.dataset.t] ?? '';
    });

    // IMAGE PLACEHOLDERS
    $$('[data-img]').forEach(e => {
      const src = c[e.dataset.img];

      if (src) {
        e.src = src;

        e.onerror = () => {
          console.error('Image missing:', src);
        };
      }
    });

    // TIMELINE AND FUN LIST
    for (const [id, key] of [
      ['timeline', 'timeline'],
      ['fun', 'fun']
    ]) {
      const target = $('#' + id);
      target.textContent = '';

      (c[key] || []).forEach((t, i) => {
        const li = el('li', { textContent: t });
        li.style.setProperty('--i', i);
        target.append(li);
      });
    }

    // GIFT GAME
    const gifts = $('#gifts');
    gifts.textContent = '';

    (c.gifts || []).forEach((msg, i) => {
      const b = el('button', {
        textContent: '🎁',
        ariaLabel: 'Gift ' + (i + 1)
      });

      b.onclick = () => {
        b.textContent = '💝';
        b.className = 'open';
        $('#reveal').textContent = msg;
      };

      gifts.append(b);
    });

    // VIDEO
    const video = $('#video');

    if (c.poster) video.poster = c.poster;

    if (c.video) {
      video.src = c.video;
      video.load();

      video.onerror = () => {
        console.error('Video missing:', c.video);
      };
    }

    // MUSIC
    const audio = $('#audio');

    if (c.music) {
      audio.src = c.music;
      audio.load();

      audio.onerror = () => {
        console.error('Music missing:', c.music);
      };
    }

    // BACKGROUND IMAGES
    for (const [id, src] of Object.entries(c.backgrounds || {})) {
      if (src) {
        $('#s' + id).style.backgroundImage =
          `linear-gradient(#080D2099,#080D2099),url("${src}")`;
      }
    }

    // GALLERY
    photos();

    // SHOW FIRST SECTION
    show(0);

    // AUTOMATIC GALLERY ROTATION
    clearInterval(galleryTimer);

    galleryTimer = setInterval(() => {
      if (
        $('#s3').classList.contains('on') &&
        !$('#viewer').open &&
        (C.photos || []).length > 4
      ) {
        first++;
        photos();
      }
    }, 5000);
  })
  .catch(err => {
    console.error(err);

    document.body.textContent =
      'Could not load content.json. Please check your GitHub files.';
  });

// NAVIGATION
$$('.next').forEach(b => {
  b.onclick = () => show(page + 1);
});

$('#prev').onclick = () => show(page - 1);

$('#home').onclick = $('#again').onclick = () => show(0);

// GALLERY BUTTONS
$('#gn').onclick = () => {
  if ((C.photos || []).length) {
    first++;
    photos();
  }
};

$('#gp').onclick = () => {
  const length = (C.photos || []).length;

  if (length) {
    first = (first + length - 1) % length;
    photos();
  }
};

// RESET GIFTS
$('#replay').onclick = () => {
  $$('#gifts button').forEach(b => {
    b.textContent = '🎁';
    b.className = '';
  });

  $('#reveal').textContent = '';
};

// LOVE LETTER
$('#env').onclick = () => {
  $('#letter').hidden = false;
  $('#env').hidden = true;
};

// SNOW GLOBE
const shakeGlobe = () => {
  const g = $('#globe');

  g.classList.remove('shake');
  void g.offsetWidth;
  g.classList.add('shake');

  for (let i = 0; i < 35; i++) {
    const d = el('i', { textContent: '•' });

    d.style.cssText =
      `position:absolute;left:${Math.random() * 100}%;top:0;color:#E9BC73`;

    g.append(d);

    d.animate(
      [{ top: '0' }, { top: '100%' }],
      { duration: 1500 + Math.random() * 2000 }
    ).onfinish = () => d.remove();
  }
};

$('#globe').onclick = shakeGlobe;

$('#globe').onkeydown = e => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    shakeGlobe();
  }
};

// FINAL QUESTION
$$('[data-a]').forEach(b => {
  b.onclick = () => {
    $('#answer').textContent = C[b.dataset.a] || '';
  };
});

// MUSIC CONTROLS
const audio = $('#audio');

$('#vol').oninput = e => {
  audio.volume = Number(e.target.value);
};

audio.volume = .5;

$('#music').onclick = () => {
  if (audio.paused) {
    audio.play()
      .then(() => $('#music').textContent = '❚❚')
      .catch(() => alert('Please check your music.mp3 file.'));
  } else {
    audio.pause();
    $('#music').textContent = '♫';
  }
};

audio.onended = () => {
  $('#music').textContent = '♫';
};

// SNOW, HEARTS, GOLD DUST AND FIREWORKS
const cv = $('#sky');
const x = cv.getContext('2d');
const R = Math.random;

let W, H, sparks = [];

const size = () => {
  W = cv.width = innerWidth;
  H = cv.height = innerHeight;
};

size();
window.addEventListener('resize', size);

const bits = Array.from({ length: 110 }, (_, i) => ({
  x: R(),
  y: R(),
  r: 1 + R() * 2,
  k: i < 80 ? 'snow' : i < 92 ? 'heart' : 'gold'
}));

const draw = () => {
  x.clearRect(0, 0, W, H);

  for (const b of bits) {
    b.y += b.k === 'snow' ? b.r * .0006 : -.0007;
    b.y = (b.y + 1) % 1;

    const px = b.x * W + Math.sin(b.y * 20) * 12;
    const py = b.y * H;

    x.fillStyle =
      b.k === 'snow' ? '#F8FAFFcc' :
      b.k === 'gold' ? '#E9BC73' :
      '#FF4D8D99';

    if (b.k === 'heart') {
      x.font = b.r * 7 + 'px serif';
      x.fillText('♥', px, py);
    } else {
      x.beginPath();
      x.arc(px, py, b.r, 0, 7);
      x.fill();
    }
  }

  if ($('#s11').classList.contains('on') && R() < .03) {
    const cx = R() * W;
    const cy = R() * H * .4;
    const col = R() < .5 ? '#FF76AD' : '#E9BC73';

    for (let i = 0; i < 50; i++) {
      const a = i / 50 * 6.28;
      const v = 1 + R() * 2;

      sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        t: 70,
        col
      });
    }
  }

  sparks = sparks.filter(s => s.t-- > 0);

  for (const s of sparks) {
    s.x += s.vx;
    s.y += s.vy += .02;

    x.fillStyle = s.col;
    x.fillRect(s.x, s.y, 3, 3);
  }

  requestAnimationFrame(draw);
};

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  draw();
}
