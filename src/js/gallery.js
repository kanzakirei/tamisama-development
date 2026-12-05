const galleryGrid = document.querySelector("[data-gallery-grid]");
const galleryStatus = document.querySelector("[data-gallery-status]");
const galleryDialog = document.querySelector("[data-gallery-dialog]");

if (
  !(galleryGrid instanceof HTMLElement) ||
  !(galleryStatus instanceof HTMLElement) ||
  !(galleryDialog instanceof HTMLDialogElement)
) {
  throw new Error("Gallery page markup is incomplete.");
}

const galleryDialogImage = galleryDialog.querySelector("[data-gallery-dialog-image]");
const galleryDialogTitle = galleryDialog.querySelector("[data-gallery-dialog-title]");
const galleryDialogDate = galleryDialog.querySelector("[data-gallery-dialog-date]");
const galleryDialogAuthor = galleryDialog.querySelector("[data-gallery-dialog-author]");
const galleryDialogClose = galleryDialog.querySelector("[data-gallery-dialog-close]");

if (
  !(galleryDialogImage instanceof HTMLImageElement) ||
  !(galleryDialogTitle instanceof HTMLElement) ||
  !(galleryDialogDate instanceof HTMLElement) ||
  !(galleryDialogAuthor instanceof HTMLElement) ||
  !(galleryDialogClose instanceof HTMLButtonElement)
) {
  throw new Error("Gallery dialog content is incomplete.");
}

function createGalleryCard(entry) {
  if (!["title", "image", "date", "created_by"].every((field) => Object.prototype.hasOwnProperty.call(entry, field))) {
    throw new Error("Gallery CSV must include title, image, date, and created_by columns.");
  }

  const title = entry.title.trim();
  const imageName = entry.image.trim();
  if (!title || !imageName || imageName === "." || imageName === ".." || /[\\/]/.test(imageName)) {
    throw new Error("Gallery CSV entries require a title and an image filename.");
  }

  const imageUrl = `img/gallery/${encodeURIComponent(imageName)}`;
  const card = document.createElement("a");
  card.className = "galleryCard";
  card.dataset.galleryItem = "";
  card.dataset.date = entry.date;
  card.dataset.createdBy = entry.created_by;
  card.href = imageUrl;
  card.target = "_blank";
  card.rel = "noopener";

  const visual = document.createElement("span");
  visual.className = "galleryCardVisual";

  const image = document.createElement("img");
  image.src = imageUrl;
  image.alt = title;
  image.loading = "lazy";
  image.decoding = "async";
  visual.appendChild(image);

  const caption = document.createElement("span");
  caption.className = "galleryCardCaption";
  caption.textContent = title;

  card.append(visual, caption);
  return card;
}

function showGalleryLoadError(error) {
  console.error("Could not load the gallery CSV.", error);
  galleryStatus.textContent = "ギャラリーを読み込めませんでした。設定ファイルを確認してください。";
  galleryStatus.setAttribute("role", "alert");
  galleryStatus.hidden = false;
}

window.siteCsv.load(galleryGrid.dataset.galleryCsv)
  .then((entries) => {
    if (entries.length === 0) {
      throw new Error("Gallery CSV does not contain any gallery items.");
    }
    galleryGrid.replaceChildren(...entries.slice().reverse().map(createGalleryCard));
    galleryStatus.hidden = true;
  })
  .catch(showGalleryLoadError);

galleryGrid.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const item = event.target.closest("[data-gallery-item]");
  if (!(item instanceof HTMLAnchorElement) || !galleryGrid.contains(item)) return;

  event.preventDefault();
  const image = item.querySelector("img");
  const caption = item.querySelector(".galleryCardCaption");
  if (!(image instanceof HTMLImageElement) || !(caption instanceof HTMLElement)) {
    throw new Error("Gallery item is missing its image or caption.");
  }

  galleryDialogImage.src = item.href;
  galleryDialogImage.alt = image.alt;
  galleryDialogTitle.textContent = caption.textContent.trim();
  galleryDialogDate.textContent = item.dataset.date || "---";
  galleryDialogAuthor.textContent = item.dataset.createdBy || "---";
  galleryDialog.showModal();
});

galleryDialogClose.addEventListener("click", () => galleryDialog.close());

galleryDialog.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    galleryDialog.close();
  }
});

galleryDialog.addEventListener("click", (event) => {
  if (event.target === galleryDialog) {
    galleryDialog.close();
  }
});
