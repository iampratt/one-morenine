// Runs in the page before the first paint: old links, theme and layout size.
function beforePaint() {
  const root = document.documentElement;
  const read = (key) => { try { return JSON.parse(localStorage.getItem(`sdt:${key}`)); } catch { return null; } };
  const old = /^#\/([\w-]+(?:\/[\w-]+){0,2})\/?$/.exec(location.hash);
  if (old) location.replace(`/${old[1]}`);
  // The choice of the reader wins over the theme of the system.
  if ((read('theme') || (matchMedia('(prefers-color-scheme: dark)').matches && 'dark')) === 'dark') root.dataset.theme = 'dark';
  window.setLayout = () => {
    const w = innerWidth, h = innerHeight, zoom = Math.min(1.2, w / 1440, h / 860);
    root.dataset.layout = w >= 1200 && h >= 560 ? 'desktop' : w >= 960 && h >= 600 ? 'tablet' : 'stack';
    root.style.setProperty('--zoom', zoom);
    root.style.setProperty('--win-w', `${w / zoom}px`);
    root.style.setProperty('--win-h', `${h / zoom}px`);
  };
  window.setLayout();
  // On a phone, the info card stays in the text. On larger screens, the diagram shows it.
  root.classList.toggle('cards-inline', root.dataset.layout === 'stack');
}
export const setup = `(${beforePaint})()`;
