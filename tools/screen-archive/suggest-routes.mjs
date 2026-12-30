#!/usr/bin/env node
/**
 * A first draft of a route file from a service's own front page: its links, sorted into the screen types of the taxonomy by
 * their words, and the family of addresses that repeats most (/products/123) as the detail. No model. A person reads the
 * draft before anything is shot.
 *
 *   node tools/screen-archive/suggest-routes.mjs <reference id>=<address> [...] [--out DIR] [--write]
 *
 * --write puts a draft beside the other route files when there is none yet. robots.txt is asked first (open-browser.mjs).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, openUrl, siteOf } from '../../web/scripts/lib/open-browser.mjs';
import { shutOut } from '../../web/scripts/lib/robots.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), WRITE = args.includes('--write');
const reg = fs.readFileSync(path.join(HERE, '../../web/src/data/registry.generated.ts'), 'utf8');
/** [key, type, title, words in the address or the label]; the first link that fits, menus before the rest. */
const KINDS = [
  ['search', '검색', '검색', /\/search(?:\/|$|\?)|통합검색|^검색$/i], ['login', '로그인', '로그인', /log-?in|sign-?in|로그인/i],
  ['list', '목록', '목록', /\/(?:products?|shop|store|list|category|categories|ranking|best|courses?|menu|cars?|models?|cards?)(?:\/|$|\?)|전체 ?(?:상품|보기|메뉴)|랭킹|베스트|상품|차량|카드 ?(?:찾기|안내)|요금제/i],
  ['pricing', '화면', '요금', /pricing|요금 ?안내|이용권|구독 ?안내|멤버십/i], ['event', '이벤트', '이벤트', /event|이벤트|promotion|기획전|혜택/i],
  ['article', '콘텐츠', '글', /blog|magazine|story|stories|news(?!letter)|insight|매거진|블로그|소식|뉴스/i], ['help', '고객센터', '고객센터', /help|support|faq|고객 ?(?:센터|지원)|자주 ?묻는|도움말/i],
  ['notice', '고객센터', '공지사항', /notice|공지/i], ['about', '화면', '서비스 소개', /about|소개|intro/i], ['download', '화면', '앱 받기', /download|앱 ?(?:다운|받기|설치)/i],
];
const NEVER = /구매|결제|주문하기|가입|sign-?up|join|terms|privacy|약관|개인정보|recruit|career|채용|ir\b|investor/i;

const browser = await launchBrowser();
for (const arg of args.filter((a) => /^[a-z0-9.-]+=https?:/.test(a))) {
  const at = arg.indexOf('='), id = arg.slice(0, at), home = arg.slice(at + 1), context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' }), page = await context.newPage();
  try {
    await openUrl(page, home, { waitUntil: 'domcontentloaded', timeout: 40000, wait: 3000 });
    const front = page.url(), links = await page.evaluate(() => [...document.querySelectorAll('a[href]')].slice(0, 900).map((a) => ({ href: a.href.split('#')[0], label: (a.innerText || a.getAttribute('aria-label') || a.title || '').trim().replace(/\s+/g, ' ').slice(0, 40), menu: !!a.closest('header,nav,[role=navigation],footer') })));
    const own = [...new Map(links.filter((l) => /^https?:/.test(l.href) && siteOf(l.href) === siteOf(front) && l.href !== front).map((l) => [l.href, l])).values()].sort((a, b) => b.menu - a.menu || a.href.length - b.href.length);
    const screens = [{ key: 'home', type: '홈', title: '홈', url: front }], taken = new Set([front]), shut = [];
    for (const [key, type, title, words] of KINDS) for (const l of own) {
      if (taken.has(l.href) || NEVER.test(l.href + ' ' + l.label) || !(words.test(new URL(l.href).pathname + new URL(l.href).search) || words.test(l.label))) continue;
      if (await shutOut(l.href)) { shut.push(l.href); continue; }
      taken.add(l.href); screens.push({ key, type, title: l.label.length > 1 && l.label.length < 16 && title !== '로그인' ? title + ' · ' + l.label : title, url: l.href }); break;
    }
    const families = new Map(); for (const l of own) { const u = new URL(l.href), p = u.pathname.replace(/\/$/, ''), cut = p.lastIndexOf('/'); if (cut < 1 || NEVER.test(p)) continue; const k = u.origin + p.slice(0, cut + 1); (families.get(k) ?? families.set(k, []).get(k)).push(l); }
    const [family, members] = [...families].filter(([, m]) => m.length > 3 && !m.every((l) => l.menu)).sort((a, b) => b[1].length - a[1].length)[0] ?? [];
    if (family && !(await shutOut(members[0].href))) screens.push({ key: 'detail', type: '상세', title: '상세', url: members.find((l) => !l.menu).href });
    screens.push({ key: 'not-found', type: '오류', title: '없는 주소', url: new URL('/zz-omd-not-here', front).href });
    const name = new RegExp(`id: "${id.replace('.', '\\.')}"[^}]*?displayName: "([^"]+)"`).exec(reg)?.[1] ?? id;
    const route = { slug: id, name, reference: id, platform: 'web', origin: new URL(front).origin, never: ['구매', '결제', '가입'], screens }, file = path.join(HERE, 'routes', id + '.json');
    console.log(`\n${id}  ${front}  ${links.length} links${shut.length ? '  shut: ' + shut.length : ''}`); for (const s of screens) console.log('  ' + [s.key.padEnd(10), s.type, s.title, s.url.slice(0, 110)].join('  '));
    if (WRITE && !fs.existsSync(file)) fs.writeFileSync(file, JSON.stringify(route, null, 1) + '\n');
  } catch (e) { console.log(`\n${id}  ${e.name === 'Refused' ? 'REFUSED' : 'FAILED'}  ${String(e.message).split('\n')[0].slice(0, 160)}`); }
  await Promise.race([context.close(), new Promise((r) => setTimeout(r, 4000))]);
}
await browser.close(); process.exit(0);
