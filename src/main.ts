import { mountBoardView } from "./ui/boardView";

const host = document.getElementById("game");
if (!host) {
  throw new Error("#game missing");
}
mountBoardView(host);
