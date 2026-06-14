// ===== 설정 (여기만 고치면 됨) =====
// 게임 시작 목표 시각 (오늘 기준 24시간제). 기본: 저녁 7시.
const TARGET_HOUR = 19;
const TARGET_MIN = 0;

// "아니" 버튼이 손/마우스를 피하는 감지 거리(px). 클수록 더 일찍 도망.
const FLEE_DISTANCE = 90;
// "아니" 버튼이 "응" 버튼/화면 가장자리에서 유지할 최소 여백(px).
const MARGIN = 14;

// ===== 요소 =====
const yesBtn = document.getElementById("yes-btn");
const noBtn = document.getElementById("no-btn");
const askScreen = document.getElementById("ask-screen");
const celebrateScreen = document.getElementById("celebrate-screen");
const fxLayer = document.getElementById("fx-layer");

// ===== "아니" 버튼: 영원히 도망 =====
let isRunaway = false;

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function rectsOverlap(a, b, gap) {
  return !(
    a.right + gap < b.left ||
    a.left - gap > b.right ||
    a.bottom + gap < b.top ||
    a.top - gap > b.bottom
  );
}

// 버튼을 (left, top)에 놓았을 때 응 버튼과 겹치는지 검사
function collidesWithYes(left, top, w, h) {
  const yes = yesBtn.getBoundingClientRect();
  const candidate = { left, top, right: left + w, bottom: top + h };
  return rectsOverlap(candidate, yes, MARGIN);
}

// 버튼의 "원래(자연) 화면 위치" — transform 이 0일 때의 실제 뷰포트 좌표.
// transform 으로만 옮기므로 이 값에 translate 를 더하면 현재 화면 위치가 된다.
let natLeft = 0;
let natTop = 0;

// transform 을 잠깐 끄고 진짜 위치를 측정해 캐싱한다. (애니메이션 없이)
function captureNatural() {
  const prevTransition = noBtn.style.transition;
  const prevTransform = noBtn.style.transform;
  noBtn.style.transition = "none";
  noBtn.style.transform = "none";
  const r = noBtn.getBoundingClientRect();
  natLeft = r.left;
  natTop = r.top;
  noBtn.style.transform = prevTransform;
  void noBtn.offsetWidth; // 리플로우 → transition 복원이 애니메이션 안 타게
  noBtn.style.transition = prevTransition;
}

// 버튼을 뷰포트 좌표 (left, top)에 놓는다.
// transform 으로만 옮기므로 원래 자리(흐름)는 유지되고 "응" 버튼은 안 움직인다.
function placeNoButton(left, top) {
  if (!isRunaway) {
    noBtn.classList.add("runaway");
    isRunaway = true;
    captureNatural();
  }
  // 최종 안전장치: 무슨 값이 들어와도 버튼 전체가 화면 안에 있도록 clamp.
  const w = noBtn.offsetWidth;
  const h = noBtn.offsetHeight;
  left = clamp(left, MARGIN, Math.max(MARGIN, window.innerWidth - w - MARGIN));
  top = clamp(top, MARGIN, Math.max(MARGIN, window.innerHeight - h - MARGIN));
  noBtn.style.transform = `translate(${left - natLeft}px, ${top - natTop}px)`;
}

// 포인터(px, py)에서 멀어지는 방향으로 부드럽게 미끄러져 도망간다.
function fleeFrom(px, py) {
  const w = noBtn.offsetWidth;
  const h = noBtn.offsetHeight;
  const r = noBtn.getBoundingClientRect();
  let cx = r.left + r.width / 2;
  let cy = r.top + r.height / 2;

  // 포인터 → 버튼 방향 벡터
  let dx = cx - px;
  let dy = cy - py;
  let dist = Math.hypot(dx, dy);
  if (dist < 0.001) {
    const a = Math.random() * Math.PI * 2;
    dx = Math.cos(a);
    dy = Math.sin(a);
    dist = 1;
  }
  dx /= dist;
  dy /= dist;

  const step = FLEE_DISTANCE * 1.7; // 한 번에 미끄러지는 거리
  const minCx = MARGIN + w / 2;
  const maxCx = window.innerWidth - MARGIN - w / 2;
  const minCy = MARGIN + h / 2;
  const maxCy = window.innerHeight - MARGIN - h / 2;

  // 우선 정반대 방향으로, 막히면 각도를 조금씩 틀어 가며 빈 자리를 찾는다.
  const angles = [0, 25, -25, 50, -50, 80, -80, 110, -110, 140, -140, 180];
  for (const deg of angles) {
    const rad = (deg * Math.PI) / 180;
    const rdx = dx * Math.cos(rad) - dy * Math.sin(rad);
    const rdy = dx * Math.sin(rad) + dy * Math.cos(rad);
    const ncx = clamp(cx + rdx * step, minCx, maxCx);
    const ncy = clamp(cy + rdy * step, minCy, maxCy);
    const left = ncx - w / 2;
    const top = ncy - h / 2;
    const movedAway = Math.hypot(ncx - px, ncy - py) >= FLEE_DISTANCE * 0.95;
    if (movedAway && !collidesWithYes(left, top, w, h)) {
      placeNoButton(left, top);
      return;
    }
  }

  // 모든 방향이 막히면 화면에서 포인터로부터 가장 먼 자리로
  let best = null;
  let bestD = -1;
  for (let i = 0; i < 30; i++) {
    const ncx = minCx + Math.random() * (maxCx - minCx);
    const ncy = minCy + Math.random() * (maxCy - minCy);
    const left = ncx - w / 2;
    const top = ncy - h / 2;
    if (collidesWithYes(left, top, w, h)) continue;
    const d = Math.hypot(ncx - px, ncy - py);
    if (d > bestD) {
      bestD = d;
      best = { left, top };
    }
  }
  if (best) placeNoButton(best.left, best.top);
}

// 포인터가 가까워지면 도망 (애니메이션 프레임으로 부드럽게)
let pointerX = window.innerWidth / 2;
let pointerY = window.innerHeight / 2;
let scheduled = false;

function maybeFlee() {
  scheduled = false;
  const r = noBtn.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  if (Math.hypot(pointerX - cx, pointerY - cy) < FLEE_DISTANCE) {
    fleeFrom(pointerX, pointerY);
  }
}

document.addEventListener("pointermove", (e) => {
  pointerX = e.clientX;
  pointerY = e.clientY;
  if (!scheduled) {
    scheduled = true;
    requestAnimationFrame(maybeFlee);
  }
});

// 닿거나 누르려 하면 무조건 도망 (모바일 터치 포함)
["mouseover", "pointerdown", "touchstart", "focus", "click"].forEach((ev) => {
  noBtn.addEventListener(ev, (e) => {
    e.preventDefault();
    let px, py;
    if (e.touches && e.touches[0]) {
      px = e.touches[0].clientX;
      py = e.touches[0].clientY;
    } else if (typeof e.clientX === "number") {
      px = e.clientX;
      py = e.clientY;
    } else {
      const r = noBtn.getBoundingClientRect();
      px = r.left + r.width / 2;
      py = r.top + r.height / 2;
    }
    fleeFrom(px, py);
  });
});

// 창 크기 바뀌면 레이아웃(자연 위치)이 달라지므로 다시 측정하고 안쪽으로 보정
window.addEventListener("resize", () => {
  if (!isRunaway) return;
  const rect = noBtn.getBoundingClientRect(); // 현재 보이는 위치
  captureNatural(); // 새 레이아웃 기준 자연 위치 갱신
  placeNoButton(rect.left, rect.top); // placeNoButton 내부에서 clamp 됨
});

// ===== "응" 버튼: 축하 =====
yesBtn.addEventListener("click", () => {
  askScreen.classList.add("hidden");
  celebrateScreen.classList.remove("hidden");
  celebrateScreen.setAttribute("aria-hidden", "false");
  startCountdown();
  burstConfetti(160);
  // 살짝 텀을 두고 한 번 더 펑
  setTimeout(() => burstConfetti(90), 600);
});

// ===== confetti (색종이 조각) =====
const COLORS = ["#ffd23f", "#f2a93b", "#fff0a8", "#ffe28a", "#a6df57", "#7bb8ff", "#ffb0c4", "#ffffff"];

function burstConfetti(count) {
  for (let i = 0; i < count; i++) {
    const piece = document.createElement("div");
    piece.className = "fx-piece";

    const size = 8 + Math.random() * 10;
    piece.style.width = size + "px";
    piece.style.height = size * (0.5 + Math.random()) + "px";
    piece.style.background = COLORS[Math.floor(Math.random() * COLORS.length)];
    piece.style.borderRadius = Math.random() < 0.5 ? "2px" : "50%";

    piece.style.left = Math.random() * 100 + "vw";
    const duration = 2.5 + Math.random() * 2.5;
    const delay = Math.random() * 0.6;
    piece.style.animationDuration = duration + "s";
    piece.style.animationDelay = delay + "s";

    fxLayer.appendChild(piece);
    setTimeout(() => piece.remove(), (duration + delay) * 1000 + 200);
  }
}

// ===== 카운트다운 =====
function getTarget() {
  const now = new Date();
  const target = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    TARGET_HOUR,
    TARGET_MIN,
    0,
    0
  );
  return target;
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function startCountdown() {
  const cdEl = document.getElementById("countdown");
  const subEl = document.getElementById("countdown-sub");
  const target = getTarget();

  function tick() {
    const diff = target.getTime() - Date.now();
    if (diff <= 0) {
      cdEl.textContent = "GO!";
      subEl.textContent = "지금 바로 가보자고!";
      clearInterval(timer);
      return;
    }
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    cdEl.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
    subEl.textContent = "조금만 기다려!";
  }

  tick();
  const timer = setInterval(tick, 1000);
}
