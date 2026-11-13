import { describe, expect, it } from "vitest";
import { createMulberry32 } from "../../../src/core/rng";
import {
  applyDragPath,
  findOneMatchingMove,
  generateOpeningBoard,
  hasMatch,
  resolveBoard,
  swapOrbs,
} from "../../../src/core/board";

describe("30-seed simulation", () => {
  it("plays one forced matching swap per seed with replay equality", () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const opening = generateOpeningBoard(createMulberry32(`open-${seed}`));
      expect(hasMatch(opening.board)).toBe(false);
      const move = findOneMatchingMove(opening.board);
      expect(move, `seed ${seed} had no legal move`).not.toBeNull();
      if (!move) {
        continue;
      }
      const afterSwap = swapOrbs(opening.board, move.a, move.b);
      expect(hasMatch(afterSwap)).toBe(true);
      const resolvedA = resolveBoard(
        afterSwap,
        createMulberry32(`resolve-${seed}`),
        String(seed),
      );
      const resolvedB = resolveBoard(
        afterSwap,
        createMulberry32(`resolve-${seed}`),
        String(seed),
      );
      expect(resolvedA.board.cells).toEqual(resolvedB.board.cells);
      expect(resolvedA.totalCombo).toBe(resolvedB.totalCombo);
      expect(hasMatch(resolvedA.board)).toBe(false);
      expect(resolvedA.totalCombo).toBeGreaterThanOrEqual(1);

      const viaPath = applyDragPath(opening.board, [move.a, move.b]);
      expect(viaPath.cells).toEqual(afterSwap.cells);
    }
  });
});
