const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// 要素が画面に入ったら一度だけ実行する
function onceVisible(el, threshold, callback) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    callback();
  }, { threshold });
  observer.observe(el);
}

function initMenu() {
  const toggle = document.getElementById('nav-toggle');
  const links = document.getElementById('nav-links');

  const setOpen = (open) => {
    links.classList.toggle('open', open);
    toggle.classList.toggle('active', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
  };

  toggle.addEventListener('click', () => setOpen(!links.classList.contains('open')));
  links.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
}

function countUp(el, delay) {
  const goal = Number(el.dataset.to);
  const duration = 1600;
  const start = performance.now() + delay;

  const tick = (now) => {
    const progress = Math.min(Math.max((now - start) / duration, 0), 1);
    el.textContent = Math.round(goal * (1 - (1 - progress) ** 3));
    if (progress < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function initStats() {
  if (reduceMotion) return;
  const counters = document.querySelectorAll('.stats-grid .count');
  counters.forEach((el) => { el.textContent = '0'; });
  onceVisible(document.querySelector('.stats-grid'), 0.4, () => {
    counters.forEach((el, i) => countUp(el, i * 150));
  });
}

function initSkillBars() {
  document.querySelectorAll('.skill-bar-fill').forEach((bar) => {
    const fill = () => { bar.style.width = `${bar.dataset.width}%`; };
    if (reduceMotion) fill();
    else onceVisible(bar.parentElement, 0.3, fill);
  });
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text) el.textContent = text;
  return el;
}

// 作品カードの内容を、詳細モーダル用に組み立てる
function buildWorkDetail(card) {
  const textOf = (selector) => card.querySelector(selector)?.textContent.trim() ?? '';
  const detail = document.createDocumentFragment();

  const title = createEl('h3', 'modal-title', textOf('.work-title'));
  title.id = 'modal-title';
  detail.append(
    createEl('p', 'modal-category', textOf('.work-category-tag')),
    title,
    createEl('p', 'modal-subtitle', textOf('.work-desc')),
  );

  const thumb = card.querySelector('.work-thumb-img');
  if (thumb) {
    const image = document.createElement('img');
    image.src = thumb.src;
    image.alt = thumb.alt;
    const frame = createEl('div', 'modal-thumb');
    frame.append(image);
    detail.append(frame);
  }

  const meta = createEl('div', 'modal-meta-grid');
  card.querySelectorAll('.work-meta-label').forEach((label) => {
    const item = createEl('div', 'modal-meta-item');
    item.append(
      createEl('p', 'label', label.textContent),
      createEl('p', 'value', label.nextElementSibling?.textContent),
    );
    meta.append(item);
  });
  if (meta.children.length) detail.append(meta);

  const tags = createEl('div', 'modal-tags');
  card.querySelectorAll('.work-tags span').forEach((tag) => {
    tags.append(createEl('span', '', tag.textContent));
  });
  if (tags.children.length) detail.append(tags);

  return detail;
}

function initWorkModal() {
  const modal = document.getElementById('work-modal');
  const content = document.getElementById('modal-inner');
  const closeButton = document.getElementById('modal-close');
  let opener = null;

  const open = (button) => {
    opener = button;
    content.replaceChildren(buildWorkDetail(button.closest('.work-card')));
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    closeButton.focus();
  };

  const close = () => {
    if (!modal.classList.contains('active')) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    opener.focus();
  };

  document.querySelectorAll('[data-modal]').forEach((button) => {
    button.addEventListener('click', () => open(button));
  });
  closeButton.addEventListener('click', close);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });
}

const requiredMessages = {
  name: 'お名前を入力してください',
  email: 'メールアドレスを入力してください',
  type: 'お問い合わせ種別を選んでください',
  message: 'メッセージを入力してください',
};

function errorFor(field) {
  const value = field.value.trim();
  if (!value) return requiredMessages[field.name];
  if (field.name === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return 'メールアドレスの形式を確認してください';
  }
  return '';
}

function validate(form) {
  const invalid = Object.keys(requiredMessages)
    .map((name) => form.elements.namedItem(name))
    .filter((field) => {
      const message = errorFor(field);
      document.getElementById(`${field.name}-error`).textContent = message;
      field.classList.toggle('error', Boolean(message));
      field.setAttribute('aria-invalid', String(Boolean(message)));
      return message;
    });
  invalid[0]?.focus();
  return invalid.length === 0;
}

// Netlify Forms に送信する
function initContactForm() {
  const form = document.getElementById('contact-form');
  const submit = document.getElementById('submit-btn');
  const success = document.getElementById('form-success');
  const failure = document.getElementById('form-send-error');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    failure.hidden = true;
    if (!validate(form)) return;

    submit.disabled = true;
    try {
      const res = await fetch('/', {
        method: 'POST',
        body: new URLSearchParams(new FormData(form)),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      form.querySelectorAll('.form-row, .form-group, .btn-submit').forEach((el) => {
        el.style.display = 'none';
      });
      success.hidden = false;
    } catch {
      failure.hidden = false;
      submit.disabled = false;
    }
  });
}

document.getElementById('footer-year').textContent = new Date().getFullYear();
initMenu();
initStats();
initSkillBars();
initWorkModal();
initContactForm();
