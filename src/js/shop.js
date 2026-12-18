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

    // 同じ画像なら何もしない
    if (mainImage.src === new URL(largeImage, location.href).href) return;

    // 選択中のサムネイルを更新
    gallery.querySelectorAll(".baseItemSubImages img").forEach((image) => {
      image.classList.toggle("is-active", image === thumbnail);
    });

    // フェードアウト
    mainImage.style.opacity = "0";

    const changeImage = () => {
      mainImage.src = largeImage;

      mainImage.onload = () => {
        mainImage.style.opacity = "1";
      };

      // キャッシュ済み画像への対応
      if (mainImage.complete) {
        mainImage.style.opacity = "1";
      }
    };

    setTimeout(changeImage, 250);
  });
})();