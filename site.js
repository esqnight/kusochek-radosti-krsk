'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const svg = id => '<svg class="icon i-' + id + '" aria-hidden="true"><use href="#i-' + id + '"/></svg>';
const {formats, fillings, bento, cake, checkTaste, bind, number, price, portion, quote, textForOrder} = bakery;
const moneyAnimation = {value: 1600};
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let format = 0, taste = 0, group = 'cake', expanded = false;

function toggleMenu(open) {
  $('.menu-toggle').setAttribute('aria-expanded', open);
  $('header').classList.toggle('open', open);
}
$('.menu-toggle').onclick = () => toggleMenu(!$('header').classList.contains('open'));
document.addEventListener('click', e => {
  if (!e.target.closest('.menu-toggle')) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('header').classList.contains('open')) {
    toggleMenu(false);
    $('.menu-toggle').focus();
  }
});

const slides = all('.slide');
let slide = 0;
function moveSlide(delta) {
  slide = (slide + delta + slides.length) % slides.length;
  slides.forEach((img, i) => {
    img.classList.toggle('active', i === slide);
    img.setAttribute('aria-hidden', i !== slide);
  });
  $('#current').textContent = '0' + (slide + 1);
  $('.track').style.setProperty('--pos', slide);
  $('.pager').setAttribute('aria-label', slides[slide].alt);
}
$('.next').onclick = () => moveSlide(1);
$('.prev').onclick = () => moveSlide(-1);
let start;
$('.hero').addEventListener('touchstart', e => { start = e.touches[0]; }, {passive: true});
$('.hero').addEventListener('touchend', e => {
  if (!start) return;
  const dx = start.clientX - e.changedTouches[0].clientX;
  if (Math.abs(dx) > 60 && Math.abs(start.clientY - e.changedTouches[0].clientY) < 40) moveSlide(Math.sign(dx));
  start = null;
});
moveSlide(0);

function count(id) {
  return Math.min(999, Math.max(0, Math.trunc(Number($('#' + id).value) || 0)));
}
function state() {
  return {format, taste, weight: Number($('#weight').value), cupcakes: count('cupcakes'),
    trifles: count('trifles'), rolls: count('rolls'), print: $('#print').checked};
}
function refresh() {
  window.ScrollTrigger?.refresh();
}
function renderQuote() {
  const data = state();
  const {items, total, prefix} = quote(data);
  const kg = data.weight;
  $('#kg').textContent = portion(kg);
  $('#weight').style.setProperty('--part', ((kg - 2.5) / 7.5 * 100) + '%');
  $('#guests').textContent = bind('Примерно ' + Math.floor(kg * 5) + '–' + Math.floor(kg * 1000 / 150) + ' гостей, по 150–200 г на человека.');
  $('#receipt').innerHTML = items.map(([name, value]) => '<div><span>' + bind(name) + '</span><b>' + bind(value) + '</b></div>').join('');
  $('#mini-total').textContent = prefix + price(total);
  const paint = () => { $('#amount').textContent = prefix + price(Math.round(moneyAnimation.value)); };
  if (window.gsap && !reduced.matches) {
    gsap.to(moneyAnimation, {value:total, duration:.24, overwrite:true, onUpdate:paint});
  } else {
    moneyAnimation.value = total;
    paint();
  }
}
function slice(i) {
  return '<span class="slice" style="--column:' + (i % 4) + ';--row:' + Math.floor(i / 4) + '"><img src="assets/images/slices.jpg" alt="' + bind(fillings[i][0]) + ' в разрезе" loading="lazy"></span>';
}
function showTaste() {
  $('#composition').innerHTML = slice(taste) + '<div><p>' + bind(fillings[taste][1]) + '</p>' +
    (checkTaste(format,taste) ? '<small>Наличие этой начинки уточните в ВК.</small>' : '') + '</div>';
  renderQuote();
  refresh();
}
function chooseFormat(i, requested = taste) {
  format = i;
  const ids = i < 2 ? bento : cake;
  taste = ids.includes(requested) ? requested : ids[0];
  all('[name=format]')[i].checked = true;
  $('.weight').hidden = i !== 3;
  $('#selection').src = 'assets/images/' + formats[i][3] + '.jpg';
  $('#selection').alt = formats[i][0];
  $('#taste-count').textContent = bind(ids.length + ' вкусов');
  $('#choices').innerHTML = ids.map(j => '<label><input type="radio" name="taste" value="' + j + '"' +
    (taste === j ? ' checked' : '') + '><span>' + bind(fillings[j][0]) + '</span></label>').join('');
  showTaste();
}
$('#formats').innerHTML = formats.map(([name,desc,cost,pic],i) =>
  '<label><input type="radio" name="format" value="' + i + '"><img loading="lazy" src="assets/images/' + pic +
  '.jpg" alt=""><span><strong>' + bind(name) + '</strong><small>' + bind(desc) + '</small><b>' +
  price(cost) + (i === 3 ? '/кг' : '') + '</b></span><i>' + svg('check') + '</i></label>').join('');
$('#formats').onchange = e => chooseFormat(+e.target.value);
$('#choices').onchange = e => { taste = +e.target.value; showTaste(); };
$('#weight').oninput = renderQuote;
$('#additional').oninput = renderQuote;
$('#additional').onchange = e => {
  if (e.target.type === 'number') e.target.value = count(e.target.id);
  renderQuote();
};
chooseFormat(0);
all('[data-format]').forEach(tile => { tile.onclick = () => chooseFormat(+tile.dataset.format); });

function renderMap() {
  const ids = group === 'bento' ? bento : cake;
  const shown = expanded ? ids : ids.slice(0, 4);
  all('[data-group]').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.group === group));
  $('.tastes').innerHTML = shown.map(i => '<article>' + slice(i) + '<h3>' + bind(fillings[i][0]) +
    '</h3><p>' + bind(fillings[i][1]) + '</p>' + (checkTaste(group === 'bento' ? 0 : 2, i) ?
    '<small>По согласованию</small>' : '') + '<a href="#filling" class="link" data-taste="' + i +
    '">Выбрать начинку ' + svg('arrow') + '</a></article>').join('');
  $('.more').innerHTML = (expanded ? 'Свернуть' : 'Показать все ' + ids.length + ' начинок') + svg('chevron');
  $('.more').setAttribute('aria-expanded', expanded);
  refresh();
}
all('[data-group]').forEach(button => button.onclick = () => {
  group = button.dataset.group;
  expanded = false;
  renderMap();
});
$('.more').onclick = () => {
  expanded = !expanded;
  renderMap();
  if (!expanded) jump('#flavors');
};
$('#compare').onclick = () => {
  group = format < 2 ? 'bento' : 'cake';
  expanded = false;
  renderMap();
};
$('.tastes').onclick = e => {
  const link = e.target.closest('[data-taste]');
  if (!link) return;
  const type = (format < 2) === (group === 'bento') ? format : group === 'bento' ? 0 : 2;
  chooseFormat(type, +link.dataset.taste);
};
renderMap();
function jump(hash) {
  if (window.smooth) window.smooth.scrollTo(hash, {offset:-20, duration:1});
  else $(hash).scrollIntoView({behavior:reduced.matches ? 'instant' : 'smooth'});
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  if (location.hash !== a.hash) history.pushState(null, '', a.hash);
  jump(a.hash);
});
all('details').forEach(item => item.ontoggle = refresh);
const dialog = $('#message');
const message = $('textarea');
const copyState = $('#copy-state');
function prepare(text) {
  message.value = bind(text);
  copyState.textContent = '';
  dialog.showModal();
  window.smooth?.stop();
}
dialog.onclose = () => window.smooth?.start();
$('.close').onclick = () => dialog.close();
dialog.onclick = e => {
  const rect = dialog.getBoundingClientRect();
  if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
};
$('#send').onclick = () => prepare('Здравствуйте! Хочу заказать торт.\n\n' + textForOrder(state()));
message.oninput = () => {copyState.textContent = '';};
$('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(message.value);
    copyState.textContent = 'Текст скопирован. Вставьте его в диалог ВК.';
  } catch {
    message.focus();
    message.select();
    copyState.textContent = 'Скопируйте выделенный текст вручную.';
  }
};
function today() {
  const local = new Date(Date.now() + 7 * 3600000);
  return local.toISOString().slice(0, 10);
}
const date = $('#date');
date.min = today();
date.onfocus = () => {date.min = today();};
$('#date-form').onsubmit = e => {
  e.preventDefault();
  date.min = today();
  if (!date.reportValidity()) return;
  const day = date.value.split('-').reverse().join('.');
  prepare('Здравствуйте! Можно ли заказать торт на ' + day + '?' +
    ($('#attach').checked ? '\n\n' + textForOrder(state()) : ''));
};
