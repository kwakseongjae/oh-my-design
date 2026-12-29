/** Puts a drawing in the middle when its file keeps an empty side (lib/logo-picture.server.ts `shift`); the file is not touched. */
export const centred = (shift: number | undefined) => (shift ? { translate: `${(-100 * shift).toFixed(1)}% 0` } : undefined);
