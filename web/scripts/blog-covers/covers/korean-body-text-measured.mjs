// Enlarge the three specimens by the same factor for the card. The middle row is the mode.
export const slug = "korean-body-text-measured";
export const titles = { ko: "한글 본문은 몇 px로 쓸까?" };

export const pictureCss = `
.sheet{position:absolute;inset:42px 36px;display:grid;grid-template-rows:repeat(3,1fr);background:#fff;border-radius:20px;box-shadow:0 1px 2px rgba(20,20,60,.04),0 16px 40px -16px rgba(40,30,120,.16)}
.sample{display:flex;align-items:center;justify-content:space-between;padding:0 32px;font-weight:700;line-height:1.2}
.sample+.sample{border-top:2px solid #e5e6eb}
.sample b{font-size:44px;font-weight:650;font-variant-numeric:tabular-nums}
.sample:nth-child(2){background:#6749e2;color:#fff}
`;

export function picture() {
  return '<div class="sheet">' + [14, 16, 18].map((px) =>
    `<div class="sample" style="font-size:${px * 5}px"><span>본문</span><b>${px}px</b></div>`
  ).join("") + "</div>";
}
