document.addEventListener('DOMContentLoaded', setupSplitTextAnimation);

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
