/* js/modules/hyperframe-stage.js — Act 1 Scroll-Scrubbed 4-Keyframe + Optical Gaussian VFX */
// --- HYPERFRAME ENGINE (Single visualP, Optical Gaussian Flares, visibilitychange pause) ---
const Hyperframe = (() => {
  const kfs = [document.getElementById("kf1"), document.getElementById("kf2"), document.getElementById("kf3"), document.getElementById("kf4")];
  const canvas = document.getElementById("hfVfx");
  const ctx = canvas.getContext("2d");
  const runway = document.getElementById("hfRunway");
  const storyLayer = document.getElementById("hfStoryLayer");
  const topbar = document.getElementById("topbar");
  const beats = [...document.querySelectorAll(".hf-beat")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let visualP = 0;
  let targetP = 0;
  let manualSeek = null;
  let workbenchScoreP = 0.2;
  let rafId = null;
  let isPaused = false;
  let w = 0, h = 0, dpr = 1;

  const motes = Array.from({ length: 28 }, (_, i) => ({
    x: 0.55 + ((i * 37) % 38) / 100,
    y: 0.25 + ((i * 53) % 62) / 100,
    r: 1.1 + (i % 3) * 0.7,
    spd: 0.00018 + (i % 5) * 0.00006,
    hue: i % 2 === 0 ? "59,130,246" : "20,184,166"
  }));

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 640 ? 1.0 : 1.5);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function applyKeyframes(p) {
    const clamped = Math.max(0, Math.min(1, p));
    const seg = clamped * 3; // 0..3 across 4 frames
    const i0 = Math.min(2, Math.floor(seg));
    const frac = seg - i0;
    for (let i = 0; i < 4; i++) {
      let op = 0;
      if (i === 0) op = 1;
      else if (i <= i0) op = 1;
      else if (i === i0 + 1) op = frac;
      kfs[i].style.opacity = op.toFixed(3);
    }
  }

  function drawOpticalVfx(p, now) {
    ctx.clearRect(0, 0, w, h);
    if (reducedMotion) return;
    const isPortrait = h > w * 1.15;
    const cx = w * (isPortrait ? 0.50 : 0.725);
    const cy = h * (isPortrait ? 0.44 : 0.60);
    if (p < 0.04) {
      // Subtle dormant architectural rim halo so matte obsidian never merges into pure black
      ctx.save();
      const rim = ctx.createRadialGradient(cx, cy - 20, 12, cx, cy - 20, isPortrait ? 180 : 240);
      rim.addColorStop(0, "rgba(148, 163, 184, 0.08)");
      rim.addColorStop(0.6, "rgba(59, 130, 246, 0.04)");
      rim.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.arc(cx, cy - 20, isPortrait ? 180 : 240, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }


    const power = Math.min(1, p);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // 1. Vertically feathered elliptical Gaussian anamorphic flare (zero fillRect)
    const rx = (120 + power * 260) * (w < 640 ? 0.65 : 1);
    const ry = 22 + power * 48;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    const flare = ctx.createRadialGradient(0, 0, 2, 0, 0, rx);
    flare.addColorStop(0, `rgba(186, 230, 253, ${(0.22 * power).toFixed(3)})`);
    flare.addColorStop(0.38, `rgba(59, 130, 246, ${(0.16 * power).toFixed(3)})`);
    flare.addColorStop(0.75, `rgba(20, 184, 166, ${(0.07 * power).toFixed(3)})`);
    flare.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = flare;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Subtle rising cobalt/teal starlight motes driven by visualP
    for (const m of motes) {
      m.y -= m.spd * (0.5 + power * 2.2);
      if (m.y < 0.14) m.y = 0.86;
      const mx = (isPortrait ? (0.20 + (m.x - 0.55) * 1.6) : m.x) * w;
      const my = (isPortrait ? (0.14 + m.y * 0.55) : m.y) * h;
      const alpha = (0.12 + 0.45 * power) * (0.65 + 0.35 * Math.sin(now * 0.002 + mx));
      ctx.fillStyle = `rgba(${m.hue}, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(mx, my, m.r * (0.8 + 0.5 * power), 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Harmonic energy arc when charge > 55%
    if (power > 0.55) {
      const arcA = (power - 0.55) / 0.45;
      ctx.strokeStyle = `rgba(94, 234, 212, ${(0.32 * arcA).toFixed(3)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let s = 0; s <= 18; s++) {
        const t = s / 18;
        const ang = t * Math.PI * 2 + now * 0.0012;
        const radX = (90 + 85 * power) * (w < 640 ? 0.62 : 1);
        const radY = 26 + 18 * power;
        const px = cx + Math.cos(ang) * radX;
        const py = cy + 68 + Math.sin(ang) * radY + Math.sin(ang * 5 + now * 0.005) * 3 * arcA;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function updateStory(scrollP, inWorkbench) {
    topbar.classList.toggle("scrolled", window.scrollY > 40);
    storyLayer.classList.toggle("hidden", inWorkbench);
    if (inWorkbench) return;
    const idx = scrollP < 0.24 ? 0 : scrollP < 0.52 ? 1 : scrollP < 0.78 ? 2 : 3;
    beats.forEach((b, i) => b.classList.toggle("active", i === idx));
  }

  function tick(now) {
    if (isPaused) return;
    const maxScroll = Math.max(1, runway.offsetHeight - window.innerHeight);
    const rawScrollP = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    const inWorkbench = window.scrollY > runway.offsetHeight - window.innerHeight * 0.55;

    if (manualSeek !== null) {
      targetP = manualSeek;
      visualP = manualSeek;
    } else {
      targetP = inWorkbench ? workbenchScoreP : rawScrollP;
      visualP += (targetP - visualP) * (reducedMotion ? 1 : 0.14);
    }

    applyKeyframes(visualP);
    drawOpticalVfx(visualP, now);
    updateStory(manualSeek !== null ? manualSeek : rawScrollP, inWorkbench && manualSeek === null);
    rafId = requestAnimationFrame(tick);
  }

  function setWorkbenchScore(score0to100) {
    workbenchScoreP = Math.max(0.12, Math.min(1, score0to100 / 100));
  }

  function start() {
    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        isPaused = true;
        if (rafId) cancelAnimationFrame(rafId);
      } else {
        isPaused = false;
        rafId = requestAnimationFrame(tick);
      }
    });
    rafId = requestAnimationFrame(tick);
  }

  window.__hf = {
    seek(t) {
      manualSeek = Math.max(0, Math.min(1, Number(t) || 0));
      visualP = manualSeek;
      applyKeyframes(visualP);
      drawOpticalVfx(visualP, performance.now());
      updateStory(manualSeek, false);
    },
    release() { manualSeek = null; },
    getProgress() { return visualP; }
  };

  return { start, setWorkbenchScore };
})();

window.AvEsLuTion = window.AvEsLuTion || {};
window.AvEsLuTion.Hyperframe = Hyperframe;
