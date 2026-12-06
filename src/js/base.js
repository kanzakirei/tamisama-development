document.documentElement.style.overflow = "hidden";

document.addEventListener('contextmenu', (event) => {
  if (event.target instanceof HTMLImageElement) {
    event.preventDefault();
  }
});

document.addEventListener('dragstart', (event) => {
  if (event.target instanceof HTMLImageElement) {
    event.preventDefault();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  setupIndexGallery().catch((error) => {
    console.error('Index gallery preview could not be initialized.', error);
    const errorMessage = document.querySelector('[data-index-gallery-error]');
    if (errorMessage instanceof HTMLElement) {
      errorMessage.hidden = false;
    }
  });
  setupStreamCarousel().catch((error) => {
    console.error('STREAM carousel could not be initialized.', error);
    const errorMessage = document.querySelector('[data-stream-error]');
    if (errorMessage instanceof HTMLElement) {
      errorMessage.hidden = false;
    }
  });
  setupSplitTextAnimation();
  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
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
    if (!Object.prototype.hasOwnProperty.call(entry, 'title') || !Object.prototype.hasOwnProperty.call(entry, 'image')) {
      throw new Error('Gallery CSV must include title and image columns.');
    }

    const title = entry.title.trim();
    const imageName = entry.image.trim();
    if (!title || !imageName || imageName === '.' || imageName === '..' || /[\\/]/.test(imageName)) {
      throw new Error('Gallery entries must have a title and an image filename.');
    }

    const preview = document.createElement('div');
    preview.className = 'indexGalleryPreview';

    const image = document.createElement('img');
    image.src = `img/gallery/${encodeURIComponent(imageName)}`;
    image.alt = title;
    image.loading = 'lazy';
    image.decoding = 'async';
    preview.appendChild(image);
    return preview;
  });

  previews.replaceChildren(...previewCards);
}

const minimumLoadingDuration = 900;
const loadingStartedAt = performance.now();
let isLoaded = false;

function finishLoading() {
  if (isLoaded) return;
  isLoaded = true;
  const remainingTime = Math.max(0, minimumLoadingDuration - (performance.now() - loadingStartedAt));
  window.setTimeout(() => {
    const loading = document.getElementById("loading");
    if (loading) {
      loading.classList.add("fadeOut");
    }
    document.documentElement.style.overflow = "visible";
    playAnimation();
  }, remainingTime);
}

window.addEventListener('load', finishLoading);
// 外部埋め込み等の読み込み遅延で操作不能になるのを防ぐフォールバック
setTimeout(finishLoading, 5000);

window.addEventListener('scroll', () => {
  const header = document.querySelector('header');
  const scrollGuide = document.querySelector('.scrollGuide');
  const isScrolled = window.scrollY > 50;
  if (header) {
    header.classList.toggle('scrolled', isScrolled);
  }
  if (scrollGuide) {
    scrollGuide.classList.toggle('scrolled', isScrolled);
  }
});

// デバッグ用
// setTimeout(() => {
//   document.getElementById("loading").classList.toggle("fadeOut");
//   document.documentElement.style.overflow = "visible";
//   playSplitTextAnimation();
// }, 1000); // 3000ミリ秒後に発火

function request(_endPoint, _json, _onSuccessed = null, _onErrored = null) {
  const headers = new Headers();
  headers.append('Content-Type', 'application/x-www-form-urlencoded');
  const req = new Request(_endPoint, {
    method: 'POST',
    mode: 'no-cors',
    headers: headers,
    body: _json
  });
  fetch(req)
    .then(response => {
      if (_onSuccessed != null) _onSuccessed(response);
    })
    .catch(error => {
      if (_onErrored != null) _onErrored(error);
    });
}

function playAnimation() {
  const scrollGuide = document.querySelector('.scrollGuide');
  const topIcons = document.querySelectorAll('.topIcon .popUpAnimation');

  if (scrollGuide && topIcons.length === 0) {
    scrollGuide.classList.add('is-ready');
  } else if (scrollGuide) {
    let remainingIcons = topIcons.length;
    const onIconAnimationEnd = (event) => {
      if (event.animationName !== 'popIn') return;
      event.currentTarget.removeEventListener('animationend', onIconAnimationEnd);
      event.currentTarget.closest('.topIcon')?.classList.add('is-animated');
      remainingIcons--;
      if (remainingIcons === 0) {
        scrollGuide.classList.add('is-ready');
      }
    };

    topIcons.forEach((icon) => {
      icon.addEventListener('animationend', onIconAnimationEnd);
      icon.classList.add('is-animated');
    });
  }

  const targets = document.querySelectorAll(".playAnimation");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-animated'); 
        observer.unobserve(entry.target);
      }
    });
  }, {
    rootMargin: "0px 0px -10% 0px"
  });

  targets.forEach((target) => observer.observe(target));
}

async function setupStreamCarousel() {
  const carousel = document.querySelector('[data-stream-carousel]');
  if (!carousel) return;

  const track = carousel.querySelector('[data-stream-track]');
  const previousButton = carousel.querySelector('[data-stream-previous]');
  const nextButton = carousel.querySelector('[data-stream-next]');
  const currentLabel = carousel.querySelector('[data-stream-current]');
  const totalLabel = carousel.querySelector('[data-stream-total]');
  const controls = carousel.querySelector('.streamControls');

  if (
    !(track instanceof HTMLElement) ||
    !(previousButton instanceof HTMLButtonElement) ||
    !(nextButton instanceof HTMLButtonElement) ||
    !(currentLabel instanceof HTMLElement) ||
    !(totalLabel instanceof HTMLElement) ||
    !(controls instanceof HTMLElement)
  ) {
    throw new Error('STREAM carousel markup is incomplete.');
  }

  const csvVideos = await window.siteCsv.load(carousel.dataset.videoCsv);
  const videos = csvVideos.slice().reverse();
  if (videos.length === 0) {
    throw new Error('Video CSV does not contain any clips.');
  }

  const slides = videos.map((video, index) => {
    if (!Object.prototype.hasOwnProperty.call(video, 'clip')) {
      throw new Error('Video CSV must include a clip column.');
    }

    const clip = video.clip.trim();
    if (!/^[A-Za-z0-9_-]+$/.test(clip)) {
      throw new Error(`Video CSV row ${index + 2} has an invalid clip ID.`);
    }

    const slide = document.createElement('div');
    slide.className = 'iframeContent neonFrame streamSlide';
    slide.dataset.streamSlide = '';
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-label', `動画 ${index + 1} / ${videos.length}`);
    slide.setAttribute('aria-hidden', String(index !== 0));
    slide.toggleAttribute('inert', index !== 0);

    const frame = document.createElement('iframe');
    frame.dataset.src = `https://clips.twitch.tv/embed?clip=${encodeURIComponent(clip)}&parent=tamisama.ik-aqua.workers.dev`;
    frame.title = `Twitchの切り抜き ${index + 1}`;
    frame.setAttribute('frameborder', '0');
    frame.allowFullscreen = true;
    frame.scrolling = 'no';
    frame.loading = 'lazy';
    slide.appendChild(frame);
    return slide;
  });

  track.replaceChildren(...slides);
  const frames = slides.map((slide) => slide.querySelector('iframe'));
  if (frames.some((frame) => !(frame instanceof HTMLIFrameElement) || !frame.dataset.src)) {
    throw new Error('STREAM carousel could not create its video frames.');
  }

  controls.hidden = slides.length === 1;
  let currentIndex = -1;

  const showSlide = (nextIndex) => {
    const newIndex = (nextIndex + slides.length) % slides.length;
    if (currentIndex >= 0) {
      frames[currentIndex].src = 'about:blank';
    }

    currentIndex = newIndex;
    frames[currentIndex].src = frames[currentIndex].dataset.src;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    slides.forEach((slide, index) => {
      const isActive = index === currentIndex;
      slide.setAttribute('aria-hidden', String(!isActive));
      slide.toggleAttribute('inert', !isActive);
      slide.setAttribute('aria-label', `動画 ${index + 1} / ${slides.length}`);
    });

    currentLabel.textContent = String(currentIndex + 1).padStart(2, '0');
    totalLabel.textContent = String(slides.length).padStart(2, '0');
  };

  previousButton.addEventListener('click', () => showSlide(currentIndex - 1));
  nextButton.addEventListener('click', () => showSlide(currentIndex + 1));
  showSlide(0);
}

function onClickedContactButton() {
  const nameForm = document.getElementById("nameForm");
  const messageForm = document.getElementById("messageForm");
  const formWrapper = document.getElementById('formWrapper');
  const waitMessage = document.getElementById('waitMessage');
  const thxMessage = document.getElementById('thxMessage');

  if (
    (nameForm instanceof HTMLInputElement || nameForm instanceof HTMLTextAreaElement) &&
    (messageForm instanceof HTMLInputElement || messageForm instanceof HTMLTextAreaElement) &&
    nameForm.value &&
    messageForm.value
  ) {
    if (formWrapper) formWrapper.style.display = 'none';
    if (waitMessage) waitMessage.style.display = 'block';

    const api = "https://script.google.com/macros/s/AKfycbwyoAxPpNTmtEjGvoYi5qdz4cu8SvUfJpWAmhe-wSGQHCWK-kFSmn2UddnrUdbdo4yO/exec";
    const json = JSON.stringify({ name: nameForm.value, message: messageForm.value });
    request(api, json, function () {
      if (waitMessage) waitMessage.style.display = 'none';
      if (thxMessage) thxMessage.style.display = 'block';
    });
  }
}

function onClickedNavigationButton(element) {
  if (element) {
    element.classList.toggle("active");
  }
  const navigation = document.getElementById("navigation");
  if (!navigation) return;
  if (navigation.classList.contains("fadeIn")) {
    navigation.classList.remove("fadeIn");
    navigation.classList.add("fadeOut");
  } else {
    navigation.classList.remove("fadeOut");
    navigation.classList.add("fadeIn");
  }
}

function setupSplitTextAnimation() {
  const targets = document.querySelectorAll(".splitTextAnimation");

  targets.forEach((target) => {
    if (!(target instanceof HTMLElement)) return;
    const textContent = target.innerText;
    target.textContent = '';

    textContent.split('').forEach((char, index) => {
      if (char === '\n') {
        const br = document.createElement('br');
        target.appendChild(br);
        return;
      }

      const span = document.createElement('span');
      span.innerText = char === ' ' ? '\u00A0' : char;
      span.style.setProperty('--delay', String(index));
      span.classList.add('char');
      target.appendChild(span);
    });
  });
}