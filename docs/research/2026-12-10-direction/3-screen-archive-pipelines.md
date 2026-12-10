# Screen archive pipelines: web, desktop apps, mobile apps (delta against 2026-11-13)

Research only, 2026-12-10. Nothing was built, installed, signed up for or run on a device; the phone was not contacted.
Builds on `docs/research/2026-11-13-screen-archive.md` ("the 11-13 doc") and `docs/ROADMAP.md` T3 and does not repeat them,
except the measured timings the throughput model needs.

How to read the sources: every outside URL below was fetched or searched on **2026-12-10** unless another date is
written next to it. "Self-reported" marks a vendor's own claim. "Local" means read from a tool on this Mac
(Xcode 27.2, macOS 27.0, devicectl 651.32, Maestro 2.8.0), not from the web. "Search summary" means the page itself was
not opened and only a search result described it. Budget note: about 62 distinct web requests (18 searches, 44 page or
API fetches) against the brief's "about 45"; 12 pages had to be fetched twice because the first pass cut their bodies.

## 0. Short answer

"Best quality" and "easiest to mass-produce" are two different pipelines, and the deciding variable is not tooling.
It is **who has to be present**: nobody, a window on this Mac (02:00-07:00 only), or the owner with an unlocked phone.

| the owner's offered resource | verdict | why |
|---|---|---|
| Capturing by hand himself | Best pixels and the lowest terms-of-service exposure; does not scale past a few apps a week | The phone's own PNG with no automation on the account. But a hand screenshot has no element list, so labels and the automatic painting of private data (`--private` reads the accessibility tree) both fall back to a person or a vision pass. No timing exists in the repository (section 7). |
| The MacBook's simulator | Not usable for third-party apps | The iOS Simulator has no App Store (section 1). It stays what it is today: the place to test the runner. An Android emulator can install store apps but stops at sign-up and identity checks, and at least Karrot refuses emulators by policy (section 2). |
| His iPhone driven by an automation runner | The only route that has produced real Korean app screens here, and the one that yields structure (order, element lists, redaction) for free | Measured 51 stills in 62.8 phone-minutes on 11-13. It is owner-bound: the phone must be unlocked and reachable, and sign-in, SMS and Face ID are his. The speed-ups are projected, not measured. |

Recommendation in one paragraph: keep **web** as the volume line, because it is the only pipeline that runs with nobody
present and no window (for the sites that accept headless). Treat **the iPhone runner** as the quality line and plan it
as one owner-present session a week, not as a background job. Use **hand capture** as the fallback for apps where
automation is refused or unwise (finance, and services whose terms now name AI agents, section 6). Do **desktop** as a
small night pilot only: no gallery covers native desktop apps, which is an opening and also a sign of thin demand.
Two things found today could change the phone line and are cheap to test: Xcode 27.2's `devicectl device capture`
(a native screenshot and an MP4 screen recording with no test runner, section 1) and iPhone Mirroring as the only
iPhone route in which the phone stays locked (so it could run at night without the owner, at lower fidelity).

### What changed since the 11-13 doc

- **devicectl can capture.** Local: `xcrun devicectl device capture screenshot --device … --destination x.png` and
  `… capture screen-record --destination x.mp4 [--codec h264|hevc] [--duration s]` exist in devicectl 651.32
  (Xcode 27.2). The 11-13 doc had only `pymobiledevice3 … dvt
  screenshot` (root tunnel) and wrote that "a UI test runner cannot start" a screen recording. Not run on the phone.
- **Maestro dropped physical iPhones explicitly.** 2.11.0: "stop listing physical iPhones as devices, and fail
  attempted runs early with 'Physical iOS devices are not yet supported'"; the real-device PR #3100 was closed
  unmerged on 2026-10-02. Latest is CLI 2.13.0 (2026-11-27); this Mac has 2.8.0.
  (https://raw.githubusercontent.com/mobile-dev-inc/Maestro/main/CHANGELOG.md,
  https://api.github.com/repos/mobile-dev-inc/Maestro/pulls/3100,
  https://api.github.com/repos/mobile-dev-inc/Maestro/releases/latest)
- **Hosted "agent phones" (not in the 11-13 doc; when they launched was not checked).** Phone Harness Cloud (hosted Androids that keep apps and logins, dedicated
  real iPhones over HTTPS, a $20 refundable deposit per iPhone to reserve; self-reported,
  https://raw.githubusercontent.com/phone-harness/phone-harness/main/README.md), Mobile Next Cloud and Mobilerun
  Cloud (self-reported in their READMEs). None removes the Korean identity check (a Korean phone number).
- **Xcode 27 replaces Simulator.app with "Device Hub"** (Appium's tracking issue,
  https://api.github.com/repos/appium/appium/issues/22368; local: Xcode 27.2 on this Mac holds `DeviceHub.app` and no
  `Simulator.app`). `xcrun simctl status_bar` is still there (local).
- **Coupang's AI policy.** From 2026-12-04 Coupang requires prior written approval for AI agents, bots and crawlers,
  starting at access (ZDNet Korea, 2026-11-30, https://zdnet.co.kr/view/?no=20261130175238; Coupang's own policy
  page was not opened). Coupang is ninth in `tools/phone-recorder/apps.json`'s first ten.
- **screenlane.com now serves the Page Flows home page** (the two fetches returned identical bytes), so Screenlane
  is no longer a separate point of comparison.

## 1. iOS on the Mac

| route | what is true today | source | use for the archive |
|---|---|---|---|
| Xcode iOS Simulator | No App Store; only apps you build or an `.app` you install with `simctl install`. | Apple Developer Forums threads 16361 and 20257 (search summary, https://developer.apple.com/forums/thread/16361); ROADMAP T3 (checked 2026-11-10/11). No current Apple documentation page states it; see "Not verified". | None for third-party apps. |
| "iOS apps on Mac" (Apple silicon) | Compatible iOS apps are offered on the Mac App Store unless the developer opts out in App Store Connect; Apple lists reasons to opt out (already has a Mac app, relies on iOS hardware, touch-heavy). | https://developer.apple.com/documentation/apple-silicon/running-your-ios-apps-in-macos | ROADMAP T3 records that Baemin and Ohouse do not run on the Mac (2026-11-10/11). Per-app availability of the other Korean apps: not verified. Even where it runs, it is a Mac window, not the phone screen. |
| iPhone Mirroring | macOS 15+ and iOS 18+, same Apple Account, Bluetooth and Wi-Fi on, **"Your iPhone is locked and near your Mac"**; "currently unavailable in the European Union" (Korea is not named as restricted); it "automatically pauses the connection after periods of inactivity"; no camera, mic or Face ID; "Streaming content providers might have playback restriction policies"; in macOS 27 the window can be resized freely and Control Center opens with Command-4. | https://support.apple.com/en-us/120421 | See below. |

**Can iPhone Mirroring be scripted?** Apple documents no API or AppleScript dictionary for it (none found; not
verified beyond the support page). In practice third parties drive the window like any Mac window: Phone Harness
(MIT, 7,133 stars, last push 2026-12-09, https://api.github.com/repos/phone-harness/phone-harness) needs "macOS 15+,
iPhone Mirroring paired to an iOS 18+ iPhone, Accessibility and Screen Recording permission", and Midscene lists a
community "iOS Mirror automation" project (https://raw.githubusercontent.com/web-infra-dev/midscene/main/README.md).
So input goes in as synthetic events and pixels come out as a capture of the mirroring window. Consequences for us:

- It is a window on this Mac, so it falls under the 02:00-07:00 rule.
- The phone stays **locked and untouched**, which is the opposite of the XCUITest runner (the 11-13 doc: the build
  stops at "the device is locked"). It is the only iPhone route that could run while the owner sleeps. Apple's page
  says the Mac may ask for the iPhone passcode on first connection and offers "authenticate automatically" after.
- Pixels are a scaled video stream and reading is OCR (11-13 doc). Whether secure screens in Korean finance apps
  blank under mirroring: not verified.

**Real-device automation today**

| tool | state on 2026-12-10 | what it needs / what breaks | source |
|---|---|---|---|
| WebDriverAgent / Appium XCUITest | Xcode 27 and iOS 27 tracking issue is closed. It records: WDA needs deployment target 15 to build with Xcode 27.0; "Lock might not work for ios 27", use XCUITest driver 11.17.5+; "System UI order has changes" (flows that answer system alerts may need adjusting); the "real device" check box in that issue is unticked. | A signed runner on the phone. Free accounts can sign WDA (Appium docs, search summary: https://appium.github.io/appium-xcuitest-driver/latest/getting-started/provisioning-profile/). The owner's Mac has a paid team (11-13 doc), so the free-account expiry does not apply here. | https://api.github.com/repos/appium/appium/issues/22368 |
| Our runner (`tools/phone-recorder`) | Same mechanism (an XCUITest bundle), ran on iOS 27.2 on 11-13. | Developer Mode, phone unlocked to mount the developer image, pairing tunnel reachable; on 11-13 the tunnel was unavailable for about twenty minutes and the first start timed out "enabling automation mode". | 11-13 doc |
| Maestro | 2.13.0 (2026-11-27). Physical iPhones unsupported since 2.11.0; a hidden `driver-setup` for physical devices is still maintained (2.13.0 fixes its build on Xcode 27.1). A community bridge exists (search summary). | Not a route for the phone. Fine for Android and Simulators. | changelog URL above; bridge: https://devicelab.dev/blog/maestro-real-ios-complete-guide (search summary) |
| mobile-mcp | 1.0.21 (2026-11-30), Apache-2.0. Real iOS devices supported; the wiki route is WDA + `go-ios` tunnel + port forward, signed with a free or paid account; the release notes mention "iOS re-signing" and device info "without the agent installed", so the current route may be shorter than the wiki. | WDA on the phone; two terminals kept open (wiki). | https://api.github.com/repos/mobile-next/mobile-mcp/releases/latest, https://raw.githubusercontent.com/wiki/mobile-next/mobile-mcp/Getting-Started-with-iOS-Real-Device.md |
| pymobiledevice3 | v11.75.0 released today; its notes say a command "needs Developer Mode, and goes over a tunnel by itself on iOS 17+". | Developer Mode. Whether `dvt screenshot` still needs a root tunnel: not re-checked. | https://api.github.com/repos/doronz88/pymobiledevice3/releases/latest |
| go-ios | v1.3.2 (2026-08-11). | Used by mobile-mcp's wiki route. | https://api.github.com/repos/danielpaulus/go-ios/releases/latest |
| idb | Repository active (last push 2026-12-10, not archived). Real-device abilities not checked. | | https://api.github.com/repos/facebook/idb |
| Xcode devicectl | 651.32 (local). `device capture screenshot` writes a PNG; `device capture screen-record` records the screen; `device info displays` lists displays. | Not run on the phone. Unknown: whether it works over Wi-Fi pairing, while the XCUITest runner is active, while the phone is locked under Mirroring, and what a finance app's screen looks like through it. | local `xcrun devicectl device capture --help` |

## 2. Android

- **Play Store emulator images.** Google's repository lists `google_apis_playstore` system images for API 24
  through 37.0; `arm64-v8a` images (what an Apple silicon Mac runs) exist from API 28 through 37.0, including 36.1.
  (https://dl.google.com/android/repository/sys-img/google_apis_playstore/sys-img2-5.xml)
- **API 37 has a known sign-in problem.** "As of June 16, 2026, unpatched Android 17 virtual devices may fail to log
  into Google Accounts"; fix: system image API 37 revision 5 or higher.
  (https://developer.android.com/studio/run/emulator-troubleshooting) Use API 35 or 36 images for a first try.
- **Play Integrity.** An emulator that does not pass the checks yields an empty device verdict
  ("not running on a physical device (such as an emulator that does not pass Google Play integrity checks)");
  `MEETS_VIRTUAL_INTEGRITY` is a label only for apps released to Google Play Games for PC.
  (https://developer.android.com/google/play/integrity/verdicts) So any app that requires
  `MEETS_DEVICE_INTEGRITY` will refuse an AVD. Which Korean apps enforce it is not published.
- **This Mac** has no adb or scrcpy (local, `which`). The owner did not offer an Android device; a real-device
  Android line means buying one.

**The eight named Korean apps on an emulator** (each cell has its own source or says not verified):

| app | runs on an emulator? | blocks screenshots (FLAG_SECURE)? |
|---|---|---|
| Karrot | **Refuses.** The help-centre article "비정상적인 환경에서 당근 앱을 실행할 수 없어요" exists at https://cs.kr.karrotmarket.com/wv/faqs/8812; the page body is script-rendered and was read only through the search summary (rooted devices and emulators cannot connect). | not verified |
| Toss | not verified | not verified |
| KakaoBank | not verified | not verified |
| Coupang | not verified (and see its AI policy, section 6) | not verified |
| Baemin | not verified | not verified |
| Naver | not verified | not verified |
| Musinsa | not verified | not verified (on the iPhone the runner's screenshots were not blanked, 11-13 doc) |
| Ohouse | not verified | not verified |

What the repository already recorded without naming apps (ROADMAP T3, checked 2026-11-10/11): on an Android
emulator apps install but stop at identity verification and sign-up; finance apps sometimes refuse emulators. One
search for Toss and KakaoBank policies found nothing citable.

**Cloud device farms**

| farm | store apps? | sign-in | fit |
|---|---|---|---|
| BrowserStack App Live | Yes, from the App Store and Play Store with your own Apple ID or Google account; **paid plans only** (trial: three iOS sessions). App Store region follows the Apple ID's billing address. | Yours, typed in each session: "all data from your test session are cleaned up … after you end" (self-reported). | Every session starts signed out, so every app needs its login and SMS again. Poor for volume. https://www.browserstack.com/support/faq/app-live/features-app-live/can-i-install-apps-from-apple-app-store-and-google-play-store-on-app-live, https://www.browserstack.com/docs/app-live/app-source/app-store |
| AWS Device Farm remote access | The documented ways to install are uploading an `.apk` or `.ipa`; the page names no store install. | not verified | Not a route for store apps. https://docs.aws.amazon.com/devicefarm/latest/developerguide/how-to-use-session.html |
| Firebase Test Lab | not verified | not verified | |
| Samsung Remote Test Lab | not verified (page is script-rendered) | not verified | |
| Phone Harness Cloud, Mobile Next Cloud, Mobilerun Cloud | Agent-driven hosted phones; Phone Harness says a saved Android "keeps its apps and logins" (self-reported). Terms, regions and Korean store access: not verified. | Yours | Worth a look only if the owner decides on an Android line; costs not read. |

## 3. Agent-driven app walking

| runner | version, date | how it sees and acts | real iPhone | mature enough to mass-produce? | source |
|---|---|---|---|---|---|
| mobile-mcp | 1.0.21, 2026-11-30 | accessibility tree first, screenshot and coordinates as fallback; taps, swipes, install/launch, screen recording | yes (WDA) | As a driver, yes. It still records no walk, labels nothing and redacts nothing (same finding as 11-13). | README: https://raw.githubusercontent.com/mobile-next/mobile-mcp/main/README.md |
| Maestro + `maestro mcp` | 2.13.0, 2026-11-27 | its own XCTest/UIAutomator drivers, YAML flows, `record` renders video | **no** | Yes for Android and Simulators; out for the phone. | changelog above; `maestro --help` (local, 2.8.0) |
| Mobilerun (was droidrun) | v0.7.5, 2026-12-03 | accessibility tree plus screenshots, LLM planning | yes, "`mobilerun-ios` over USB" (self-reported table) | Android-first heritage; iOS route unproven for us. Benchmark claims are its own. | https://raw.githubusercontent.com/droidrun/mobilerun/main/README.md |
| Midscene | v1.19.2, 2026-12-10 | vision model on screenshots; Android over ADB, iOS over WDA, HarmonyOS, **desktop (macOS, Windows, Linux)** | yes (WDA); community projects for Bluetooth HID and iPhone Mirroring | Active daily. Vision-only means model cost per step and no element list. The one tool here that also covers desktop apps. | https://raw.githubusercontent.com/web-infra-dev/midscene/main/README.md |
| Phone Harness | last push 2026-12-09 | iPhone: Mirroring window + OCR; Android: adb | yes, phone locked | Works without anything on the phone; lowest fidelity. | README above |
| AppAgent | last update January 2024, Android only (search summary; repository not opened) | | no | No. | search summary only; no repository opened |
| Ours (`tools/phone-recorder`) | branch `feat/screen-archive` | XCUITest runner: native PNG + element list; `settle`, `go`, `replay`, `--private` | yes | The only one that produces the walk as data. Speed-ups untested on the phone. | 11-13 doc |

None of these changes the 11-13 conclusion: driving is solved several times over; the walk record, the policy for
prompts, redaction and the sheet are ours. What a person still does in every case: first sign-in, SMS or
authenticator codes, Korean identity verification, Face ID for a first App Store download, anything behind a
payment, deciding what is private, and looking at every frame before it is kept. An agent that walks a signed-in
account is also "automated means" under most services' terms (section 6).

## 4. Desktop apps (macOS first)

**Capturing a window at a fixed size and quality** (local sources: `man screencapture` and the macOS 27.2 SDK headers)

| need | how |
|---|---|
| one window, by id, no interaction | `screencapture -l <windowid> -o -x out.png`: `-l` captures the window with that id, `-o` leaves the shadow out, `-x` silences the sound. With the shadow kept, the PNG has transparent margins. |
| fixed rectangle or video | `-R x,y,w,h`; `-v` / `-V <seconds>` record video, `-k` shows clicks. |
| programmatic, per window | ScreenCaptureKit: `SCScreenshotManager captureImageWithFilter:configuration:` (macOS 14+), and since macOS 26 `captureScreenshotWithFilter:` / `captureScreenshotWithRect:`; `SCStreamConfiguration` has `ignoreShadowsSingleWindow`, `shouldBeOpaque`, `captureResolution` (automatic / best / nominal) and the filter reports `pointPixelScale` for Retina. |
| same size every time | Set the window frame before shooting (Accessibility API or AppleScript `set bounds`; method from general knowledge, not re-verified today) and record the display scale; shoot at 2x. |
| driving the app | Accessibility API where the app exposes it; a vision agent where it does not (Midscene's desktop package; a computer-use agent). Electron apps usually expose a web-like tree (general knowledge; which of the apps below are Electron was not checked, only VIBE's bundle id `com.naver.vibemacelectron` says so). Not tested. |

All of this opens windows on this Mac, so it belongs to 02:00-07:00 or an owner go, and it needs the Screen
Recording and Accessibility permissions granted once by the owner. Windows: not researched beyond noting that
Midscene lists Windows and RDP; see "Not verified".

**Which Korean and Asian services ship a Mac app** (Mac App Store, Korean storefront, iTunes Search API
`entity=macSoftware&country=kr`, 2026-12-10; a direct-download app would not appear here)

| app | seller | version, date | what could be published |
|---|---|---|---|
| KakaoTalk | Kakao Corp. | 26.10.0, 2026-11-18 | Sign-in, settings, empty states. Friends and chats are other people's data: withheld by our own rules. |
| LINE | LY Corporation | 26.6.0, 2026-11-04 | Same limits as KakaoTalk. |
| NAVER WORKS | NAVER Cloud Corp. | 4.7.1, 2026-12-02 | Needs a workspace; a demo workspace would make most screens publishable. |
| NAVER VIBE | NAVER Corp. | 1.2.6, 2026-03-31 | Music catalogue screens; album art is third-party imagery. |
| Melon | Kakao M Corp. | 1.3.2, 2025-11-10 | Same as VIBE. |
| Swit | Swit Technologies Inc. | 12.2.13, 2026-11-29 | Work tool, demo workspace. |
| Toss | no Mac app in a search for "토스" (absence in one search is not proof) | | |
| Naver Whale, JANDI, Flow, Dooray, Channel Talk, KakaoWork, Notion-likes | not verified (direct downloads) | | |

**How existing galleries cover desktop.** Mobbin describes itself as "a searchable library of real mobile apps, web
apps, and websites" (https://mobbin.com/index.md, last updated 2026-11-26): no native desktop category. Page Flows'
navigation is iOS, Android, Web, Email (https://pageflows.com/). Refero is web and iOS (11-13 doc). A search for a
desktop-app equivalent found none; the nearest was a small gallery of 76 apps with a "desktop app" filter (Webpo,
https://webpo.space/blog/best-app-ui-design-examples, search summary, not opened). Reading: native desktop is uncovered, and the libraries with paying users have not
found it worth covering. Most "desktop" products designers study are web apps, which the web shooter already
reaches at 1440 px.

## 5. The quality bar of a professional archive

What the public pages visibly standardise:

| | unit | taxonomy shown | motion | versions, metadata | source |
|---|---|---|---|---|---|
| Mobbin | screens and "the ordered flows around them"; website sections | "screen text, patterns, and UI elements"; flows such as onboarding, checkout, account setup, subscription | animations on paid plans | "Check capture metadata when the user needs current examples"; Finance+: "Over 60 investment, banking, and crypto apps, including flows behind KYC walls and geo-locks" (Team and Enterprise) | https://mobbin.com/index.md |
| Page Flows | "user flow recordings" first, then screens, UI elements, emails | flows by task verb (Onboarding, Booking, Buying, Logging In, Resetting Password, Upgrading Account …), screens (Sign Up, Login, Checkout, Search, Dashboard …), elements (Text Field, Buttons, Cards, Bottom sheet, Tabs) | the product is video | $99 a year single user (self-reported) | https://pageflows.com/ |
| UIBowl | apps, websites, games | 일반패턴 / 상세패턴, category, type, colour, MAU (domestic first, minimum 1,000); an "인터랙션만 보기" switch | interaction clips | Figma export by plug-in; footer: "이 콘텐츠의 저작권은 저작권자 또는 제공처에 있으며 …" | https://uibowl.io/ |
| Refero, Screenlane | not verified (Refero returns a script shell; Screenlane redirects to Page Flows) | | | | |

What follows for our bar, against what the recorder already does:

- **Pixels and format.** The phone's own PNG (1206 x 2622 on the owner's iPhone 17, 11-13 doc) kept locally; a
  JPEG about 400 points wide published (the 11-13 draft rule). Whether Mobbin serves 1x, 2x or 3x images: not
  verified (needs a browser).
- **Status bar.** Three real mechanisms exist, none of them covers the iPhone runner as it is:
  the Simulator's `xcrun simctl status_bar <device> override --time … --batteryLevel … --cellularBars …` (local
  help; Simulator only); Android's SystemUI demo mode over adb (`sysui_demo_allowed`, broadcasts to
  `com.android.systemui.demo`; AOSP doc via search summary,
  https://android.googlesource.com/platform/frameworks/base/+show/android-14.0.0_r22/packages/SystemUI/docs/demo_mode.md);
  and on a real iPhone the long-standing side effect of QuickTime's movie recording, which shows 9:41 and full
  bars while its preview is open (third-party guides, search summary, e.g.
  https://appscreens.com/blog/ios-clean-941-status-bar-app-screenshots; not confirmed on iOS 27, and it needs a
  cable and a QuickTime window). Practical choice: Focus mode on and battery charged during a session (already the
  rule after the banner incidents), and normalise the strip when the sheet is built, since the status bar's frame
  is known. Whether Mobbin normalises its status bars: not verified.
- **Flows over single screens.** Both paid libraries lead with flows. Our walk order gives flows for free; the web
  shooter gives single pages. Web flows (sign-up, checkout up to the payment step) would need a scripted route.
- **Motion.** The 11-13 doc found `scrollclip` is not motion. `devicectl device capture screen-record` is the first
  candidate for real transitions on the phone; untested. Video cannot be redacted by element, so it stays limited
  to screens with no personal data.
- **Taxonomy.** Ours is 30 screen types and 47 patterns (11-13 doc). Page Flows adds a third axis we lack: the
  task verb of a flow. UIBowl adds popularity (MAU) and colour as filters; colour we can derive from the measured
  tokens, which no one else can.
- **Dedupe and versions.** Frame differencing at capture (ours). Versions over time = `replay` on a schedule plus
  the App Store version and date already recorded per sheet.

## 6. Legal posture (what is published and commonly cited; not legal advice)

| | text | source |
|---|---|---|
| Korea, Copyright Act art. 28 (quotation) | "공표된 저작물은 보도·비평·교육·연구 등을 위하여는 정당한 범위 안에서 공정한 관행에 합치되게 이를 인용할 수 있다." | https://casenote.kr/법령/저작권법/제28조 (a mirror, and the page read is headed 시행 2007. 6. 29., so the current wording is unconfirmed; the official law.go.kr page was not opened) |
| Korea, art. 35-5 (fair use) | Use is allowed where it does not conflict with the normal exploitation of the work and does not unreasonably prejudice the author's legitimate interests; four factors: purpose and character, kind and use of the work, proportion and importance of the part used, effect on the current or potential market. | https://casenote.kr/법령/저작권법/제35조의5 (version in force from 2023-08-08) |
| Korea, case law | Supreme Court 2011도5835 (2013-02-15) is quoted on that page: the purpose of quotation is not limited to reporting, criticism, education and research (the excerpt read ends there; how the court measures "정당한 범위" was not in the fetched text). No decision about screenshots of an app's interface was found. | same mirror; search |
| Japan, Copyright Act art. 32(1) | "公表された著作物は、引用して利用することができる。この場合において、その引用は、公正な慣行に合致するものであり、かつ、報道、批評、研究その他の引用の目的上正当な範囲内で行なわれるものでなければならない。" | e-Gov law API, https://laws.e-gov.go.jp/api/1/articles;lawNum=昭和四十五年法律第四十八号;article=32 |
| United States, 17 U.S.C. 107 | Fair use "for purposes such as criticism, comment, news reporting, teaching …, scholarship, or research"; four factors (purpose and character including commercial nature, nature of the work, amount used, market effect). | https://www.law.cornell.edu/uscode/text/17/107 |

**What the vendors publish**

- **Mobbin, Terms of Service (effective 2026-05-16), clause 10.3:** "Our Platform contains screenshots, video
  recordings, metadata and other information … relating to third parties' application interfaces and designs. The
  Materials may contain images, artwork or information that are copyright and/or trademark protected by their
  respective owners … Mobbin does not claim to have ownership of any features within these Materials, and we
  captured and used the Materials purely for the purposes of providing our Service … IP Holders may reach out to
  us to request for the Materials to be removed". Clause 10.4 points users to the fair-use provisions of
  Singapore's Copyright Act 2021. The same terms forbid scraping, mirroring or re-hosting Mobbin's content.
  (https://mobbin.com/terms) This adds to the 11-13 doc: Mobbin publishes a no-ownership statement and a removal
  route for rights holders. It still states no legal basis for its own capture; 10.4 is about what its users may do
  with Mobbin's materials.
- **Refero:** ownership stays with the owners, removal on request, DMCA agent (11-13 doc).
- **UIBowl:** the footer line quoted in section 5.
- The common shape is the one we already publish with: no ownership claim, credit to the service, a removal
  route (ours: `.github/ISSUE_TEMPLATE/screen-removal.yml`), images not offered to search indexes.

**App terms against automated access**

- **Coupang:** from 2026-12-04, AI agents, bots and crawlers need prior written approval, from the access stage;
  the company calls it a clarification of an existing limit. Coupang's older mobile terms already barred "로봇,
  스파이더, 스크레이퍼 또는 기타 자동화된 수단" without approval (search summary of https://m.coupang.com/nm/policies/seller;
  not opened). (ZDNet Korea, URL above) An agent walking Coupang's app or site is what this names.
- **Naver** is reported in the same article to refuse customer-centre requests made by AI agents.
- **Karrot** lists emulators and rooted devices as abnormal environments (section 2).
- Toss, KakaoBank, Baemin, Musinsa, Ohouse terms: not read.

Two separate risks follow, and they point at different pipelines. Copyright and takedown risk is about
**publishing** and is the same however a frame was made. Terms risk is about **how the frame was obtained**: the
owner's thumb on the screenshot button is ordinary use; an agent tapping through his signed-in account is not
clearly so, and the consequence would land on his account. That is the argument for hand capture on the services
that have said so in writing.

## 7. Throughput model

Labels: **measured** = from the 11-13 doc's logs; **projected** = computed there, not yet run on the phone;
**assumed** = an estimate made here with no measurement behind it.

| pipeline | screens per hour | human minutes per service | who must be present | what limits it | label |
|---|---|---|---|---|---|
| Web shooter, headless (`tools/screen-archive/web-shoot.mjs`) | 46 screens (92 stills) of 5 services inside one 40-minute block that also built the tool; a per-service time was not logged. 12 services and 137 screens are published (11.4 a service). | Writing the route file and viewing every still: not logged. Assumed 15-25. | **Nobody** | 6 of 12 Korean home pages answered 403 to headless; signed-out reach only; no flows. | measured (block), assumed (human minutes) |
| Web shooter, headed | same machine speed | same | **A window on this Mac** (02:00-07:00 or owner go) | the night window; two headed runs hung on close on 11-20 | measured (it worked on all six blocked sites) |
| iPhone + our runner, as run on 11-13 | **49 stills an hour** (51 in 62.8 min). Per app: Musinsa 33 frames in 31 min, re-shoot 6 in 15 min, Karrot 12 in 17 min. | The whole session, with the phone unlocked and on the network; plus curation off the phone, not logged. | **The owner and his phone** | name lookup on the Mac (about half the time), the agent's turn (15 s a command, 2.4 commands a screen), banners, private data | measured |
| same, with the lookup fix, `go` and `replay` | 25 screens in 6-9 min; 8-11 with five or six private screens. About 140-250 an hour. | Ten apps a week: about 1.5-2 hours of phone instead of the 5-7 hours the 11-13 doc computed from the measured rate. | the owner and his phone | untested on the phone; a first run of an app cannot be replayed | projected |
| iPhone through iPhone Mirroring (Phone Harness or similar) | no number here | set-up once; passcode if asked | **A window on this Mac; phone locked nearby** | OCR-only reading, stream pixels, inactivity pauses, the night window | assumed: slower per screen than the runner because every read is a picture |
| Owner hand capture with a shot list | assumed 100-150 raw screenshots an hour while navigating by hand | assumed 10-15 owner minutes for a 20-25 screen app, then labels and painting by the agent from pixels alone | **The owner** | his time; no element list, so labels cannot be proposed from the tree (the rules were right on 14 of 24 frames with it) and `--private` cannot work; order comes only from timestamps | assumed; one timed app would replace this row |
| Android emulator + agent | assumed similar to the Simulator's command speed (1-3 s measured on the iOS Simulator) plus the agent's 15 s turn | Google account and each app's sign-up are ask-first; identity checks stop most Korean apps | nobody once signed in, if the emulator runs without a window (not verified) | sign-up walls, Karrot's refusal, integrity checks, no adb on this Mac | assumed; blocked before it starts for most of the eight |
| Desktop app capture | assumed 15-20 screens an app in 10-15 minutes of machine time at the agent's measured 15 s a command | sign-in by the owner; a demo workspace for work tools | **A window on this Mac** | the night window; private content in messengers; no demand signal | assumed |

Reading the table for "easiest to mass-produce": only headless web runs with nobody there. Everything on a
phone is bounded by owner-presence hours, and after the projected fixes the bound is about ten apps in two hours a
week, which is the stated goal. So the next measurement that matters is not a new tool; it is **one timed tap**
after the lookup fix (already the first job of the next session in the 11-13 doc).

## Options for the owner

**A. Web for volume, one phone session a week for depth (recommended).**
What changes for the owner: the archive keeps growing by about five web services a week with no action from him,
and once a week he sits with the phone for 30-45 minutes while two or three apps are walked with a demo account.
Cost: no new spend; his session time. Two or three apps in that time is the **measured** 11-13 rate, which is
below his ten-a-week pace; ten in about two hours a week is the **projected** rate and holds only if the timed tap
confirms the fix. Risk: the 6-9 minute projection is untested; apps whose terms name agents
(Coupang) should leave this line.
One-day test: in one session, time a tap (target about 1 s against 6 s on 11-13), replay the Musinsa walk, walk one
new app with `go`, and try `devicectl device capture screenshot` and `screen-record` once. Output: measured minutes
per 25 screens, and whether native video is available.

**B. Hand capture with a shot list, for the apps automation should not touch.**
What changes: he receives a 15-20 screen list per app (the eleven core screens first), shoots with the side
buttons, and the photos arrive by AirDrop or iCloud; the agent orders, labels and paints them.
Cost: assumed 10-15 of his minutes an app, plus more labelling work on our side than a walk needs. Risk: lowest of
all on terms; highest on consistency (missed screens, banners, no element list for automatic painting).
One-day test: Ohouse, which ROADMAP already names as the first hand-capture app. Time his minutes and our minutes,
and compare the sheet with Musinsa's runner-made one.

**C. A night line on the locked phone through iPhone Mirroring.**
What changes: the phone lies locked next to the Mac from 02:00 and a walk runs without him.
Cost: integration work (drive through the mirroring window, try to take pixels with `devicectl` so they are the
phone's own). Risk: reading falls back to OCR, the connection pauses when idle, a locked phone may refuse
`devicectl` capture, and it is unattended automation on a signed-in account, the case app terms object to most.
One-night test: replay the recorded Musinsa path through Mirroring and count how many of its stills come out
usable. Do this only if A shows that owner-present hours are the real limit.

**D. A five-app desktop pilot.**
What changes: a "desktop" platform appears beside web and mobile with NAVER WORKS, Swit, VIBE or Melon, and the
signed-out and settings screens of KakaoTalk and LINE.
Cost: one night window and his sign-ins; a small capture script around `screencapture -l -o`. Risk: little
publishable content in messengers, no evidence designers look for native desktop references.
One-night test: shoot two apps at a fixed 1440 x 900 window, 2x, and see how many screens survive the withhold rules.

Not offered as an option: an Android line. It needs a purchased device or an emulator that the named Korean apps
may refuse, plus new accounts, and it would duplicate the iPhone for a Korean audience.

## Not verified

- A current Apple documentation page saying the Simulator cannot install App Store apps (only forum threads and the
  ROADMAP's own check were found).
- Whether "iOS apps on Mac" is available for each Korean app other than Baemin and Ohouse.
- Any Apple scripting interface for iPhone Mirroring; how finance apps' secure screens behave under Mirroring;
  whether Mirroring is unrestricted for Korean Apple Accounts (the page names only the EU).
- `devicectl device capture` on the owner's phone: over Wi-Fi pairing, alongside the XCUITest runner, on a locked
  phone, and on screens that apps protect. Whether it existed before Xcode 27.
- mobile-mcp's current real-iPhone set-up (the wiki may be older than 1.0.21); Mobilerun's and Midscene's iOS routes
  in practice; idb's real-device abilities; AppAgent's repository state (search summary only).
- The free-account seven-day provisioning expiry (commonly cited; not re-checked; not relevant with a paid team).
- Emulator behaviour and FLAG_SECURE use for Toss, KakaoBank, Coupang, Baemin, Naver, Musinsa and Ohouse; the body
  of Karrot's help-centre article (seen through a search summary only).
- Whether the Android emulator can run these apps with no window (the `-no-window` option is from memory).
- Firebase Test Lab and Samsung Remote Test Lab rules; prices, regions and terms of the three agent-phone clouds;
  whether BrowserStack sessions can be driven without a visible browser.
- Windows capture and automation APIs.
- Direct-download Mac apps (Naver Whale, JANDI, Flow, Dooray, Channel Talk, KakaoWork); a Toss desktop app.
- The Webpo gallery; any other native-desktop gallery.
- Whether Mobbin, Refero or UIBowl normalise the status bar, and the pixel density they serve (needs a browser).
- The QuickTime 9:41 status bar on iOS 27.
- The official law.go.kr text of articles 28 and 35-5 (a mirror was read); that Japan has no general fair-use
  clause (commonly cited, not checked today); any court decision on publishing screenshots of an app's interface in
  Korea, Japan or the United States; Coupang's policy page itself; the terms of Toss, KakaoBank, Baemin, Musinsa,
  Ohouse and Naver.
- Every row labelled "assumed" in section 7.
