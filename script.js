// ------------------ Elements ------------------
const heartsLayer = document.querySelector(".hearts");

const step1 = document.getElementById("step1");
const step2 = document.getElementById("step2");

const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const btnRow = document.getElementById("btnRow");
const hint = document.getElementById("hint");

const captionText = document.getElementById("captionText");
const video = document.getElementById("celebrateVideo");
const videoOverlay = document.getElementById("videoOverlay");
const replayBtn = document.getElementById("replayBtn");

const confettiCanvas = document.getElementById("confetti");
const ctx = confettiCanvas.getContext("2d");

// ------------------ Floating Red Hearts ------------------
function spawnHeart(){
  const h = document.createElement("div");
  // Don't use "heart" class to avoid CSS diamond shapes
  const left = Math.random() * 100;
  const dur = 4 + Math.random() * 4;
  const size = 20 + Math.random() * 30;

  // Position and animation
  h.style.position = "fixed";
  h.style.left = left + "vw";
  h.style.bottom = (-50 - Math.random()*50) + "px";
  h.style.pointerEvents = "none";
  h.style.zIndex = "1";
  
  // Heart emoji styling
  h.textContent = "❤️";
  h.style.fontSize = size + "px";
  h.style.opacity = (0.7 + Math.random()*0.3).toFixed(2);
  
  // Float up animation
  h.style.animation = `floatUp ${dur}s linear forwards`;

  heartsLayer.appendChild(h);
  setTimeout(() => h.remove(), dur * 1000);
}

// Create keyframe animation if not exists
if (!document.querySelector('#floatUpKeyframes')) {
  const style = document.createElement('style');
  style.id = 'floatUpKeyframes';
  style.textContent = `
    @keyframes floatUp {
      to {
        transform: translateY(-100vh) rotate(15deg);
        opacity: 0;
      }
    }
  `;
  document.head.appendChild(style);
}

setInterval(spawnHeart, 180);

// ------------------ "No" button escape ------------------
// ------------------ "No" button: shake + sprint away forever ------------------
let lastMove = 0;
let noPos = { x: null, y: null };

function clamp(v, min, max){ return Math.max(min, Math.min(max, v)); }

function ensureNoButtonPosition(){
  // Start as inline, then we convert to absolute once user approaches
  // If already positioned, keep it.
  if (noPos.x !== null && noPos.y !== null) return;

  const cardRect = step1.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();

  // Place it near the right side of the button row initially
  const x = clamp((cardRect.width * 0.60), 18, cardRect.width - btnRect.width - 18);
  const y = clamp((cardRect.height * 0.58), 90, cardRect.height - btnRect.height - 18);

  step1.style.position = "relative";
  noBtn.style.position = "absolute";
  noBtn.style.left = x + "px";
  noBtn.style.top = y + "px";

  noPos = { x, y };
}

function moveNoButtonAwayFrom(pointerX, pointerY){
  const now = Date.now();
  // Throttle movement so it doesn't glitch
  if (now - lastMove < 250) return; // Slightly longer delay for stability
  lastMove = now;

  ensureNoButtonPosition();

  const cardRect = step1.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();
  const yesRect = yesBtn.getBoundingClientRect();

  // Get Yes button position relative to card
  const yesLeft = yesRect.left - cardRect.left;
  const yesRight = yesRect.right - cardRect.left;
  const yesTop = yesRect.top - cardRect.top;
  const yesBottom = yesRect.bottom - cardRect.top;
  const yesCenterX = (yesLeft + yesRight) / 2;
  const yesCenterY = (yesTop + yesBottom) / 2;

  // Define possible positions around the card (avoiding Yes button area)
  const positions = [];
  const padding = 30;
  const buffer = 60; // Safety distance from Yes button
  
  // Generate multiple potential positions
  for (let i = 0; i < 30; i++) {
    let testLeft = padding + Math.random() * (cardRect.width - btnRect.width - padding * 2);
    let testTop = 100 + Math.random() * (cardRect.height - btnRect.height - 100 - padding);
    
    // Check if this position is far enough from Yes button
    const testRight = testLeft + btnRect.width;
    const testBottom = testTop + btnRect.height;
    
    const isFarEnough = (testRight + buffer < yesLeft ||
                         testLeft - buffer > yesRight ||
                         testBottom + buffer < yesTop ||
                         testTop - buffer > yesBottom);
    
    if (isFarEnough) {
      positions.push({ left: testLeft, top: testTop });
    }
  }

  // Pick a random position from valid positions, or force to corner if none found
  let newLeft, newTop;
  
  if (positions.length > 0) {
    const chosen = positions[Math.floor(Math.random() * positions.length)];
    newLeft = chosen.left;
    newTop = chosen.top;
  } else {
    // Fallback: place in corner far from Yes button
    if (yesCenterX < cardRect.width / 2) {
      newLeft = cardRect.width - btnRect.width - 30;
    } else {
      newLeft = 30;
    }
    
    if (yesCenterY < cardRect.height / 2) {
      newTop = cardRect.height - btnRect.height - 30;
    } else {
      newTop = 100;
    }
  }

  // Add shake class + move quickly
  noBtn.classList.add("is-shaking");
  noBtn.style.transition = "left 80ms ease-out, top 80ms ease-out";
  noBtn.style.left = newLeft + "px";
  noBtn.style.top = newTop + "px";

  noPos = { x: newLeft, y: newTop };

  hint.textContent = "Opss! SORRY 😌 you can’t catch me…";
}

function stopShakingSoon(){
  // Still keep it visible, just stop shaking if user leaves
  setTimeout(() => noBtn.classList.remove("is-shaking"), 140);
}

// Run away when cursor moves over the button or when clicked
noBtn.addEventListener("mouseenter", (e) => {
  const r = noBtn.getBoundingClientRect();
  moveNoButtonAwayFrom(r.left + r.width/2, r.top + r.height/2);
});

noBtn.addEventListener("mouseover", (e) => {
  const r = noBtn.getBoundingClientRect();
  moveNoButtonAwayFrom(r.left + r.width/2, r.top + r.height/2);
});

// Touch devices: run away only when touching the button directly
noBtn.addEventListener("touchstart", (e) => {
  e.preventDefault();
  const r = noBtn.getBoundingClientRect();
  moveNoButtonAwayFrom(r.left + r.width/2, r.top + r.height/2);
}, { passive: false });

// If he taps "No" somehow, still escape
noBtn.addEventListener("click", (e) => {
  e.preventDefault();
  // run away from button center if clicked
  const r = noBtn.getBoundingClientRect();
  moveNoButtonAwayFrom(r.left + r.width/2, r.top + r.height/2);
});


// ------------------ YES flow ------------------
const captions = [

  "“Now you’re officially mine for every Valentine 😌💘”",
];

function setRandomCaption(){
  captionText.textContent = captions[Math.floor(Math.random() * captions.length)];
}

yesBtn.addEventListener("click", async () => {
  setRandomCaption();

  // switch screens
  step1.classList.add("hidden");
  step2.classList.remove("hidden");

  // Try autoplay (most browsers require user gesture; this is user gesture)
  // Keep muted for autoplay reliability; you can remove "muted" if you want sound and allow click-to-play.
  videoOverlay.style.display = "none";
  try {
    video.currentTime = 0;
    await video.play();
  } catch (err) {
    // If autoplay fails, still hide overlay and video will be ready to play
  }
});

// If autoplay blocked, user can tap overlay
videoOverlay.addEventListener("click", async () => {
  try {
    await video.play();
    videoOverlay.classList.add("hidden");
  } catch(e) {}
});

// Replay button
replayBtn.addEventListener("click", async () => {
  videoOverlay.style.display = "none";
  try {
    video.currentTime = 0;
    await video.play();
  } catch (err) {
    // Video will be visible even if play fails
  }
});

// ------------------ Confetti (lightweight) ------------------
let confetti = [];
let confettiTimer = null;

function resizeCanvas(){
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function makePiece(isKiss = false){
  const w = 6 + Math.random()*10;
  const h = 8 + Math.random()*14;
  return {
    x: Math.random() * confettiCanvas.width,
    y: -30,
    vx: (-2 + Math.random()*4),
    vy: (2 + Math.random()*5),
    r: Math.random()*Math.PI,
    vr: (-0.15 + Math.random()*0.3),
    w, h,
    // no fixed colors requested? We'll keep it minimal but still festive using white/gold/pink-like by varying alpha only.
    a: 0.55 + Math.random()*0.35,
    type: isKiss ? "kiss" : (Math.random() > 0.5 ? "rect" : "circle")
  };
}

function startConfetti(durationMs = 1200){
  const start = Date.now();
  // add burst
  for(let i=0; i<120; i++) confetti.push(makePiece());

  if(confettiTimer) cancelAnimationFrame(confettiTimer);

  const tick = () => {
    ctx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);

    confetti.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;

      // gravity + drift
      p.vy += 0.03;
      p.vx *= 0.995;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);

      // Using white confetti with varying alpha for a premium look
      ctx.globalAlpha = p.a;
      
      if(p.type === "kiss"){
        // Draw kiss emoji 💋
        ctx.font = `${p.w * 2.5}px Arial`;
        ctx.fillText("💋", -p.w, p.h/2);
      } else {
        ctx.fillStyle = "white";
        if(p.type === "rect"){
          ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, Math.min(p.w,p.h)/2, 0, Math.PI*2);
          ctx.fill();
        }
      }

      ctx.restore();
    });

    // remove off-screen
    confetti = confetti.filter(p => p.y < confettiCanvas.height + 40);

    // keep sprinkling for duration
    if(Date.now() - start < durationMs){
      if(Math.random() < 0.35) confetti.push(makePiece());
      confettiTimer = requestAnimationFrame(tick);
    } else {
      // finish remaining
      if(confetti.length > 0){
        confettiTimer = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);

// Kiss emoji confetti (for cute kiss button)
function startKissConfetti(durationMs = 900){
  const start = Date.now();
  // add burst of kiss emojis
  for(let i=0; i<80; i++) confetti.push(makePiece(true));

  if(confettiTimer) cancelAnimationFrame(confettiTimer);

  const tick = () => {
    ctx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);

    confetti.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;

      // gravity + drift
      p.vy += 0.03;
      p.vx *= 0.995;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);

      ctx.globalAlpha = p.a;
      
      // Draw kiss emoji 💋
      ctx.font = `${p.w * 2.5}px Arial`;
      ctx.fillText("💋", -p.w, p.h/2);

      ctx.restore();
    });

    // remove off-screen
    confetti = confetti.filter(p => p.y < confettiCanvas.height + 40);

    // keep sprinkling for duration
    if(Date.now() - start < durationMs){
      if(Math.random() < 0.35) confetti.push(makePiece(true));
      confettiTimer = requestAnimationFrame(tick);
    } else {
      // finish remaining
      if(confetti.length > 0){
        confettiTimer = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0,0,confettiCanvas.width, confettiCanvas.height);
      }
    }
  };

  tick();
}
      }
    }
  };

  tick();
}
