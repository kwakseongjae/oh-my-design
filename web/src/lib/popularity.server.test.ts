import { beforeEach, expect, it, vi } from "vitest";

const read = vi.hoisted(() => ({ installs: vi.fn(), views: vi.fn(), kept: [] as unknown[] }));
vi.mock("next/cache", () => ({
  unstable_cache: (fn: () => Promise<unknown>) => async () => {
    const value = await fn();
    read.kept.push(value);
    return value;
  },
}));
vi.mock("./install-counts.server", () => ({ fetchInstallCounts: read.installs }));
vi.mock("./view-counts.server", () => ({ fetchViewCounts: read.views }));

beforeEach(() => {
  vi.resetModules();
  read.kept.length = 0;
  read.installs.mockReset();
  read.views.mockReset();
});

it("loses only the count that could not be read, and asks once for all the pages", async () => {
  read.installs.mockRejectedValue(new Error("KV timeout"));
  read.views.mockResolvedValue({ toss: 7 });
  const { getPopularity } = await import("./popularity.server");
  const pages = await Promise.all([getPopularity(), getPopularity()]);
  expect(pages).toEqual([{ installs: {}, views: { toss: 7 } }, { installs: {}, views: { toss: 7 } }]);
  expect(await getPopularity()).toBe(pages[0]);
  expect(read.installs).toHaveBeenCalledTimes(1);
});

it("does not keep an empty answer, which would outlive the missing credentials that caused it", async () => {
  read.installs.mockResolvedValue({});
  read.views.mockResolvedValue({ toss: 7 });
  const { getPopularity } = await import("./popularity.server");
  expect(await getPopularity()).toEqual({ installs: {}, views: { toss: 7 } });
  expect(read.kept).toEqual([{ toss: 7 }]);
});
