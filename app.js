'use strict';

const STORAGE_KEY = 'campusfind-items-v1';
const THEME_KEY = 'campusfind-theme';

const demoItems = [
  {
    id: 'demo-1', type: 'perdido', title: 'Calculadora Casio FX-82MS', category: 'Eletrônicos',
    location: 'Sala 204 - Bloco B', date: '2026-08-17',
    description: 'Calculadora científica preta, com uma pequena etiqueta azul na parte traseira.',
    contact: 'aluno@exemplo.edu.br', resolved: false, createdAt: 1
  },
  {
    id: 'demo-2', type: 'encontrado', title: 'Calculadora científica preta', category: 'Eletrônicos',
    location: 'Corredor do Bloco B', date: '2026-08-17',
    description: 'Encontrada perto da sala 204. Possui uma etiqueta azul atrás.',
    contact: 'Recepção do campus', resolved: false, createdAt: 2
  },
  {
    id: 'demo-3', type: 'perdido', title: 'Chaveiro com 3 chaves', category: 'Chaves',
    location: 'Cantina', date: '2026-08-18',
    description: 'Chaveiro metálico com três chaves e uma fita preta.',
    contact: '(00) 99999-0000', resolved: false, createdAt: 3
  },
  {
    id: 'demo-4', type: 'encontrado', title: 'Carteirinha acadêmica', category: 'Documentos',
    location: 'Biblioteca', date: '2026-08-16',
    description: 'Carteirinha encontrada em uma mesa próxima aos computadores.',
    contact: 'Balcão da biblioteca', resolved: true, createdAt: 4
  }
];

let items = loadItems();

const $ = (selector) => document.querySelector(selector);
const itemsGrid = $('#itemsGrid');
const emptyState = $('#emptyState');
const matchesList = $('#matchesList');
const modal = $('#modal');
const itemForm = $('#itemForm');
const searchInput = $('#searchInput');
const statusFilter = $('#statusFilter');
const categoryFilter = $('#categoryFilter');
const themeToggle = $('#themeToggle');

function loadItems() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>'"]/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
  })[char]);
}

function normalize(value = '') {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatDate(date) {
  if (!date) return '-';
  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function openModal() {
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  const dateInput = itemForm.elements.date;
  if (!dateInput.value) dateInput.valueAsDate = new Date();
  setTimeout(() => itemForm.elements.title.focus(), 0);
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = '';
  itemForm.reset();
  itemForm.elements.type.value = 'perdido';
}

function getFilteredItems() {
  const query = normalize(searchInput.value);
  const status = statusFilter.value;
  const category = categoryFilter.value;

  return [...items]
    .filter((item) => {
      const statusMatches = status === 'todos' ||
        (status === 'resolvido' ? item.resolved : item.type === status && !item.resolved);
      const categoryMatches = category === 'todas' || item.category === category;
      const haystack = normalize(`${item.title} ${item.category} ${item.location} ${item.description} ${item.contact}`);
      const queryMatches = !query || haystack.includes(query);
      return statusMatches && categoryMatches && queryMatches;
    })
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

function render() {
  const filtered = getFilteredItems();
  itemsGrid.innerHTML = filtered.map(itemCard).join('');
  emptyState.hidden = filtered.length > 0;
  $('#resultCount').textContent = `${filtered.length} ${filtered.length === 1 ? 'item' : 'itens'}`;

  $('#statTotal').textContent = items.length;
  $('#statLost').textContent = items.filter(i => i.type === 'perdido' && !i.resolved).length;
  $('#statFound').textContent = items.filter(i => i.type === 'encontrado' && !i.resolved).length;
  $('#statResolved').textContent = items.filter(i => i.resolved).length;

  renderMatches();
}

function itemCard(item) {
  const displayType = item.resolved ? 'resolvido' : item.type;
  const label = item.resolved ? 'Resolvido' : item.type === 'perdido' ? 'Perdido' : 'Encontrado';
  return `
    <article class="item-card">
      <div class="item-top">
        <div>
          <span class="badge ${displayType}">${label}</span>
          <h4>${escapeHtml(item.title)}</h4>
          <div class="item-meta">${escapeHtml(item.category)}</div>
        </div>
        <span class="category">${formatDate(item.date)}</span>
      </div>
      <p class="item-description">${escapeHtml(item.description)}</p>
      <div class="item-details">
        <span><strong>Local:</strong> ${escapeHtml(item.location)}</span>
        <span><strong>Contato:</strong> ${escapeHtml(item.contact)}</span>
      </div>
      <div class="item-actions">
        <button class="small-button" data-action="resolve" data-id="${escapeHtml(item.id)}" type="button">${item.resolved ? 'Reabrir' : 'Marcar resolvido'}</button>
        <button class="small-button danger" data-action="remove" data-id="${escapeHtml(item.id)}" type="button">Excluir</button>
      </div>
    </article>`;
}

function wordSet(item) {
  const stopWords = new Set(['de','da','do','das','dos','com','uma','um','em','na','no','e','a','o','para','perto','parte']);
  return new Set(normalize(`${item.title} ${item.description} ${item.location}`).split(' ').filter(w => w.length > 2 && !stopWords.has(w)));
}

function matchScore(a, b) {
  if (a.category !== b.category) return 0;
  const aWords = wordSet(a);
  const bWords = wordSet(b);
  const intersection = [...aWords].filter(w => bWords.has(w)).length;
  const union = new Set([...aWords, ...bWords]).size || 1;
  let score = (intersection / union) * 70 + 25;
  if (normalize(a.location).includes(normalize(b.location)) || normalize(b.location).includes(normalize(a.location))) score += 5;
  return Math.min(100, Math.round(score));
}

function findMatches() {
  const lost = items.filter(i => i.type === 'perdido' && !i.resolved);
  const found = items.filter(i => i.type === 'encontrado' && !i.resolved);
  const matches = [];
  for (const a of lost) {
    for (const b of found) {
      const score = matchScore(a, b);
      if (score >= 35) matches.push({ a, b, score });
    }
  }
  return matches.sort((x, y) => y.score - x.score).slice(0, 5);
}

function renderMatches() {
  const matches = findMatches();
  if (!matches.length) {
    matchesList.innerHTML = '<div class="no-match">Nenhuma correspondência relevante no momento.</div>';
    return;
  }
  matchesList.innerHTML = matches.map(({ a, b, score }) => `
    <article class="match-card">
      <strong>${escapeHtml(a.title)} ↔ ${escapeHtml(b.title)}</strong>
      <span>${escapeHtml(a.category)} • ${escapeHtml(a.location)} / ${escapeHtml(b.location)}</span>
      <span class="match-score">${score}% de similaridade</span>
    </article>`).join('');
}

itemForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(itemForm);
  const entry = {
    id: `item-${Date.now()}`,
    type: formData.get('type'),
    title: formData.get('title').trim(),
    category: formData.get('category'),
    location: formData.get('location').trim(),
    date: formData.get('date'),
    description: formData.get('description').trim(),
    contact: formData.get('contact').trim(),
    resolved: false,
    createdAt: Date.now()
  };
  items.push(entry);
  saveItems();
  closeModal();
  render();
  showToast('Registro salvo com sucesso.');
});

itemsGrid.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const item = items.find(i => i.id === button.dataset.id);
  if (!item) return;

  if (button.dataset.action === 'resolve') {
    item.resolved = !item.resolved;
    saveItems();
    render();
    showToast(item.resolved ? 'Item marcado como resolvido.' : 'Item reaberto.');
  }

  if (button.dataset.action === 'remove') {
    items = items.filter(i => i.id !== item.id);
    saveItems();
    render();
    showToast('Registro excluído.');
  }
});

$('#openModalBtn').addEventListener('click', openModal);
document.querySelectorAll('[data-close-modal]').forEach(el => el.addEventListener('click', closeModal));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
[searchInput, statusFilter, categoryFilter].forEach(el => el.addEventListener('input', render));

$('#loadDemoBtn').addEventListener('click', () => {
  items = structuredClone(demoItems);
  saveItems();
  render();
  showToast('Dados de demonstração carregados.');
});

function applyTheme(theme) {
  document.body.classList.toggle('dark', theme === 'dark');
  themeToggle.textContent = theme === 'dark' ? '☀' : '☾';
}
applyTheme(localStorage.getItem(THEME_KEY) || 'light');
themeToggle.addEventListener('click', () => {
  const theme = document.body.classList.contains('dark') ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, theme);
  applyTheme(theme);
});

render();
