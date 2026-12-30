// Read an app's screen from its picture, with nothing but what this Mac has: words and their places (Vision), and round each
// word the plain plate it stands on: fill, size, corner. No model, nothing leaves the computer.
//
//   swiftc -O scripts/fill/app-read.swift -o /tmp/app-read
//   /tmp/app-read <screen.png|jpg> --width 402 [--lang ko-KR,en-US]      402 = the screen's width in points
//
// Prints JSON in points: words [{ t, x, y, w, h, line }], plates [{ words, fill, x, y, w, h, radius, on }], colours by share.
// A picture confirms values that are known from the company's own files; it does not make new ones (docs in omd-fill-reference).
// Pictures from an app store are scaled advertising: colours and the kinds of parts can be looked at there, sizes cannot.
import AppKit
import Vision

struct Px { var r: Int, g: Int, b: Int; func far(_ o: Px) -> Int { max(abs(r - o.r), max(abs(g - o.g), abs(b - o.b))) }; var hex: String { String(format: "#%02x%02x%02x", r, g, b) } }
let a = CommandLine.arguments
func opt(_ n: String) -> String? { a.firstIndex(of: n).flatMap { $0 + 1 < a.count ? a[$0 + 1] : nil } }
guard a.count > 1, let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, nil), let img = CGImageSourceCreateImageAtIndex(src, 0, nil) else { print("{\"error\":\"no picture\"}"); exit(1) }
let W = img.width, H = img.height, pt = Double(W) / (Double(opt("--width") ?? "") ?? Double(W)), jpeg = a[1].lowercased().hasSuffix("g") && !a[1].lowercased().hasSuffix("png"), near = jpeg ? 10 : 2
var raw = [UInt8](repeating: 0, count: W * H * 4)
// sRGB, so that a screenshot in Display P3 gives the numbers a stylesheet would.
let ctx = CGContext(data: &raw, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
ctx.draw(img, in: CGRect(x: 0, y: 0, width: W, height: H))
func at(_ x: Int, _ y: Int) -> Px { let i = (y * W + x) * 4; return Px(r: Int(raw[i]), g: Int(raw[i + 1]), b: Int(raw[i + 2])) }
func p(_ v: Double) -> Double { (v / pt * 10).rounded() / 10 }

let ask = VNRecognizeTextRequest(); ask.recognitionLevel = .accurate; ask.usesLanguageCorrection = false; ask.recognitionLanguages = (opt("--lang") ?? "ko-KR,en-US").split(separator: ",").map(String.init)
try VNImageRequestHandler(cgImage: img).perform([ask])
struct Word { let t: String, x: Int, y: Int, w: Int, h: Int }
let words: [Word] = (ask.results ?? []).compactMap { o in guard let c = o.topCandidates(1).first, c.confidence > 0.3 else { return nil }; let b = o.boundingBox; return Word(t: c.string, x: Int(b.minX * Double(W)), y: Int((1 - b.maxY) * Double(H)), w: Int(b.width * Double(W)), h: Int(b.height * Double(H))) }

/// The ground a word stands on: the colour beside it, at half its height, where a plate is widest; for a word that fills its plate, above and below.
func ground(_ w: Word) -> Px? {
  func most(_ pts: [(Int, Int)]) -> (Px, Double)? { var n: [String: (Int, Px)] = [:], all = 0; for (x, y) in pts where x >= 0 && y >= 0 && x < W && y < H { let c = at(x, y); all += 1; let k = "\(c.r / 6),\(c.g / 6),\(c.b / 6)"; n[k] = ((n[k]?.0 ?? 0) + 1, n[k]?.1 ?? c) }; guard let b = n.values.max(by: { $0.0 < $1.0 }) else { return nil }; return (b.1, Double(b.0) / Double(all)) }
  let mid = w.y + w.h / 2, q = w.h / 5, beside = (1...max(2, Int(2 * pt))).flatMap { d in stride(from: mid - q, through: mid + q, by: 1).flatMap { [(w.x - d, $0), (w.x + w.w + d, $0)] } }
  if let (c, s) = most(beside), s > 0.6 { return c }
  let m = max(1, w.h / 8), rows = stride(from: max(0, w.x), to: min(W, w.x + w.w), by: 2).flatMap { [($0, w.y - m), ($0, w.y + w.h + m)] }; if let (c, s) = most(rows), s > 0.6 { return c }; return nil }
/// How far that colour runs: up and down from beside the word and from its middle, then sideways from it.
func plate(_ w: Word, _ c: Px) -> [String: Any]? {
  func run(_ x: Int, _ y: Int, _ dx: Int, _ dy: Int, _ hop: Double) -> Int { var x = x, y = y, last = 0, gap = 0, n = 0; while x >= 0 && y >= 0 && x < W && y < H { if at(x, y).far(c) <= near { last = n; gap = 0 } else { gap += 1; if Double(gap) > hop * pt { break } }; x += dx; y += dy; n += 1 }; return last }
  let mid = w.y + w.h / 2, d = max(1, Int(1.5 * pt)), cols = [w.x - d, w.x + w.w + d - 1].filter { $0 >= 0 && $0 < W }, over = stride(from: max(0, w.x), to: min(W, w.x + w.w), by: max(1, Int(pt)))
  // Beside the word a round end may already bend; above and below its letters it does not.
  let top = min(cols.map { mid - run($0, mid, 0, -1, 0.7) }.min() ?? w.y, over.map { at($0, max(0, w.y)).far(c) <= near ? w.y - run($0, max(0, w.y), 0, -1, 0.7) : w.y + w.h }.min()!)
  let low = min(H - 1, w.y + w.h), bottom = max(cols.map { mid + run($0, mid, 0, 1, 0.7) }.max() ?? w.y, over.map { at($0, low).far(c) <= near ? low + run($0, low, 0, 1, 0.7) : w.y }.max()!)
  let ph = bottom - top + 1, band = max(2, ph * 3 / 10);
  // Sideways a column belongs to the plate when some of it, round half the height, has the colour: true above an icon, not in the gap between two chips.
  func on(_ x: Int) -> Bool { var n = 0; for y in max(0, mid - band)...min(H - 1, mid + band) where at(x, y).far(c) <= near { n += 1; if n * 12 > band * 2 || n > 5 { return true } }; return false }
  func side(_ from: Int, _ dx: Int) -> Int { var x = from, last = from, gap = 0; while x >= 0 && x < W { if on(x) { last = x; gap = 0 } else { gap += 1; if Double(gap) > 0.7 * pt { break } }; x += dx }; return last }
  let left = side(max(0, w.x - d), -1), right = side(min(W - 1, w.x + w.w + d - 1), 1), pw = right - left + 1; if Double(ph) > 96 * pt || Double(ph) < 0.7 * Double(w.h) || pw < w.w || (left <= 1 && right >= W - 2) { return nil }
  // The corner: just under the top edge the colour starts later than at half the height. On a circle of radius r, d below the top, it starts r - √(2rd - d²) later.
  func start(_ y: Int) -> Int { var x = left; while x < left + pw / 2 && at(x, y).far(c) > near * 2 { x += 1 }; return x - left }
  let half = ph / 2; var fits: [Double] = []; for k in [1, 2, 3, 5, 8, 12] where k < half { let s = Double(start(top + k)), e = Double(k) + 0.5; if s > 0.5 { fits.append(s + e + (2 * s * e).squareRoot()) } }
  let r = min(fits.isEmpty ? 0 : fits.sorted()[fits.count / 2], Double(ph) / 2), outside = at(min(W - 1, left + pw / 2), max(0, top - Int(2 * pt))); if outside.far(c) <= near { return nil }
  return ["words": w.t, "fill": c.hex, "on": outside.hex, "x": p(Double(left)), "y": p(Double(top)), "w": p(Double(pw)), "h": p(Double(ph)), "radius": p(r), "round": r >= Double(ph) / 2 - 1.2 * pt] }

/// The colour of the letters: what lies farthest from the ground inside the box and is not a single pixel.
func ink(_ w: Word, _ g: Px) -> String? { var n: [String: (Int, Px)] = [:]; for y in stride(from: max(0, w.y), to: min(H, w.y + w.h), by: 1) { for x in stride(from: max(0, w.x), to: min(W, w.x + w.w), by: 1) { let c = at(x, y); if c.far(g) > 40 { let k = "\(c.r / 6),\(c.g / 6),\(c.b / 6)"; n[k] = ((n[k]?.0 ?? 0) + 1, n[k]?.1 ?? c) } } }; return n.values.max(by: { $0.0 < $1.0 })?.1.hex }
var share: [String: Int] = [:]; for y in stride(from: 0, to: H, by: 3) { for x in stride(from: 0, to: W, by: 3) { share[at(x, y).hex, default: 0] += 1 } }
var plates: [[String: Any]] = [], list: [[String: Any]] = []
for w in words { var o: [String: Any] = ["t": w.t, "x": p(Double(w.x)), "y": p(Double(w.y)), "w": p(Double(w.w)), "h": p(Double(w.h))]; if let g = ground(w) { o["on"] = g.hex; if let i = ink(w, g) { o["ink"] = i }; if let q = plate(w, g) { plates.append(q) } }; list.append(o) }
let total = share.values.reduce(0, +), top = share.sorted { $0.value > $1.value }.prefix(24).map { ["hex": $0.key, "share": (Double($0.value) / Double(total) * 1000).rounded() / 10] as [String: Any] }
let out: [String: Any] = ["picture": ["w": W, "h": H, "scale": pt, "lossy": jpeg], "words": list, "plates": plates, "colours": top]
print(String(data: try JSONSerialization.data(withJSONObject: out, options: [.sortedKeys]), encoding: .utf8)!)
