/** What moves beside each word: our own plain drawings, 290 by 206, each at rest. player.ts moves the pieces with a data-part. */
import type { ReactNode } from "react";
import type { WordId } from "./values";

const Finger = () => <i className="mo-finger" data-part="finger" />;
const Heart = () => <svg viewBox="0 0 100 92"><path fill="currentColor" d="M50 90C22 70 2 53 2 29 2 13 14 2 28 2c9 0 17 5 22 13C55 7 63 2 72 2c14 0 26 11 26 27 0 24-20 41-48 61z" /></svg>;

export const PICTURES: Readonly<Record<WordId, ReactNode>> = {
  glide: (
    <div className="mo-phone">
      <b>장보기</b>
      <span style={{ backgroundImage: "url(/stock/fruit.webp)" }} />
      <i data-part="dim" />
      <div data-part="thing">
        <b>언제 받을까요?</b>
        <em>오늘 저녁</em>
        <em>내일 아침</em>
      </div>
    </div>
  ),
  springy: <><div className="mo-heart"><i><Heart /></i><i data-part="thing"><Heart /></i></div><Finger /></>,
  tap: <><div className="mo-button" data-part="thing">담기</div><Finger /></>,
  pop: (
    <>
      <div className="mo-bubble" data-part="thing">새 소식이 왔습니다</div>
      <div className="mo-bell"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15zM10 20.5h4" /></svg></div>
    </>
  ),
  melt: <div className="mo-photo"><i data-part="thing" style={{ backgroundImage: "url(/stock/alley.webp)" }} /></div>,
  dash: (
    <>
      <div className="mo-note" />
      <div className="mo-note" data-part="thing">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        <b>택배가 왔습니다</b>
        <small>문 앞에 두었습니다</small>
      </div>
    </>
  ),
  roll: <div className="mo-count">{[[1, 2], [4, 5], [7, 8]].map(([from, to]) => <span key={to}><b data-part="old">{from}</b><b data-part="next">{to}</b></span>)}</div>,
  spin: (
    <div className="mo-ring" data-part="thing">
      <svg viewBox="0 0 100 100" fill="none" strokeWidth="11" strokeLinecap="round"><circle cx="50" cy="50" r="41" /><path d="M50 9a41 41 0 0 1 41 41" /></svg>
    </div>
  ),
};
