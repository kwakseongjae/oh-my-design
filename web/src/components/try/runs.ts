/**
 * What was sent to an agent, word for word, and which agent answered on which day. The picture beside a sentence
 * (public/try) is what came back; a sentence is never edited without a new run. Two are not plain captures: the slides are
 * set in Pretendard, because the deck names Malgun Gothic, and the app screen is cut below Muse's own top bar.
 */
import type { AgentId } from "@/data/agent-marks";
import data from "@/data/try-runs.json";

export interface Run { id: string; sentence: string; agent: AgentId; on: string }
/** One request, sent once for each company: only the name at its start differs. `ground`: the colour its picture stands on. */
export interface Shop extends Run { name: string; ground: string }

export const SHOPS = data.shops as readonly Shop[];
const OTHERS = data.others as readonly Run[];

export function runOf(id: string): Run {
  const run = [...SHOPS, ...OTHERS].find((r) => r.id === id);
  if (!run) throw new Error(`no run called ${id}`);
  return run;
}
/** The first screen of a result, 390 by 844 at twice the size, and a small one for the row of names. */
export const pictureOf = (id: string, small = false) => `/try/${id}${small ? "-small" : ""}.webp`;
