import { describe, expect, it } from "vitest";
import { createMulberry32 } from "../../../src/core/rng";
import {
  findOneMatchingMove,
  generateOpeningBoard,
  hasMatch,
} from "../../../src/core/board";

describe("generateOpeningBoard", () => {
  it("never opens with a match across 30 seeds", () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const { board } = generateOpeningBoard(createMulberry32(seed));
      expect(hasMatch(board), `seed ${seed} opened with a match`).toBe(false);
    }
  });

  it("prefers an opening with at least one legal move", () => {
    for (let seed = 1; seed <= 30; seed += 1) {
      const { board, hasLegalMove } = generateOpeningBoard(
        createMulberry32(seed),
      );
      const move = findOneMatchingMove(board);
      expect(Boolean(move)).toBe(hasLegalMove);
    }
  });
});
