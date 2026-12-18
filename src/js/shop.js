
(() => {
  "use strict";

  // 商品画像のサムネイル切り替え
  document.addEventListener("click", (event) => {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const thumbnail = target.closest(
      ".baseItemSubImages img[data-large]"
    );

    if (!thumbnail) return;

    const gallery = thumbnail.closest(".baseItemGallery");
    if (!gallery) return;

    const mainImage = gallery.querySelector(
      ".baseItemMainImage img"
    );

    const largeImage = thumbnail.getAttribute("data-large");

    if (!mainImage || !largeImage) return;

    // メイン画像を切り替え
    mainImage.src = largeImage;

    // 選択中のサムネイルを更新
    gallery.querySelectorAll(".baseItemSubImages img").forEach((image) => {
      image.classList.toggle("is-active", image === thumbnail);
    });
  });
})();
