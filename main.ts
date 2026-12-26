import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// A 3pm text from the empty mug. Scoring rewards text-message voice
// (lowercase, direct), the 3pm timestamp, emptiness stated plainly, and a
// refill plea with a consequence attached.
const LIMIT = 160;

interface Candidate { line: string; textVoice: number; plea: number }

const candidates: Candidate[] = [
  { line: "hey. it's 3pm, i'm empty, and you're running on vibes. refill me before we both start making decisions we regret.", textVoice: 5, plea: 5 },
  { line: "3pm check-in: i am empty, you are staring at the screen like it owes you money. coffee. now. please.", textVoice: 5, plea: 4 },
  { line: "you have picked me up four times hoping i refilled myself. i did not. it's 3pm. do the thing.", textVoice: 5, plea: 4 },
  { line: "dear human, at 3pm an empty mug is just a ceramic reminder of your choices. fix it.", textVoice: 3, plea: 4 },
  { line: "i'm empty, it's 3pm, and your last good idea was at 9am. connect the dots.", textVoice: 4, plea: 5 },
];

function score(c: Candidate): number {
  if (c.line.length > LIMIT || !/^[\x20-\x7e]+$/.test(c.line)) return -1000;
  const text = c.line.toLowerCase();
  let s = c.textVoice * 10 + c.plea * 10;
  if (text.includes("3pm")) s += 6;
  if (text.includes("empty")) s += 5;
  if (c.line === text) s += 4;                    // true texting lowercase
  if (c.line.length >= 90 && c.line.length <= 140) s += 4;
  return s;
}

// Stable sort keeps pool order on ties, so the pick is deterministic.
const winner = [...candidates].sort((a, b) => score(b) - score(a))[0].line;
if (winner.length > LIMIT) throw new Error("winner breaks the gate");

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, winner, "utf8");
const readBack = readFileSync(outPath, "utf8");
if (readBack !== winner) throw new Error("read-back mismatch");
console.log(`${readBack.length} chars: ${readBack}`);
