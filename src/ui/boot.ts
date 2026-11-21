const boot = () => document.getElementById("boot");
const bar = () => document.getElementById("boot-bar");
const label = () => document.getElementById("boot-label");
const track = () => boot()?.querySelector<HTMLElement>("[role='progressbar']");

export function setBootProgress(percent: number, text: string): void {
  const value = Math.max(0, Math.min(100, Math.round(percent)));
  if (bar()) bar()!.style.width = `${value}%`;
  if (track()) track()!.setAttribute("aria-valuenow", String(value));
  if (label()) label()!.textContent = text;
}

export function showBoot(text: string, percent = 35): void {
  boot()?.removeAttribute("hidden");
  setBootProgress(percent, text);
}

export function hideBoot(): void {
  boot()?.setAttribute("hidden", "");
}
