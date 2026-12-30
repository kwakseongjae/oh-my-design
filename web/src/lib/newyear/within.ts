/** The same promise, but it rejects when nothing has come of it by then. */
export function within<T>(ms: number, promise: Promise<T>): Promise<T> {
  let late: ReturnType<typeof setTimeout>;
  return Promise.race([promise, new Promise<never>((_, reject) => { late = setTimeout(() => reject(new Error("newyear: late")), ms); })]).finally(() => clearTimeout(late));
}
