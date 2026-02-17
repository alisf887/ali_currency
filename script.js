const apiKey = '9175e7f035e1e85cb8ff5881';
const amount = document.getElementById('amount');
const fromCurrency = document.getElementById('fromCurrency');
const toCurrency = document.getElementById('toCurrency');
const result = document.getElementById('result');
const resultContainer = document.getElementById('resultContainer');
const resultDetails = document.getElementById('resultDetails');
const rateInfo = document.getElementById('rateInfo');
const convertBtn = document.getElementById('convertBtn');
const swapBtn = document.getElementById('swapBtn');
const loadingOverlay = document.getElementById('loadingOverlay');
const popularGrid = document.getElementById('popularGrid');
const fromFlag = document.getElementById('fromFlag');
const toFlag = document.getElementById('toFlag');

const currencyFlags = {
  'USD': '🇺🇸', 'EUR': '🇪🇺', 'GBP': '🇬🇧', 'JPY': '🇯🇵', 'CNY': '🇨🇳',
  'INR': '🇮🇳', 'AUD': '🇦🇺', 'CAD': '🇨🇦', 'CHF': '🇨🇭', 'ETB': '🇪🇹',
  'NZD': '🇳🇿', 'KRW': '🇰🇷', 'SGD': '🇸🇬', 'BRL': '🇧🇷', 'ZAR': '🇿🇦'
};

const popularPairs = [
  { from: 'USD', to: 'EUR' },
  { from: 'USD', to: 'GBP' },
  { from: 'EUR', to: 'GBP' },
  { from: 'USD', to: 'JPY' }
];

async function getCurrencyList() {
  try {
    const response = await fetch(`https://v6.exchangerate-api.com/v6/${apiKey}/codes`);
    const data = await response.json();

    if (data.result === 'success') {
      const codes = data.supported_codes;
      fromCurrency.innerHTML = '';
      toCurrency.innerHTML = '';

      codes.forEach(([code, name]) => {
        const optionFrom = document.createElement('option');
        optionFrom.value = code;
        optionFrom.textContent = `${code} - ${name}`;
        const optionTo = optionFrom.cloneNode(true);
        fromCurrency.appendChild(optionFrom);
        toCurrency.appendChild(optionTo);
      });

      fromCurrency.value = 'USD';
      toCurrency.value = 'ETB';
      updateFlags();
      loadPopularConversions();
    }
  } catch (error) {
    console.error('Error:', error);
    showError('Error loading currencies. Please refresh.');
  }
}

async function convertCurrency() {
  const amountValue = parseFloat(amount.value);

  if (isNaN(amountValue) || amountValue <= 0) {
    showError('Please enter a valid amount.');
    return;
  }

  const from = fromCurrency.value;
  const to = toCurrency.value;

  if (!from || !to) {
    showError('Please select currencies.');
    return;
  }

  showLoading();

  try {
    const response = await fetch(`https://v6.exchangerate-api.com/v6/${apiKey}/pair/${from}/${to}`);
    const data = await response.json();

    if (data.result === 'success') {
      const rate = data.conversion_rate;
      const converted = (amountValue * rate).toFixed(2);
      const formattedAmount = amountValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const formattedConverted = parseFloat(converted).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

      result.innerHTML = `<strong>${formattedConverted}</strong> ${to}`;
      resultDetails.innerHTML = `${formattedAmount} ${from} equals`;
      rateInfo.innerHTML = `<strong>Exchange Rate:</strong> 1 ${from} = ${rate.toFixed(4)} ${to}<br><small>Last updated: ${new Date().toLocaleString()}</small>`;
      resultContainer.style.display = 'block';
      hideLoading();
    } else {
      hideLoading();
      showError('Conversion failed. Please try again.');
    }
  } catch (error) {
    console.error('Error:', error);
    hideLoading();
    showError('API error. Please try again.');
  }
}

function swapCurrencies() {
  const temp = fromCurrency.value;
  fromCurrency.value = toCurrency.value;
  toCurrency.value = temp;
  updateFlags();
  if (amount.value && parseFloat(amount.value) > 0) {
    convertCurrency();
  }
}

function updateFlags() {
  fromFlag.textContent = currencyFlags[fromCurrency.value] || '🌍';
  toFlag.textContent = currencyFlags[toCurrency.value] || '🌍';
}

async function loadPopularConversions() {
  popularGrid.innerHTML = '';
  for (const pair of popularPairs) {
    try {
      const response = await fetch(`https://v6.exchangerate-api.com/v6/${apiKey}/pair/${pair.from}/${pair.to}`);
      const data = await response.json();

      if (data.result === 'success') {
        const rate = data.conversion_rate.toFixed(4);
        const item = document.createElement('div');
        item.className = 'popular-item';
        item.innerHTML = `
          <div class="popular-pair">${pair.from} &rarr; ${pair.to}</div>
          <div class="popular-rate">${rate}</div>
        `;
        item.addEventListener('click', () => {
          fromCurrency.value = pair.from;
          toCurrency.value = pair.to;
          updateFlags();
          if (amount.value && parseFloat(amount.value) > 0) {
            convertCurrency();
          }
        });
        popularGrid.appendChild(item);
      }
    } catch (error) {
      console.error('Error loading popular pair:', error);
    }
  }
}

function showLoading() {
  loadingOverlay.style.display = 'flex';
}

function hideLoading() {
  loadingOverlay.style.display = 'none';
}

function showError(message) {
  result.textContent = message;
  resultDetails.innerHTML = '';
  rateInfo.innerHTML = '';
  resultContainer.style.display = 'block';
}

window.addEventListener('DOMContentLoaded', getCurrencyList);
convertBtn.addEventListener('click', convertCurrency);
swapBtn.addEventListener('click', swapCurrencies);
amount.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') convertCurrency();
});
fromCurrency.addEventListener('change', updateFlags);
toCurrency.addEventListener('change', updateFlags);

let amountTimeout;
amount.addEventListener('input', () => {
  clearTimeout(amountTimeout);
  if (amount.value && parseFloat(amount.value) > 0) {
    amountTimeout = setTimeout(() => {
      convertCurrency();
    }, 1000);
  }
});
