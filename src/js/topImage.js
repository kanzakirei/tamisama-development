document.addEventListener('DOMContentLoaded', () => {
  setupTopImage().catch((error) => {
    console.error('Top image could not be initialized.', error);
  });
});

function parsePercentValue(rawValue, columnName) {
  const trimmed = String(rawValue ?? '').trim();
  if (!/^-?\d+(?:\.\d+)?%?$/.test(trimmed)) {
    throw new Error(`Top image CSV column "${columnName}" must be a percentage value.`);
  }

  const numeric = Number(trimmed.endsWith('%') ? trimmed.slice(0, -1) : trimmed);
  if (!Number.isFinite(numeric)) {
    throw new Error(`Top image CSV column "${columnName}" must be a finite number.`);
  }

  return `${numeric}%`;
}

async function setupTopImage() {
  const profile = document.querySelector('[data-top-image]');
  if (!(profile instanceof HTMLElement)) return;

  const csvPath = profile.dataset.topImageCsv;
  if (!csvPath) {
    throw new Error('Top image CSV path is missing.');
  }

  const entries = await window.siteCsv.load(csvPath);
  if (entries.length === 0) {
    throw new Error('Top image CSV does not contain any entries.');
  }

  const entry = entries[entries.length - 1];
  const requiredColumns = ['image', 'pc_x', 'pc_y', 'sp_x', 'sp_y'];
  if (!requiredColumns.every((column) => Object.prototype.hasOwnProperty.call(entry, column))) {
    throw new Error('Top image CSV must include image, pc_x, pc_y, sp_x, and sp_y columns.');
  }

  const imageName = entry.image.trim();
  if (!imageName || imageName === '.' || imageName === '..' || /[\\/]/.test(imageName)) {
    throw new Error('Top image CSV entries require an image filename.');
  }

  const pcX = parsePercentValue(entry.pc_x, 'pc_x');
  const pcY = parsePercentValue(entry.pc_y, 'pc_y');
  const spX = parsePercentValue(entry.sp_x, 'sp_x');
  const spY = parsePercentValue(entry.sp_y, 'sp_y');

  const imageUrl = `img/top/${encodeURIComponent(imageName)}`;
  const preloader = new Image();
  preloader.src = imageUrl;

  profile.style.backgroundImage = `url("${imageUrl}")`;
  profile.style.setProperty('--top-image-pc-x', pcX);
  profile.style.setProperty('--top-image-pc-y', pcY);
  profile.style.setProperty('--top-image-sp-x', spX);
  profile.style.setProperty('--top-image-sp-y', spY);
}
