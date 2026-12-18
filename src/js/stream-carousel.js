document.addEventListener('DOMContentLoaded', () => {
  setupStreamCarousel().catch((error) => {
    console.error('STREAM carousel could not be initialized.', error);
    const errorMessage = document.querySelector('[data-stream-error]');
    if (errorMessage instanceof HTMLElement) {
      errorMessage.hidden = false;
    }
  });
});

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
    frame.dataset.src = `https://clips.twitch.tv/embed?clip=${encodeURIComponent(clip)}&parent=tamisama.pages.dev`;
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
