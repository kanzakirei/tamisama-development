document.documentElement.style.overflow = "hidden";

document.addEventListener('DOMContentLoaded', () => {
  setupSplitTextAnimation();
  history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);
});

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
  const topIcons = document.querySelectorAll(
    '.topIcon1 .popUpAnimation, .topIcon2 .popUpAnimation, .topIcon3 .popUpAnimation'
  );

  if (scrollGuide && topIcons.length === 0) {
    scrollGuide.classList.add('is-ready');
  } else if (scrollGuide) {
    let remainingIcons = topIcons.length;
    const onIconAnimationEnd = (event) => {
      if (event.animationName !== 'popIn') return;
      event.currentTarget.removeEventListener('animationend', onIconAnimationEnd);
      remainingIcons--;
      if (remainingIcons === 0) {
        scrollGuide.classList.add('is-ready');
      }
    };

    topIcons.forEach((icon) => {
      icon.addEventListener('animationend', onIconAnimationEnd);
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