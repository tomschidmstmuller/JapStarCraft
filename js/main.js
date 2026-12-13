import * as Audio from "./audio.js";
import { initHeroScene, initQuantumScene } from "./scenes.js";

const quotes = [
  "総員、戦闘配置", "軌道同期完了", "量子炉、安定状態", "敵性反応を確認",
  "戦術ネットワーク接続", "神経リンク同期中", "機動部隊、出撃準備", "命令を待機中",
  "重装部隊、前進", "システム正常", "目標を捕捉", "高エネルギー反応検知",
  "軌道防衛システム起動", "量子通信リンク確立", "全兵装、待機状態", "警告：敵艦接近",
  "ニューラルコア起動", "防衛マトリクス展開", "電子戦システム稼働", "暗号化通信安定",
  "戦術演算開始", "戦域データ解析中", "識別コード承認", "アクセス権限確認済み",
  "火力支援を要請", "重力制御安定", "次元境界フィールド正常", "軌道兵器オンライン",
  "迎撃システム展開", "脅威レベル上昇", "プラズマ収束率正常", "敵影を確認",
  "量子演算処理中", "戦略AI起動", "戦闘プロトコル開始", "防衛ライン維持",
  "戦術衛星リンク確立", "高次元通信接続", "機械知能同期完了", "シグナル増幅中",
  "オーバークロック実行", "極秘区画アクセス", "迎撃準備完了", "中央司令部リンク確立",
  "火器管制システム正常", "軌道降下部隊待機", "敵性生命反応あり", "量子ノード同期",
  "深層解析を実行中", "超光速通信安定"
];

document.querySelectorAll("[data-animated-text]").forEach((element) => {
  const text = element.dataset.animatedText;
  [...text].forEach((character, index) => {
    const letter = document.createElement("span");
    letter.className = "letter";
    letter.textContent = character === " " ? "\u00a0" : character;
    letter.style.animationDelay = `${index * 0.04}s`;
    element.appendChild(letter);
  });
});

document.querySelectorAll("[data-count]").forEach((element) => {
  const end = Number(element.dataset.count);
  const suffix = element.dataset.suffix || "";
  const duration = 1500;
  let start = null;
  function step(time) {
    if (start === null) start = time;
    const progress = Math.min((time - start) / duration, 1);
    element.textContent = Math.floor(progress * end) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
});

function updateTimes() {
  const time = new Date().toISOString().slice(11, 19) + "Z";
  document.querySelectorAll(".timestamp").forEach((element) => {
    element.textContent = time;
  });
}
updateTimes();
setInterval(updateTimes, 1000);

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("is-visible");
    observer.unobserve(entry.target);
  });
}, { threshold: 0.15, rootMargin: "-50px" });

document.querySelectorAll(".reveal").forEach((element, index) => {
  if (element.classList.contains("fleet-tile")) {
    element.style.transitionDelay = `${(index % 6) * 0.1}s`;
  }
  revealObserver.observe(element);
});

function revealVisibleElements() {
  document.querySelectorAll(".reveal:not(.is-visible)").forEach((element) => {
    const rect = element.getBoundingClientRect();
    if (rect.top < window.innerHeight - 50 && rect.bottom > 50) {
      element.classList.add("is-visible");
    }
  });
}
revealVisibleElements();
window.addEventListener("scroll", revealVisibleElements, { passive: true });
window.addEventListener("resize", revealVisibleElements);

document.querySelectorAll("[data-nav]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    document.getElementById(link.dataset.nav)?.scrollIntoView({ behavior: "smooth" });
    Audio.playClick(700, 0.04);
  });
  link.addEventListener("mouseenter", () => Audio.playHover(1100, 0.025));
});

const navbar = document.querySelector(".navbar");
window.addEventListener("scroll", () => {
  navbar.style.borderBottomColor = window.scrollY > 20 ? "var(--hud-border)" : "transparent";
});

const muteButton = document.querySelector(".audio-toggle");
let muted = false;
muteButton.addEventListener("click", () => {
  muted = !muted;
  Audio.setEnabled(!muted);
  muteButton.textContent = muted ? "[MUTE]" : "[AUDIO]";
});
muteButton.addEventListener("mouseenter", () => Audio.playHover(800, 0.025));

let started = false;
function startAudio() {
  if (started) return;
  started = true;
  Audio.init();
  Audio.setEnabled(true);
  Audio.startReactorHum();
  Audio.startSignalChirps();
  Audio.startRadioChatter();
}
window.addEventListener("pointerdown", startAudio, { once: true });
window.addEventListener("keydown", startAudio, { once: true });

document.querySelectorAll("[data-sound='hover']").forEach((element) => {
  element.addEventListener("mouseenter", () => Audio.playHover(900, 0.03));
  element.addEventListener("click", () => Audio.playClick(600, 0.06));
});

document.querySelector(".hero-deploy-btn").addEventListener("mouseenter", () => Audio.playHover(600, 0.04));
document.querySelector(".hero-deploy-btn").addEventListener("click", () => Audio.playDeploy());
document.querySelector(".briefing-btn").addEventListener("mouseenter", () => Audio.playHover(1000, 0.03));
document.querySelector(".briefing-btn").addEventListener("click", () => Audio.playIntel());

const heroCanvas = document.getElementById("heroCanvas");
const quantumCanvas = document.getElementById("quantumCanvas");
let stopHero = () => {};
let stopQuantum = () => {};

const heroObserver = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) stopHero = initHeroScene(heroCanvas);
  else stopHero();
}, { threshold: 0.2 });
heroObserver.observe(document.getElementById("hero"));

const quantumObserver = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting) stopQuantum = initQuantumScene(quantumCanvas);
  else stopQuantum();
}, { threshold: 0.2 });
quantumObserver.observe(document.getElementById("quantum"));

const matrixContainer = document.getElementById("matrixTerminal");
function createColumn() {
  const column = document.createElement("div");
  column.className = "matrix-column";
  if (Math.random() > 0.85) column.classList.add("red");
  const stackSize = Math.floor(Math.random() * 12) + 8;
  column.innerHTML = Array.from({ length: stackSize }, () =>
    quotes[Math.floor(Math.random() * quotes.length)]
  ).join("<br><br>");
  column.style.left = `${Math.random() * window.innerWidth}px`;
  const duration = Math.random() * 12 + 10;
  column.style.animationDuration = `${duration}s`;
  column.style.opacity = String(Math.random() * 0.35 + 0.1);
  column.style.fontSize = `${Math.random() * 0.5 + 0.65}rem`;
  matrixContainer.appendChild(column);
  setTimeout(() => column.remove(), duration * 1000);
}
const matrixInterval = setInterval(createColumn, 250);
for (let i = 0; i < 25; i++) {
  setTimeout(createColumn, i * 120);
}
window.addEventListener("pagehide", () => clearInterval(matrixInterval));
