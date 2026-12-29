import { createSeededRng } from "./adaptiveDeckEngine";
import {
  VICDAN_ESTIMATE_BANK,
  VICDAN_MCQ_BANK,
  type EstimateQuestion,
  type McqQuestion,
  type TerritoryId,
} from "./vicdanQuestionBank";

export type MapOwner = "none" | "me" | "opp";
export type MapDuelPhase = "lobby" | "opening" | "pick_starter" | "expansion" | "citadel" | "finished";

export type MapDuelNode = {
  id: TerritoryId;
  name: string;
  regionLabel: "Filistin" | "Doğu Türkistan";
  x: number;
  y: number;
  neighbors: TerritoryId[];
  isCitadel?: boolean;
  basePoints: number;
};

export const MAP_DUEL_TOTAL_EXPANSION_TURNS = 4;

/**
 * 1v1 Harita Düellosu için 9 stratejik şehirden oluşan paylaşımlı harita:
 * Sol kanat (4 Filistin) — Merkez Kale (♛ Kudüs, 450 puan) — Sağ kanat (4 Doğu Türkistan)
 */
export const MAP_DUEL_NODES: MapDuelNode[] = [
  {
    id: "ps-akka",
    name: "Akka",
    regionLabel: "Filistin",
    x: 68,
    y: 58,
    neighbors: ["ps-yafa", "ps-nablus"],
    basePoints: 200,
  },
  {
    id: "ps-nablus",
    name: "Nablus",
    regionLabel: "Filistin",
    x: 146,
    y: 72,
    neighbors: ["ps-akka", "ps-yafa", "ps-kudus"],
    basePoints: 200,
  },
  {
    id: "ps-yafa",
    name: "Yafa",
    regionLabel: "Filistin",
    x: 62,
    y: 162,
    neighbors: ["ps-akka", "ps-nablus", "ps-gazze", "ps-kudus"],
    basePoints: 200,
  },
  {
    id: "ps-gazze",
    name: "Gazze",
    regionLabel: "Filistin",
    x: 130,
    y: 222,
    neighbors: ["ps-yafa", "ps-kudus", "dt-hotan"],
    basePoints: 200,
  },
  {
    id: "ps-kudus",
    name: "Kudüs",
    regionLabel: "Filistin",
    x: 212,
    y: 136,
    neighbors: ["ps-nablus", "ps-yafa", "ps-gazze", "dt-kasgar", "dt-urumci", "dt-hotan"],
    isCitadel: true,
    basePoints: 450,
  },
  {
    id: "dt-urumci",
    name: "Urumçi",
    regionLabel: "Doğu Türkistan",
    x: 294,
    y: 66,
    neighbors: ["ps-kudus", "dt-turfan", "dt-kasgar"],
    basePoints: 200,
  },
  {
    id: "dt-turfan",
    name: "Turfan",
    regionLabel: "Doğu Türkistan",
    x: 364,
    y: 112,
    neighbors: ["dt-urumci", "dt-kasgar", "dt-hotan"],
    basePoints: 200,
  },
  {
    id: "dt-kasgar",
    name: "Kaşgar",
    regionLabel: "Doğu Türkistan",
    x: 282,
    y: 160,
    neighbors: ["ps-kudus", "dt-urumci", "dt-turfan", "dt-hotan"],
    basePoints: 200,
  },
  {
    id: "dt-hotan",
    name: "Hotan",
    regionLabel: "Doğu Türkistan",
    x: 336,
    y: 222,
    neighbors: ["ps-gazze", "ps-kudus", "dt-kasgar", "dt-turfan"],
    basePoints: 200,
  },
];

export function createInitialMapBoard(): Record<TerritoryId, MapOwner> {
  const board = {} as Record<TerritoryId, MapOwner>;
  for (const node of MAP_DUEL_NODES) {
    board[node.id] = "none";
  }
  return board;
}

export function pickMapDuelEstimate(seed: number, excludeIds: string[] = []): EstimateQuestion {
  const excluded = new Set(excludeIds);
  const pool = VICDAN_ESTIMATE_BANK.filter((q) => !excluded.has(q.id));
  const active = pool.length > 0 ? pool : VICDAN_ESTIMATE_BANK;
  const rng = createSeededRng(seed);
  return active[Math.floor(rng() * active.length)];
}

export function pickMapDuelTerritoryMcq(
  territoryId: TerritoryId,
  seed: number,
  excludeIds: string[] = [],
): McqQuestion {
  const excluded = new Set(excludeIds);
  const direct = VICDAN_MCQ_BANK.filter(
    (q) => q.territoryId === territoryId && !excluded.has(q.id),
  );
  if (direct.length > 0) {
    const rng = createSeededRng(seed);
    return direct[Math.floor(rng() * direct.length)];
  }
  const node = MAP_DUEL_NODES.find((n) => n.id === territoryId);
  const targetGeo = node?.regionLabel === "Doğu Türkistan" ? "dogu_turkistan" : "filistin";
  const sameGeo = VICDAN_MCQ_BANK.filter(
    (q) => q.geography === targetGeo && !excluded.has(q.id),
  );
  const fallback = sameGeo.length > 0 ? sameGeo : VICDAN_MCQ_BANK;
  const rng = createSeededRng(seed ^ 0x3a1f);
  return fallback[Math.floor(rng() * fallback.length)];
}

export function resolveClosestEstimate(
  myGuess: number,
  oppGuess: number,
  correctValue: number,
): { winner: "me" | "opp" | "draw"; myDiff: number; oppDiff: number } {
  const myDiff = Math.abs(myGuess - correctValue);
  const oppDiff = Math.abs(oppGuess - correctValue);
  if (myDiff < oppDiff) return { winner: "me", myDiff, oppDiff };
  if (oppDiff < myDiff) return { winner: "opp", myDiff, oppDiff };
  return { winner: "draw", myDiff, oppDiff };
}

export function resolveBorderClash(params: {
  targetOwner: MapOwner;
  myCorrect: boolean;
  oppCorrect: boolean;
}): {
  newOwner: MapOwner;
  needsTieBreaker: boolean;
  myBonus: number;
  oppBonus: number;
} {
  if (params.targetOwner === "none") {
    return {
      newOwner: params.myCorrect ? "me" : "none",
      needsTieBreaker: false,
      myBonus: params.myCorrect ? 50 : 0,
      oppBonus: 0,
    };
  }
  // Rakibin şehrine meydan okuma (Sınır Çatışması!)
  if (params.myCorrect && !params.oppCorrect) {
    return { newOwner: "me", needsTieBreaker: false, myBonus: 150, oppBonus: 0 };
  }
  if (!params.myCorrect) {
    return {
      newOwner: "opp",
      needsTieBreaker: false,
      myBonus: 0,
      oppBonus: params.oppCorrect ? 80 : 0,
    };
  }
  // İki taraf da doğru bildi -> Bil & Fethet Yaklaşık Tahmin Tie-Breaker!
  return { newOwner: "opp", needsTieBreaker: true, myBonus: 0, oppBonus: 0 };
}

export function calculateMapDuelTotals(
  board: Record<TerritoryId, MapOwner>,
  myBonus = 0,
  oppBonus = 0,
) {
  let myCities = 0;
  let oppCities = 0;
  let myPoints = myBonus;
  let oppPoints = oppBonus;

  for (const node of MAP_DUEL_NODES) {
    const owner = board[node.id];
    if (owner === "me") {
      myCities++;
      myPoints += node.basePoints;
    } else if (owner === "opp") {
      oppCities++;
      oppPoints += node.basePoints;
    }
  }

  const outcome = myPoints > oppPoints ? "win" : myPoints < oppPoints ? "loss" : "draw";
  const rpEarned = outcome === "win" ? 85 : outcome === "draw" ? 60 : 40;
  return { myCities, oppCities, myPoints, oppPoints, outcome, rpEarned };
}

export function simulateGhostEstimateGuess(
  q: EstimateQuestion,
  accuracy: number,
  seed: number,
): number {
  const rng = createSeededRng(seed);
  const spread =
    (1.15 - accuracy) *
    Math.max(q.toleranceAbs * 2.2, (q.maxRange - q.minRange) * 0.14);
  const offset = Math.round((rng() * 2 - 1) * spread);
  return Math.max(q.minRange, Math.min(q.maxRange, q.correctValue + offset));
}
