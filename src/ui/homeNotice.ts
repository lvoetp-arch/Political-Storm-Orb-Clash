import { HOME_NOTICE, HOME_NOTICE_STORAGE_KEY } from '../content/homeNotice';
import type { TeamStorage } from '../core/team/selection';

function seen(storage: TeamStorage | undefined): boolean {
  try { return storage?.getItem(HOME_NOTICE_STORAGE_KEY) === '1'; } catch { return false; }
}
function markSeen(storage: TeamStorage | undefined): void {
  try { storage?.setItem(HOME_NOTICE_STORAGE_KEY, '1'); } catch { /* Play stays available. */ }
}

export function mountHomeNotice(shell: HTMLElement, storage: TeamStorage | undefined): {
  requestStart(proceed: () => void): void;
} {
  const dialog = document.createElement('dialog');
  dialog.className = 'home-notice';
  dialog.setAttribute('aria-labelledby', 'home-notice-title');
  dialog.innerHTML = `
    <header>
      <p class="eyebrow">${HOME_NOTICE.kicker}</p>
      <h2 id="home-notice-title">${HOME_NOTICE.title}</h2>
    </header>
    <div class="home-notice-body">
      ${HOME_NOTICE.sections.map(section => `
        <section>
          <h3>${section.heading}</h3>
          ${section.paragraphs.map(paragraph => `<p>${paragraph}</p>`).join('')}
        </section>
      `).join('')}
      <section>
        <h3>${HOME_NOTICE.contactHeading}</h3>
        <p>信箱：<a href="mailto:${HOME_NOTICE.email}">${HOME_NOTICE.email}</a></p>
      </section>
      ${HOME_NOTICE.closing.map(line => `<p class="home-notice-close-line">${line}</p>`).join('')}
    </div>
    <footer>
      <button type="button" data-close-notice>我知道了</button>
    </footer>`;
  shell.append(dialog);

  let pendingStart: (() => void) | undefined;
  const hide = () => { if (dialog.open) dialog.close(); };
  const accept = () => {
    markSeen(storage);
    hide();
    const proceed = pendingStart;
    pendingStart = undefined;
    proceed?.();
  };
  const abort = () => {
    pendingStart = undefined;
    hide();
  };

  dialog.querySelector('[data-close-notice]')!.addEventListener('click', accept);
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    abort();
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) accept();
  });

  const credit = shell.querySelector<HTMLButtonElement>('.home-credit');
  credit?.addEventListener('click', () => {
    pendingStart = undefined;
    if (!dialog.open) dialog.showModal();
  });

  return {
    requestStart(proceed) {
      if (seen(storage)) {
        proceed();
        return;
      }
      pendingStart = proceed;
      if (!dialog.open) dialog.showModal();
    },
  };
}
