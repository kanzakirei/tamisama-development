document.addEventListener('DOMContentLoaded', () => {
  setupIndexGallery().catch((error) => {
    console.error('Index gallery preview could not be initialized.', error);
    const errorMessage = document.querySelector('[data-index-gallery-error]');
    if (errorMessage instanceof HTMLElement) {
      errorMessage.hidden = false;
    }
  });
});

async function setupIndexGallery() {
  const section = document.querySelector('[data-index-gallery]');
  if (!section) return;

  const previews = section.querySelector('[data-index-gallery-previews]');
  if (!(previews instanceof HTMLElement)) {
    throw new Error('Index gallery preview container is missing.');
  }

  const entries = await window.siteCsv.load(section.dataset.galleryCsv);
  const latestEntries = entries.slice(-2).reverse();
  if (latestEntries.length === 0) {
    throw new Error('Gallery CSV does not contain any gallery items.');
  }

  const previewCards = latestEntries.map((entry) => {
    if (!Object.prototype.hasOwnProperty.call(entry, 'image')) {
      throw new Error('Gallery CSV must include an image column.');
    }

    const imageName = entry.image.trim();
    if (!imageName || imageName === '.' || imageName === '..' || /[\\/]/.test(imageName)) {
      throw new Error('Gallery entries must have an image filename.');
    }

    const preview = document.createElement('div');
    preview.className = 'indexGalleryPreview';

    const image = document.createElement('img');
    image.src = `img/gallery/${encodeURIComponent(imageName)}`;
    image.alt = '';
    image.loading = 'lazy';
    image.decoding = 'async';
    preview.appendChild(image);
    return preview;
  });

  previews.replaceChildren(...previewCards);
}
