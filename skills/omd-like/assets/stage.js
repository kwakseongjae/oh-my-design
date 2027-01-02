/* stage.js: scroll scenes, written in the markup. Copy it into the page as it is.

   <section class="beat" data-n="3" data-hold="1.2">     holds the screen for 1.2 screens of scrolling
     <div class="view"> … <img data-move="0 .6 scale 1.3>1 | .6 1 opacity 1>0"> … </div>
   </section>

   data-move: from, to (shares of the beat, 0 to 1), what, a>b; several apart by |
   what: opacity · y, x (in hundredths of the screen) · scale · rotate (deg) · blur (px) · inset (%, a picture that opens)
   A beat without data-hold scrolls by; its share runs from "comes in below" to "gone above".
   Without script, and for people who ask for less motion, everything stands in its last state. */
(() => {
  const css = document.createElement("style"); css.textContent = ".beat{position:relative}.beat[data-hold] .view{position:sticky;top:0;height:100vh;height:100svh;overflow:hidden}"; document.head.append(css);
  const still = matchMedia("(prefers-reduced-motion: reduce)"), smooth = (k) => k * k * (3 - 2 * k), beats = [];
  for (const el of document.querySelectorAll(".beat")) {
    const hold = parseFloat(el.dataset.hold) || 0; if (hold && !still.matches) el.style.height = `calc(100svh + ${hold * 100}svh)`;
    beats.push({ el, hold, moves: [...el.querySelectorAll("[data-move]")].map((n) => ({ n, parts: n.dataset.move.split("|").map((s) => { const [from, to, what, span] = s.trim().split(/\s+/), [a, b] = span.split(">").map(Number); return { from: +from, to: +to, what, a, b }; }) })) });
  }
  const draw = () => {
    const H = innerHeight;
    for (const { el, hold, moves } of beats) {
      const r = el.getBoundingClientRect(); if (!still.matches && (r.bottom < -H * 0.5 || r.top > H * 1.5)) continue;
      const p = still.matches ? 1 : Math.min(1, Math.max(0, hold ? -r.top / (r.height - H || 1) : (H - r.top) / (H + r.height)));
      for (const { n, parts } of moves) {
        const s = {}; for (const { from, to, what, a, b } of parts) { const k = smooth(Math.min(1, Math.max(0, (p - from) / (to - from || 1)))); if (s[what] === undefined || p >= from) s[what] = a + (b - a) * k; }
        if (s.opacity !== undefined) n.style.opacity = s.opacity; if (s.blur !== undefined) n.style.filter = s.blur > 0.05 ? `blur(${s.blur}px)` : ""; if (s.inset !== undefined) n.style.clipPath = `inset(${s.inset}% round 28px)`;
        if (["x", "y", "scale", "rotate"].some((w) => s[w] !== undefined)) n.style.transform = `translate3d(${(s.x ?? 0)}vw,${(s.y ?? 0)}vh,0) rotate(${s.rotate ?? 0}deg) scale(${s.scale ?? 1})`;
      }
    }
  };
  let asked = false; const ask = () => { if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; draw(); }); } };
  addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); still.addEventListener("change", ask); window.__stage = draw; draw();
})();
