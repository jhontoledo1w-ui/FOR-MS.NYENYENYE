/* =============================================
   script.js — For You 💕
   ============================================= */

/* ── Floating Hearts ─────────────────────── */
const EMOJIS = ['💗','💕','💓','🌸','✨','💖','🌷','⭐','🫧','🩷'];
const container = document.getElementById('hearts-container');

function spawnHeart() {
  const el = document.createElement('span');
  el.className = 'heart';
  el.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
  const dur  = 7 + Math.random() * 9;
  const size = 1 + Math.random() * 0.9;
  el.style.cssText = `
    left:${Math.random() * 100}%;
    font-size:${size}rem;
    animation-duration:${dur}s;
    animation-delay:${Math.random() * 3}s;
  `;
  container.appendChild(el);
  setTimeout(() => el.remove(), (dur + 3) * 1000);
}
setInterval(spawnHeart, 700);

/* ── Modal ───────────────────────────────── */
function openModal(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.add('active');
  document.body.style.overflow = 'hidden';
  burstHearts();
}

function closeModal(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.remove('active');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-bg.active')
      .forEach(m => { m.classList.remove('active'); });
    document.body.style.overflow = '';
  }
});

/* ── Heart burst when modal opens ────────── */
function burstHearts() {
  for (let i = 0; i < 8; i++) {
    const h = document.createElement('span');
    h.textContent = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];
    h.style.cssText = `
      position:fixed;
      font-size:${0.8 + Math.random()}rem;
      top:${25 + Math.random() * 50}%;
      left:${5 + Math.random() * 90}%;
      pointer-events:none;
      z-index:1100;
      opacity:.9;
      animation:floatUp ${2 + Math.random() * 2}s ease forwards;
    `;
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 4000);
  }
}

/* ── Music autoplay (best-effort) ─────────
   Note: Browser autoplay policies may block
   unmuted autoplay. We still keep the
   user-click fallback.
   ======================================= */
(function autoplayYouTubeBestEffort() {
  const badge = document.getElementById('music-badge');
  const f = document.getElementById('yt-frame');
  if (!f) return;

  // Helper: reload iframe to force autoplay.
  const hardReplay = () => {
    const originalSrc = f.getAttribute('src') || f.src;

    // Reset src to re-trigger YouTube embed player.
    f.src = '';

    // Re-apply src after a tiny delay.
    setTimeout(() => {
      f.src = originalSrc;
    }, 50);
  };

  // Optional: after some time, try again (covers cases where the iframe
  // might ignore first autoplay attempt).

  // Extra forced replay a bit later.
  setTimeout(() => hardReplay(), 3000);
  setTimeout(() => hardReplay(), 6000);






  // Try right after DOM is ready.
  const tryStart = () => {
    // Attempt reload (works for many browsers even if autoplay blocked initially).
    hardReplay();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', tryStart, { once: true });
  } else {
    tryStart();
  }

  // Extra retries shortly after load (some browsers need a moment).
  setTimeout(tryStart, 800);
  setTimeout(tryStart, 1800);

  // Fallback: if user clicks badge, replay.
  if (badge) {
    badge.addEventListener('click', () => {
      // Ensure click is registered even if focus/overlay issues happen.
      hardReplay();
      // Small extra nudge.
      setTimeout(hardReplay, 150);
    });
  }

})();


/* ── Cursor sparkles ─────────────────────── */
const sparkStyle = document.createElement('style');
sparkStyle.textContent = `
  @keyframes sparkFade {
    0%   { opacity:1; transform:translate(-50%,-50%) scale(1); }
    100% { opacity:0; transform:translate(-50%,-130%) scale(.2); }
  }
`;
document.head.appendChild(sparkStyle);

const SPARKS = ['✦','·','✧','˚','⋆'];
document.addEventListener('mousemove', e => {
  if (Math.random() > .82) {
    const s = document.createElement('span');
    s.textContent = SPARKS[Math.floor(Math.random() * SPARKS.length)];
    s.style.cssText = `
      position:fixed;
      left:${e.clientX}px;
      top:${e.clientY}px;
      pointer-events:none;
      z-index:9999;
      font-size:${.5 + Math.random() * .8}rem;
      color:hsl(${330 + Math.random() * 55},100%,75%);
      animation:sparkFade .8s ease forwards;
      transform:translate(-50%,-50%);
    `;
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 800);
  }
});

/* ── Scroll-reveal cards ─────────────────── */
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.style.animationPlayState = 'running';
  });
}, { threshold: .12 });

document.querySelectorAll('.card').forEach(c => {
  c.style.animationPlayState = 'paused';
  observer.observe(c);
});

// ── Mini "paper" / message after clicking card ──
// Uses an existing modal element (#m1..#m4). Shows an extra
// mini message box that can be closed with X.
const showMiniPaper = (message) => {
  let mini = document.getElementById('mini-paper');
  if (!mini) {
    mini = document.createElement('div');
    mini.id = 'mini-paper';
    mini.innerHTML = `
      <div class="mini-paper-box">
        <button class="mini-paper-close" type="button">✕</button>
        <div class="mini-paper-text"></div>
      </div>
    `;
    document.body.appendChild(mini);

    const closeBtn = mini.querySelector('.mini-paper-close');
    closeBtn.addEventListener('click', () => {
      mini.classList.remove('active');
    });

    // Clicking outside closes
    mini.addEventListener('click', (e) => {
      if (e.target === mini) mini.classList.remove('active');
    });
  }

  const t = mini.querySelector('.mini-paper-text');
  if (t) t.textContent = message;
  mini.classList.add('active');
};

// Attach to the existing inline onclick openModal('m1'..'m4')
// by listening for clicks on the badges and cards.
document.querySelectorAll('.card').forEach(card => {
  card.addEventListener('click', () => {
    // Determine which modal is targeted based on the onclick attribute.
    // Example: onclick="openModal('m1')"
    const onclick = card.getAttribute('onclick') || '';
    let id = null;
    const match = onclick.match(/openModal\('([^']+)'\)/);
    if (match) id = match[1];

    const map = {
      m1: 'Ngiti mo ay aking baon sa araw-araw 💗',
      m2: 'Salamat kasi kahit may pagsubok, nandito ka 🤍',
      m3: 'Sana lagi kang may dahilan para tumawa 🧸',
      m4: 'Ikaw ang dahilan ng lahat ng puso ko ⭐',
    };

    showMiniPaper(map[id] || 'Para sa ’yo 💕');
  });
});


