"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MERGE_TIERS } from "@/lib/vicdanYolu";
import type { MiniGameCompletePayload } from "./BoykotSecGame";
import styles from "./Games.module.css";

type Dir = "up" | "down" | "left" | "right";
type Grid = number[][];

const TILE_COLORS: Record<number, string> = {
  2: "#1d4d43",
  4: "#166556",
  8: "#0d9488",
  16: "#0f766e",
  32: "#2f855a",
  64: "#65a30d",
  128: "#b48a34",
  256: "#c5a059",
  512: "#d97706",
  1024: "#b45309",
  2048: "#9f1239",
};

function spawnTile(grid: Grid): Grid {
  const next = grid.map((r) => [...r]);
  const empty: Array<[number, number]> = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (next[r][c] === 0) empty.push([r, c]);
    }
  }
  if (!empty.length) return next;
  const [rr, cc] = empty[Math.floor(Math.random() * empty.length)];
  next[rr][cc] = Math.random() < 0.85 ? 2 : 4;
  return next;
}

function initGrid(): Grid {
  const base: Grid = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  return spawnTile(spawnTile(base));
}

function slideLine(line: number[]): { row: number[]; gained: number; moved: boolean } {
  const nonZero = line.filter((v) => v !== 0);
  const merged: number[] = [];
  let gained = 0;
  for (let i = 0; i < nonZero.length; i++) {
    if (nonZero[i] === nonZero[i + 1]) {
      const val = nonZero[i] * 2;
      merged.push(val);
      gained += val;
      i++;
    } else {
      merged.push(nonZero[i]);
    }
  }
  while (merged.length < 4) merged.push(0);
  const moved = merged.some((v, idx) => v !== line[idx]);
  return { row: merged, gained, moved };
}

function moveGrid(grid: Grid, dir: Dir): { next: Grid; gained: number; moved: boolean } {
  let gained = 0;
  let moved = false;
  const out: Grid = Array.from({ length: 4 }, () => [0, 0, 0, 0]);

  for (let i = 0; i < 4; i++) {
    const line: number[] = [];
    for (let j = 0; j < 4; j++) {
      if (dir === "left") line.push(grid[i][j]);
      else if (dir === "right") line.push(grid[i][3 - j]);
      else if (dir === "up") line.push(grid[j][i]);
      else line.push(grid[3 - j][i]);
    }
    const res = slideLine(line);
    gained += res.gained;
    if (res.moved) moved = true;

    for (let j = 0; j < 4; j++) {
      if (dir === "left") out[i][j] = res.row[j];
      else if (dir === "right") out[i][3 - j] = res.row[j];
      else if (dir === "up") out[j][i] = res.row[j];
      else out[3 - j][i] = res.row[j];
    }
  }
  return { next: moved ? spawnTile(out) : out, gained, moved };
}

function canMove(grid: Grid): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (grid[r][c] === 0) return true;
      if (c < 3 && grid[r][c] === grid[r][c + 1]) return true;
      if (r < 3 && grid[r][c] === grid[r + 1][c]) return true;
    }
  }
  return false;
}

export default function BirlestirmeGame({
  onComplete,
}: {
  onComplete: (payload: MiniGameCompletePayload) => void;
}) {
  const [grid, setGrid] = useState<Grid>(() => initGrid());
  const [score, setScore] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const maxTile = Math.max(...grid.flat());
  const stuck = !canMove(grid);

  const applyMove = useCallback((dir: Dir) => {
    setGrid((prev) => {
      const { next, gained, moved } = moveGrid(prev, dir);
      if (moved && gained > 0) setScore((s) => s + gained);
      return moved ? next : prev;
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, Dir> = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
        w: "up",
        s: "down",
        a: "left",
        d: "right",
      };
      const dir = map[e.key];
      if (!dir) return;
      e.preventDefault();
      applyMove(dir);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [applyMove]);

  const claimReward = () => {
    const rpEarned = maxTile >= 128 ? 60 : maxTile >= 64 ? 50 : 35;
    onComplete({
      rpEarned,
      summary: `En yüksek aşama: ${MERGE_TIERS[maxTile] ?? maxTile} (${score} skor).`,
      preferredCardId: "p-sumud",
    });
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.hud}>
        <span>En Yüksek: {MERGE_TIERS[maxTile] ?? maxTile}</span>
        <span className={styles.hudPill}>Skor: {score}</span>
      </div>

      <div
        className={styles.board2048}
        onTouchStart={(e) => {
          const t = e.touches[0];
          touchStart.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStart.current) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - touchStart.current.x;
          const dy = t.clientY - touchStart.current.y;
          touchStart.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) applyMove(dx > 0 ? "right" : "left");
          else applyMove(dy > 0 ? "down" : "up");
        }}
      >
        {grid.flat().map((val, idx) => (
          <div
            key={idx}
            className={styles.cell2048}
            style={val ? { background: TILE_COLORS[val] ?? "#9f1239" } : undefined}
          >
            {val > 0 && (
              <>
                <strong>{val}</strong>
                <span>{MERGE_TIERS[val] ?? ""}</span>
              </>
            )}
          </div>
        ))}
      </div>

      <div className={styles.padControls} aria-label="Yön kontrolleri">
        <div />
        <button type="button" className={styles.padBtn} onClick={() => applyMove("up")} aria-label="Yukarı">
          ↑
        </button>
        <div />
        <button type="button" className={styles.padBtn} onClick={() => applyMove("left")} aria-label="Sola">
          ←
        </button>
        <button type="button" className={styles.padBtn} onClick={() => applyMove("down")} aria-label="Aşağı">
          ↓
        </button>
        <button type="button" className={styles.padBtn} onClick={() => applyMove("right")} aria-label="Sağa">
          →
        </button>
      </div>

      <div className={styles.actionRow}>
        <button
          type="button"
          className={styles.secondaryBtn}
          onClick={() => {
            setGrid(initGrid());
            setScore(0);
          }}
        >
          Sıfırla
        </button>
        <button
          type="button"
          className={styles.primaryBtn}
          disabled={!stuck && maxTile < 32}
          onClick={claimReward}
        >
          {stuck ? "Turu Tamamla & RP Al" : maxTile >= 32 ? "RP Al & Bitir" : "Zeytin (32) hedefine ulaş"}
        </button>
      </div>
    </div>
  );
}
