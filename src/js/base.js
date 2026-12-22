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
  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
});

const minimumLoadingDuration = 900;
const loadingFadeOutOverlapRatio = 0.3;
const loadingStartedAt = performance.now();
let isLoaded = false;

function parseCssTimeMs(value) {
  const trimmed = (value || "").trim();
  if (!trimmed) return 0;
  const numeric = parseFloat(trimmed);
  if (!Number.isFinite(numeric)) return 0;
  return trimmed.endsWith("ms") ? numeric : numeric * 1000;
}

function getAnimationDurationMs(element) {
  const style = window.getComputedStyle(element);
  const durations = style.animationDuration.split(",");
  const delays = style.animationDelay.split(",");

  return durations.reduce((maxMs, rawDuration, index) => {
    const durationMs = parseCssTimeMs(rawDuration);
    const delayMs = parseCssTimeMs(delays[index] ?? delays[0]);
    return durationMs > 0 ? Math.max(maxMs, durationMs + delayMs) : maxMs;
  }, 0);
}

function isElementInViewport(element) {
  const rect = element.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) {
    return false;
  }
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
  return (
    rect.bottom > 0 &&
    rect.top < viewportHeight &&
    rect.right > 0 &&
    rect.left < viewportWidth
  );
}

function finishLoading() {
  if (isLoaded) return;
  isLoaded = true;
  const remainingTime = Math.max(0, minimumLoadingDuration - (performance.now() - loadingStartedAt));
  window.setTimeout(() => {
    const loading = document.getElementById("loading");
    let revealDelayMs = 0;
    if (loading) {
      loading.classList.add("fadeOut");
      revealDelayMs = Math.round(getAnimationDurationMs(loading) * loadingFadeOutOverlapRatio);
    }
    document.documentElement.style.overflow = "visible";
    playAnimation(revealDelayMs);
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

function request(endpoint, payload, onSuccess = null, onError = null) {
  const headers = new Headers();
  headers.append('Content-Type', 'application/x-www-form-urlencoded');
  const req = new Request(endpoint, {
    method: 'POST',
    mode: 'no-cors',
    headers: headers,
    body: payload
  });
  fetch(req)
    .then(response => {
      if (onSuccess != null) onSuccess(response);
    })
    .catch(error => {
      if (onError != null) onError(error);
    });
}

function setupScrollGuideReveal(topIcons) {
  const scrollGuide = document.querySelector(".scrollGuide");
  if (!scrollGuide) return;

  if (topIcons.length === 0) {
    scrollGuide.classList.add("is-ready");
    return;
  }

  let remainingIcons = topIcons.length;
  const onIconAnimationEnd = (event) => {
    if (event.animationName !== "popIn") return;
    event.currentTarget.removeEventListener("animationend", onIconAnimationEnd);
    event.currentTarget.closest(".topIcon")?.classList.add("is-animated");
    remainingIcons--;
    if (remainingIcons === 0) {
      scrollGuide.classList.add("is-ready");
    }
  };

  topIcons.forEach((icon) => {
    icon.addEventListener("animationend", onIconAnimationEnd);
  });
}

function playAnimation(revealDelayMs = 0) {
  const targets = Array.from(document.querySelectorAll(".playAnimation"));
  const topIcons = Array.from(document.querySelectorAll(".topIcon .popUpAnimation"));
  const topIconSet = new Set(topIcons);

  const inViewportTargets = [];
  const outOfViewportTargets = [];

  targets.forEach((target) => {
    if (topIconSet.has(target) || isElementInViewport(target)) {
      inViewportTargets.push(target);
    } else {
      outOfViewportTargets.push(target);
    }
  });

  if (outOfViewportTargets.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-animated");
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: "0px 0px -10% 0px"
    });

    outOfViewportTargets.forEach((target) => observer.observe(target));
  }

  const revealInViewport = () => {
    setupScrollGuideReveal(topIcons);
    inViewportTargets.forEach((target) => target.classList.add("is-animated"));
    topIcons.forEach((icon) => icon.classList.add("is-animated"));
  };

  if (revealDelayMs > 0) {
    window.setTimeout(revealInViewport, revealDelayMs);
  } else {
    revealInViewport();
  }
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
