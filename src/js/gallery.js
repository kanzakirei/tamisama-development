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
const galleryDialogAuthorLink = galleryDialog.querySelector("[data-gallery-dialog-author-link]");
const galleryDialogClose = galleryDialog.querySelector("[data-gallery-dialog-close]");

if (
  !(galleryDialogImage instanceof HTMLImageElement) ||
  !(galleryDialogTitle instanceof HTMLElement) ||
  !(galleryDialogDate instanceof HTMLElement) ||
  !(galleryDialogAuthor instanceof HTMLElement) ||
  !(galleryDialogAuthorLink instanceof HTMLAnchorElement) ||
  !(galleryDialogClose instanceof HTMLButtonElement)
) {
  throw new Error("Gallery dialog content is incomplete.");
}

function createGalleryCard(entry) {
  if (!["title", "image", "date", "created_by", "created_by_url"].every((field) => Object.prototype.hasOwnProperty.call(entry, field))) {
    throw new Error("Gallery CSV must include title, image, date, created_by, and created_by_url columns.");
  }

  const title = entry.title.trim();
  const imageName = entry.image.trim();
  const createdBy = entry.created_by.trim();
  const createdByUrl = entry.created_by_url.trim();
  if (!title || !imageName || imageName === "." || imageName === ".." || /[\\/]/.test(imageName)) {
    throw new Error("Gallery CSV entries require a title and an image filename.");
  }
  if (createdByUrl && !createdBy) {
    throw new Error("Gallery creator links require a creator name.");
  }

  let validatedCreatedByUrl = "";
  if (createdByUrl) {
    let url;
    try {
      url = new URL(createdByUrl);
    } catch {
      throw new Error("Gallery creator links must be absolute HTTP(S) URLs.");
    }
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      throw new Error("Gallery creator links must use HTTP or HTTPS.");
    }
    validatedCreatedByUrl = url.href;
  }

  const imageUrl = `img/gallery/${encodeURIComponent(imageName)}`;
  const card = document.createElement("button");
  card.type = "button";
  card.className = "galleryCard";
  card.dataset.galleryItem = "";
  card.dataset.date = entry.date;
  card.dataset.createdBy = createdBy;
  card.dataset.createdByUrl = validatedCreatedByUrl;

  const visual = document.createElement("span");
  visual.className = "galleryCardVisual";

  const image = document.createElement("img");
  image.src = imageUrl;
  image.alt = title;
  image.loading = "lazy";
  image.decoding = "async";
  image.draggable = false;
  visual.appendChild(image);

  const caption = document.createElement("span");
  caption.className = "galleryCardCaption";
  caption.textContent = title;

  card.append(visual, caption);
  return card;
}

function showGalleryLoadError(error) {
  console.error("Could not load the gallery CSV.", error);
  galleryStatus.textContent = "ギャラリーの読み込みに失敗しました";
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
  if (!(item instanceof HTMLButtonElement) || !galleryGrid.contains(item)) return;

  event.preventDefault();
  const image = item.querySelector("img");
  const caption = item.querySelector(".galleryCardCaption");
  if (!(image instanceof HTMLImageElement) || !(caption instanceof HTMLElement)) {
    throw new Error("Gallery item is missing its image or caption.");
  }

  galleryDialogImage.src = image.src;
  galleryDialogImage.alt = image.alt;
  galleryDialogTitle.textContent = caption.textContent.trim();
  galleryDialogDate.textContent = item.dataset.date || "---";
  const createdBy = item.dataset.createdBy;
  const createdByUrl = item.dataset.createdByUrl;
  galleryDialogAuthorLink.textContent = createdBy;
  galleryDialogAuthorLink.hidden = !createdByUrl;
  if (createdByUrl) {
    galleryDialogAuthorLink.href = createdByUrl;
  } else {
    galleryDialogAuthorLink.removeAttribute("href");
  }
  galleryDialogAuthor.textContent = createdBy || "---";
  galleryDialogAuthor.hidden = Boolean(createdByUrl);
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
