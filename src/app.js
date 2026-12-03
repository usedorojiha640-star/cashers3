'use strict';

const amount = document.querySelector('#amount');
const give = document.querySelector('#give');
const get = document.querySelector('#get');
const result = document.querySelector('#result');
const note = document.querySelector('#note');
const rates = { USD: 1, PLN: 4, EUR: 0.9, CNY: 7 };
let ratesDate = '';
let selectedCash = 'USD';

function payout(value, rate) {
  const [whole, fraction = ''] = value.split('.');
  const cents = BigInt(whole + fraction.padEnd(2, '0'));
  const rounded = (cents * BigInt(rate) + 500n) / 1000n;
  return Number(rounded) / 100;
}
const rateFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 3 });
const format = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });

function updateAmount() {
  const value = amount.value.trim().replace(/[\s\u00a0]/g, '').replace(',', '.');
  const valid = /^\d{1,12}(\.\d{0,2})?$/.test(value) && Number(value) > 0;
  amount.setAttribute('aria-invalid', String(!valid));
  const selling = give.textContent === 'USDT';
  const cash = selling ? get.textContent : give.textContent;
  const rate = selling ? rates[cash] * 1.025 : 0.97 / rates[cash];
  if (!valid) {
    result.textContent = '—';
    result.title = '';
    note.textContent = 'Введите сумму больше нуля, до 12 цифр и двух знаков после запятой.';
    return;
  }
  const total = cash === 'USD'
    ? payout(value, selling ? 1025 : 970)
    : Number(value) * rate;
  result.textContent = '≈ ' + format.format(total);
  result.title = result.textContent;
  const source = cash === 'USD' ? '' : ratesDate ? ' • данные за ' + ratesDate : ' • демонстрационный курс';
  note.textContent = `1 ${give.textContent} ≈ ${rateFormat.format(rate)} ${get.textContent}${source}. Итоговый курс уточнит менеджер.`;
}

function direction(selling, cash) {
  selectedCash = cash;
  give.textContent = selling ? 'USDT' : cash;
  get.textContent = selling ? cash : 'USDT';
  for (const button of document.querySelectorAll('[data-side]')) {
    button.setAttribute('aria-pressed', String((button.dataset.side === 'sell') === selling));
  }
  for (const button of document.querySelectorAll('[data-cash]')) {
    button.setAttribute('aria-pressed', String(button.dataset.cash === cash));
  }
  updateAmount();
}

for (const button of document.querySelectorAll('[data-side], [data-cash]')) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-pressed') === 'true') return;
    const selling = button.dataset.side ? button.dataset.side === 'sell' : give.textContent === 'USDT';
    direction(selling, button.dataset.cash || selectedCash);
    const shine = document.querySelector('.shine');
    if (shine.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shine.getAnimations().forEach(animation => animation.cancel());
      shine.animate([{transform:'translateX(-80%)',opacity:0},{opacity:1,offset:0.45},{transform:'translateX(80%)',opacity:0}],{duration:680,easing:'ease-out'});
    }
  });
}
amount.addEventListener('input', updateAmount);
direction(true, 'USD');

async function loadRates() {
  try {
    const response = await fetch('https://api.frankfurter.dev/v1/latest?base=USD&symbols=PLN,EUR,CNY');
    if (!response.ok) return;
    const data = await response.json();
    const currencies = ['PLN', 'EUR', 'CNY'];
    if (data.base !== 'USD' || !/^\d{4}-\d{2}-\d{2}$/.test(data.date) ||
        !currencies.every(code => Number.isFinite(data.rates?.[code]) && data.rates[code] > 0)) return;
    for (const code of currencies) rates[code] = data.rates[code];
    ratesDate = data.date.split('-').reverse().join('.');
    updateAmount();
  } catch {
    // The explicitly labelled demonstration rates also work offline.
  }
}
loadRates();
