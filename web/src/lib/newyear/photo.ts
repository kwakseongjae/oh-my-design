/** The visitor's photo, on their own device: opened, made small, and for 배민 turned into dots. */
import { newCanvas, type Picture } from "./draw";
import { WIDTH } from "./poster";
import { within } from "./within";

/** What leaves the device is at most this long. */
export const SENT_SIDE = 1536;
/** The server turns away a photo whose short side is under this once it is 1024 long. */
const SMALLEST = 256;
/** What a phone can open: a 108 megapixel photo, and a file of its size. A browser unpacks no more of it than it needs. */
const MOST_BYTES = 60 * 1024 * 1024, MOST_PIXELS = 120_000_000;
/** libheif unpacks all of it, twice, at four bytes a pixel. An iPhone takes 24 megapixels unless it is told otherwise. */
const MOST_HEIF_PIXELS = 30_000_000;
/** It unpacks in one go, and when that throws it tells nobody. */
const HEIF_MS = 20_000;

export type PhotoFault = "not_picture" | "too_small" | "too_large";
export class PhotoError extends Error {
  constructor(readonly fault: PhotoFault) { super(`newyear: ${fault}`); }
}

export interface Photo {
  canvas: HTMLCanvasElement;
  /** Drawn again, so nothing the camera wrote beside the picture is in it: no place, no time. */
  jpeg: Blob;
}

export const jpegOf = (canvas: HTMLCanvasElement, quality: number): Promise<Blob> =>
  new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new PhotoError("not_picture"))), "image/jpeg", quality));

type Opened = { source: CanvasImageSource; width: number; height: number; done: () => void };

/** A picture that has said neither yes nor no by then will not. */
const OPEN_MS = 20_000;
/** As the browser opens it, upright. */
async function open(file: Blob): Promise<Opened> {
  const url = URL.createObjectURL(file), image = new Image(), done = () => URL.revokeObjectURL(url);
  try {
    await within(OPEN_MS, new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = () => reject(new PhotoError("not_picture"));
      image.src = url;
    }));
  } catch (error) {
    done();
    throw error;
  }
  return { source: image, width: image.naturalWidth, height: image.naturalHeight, done };
}

const HEIF = /^....ftyp(heic|heix|hevc|hevx|heim|heis|mif1|msf1)/;
interface HeifImage { get_width(): number; get_height(): number; display(into: ImageData, done: (filled: ImageData | null) => void): void; free(): void }
type Heif = { HeifDecoder: new () => { decoder: unknown; decode(bytes: Uint8Array): HeifImage[] }; heif_context_free(context: unknown): void };
type Libheif = (options: { wasmBinary: ArrayBuffer }) => Heif;

const HEIF_AT = "/vendor/libheif/libheif";
let heif: Promise<Heif> | undefined;
/** libheif 1.23 (LGPL 3, unchanged, public/vendor/libheif), fetched only for an iPhone photo in a browser that cannot open one. */
function loadHeif(): Promise<Heif> {
  const script = async () => {
    const element = document.createElement("script");
    element.src = `${HEIF_AT}.js`;
    await new Promise((resolve, reject) => {
      element.onload = resolve;
      element.onerror = () => { element.remove(); reject(new Error("newyear: no libheif")); };
      document.head.append(element);
    });
  };
  const bytes = async () => {
    const response = await fetch(`${HEIF_AT}.wasm`);
    if (!response.ok) throw new Error("newyear: no libheif");
    return response.arrayBuffer();
  };
  heif ??= Promise.all([bytes(), script()]).then(([wasmBinary]) => (window as unknown as { libheif: Libheif }).libheif({ wasmBinary }));
  heif.catch(() => { heif = undefined; });
  return heif;
}

/** Every so many pixels become one, before a canvas has to hold them all. */
function smaller({ data, width, height }: ImageData, by: number): ImageData {
  const w = Math.floor(width / by), h = Math.floor(height / by), out = new ImageData(w, h), share = 1 / (by * by);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const to = (y * w + x) * 4;
    for (let channel = 0; channel < 4; channel++) {
      let sum = 0;
      for (let dy = 0; dy < by; dy++) for (let dx = 0; dx < by; dx++) sum += data[((y * by + dy) * width + x * by + dx) * 4 + channel];
      out.data[to + channel] = sum * share;
    }
  }
  return out;
}

async function openHeif(file: Blob): Promise<Opened> {
  const heif = await loadHeif(), decoder = new heif.HeifDecoder();
  let images: HeifImage[] = [];
  try {
    images = decoder.decode(new Uint8Array(await file.arrayBuffer()));
    const [image] = images;
    if (!image) throw new PhotoError("not_picture");
    // Known before anything is unpacked.
    const width = image.get_width(), height = image.get_height();
    if (width * height > MOST_HEIF_PIXELS) throw new PhotoError("too_large");
    let pixels = new ImageData(width, height);
    await within(HEIF_MS, new Promise<void>((resolve, reject) => image.display(pixels, (filled) => (filled ? resolve() : reject(new PhotoError("not_picture"))))));
    const by = Math.floor(Math.max(width, height) / SENT_SIDE);
    if (by > 1) pixels = smaller(pixels, by);
    const [canvas, context] = newCanvas(pixels.width, pixels.height);
    context.putImageData(pixels, 0, 0);
    return { source: canvas, width: canvas.width, height: canvas.height, done: () => { canvas.width = canvas.height = 0; } };
  } finally {
    // It gives nothing back by itself, and the next photo would be opened beside this one.
    for (const image of images) image.free();
    if (decoder.decoder) heif.heif_context_free(decoder.decoder);
  }
}

export async function readPhoto(file: Blob): Promise<Photo> {
  if (file.size > MOST_BYTES) throw new PhotoError("too_large");
  const opened = await open(file).catch(async (error) => {
    const start = String.fromCharCode(...new Uint8Array(await file.slice(0, 12).arrayBuffer()));
    if (!HEIF.test(start)) throw error;
    return openHeif(file);
  });
  try {
    // An image that has loaded knows its size; the browser unpacks it when it is drawn.
    const { source, width, height } = opened, long = Math.max(width, height);
    if (width * height > MOST_PIXELS) throw new PhotoError("too_large");
    if (!long || (Math.min(width, height) * Math.min(1, 1024 / long)) < SMALLEST) throw new PhotoError("too_small");
    const scale = Math.min(1, SENT_SIDE / long), [canvas, context] = newCanvas(Math.round(width * scale), Math.round(height * scale));
    // What is see-through becomes white, not black.
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = "high";
    context.drawImage(source, 0, 0, canvas.width, canvas.height);
    return { canvas, jpeg: await jpegOf(canvas, 0.88) };
  } finally {
    opened.done();
  }
}

/** The server's answer, unpacked. It can be tried again with the same answer. */
export async function pictureFrom(answered: Blob): Promise<Picture> {
  const { source, width, height, done } = await open(answered);
  try {
    const [canvas, context] = newCanvas(width, height);
    context.drawImage(source, 0, 0);
    return canvas;
  } finally {
    done();
  }
}

/** Half a period of the dots, in the poster's own pixels. */
const DOTS = { height: 790, period: 7.5, scale: 2, ink: [20, 24, 24] };

/** The photo as dots of one ink on nothing, for the lower part of the 배민 poster. */
export function halftone({ canvas: photo }: Photo): Picture {
  const { height, period, scale, ink } = DOTS, w = WIDTH * scale, h = height * scale, [canvas, context] = newCanvas(w, h);
  const fit = Math.max(w / photo.width, h / photo.height);
  context.imageSmoothingQuality = "high";
  // Faces are in the upper part of a photo that is taller than its place.
  context.drawImage(photo, (w - photo.width * fit) / 2, (h - photo.height * fit) * 0.12, photo.width * fit, photo.height * fit);
  const pixels = context.getImageData(0, 0, w, h), { data } = pixels, turn = (Math.PI * 2) / (period * scale) * Math.SQRT1_2;
  // The two waves run at 45 degrees, so each is looked up by x + y or by how far x is from y.
  const wave = new Float32Array(w + h);
  for (let i = 0; i < wave.length; i++) wave[i] = Math.cos(i * turn) / 4;
  // How much ink a grey takes against the wave, in steps finer than the eye.
  const grey = new Float32Array(256);
  for (let i = 0; i < 256; i++) grey[i] = 1 - Math.min(1, Math.max(0, (i / 255 - 0.08) / 0.8)) ** 0.86;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const at = (y * w + x) * 4, light = (data[at] * 77 + data[at + 1] * 151 + data[at + 2] * 28) >> 8;
      const cover = 1 / (1 + Math.exp(-(grey[light] - (wave[x + y] + wave[Math.abs(x - y)] + 0.5)) * 13));
      [data[at], data[at + 1], data[at + 2]] = ink;
      data[at + 3] = cover * 255;
    }
  }
  context.putImageData(pixels, 0, 0);
  return canvas;
}
