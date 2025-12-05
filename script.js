const fileInput = document.getElementById('file-input');
const tableBody = document.getElementById('table-body');
const statCount = document.getElementById('stat-count');
const statIncome = document.getElementById('stat-income');
const statExpense = document.getElementById('stat-expense');
const statBalance = document.getElementById('stat-balance');
const categoryOverview = document.getElementById('category-overview');
const autoCategorizeInput = document.getElementById('auto-categorize');
const rulesList = document.getElementById('rules-list');
const demoButton = document.getElementById('demo-button');

const rules = [
  { category: 'Gehalt', matches: ['lohn', 'gehalt', 'salary', 'payroll'] },
  { category: 'Miete & Wohnen', matches: ['miete', 'kaltmiete', 'nebenkosten', 'vermieter'] },
  { category: 'Einkauf & Supermarkt', matches: ['rewe', 'aldi', 'lidl', 'edeka', 'supermarkt'] },
  { category: 'Online-Shopping', matches: ['amazon', 'zalando', 'otto', 'thalia'] },
  { category: 'Mobilität', matches: ['bahn', 'uber', 'tank', 'shell', 'aral'] },
  { category: 'Versicherungen', matches: ['versicherung', 'kfz', 'haftpflicht', 'krankenkasse'] },
  { category: 'Freizeit', matches: ['kino', 'spotify', 'netflix', 'fit', 'fitness'] },
  { category: 'Restaurant & Café', matches: ['restaurant', 'café', 'bar', 'bäcker', 'pizza'] },
];

const demoCsv = `Datum;Beschreibung;Betrag
2024-05-02;Gehalt Firma ABC;3200,00
2024-05-03;Miete Mai; -950,00
2024-05-04;Rewe Filiale 0815;-74,35
2024-05-05;Amazon Marketplace;-129,99
2024-05-06;Spotify Abo;-9,99
2024-05-07;Deutsche Bahn;-48,50
2024-05-08;Rückzahlung Freund;120,00`;

renderRules();

fileInput.addEventListener('change', handleFile);
autoCategorizeInput.addEventListener('change', () => renderTable(currentTransactions));
demoButton.addEventListener('click', () => {
  processCsv(demoCsv);
});

let currentTransactions = [];

function handleFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target?.result?.toString() ?? '';
    processCsv(text);
  };
  reader.readAsText(file, 'utf-8');
}

function processCsv(text) {
  const transactions = parseCsv(text);
  currentTransactions = transactions;
  renderTable(transactions);
  updateStats(transactions);
  renderCategoryOverview(transactions);
}

function parseCsv(text) {
  const rows = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (rows.length === 0) return [];

  const delimiter = detectDelimiter(rows[0]);
  const headers = rows[0].split(delimiter).map((h) => h.trim().toLowerCase());

  const dateIndex = findIndex(headers, ['datum', 'date']);
  const descriptionIndex = findIndex(headers, ['beschreibung', 'verwendungszweck', 'description']);
  const amountIndex = findIndex(headers, ['betrag', 'amount', 'value']);
  const categoryIndex = findIndex(headers, ['kategorie', 'category']);

  const transactions = [];

  for (let i = 1; i < rows.length; i++) {
    const columns = smartSplit(rows[i], delimiter);
    if (columns.length < 2) continue;

    const date = columns[dateIndex] ?? '';
    const description = columns[descriptionIndex] ?? columns[0] ?? '';
    const amountRaw = columns[amountIndex] ?? columns[columns.length - 1] ?? '0';
    const categoryFromCsv = columns[categoryIndex] ?? '';

    const amount = parseAmount(amountRaw);
    const autoCategory = autoCategorize(description, amount);

    transactions.push({
      date,
      description,
      amount,
      category: categoryFromCsv || autoCategory,
    });
  }

  return transactions;
}

function detectDelimiter(sampleLine) {
  const commaCount = (sampleLine.match(/,/g) || []).length;
  const semicolonCount = (sampleLine.match(/;/g) || []).length;
  return semicolonCount > commaCount ? ';' : ',';
}

function smartSplit(line, delimiter) {
  const regex = new RegExp(
    `(?:"([^"]*(?:""[^"]*)*)"|([^${delimiter}]+))`,
    'g'
  );
  const result = [];
  let match;
  while ((match = regex.exec(line)) !== null) {
    const value = (match[1] || match[2] || '').trim();
    result.push(value);
  }
  if (result.length === 0) return line.split(delimiter).map((v) => v.trim());
  return result;
}

function findIndex(headers, candidates) {
  const index = headers.findIndex((h) => candidates.includes(h));
  return index === -1 ? 0 : index;
}

function parseAmount(raw) {
  const normalized = raw.replace(/\s/g, '').replace('.', '').replace(',', '.');
  const amount = parseFloat(normalized);
  return isNaN(amount) ? 0 : amount;
}

function autoCategorize(description, amount) {
  if (!autoCategorizeInput.checked) return '';
  const desc = description.toLowerCase();

  for (const rule of rules) {
    if (rule.matches.some((match) => desc.includes(match))) {
      return rule.category;
    }
  }
  if (amount > 0) return 'Einnahmen';
  if (amount < 0) return 'Allgemeine Ausgaben';
  return '';
}

function renderTable(transactions) {
  tableBody.innerHTML = '';

  if (transactions.length === 0) {
    tableBody.innerHTML = '<tr class="placeholder"><td colspan="4">Keine Transaktionen gefunden.</td></tr>';
    return;
  }

  for (const tx of transactions) {
    const row = document.createElement('tr');

    const amountClass = tx.amount >= 0 ? 'amount-positive' : 'amount-negative';
    const amountFormatted = new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
    }).format(tx.amount);

    row.innerHTML = `
      <td>${tx.date || '—'}</td>
      <td>${tx.description || '—'}</td>
      <td class="${amountClass}">${amountFormatted}</td>
      <td><span class="category-tag">${tx.category || 'Unkategorisiert'}</span></td>
    `;

    tableBody.appendChild(row);
  }
}

function updateStats(transactions) {
  const total = transactions.reduce((sum, tx) => sum + tx.amount, 0);
  const income = transactions.filter((tx) => tx.amount > 0).reduce((sum, tx) => sum + tx.amount, 0);
  const expense = transactions.filter((tx) => tx.amount < 0).reduce((sum, tx) => sum + tx.amount, 0);

  statCount.textContent = transactions.length.toString();
  statIncome.textContent = formatCurrency(income);
  statExpense.textContent = formatCurrency(expense);
  statBalance.textContent = formatCurrency(total);
}

function formatCurrency(value) {
  return new Intl.NumberFormat('de-DE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  }).format(value);
}

function renderCategoryOverview(transactions) {
  const groups = new Map();
  transactions.forEach((tx) => {
    const category = tx.category || 'Unkategorisiert';
    const current = groups.get(category) || { total: 0, count: 0 };
    groups.set(category, {
      total: current.total + tx.amount,
      count: current.count + 1,
    });
  });

  categoryOverview.innerHTML = '';

  const sorted = Array.from(groups.entries()).sort((a, b) => Math.abs(b[1].total) - Math.abs(a[1].total));

  for (const [category, data] of sorted) {
    const pill = document.createElement('div');
    pill.className = 'category-pill';
    pill.innerHTML = `
      <div>
        <div class="label">${data.count} Buchung${data.count === 1 ? '' : 'en'}</div>
        <div class="value">${category}</div>
      </div>
      <div class="${data.total >= 0 ? 'amount-positive' : 'amount-negative'}">${formatCurrency(data.total)}</div>
    `;
    categoryOverview.appendChild(pill);
  }
}

function renderRules() {
  rulesList.innerHTML = '';
  rules.forEach((rule) => {
    const card = document.createElement('div');
    card.className = 'rule';
    card.innerHTML = `
      <strong>${rule.category}</strong>
      <div class="match">Schlüsselwörter: ${rule.matches.join(', ')}</div>
    `;
    rulesList.appendChild(card);
  });
}
