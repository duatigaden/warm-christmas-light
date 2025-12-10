// Elements - audio
const musicAmbient = document.getElementById('musicAmbient'); // ambient at start
const musicHoly = document.getElementById('musicHoly');       // O Holy Night (candle music)
const sfxCandle = document.getElementById('sfxCandle');
const sfxLetter = document.getElementById('sfxLetter');

// Buttons & UI
const btnCandle = document.getElementById('btnCandle');
const btnTree = document.getElementById('btnTree');
const btnLetter = document.getElementById('btnLetter');
const btnMute = document.getElementById('btnMute');
const cardCandle = document.getElementById('cardCandle');
const cardTree = document.getElementById('cardTree');

const letterPopup = document.getElementById('letterPopup');
const closeLetter = document.getElementById('closeLetter');
const pdfFrame = document.getElementById('pdfFrame');

const toast = document.getElementById('toast');

const snowLayer = document.getElementById('snowLayer');
const stickerLayer = document.getElementById('stickerLayer');

// slideshow
const slideImg = document.getElementById('slideImg');
const slides = [
  'assets/images/gallery1.jpg',
  'assets/images/gallery2.jpg',
  'assets/images/gallery3.jpg',
  'assets/images/gallery4.jpg',
  'assets/images/gallery5.jpg',
  'assets/images/gallery6.jpg',
  'assets/images/gallery7.jpg',
  'assets/images/gallery8.jpg',
  'assets/images/gallery9.jpg',
  'assets/images/gallery10.jpg',
  'assets/images/gallery11.jpg'
];
let slideIndex = 0;
let slideTimer = null;

// state
let candleOn = false;
let ambientPlaying = true;
let muted = false;

// utility: toast
function showToast(text, time=2600){
  toast.textContent = text;
  toast.classList.add('show');
  setTimeout(()=> toast.classList.remove('show'), time);
}

// try autoplay ambient (if blocked, user gesture will start)
musicAmbient.volume = 0.42;
musicHoly.volume = 0.45;
musicAmbient.play().catch(()=> {
  // blocked: show note
  showToast('Klik salah satu tombol untuk memulai musik & efek.');
});

// ensure first user gesture attempts to play music
function tryPlayAmbient() {
  musicAmbient.play().catch(()=>{});
  musicHoly.play().catch(()=>{ musicHoly.pause(); });
}
['click','touchstart'].forEach(ev => window.addEventListener(ev, tryPlayAmbient, {once:true}));

// ---------- BUTTON BEHAVIOR ----------

// Candle: toggle O Holy Night and sfx (candle music is musicHoly)
btnCandle.addEventListener('click', ()=> {
  // play sfx (small click/ignite)
  sfxCandle.currentTime = 0;
  sfxCandle.play().catch(()=>{});
  // toggle candle visual
  const wasOn = candleOn;
  if (!wasOn) {
    // turn on candle: pause ambient, play holy
    musicAmbient.pause();
    musicHoly.currentTime = 0;
    musicHoly.play().catch(()=>{});
    ambientPlaying = false;
    candleOn = true;
    cardCandle.classList.remove('hide');
    // glow effect
    cardCandle.style.boxShadow = '0 30px 120px rgba(255,180,100,0.32)';
    setTimeout(()=> cardCandle.style.boxShadow = '', 3000);
    showToast('🕯️ Lilin dinyalakan — musik khusus menyala');
  } else {
    // turn off candle: stop holy, resume ambient
    musicHoly.pause();
    musicAmbient.currentTime = 0;
    musicAmbient.play().catch(()=>{});
    ambientPlaying = true;
    candleOn = false;
    cardCandle.classList.add('hide');
    showToast('🕯️ Lilin dimatikan — musik kembali');
  }
});

// Tree: toggle visual only (no sfx); when showing tree we keep ambient playing (spec changes earlier said tree had no sound)
// If the music currently is holy (from candle), do not auto-change — tree has no sound by spec.
btnTree.addEventListener('click', ()=> {
  const hidden = cardTree.classList.contains('hide');
  if (hidden) {
    cardTree.classList.remove('hide');
    showToast('🎄 Pohon ditampilkan');
  } else {
    cardTree.classList.add('hide');
    showToast('🎄 Pohon disembunyikan');
  }
  // keep music state unchanged (per your instruction: tree has no music)
});

// Letter: open popup with PDF, play paper sfx; music remains ambient or current (but per spec letter uses ambient music only)
btnLetter.addEventListener('click', ()=> {
  // play sfx
  sfxLetter.currentTime = 0;
  sfxLetter.play().catch(()=>{});
  // open popup
  letterPopup.classList.remove('hidden');
  // ensure ambient is playing (if candle music is on, switch back to ambient)
  if (candleOn) {
    // if candle is on (holy music), pause it and resume ambient
    musicHoly.pause();
    candleOn = false;
  }
  musicAmbient.currentTime = 0;
  musicAmbient.play().catch(()=>{});
  ambientPlaying = true;
  showToast('💌 Surat terbuka — suara kertas terdengar');
});

// close letter
closeLetter.addEventListener('click', ()=> {
  letterPopup.classList.add('hidden');
  showToast('💌 Surat ditutup');
});

// Mute toggle
btnMute.addEventListener('click', ()=> {
  muted = !muted;
  musicAmbient.muted = muted;
  musicHoly.muted = muted;
  sfxCandle.muted = muted;
  sfxLetter.muted = muted;
  btnMute.textContent = muted ? '🔇 Muted' : '🔈 Mute';
  showToast(muted ? 'Suara dimatikan' : 'Suara aktif');
});

// Fade/slide helper for slideshow
function showSlide(i){
  slideIndex = (i + slides.length) % slides.length;
  slideImg.src = slides[slideIndex];
}
function startSlideTimer(){
  slideTimer = setInterval(()=> showSlide(slideIndex+1), 4200);
}
function resetSlideTimer(){
  if (slideTimer) clearInterval(slideTimer);
  startSlideTimer();
}
// prev/next
document.querySelector('.sl-prev').addEventListener('click', ()=>{ showSlide(slideIndex-1); resetSlideTimer(); });
document.querySelector('.sl-next').addEventListener('click', ()=>{ showSlide(slideIndex+1); resetSlideTimer(); });
showSlide(0);
startSlideTimer();
// mobile swipe
let touchStartX = 0;
const slideWindow = document.querySelector('.slide-window');
slideWindow.addEventListener('touchstart', (e)=> { touchStartX = e.touches[0].clientX; });
slideWindow.addEventListener('touchend', (e)=> {
  const diff = touchStartX - e.changedTouches[0].clientX;
  if (Math.abs(diff) > 40) {
    if (diff > 0) showSlide(slideIndex+1); else showSlide(slideIndex-1);
    resetSlideTimer();
  }
});

// ---------- SNOW (more, softer, fade-out) ----------
function createSnowflake() {
  const el = document.createElement('div');
  el.className = 'snowflake';
  el.textContent = '❄';
  const size = 8 + Math.random()*18;
  el.style.fontSize = size + 'px';
  el.style.left = Math.random() * (window.innerWidth - 30) + 'px';
  const dur = 6 + Math.random()*7; // longer fall
  el.style.animationDuration = dur + 's';
  el.style.opacity = (0.35 + Math.random()*0.7);
  snowLayer.appendChild(el);
  setTimeout(()=> { el.remove(); }, (dur + 0.2) * 1000);
}
// more frequent snow
setInterval(createSnowflake, 120); // more flakes

// ---------- STICKER RAIN (more frequent) ----------
const stickerEmojis = ['🎁','✨','❄️','💖','🎄','🔔','⭐'];
function createStickerRandom(){
  const el = document.createElement('div');
  el.className = 'sticker-emoji';
  el.textContent = stickerEmojis[Math.floor(Math.random()*stickerEmojis.length)];
  el.style.left = (Math.random()*100) + 'vw';
  el.style.top = '-8vh';
  el.style.fontSize = (14 + Math.random()*22) + 'px';
  el.style.zIndex = 12;
  el.style.pointerEvents = 'none';
  el.style.transition = 'transform linear 7s, opacity 7s';
  stickerLayer.appendChild(el);
  requestAnimationFrame(()=> {
    el.style.transform = 'translateY(110vh) rotate(360deg)';
    el.style.opacity = 0;
  });
  setTimeout(()=> el.remove(), 7600);
}
// create stickers more often
setInterval(createStickerRandom, 650);

// helpful console log
window.addEventListener('load', ()=> console.info('Warm Christmas Light ready (final update). Ensure media files are in assets/images and assets/music.'));

