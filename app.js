const CATEGORY_LABELS = {
  top: 'Верх',
  bottom: 'Низ',
  outerwear: 'Верхняя одежда',
  shoes: 'Обувь',
  accessory: 'Аксессуары'
};

const SEASON_LABELS = {
  all: 'Всесезонно',
  warm: 'Тепло',
  mild: 'Демисезон',
  cold: 'Холодно'
};

const STYLE_LABELS = {
  casual: 'Casual',
  office: 'Офис',
  evening: 'Вечерний',
  sport: 'Спорт'
};

function makePlaceholderSvg(title, bgHex, accentHex) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="533" viewBox="0 0 400 533">
    <rect width="400" height="533" fill="${bgHex}"/>
    <circle cx="200" cy="220" r="85" fill="${accentHex}" opacity="0.25"/>
    <text x="200" y="230" font-family="Georgia, serif" font-size="22" fill="#2A211C" text-anchor="middle">${title}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

const DEFAULT_ITEMS = [
  { id: '1', name: 'Белая рубашка оверсайз', category: 'top', season: 'all', style: 'office', color: 'Белый', wears: 12, image: makePlaceholderSvg('Рубашка', '#EFEAE2', '#CBBBA4') },
  { id: '2', name: 'Кашемировый свитер', category: 'top', season: 'cold', style: 'casual', color: 'Эспрессо', wears: 8, image: makePlaceholderSvg('Свитер', '#D9CFC4', '#7D6E61') },
  { id: '3', name: 'Чёрный шёлковый топ', category: 'top', season: 'warm', style: 'evening', color: 'Чёрный', wears: 5, image: makePlaceholderSvg('Шёлковый топ', '#DCD7D2', '#2A211C') },
  { id: '4', name: 'Прямые джинсы индиго', category: 'bottom', season: 'all', style: 'casual', color: 'Синий', wears: 18, image: makePlaceholderSvg('Джинсы', '#D7DFE6', '#4A6278') },
  { id: '5', name: 'Брюки палаццо', category: 'bottom', season: 'mild', style: 'office', color: 'Графит', wears: 9, image: makePlaceholderSvg('Брюки', '#DFDDD9', '#5A5550') },
  { id: '6', name: 'Классический тренч', category: 'outerwear', season: 'mild', style: 'office', color: 'Бежевый', wears: 7, image: makePlaceholderSvg('Тренч', '#E8DDD0', '#B0987A') },
  { id: '7', name: 'Кожаные лоферы', category: 'shoes', season: 'mild', style: 'office', color: 'Коричневый', wears: 14, image: makePlaceholderSvg('Лоферы', '#E4DAD0', '#6E503E') },
  { id: '8', name: 'Белые кеды', category: 'shoes', season: 'warm', style: 'casual', color: 'Белый', wears: 21, image: makePlaceholderSvg('Кеды', '#F0ECE6', '#C5B8A8') },
  { id: '9', name: 'Кожаная сумка-тоут', category: 'accessory', season: 'all', style: 'casual', color: 'Шоколад', wears: 16, image: makePlaceholderSvg('Сумка', '#E2D6C8', '#5E4433') }
];

let items = JSON.parse(localStorage.getItem('atelier_items')) || DEFAULT_ITEMS;
let savedOutfits = JSON.parse(localStorage.getItem('atelier_outfits')) || [];
let currentFilter = 'all';
let builderSelection = { top: null, bottom: null, outerwear: null, shoes: null, accessory: null };

function persist() {
  localStorage.setItem('atelier_items', JSON.stringify(items));
  localStorage.setItem('atelier_outfits', JSON.stringify(savedOutfits));
}

// Navigation
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === target);
    });
    document.querySelectorAll('.tab-panel').forEach(p => {
      p.classList.toggle('hidden', p.id !== `tab-${target}`);
    });
    if (target === 'builder') renderBuilder();
    if (target === 'analytics') renderAnalytics();
  });
});

// Category filter
document.querySelectorAll('.filter-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    currentFilter = chip.dataset.cat;
    document.querySelectorAll('.filter-chip').forEach(c => c.classList.toggle('active', c === chip));
    renderWardrobe();
  });
});

function renderWardrobe() {
  const grid = document.getElementById('wardrobeGrid');
  const empty = document.getElementById('emptyWardrobe');
  const filtered = currentFilter === 'all' ? items : items.filter(i => i.category === currentFilter);

  grid.innerHTML = '';
  if (!filtered.length) {
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  filtered.forEach(item => {
    const card = document.createElement('div');
    card.className = 'bg-[#FAF7F2] border border-[#E2D6C5] rounded-2xl overflow-hidden flex flex-col justify-between group';
    card.innerHTML = `
      <div>
        <div class="relative overflow-hidden bg-[#EDE4D7]">
          <img src="${item.image}" alt="${item.name}" class="w-full item-card-img transition duration-300 group-hover:scale-105" />
          <button onclick="deleteItem('${item.id}')" title="Удалить" class="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#FAF7F2]/90 text-[#5E5044] hover:text-red-700 flex items-center justify-center text-sm shadow-sm">
            &times;
          </button>
          <span class="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-[#2A211C]/80 text-[#F6F1EA] text-[11px]">
            ${CATEGORY_LABELS[item.category]}
          </span>
        </div>
        <div class="p-3.5">
          <h3 class="font-medium text-sm leading-snug">${item.name}</h3>
          <p class="text-xs text-[#7D6E61] mt-1">${item.color || '—'} · ${SEASON_LABELS[item.season]} · ${STYLE_LABELS[item.style]}</p>
        </div>
      </div>
      <div class="px-3.5 pb-3.5 flex items-center justify-between border-t border-[#EFE7DC] pt-2.5">
        <span class="text-xs text-[#7D6E61]">Надето: <strong class="text-[#2A211C]">${item.wears || 0}</strong></span>
        <button onclick="incrementWear('${item.id}')" class="text-xs px-2.5 py-1 rounded-full bg-[#EDE4D7] hover:bg-[#2A211C] hover:text-[#F6F1EA] transition">
          +1 выход
        </button>
      </div>
    `;
    grid.appendChild(card);
  });
}

window.incrementWear = function(id) {
  const item = items.find(i => i.id === id);
  if (item) {
    item.wears = (item.wears || 0) + 1;
    persist();
    renderWardrobe();
    renderAnalytics();
  }
};

window.deleteItem = function(id) {
  items = items.filter(i => i.id !== id);
  persist();
  renderWardrobe();
  renderAnalytics();
};

// Modal handling
const addModal = document.getElementById('addModal');
document.getElementById('openAddModalBtn').addEventListener('click', () => {
  addModal.classList.remove('hidden');
  addModal.classList.add('flex');
});
document.getElementById('closeAddModalBtn').addEventListener('click', closeModal);
addModal.addEventListener('click', (e) => {
  if (e.target === addModal) closeModal();
});
function closeModal() {
  addModal.classList.add('hidden');
  addModal.classList.remove('flex');
}

document.getElementById('addItemForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('itemName').value.trim();
  const category = document.getElementById('itemCategory').value;
  const season = document.getElementById('itemSeason').value;
  const style = document.getElementById('itemStyle').value;
  const color = document.getElementById('itemColor').value.trim() || 'Не указан';
  const fileInput = document.getElementById('itemPhoto');

  const finalize = (imageData) => {
    items.unshift({
      id: Date.now().toString(),
      name,
      category,
      season,
      style,
      color,
      wears: 0,
      image: imageData
    });
    persist();
    renderWardrobe();
    e.target.reset();
    closeModal();
  };

  if (fileInput.files && fileInput.files[0]) {
    const reader = new FileReader();
    reader.onload = (ev) => finalize(ev.target.result);
    reader.readAsDataURL(fileInput.files[0]);
  } else {
    finalize(makePlaceholderSvg(name.slice(0, 14), '#E8E0D5', '#B8A896'));
  }
});

// AI Stylist
document.getElementById('generateOutfitsBtn').addEventListener('click', async () => {
  const occasion = document.getElementById('occasionSelect').value;
  const weather = document.getElementById('weatherSelect').value;
  const apiKey = document.getElementById('apiKeyInput').value.trim();
  const container = document.getElementById('stylistResults');

  const matchesWeather = (item) => item.season === 'all' || item.season === weather || (weather === 'mild' && item.season === 'cold');
  const pool = items.filter(matchesWeather);

  const tops = pool.filter(i => i.category === 'top');
  const bottoms = pool.filter(i => i.category === 'bottom');
  const shoes = pool.filter(i => i.category === 'shoes');
  const outerwear = pool.filter(i => i.category === 'outerwear');
  const accessories = pool.filter(i => i.category === 'accessory');

  container.innerHTML = '';

  if (!tops.length || !bottoms.length) {
    container.innerHTML = `<div class="col-span-full bg-[#FAF7F2] border border-dashed border-[#CBBBA4] rounded-2xl p-8 text-center text-sm text-[#7D6E61]">Добавьте хотя бы по одной вещи в категории «Верх» и «Низ» для выбранной погоды.</div>`;
    return;
  }

  const pickRandom = (arr) => arr.length ? arr[Math.floor(Math.random() * arr.length)] : null;
  const combos = [];

  for (let idx = 0; idx < 3; idx++) {
    const top = pickRandom(tops.filter(t => t.style === occasion)) || pickRandom(tops);
    const bottom = pickRandom(bottoms.filter(b => b.style === occasion)) || pickRandom(bottoms);
    const shoe = pickRandom(shoes);
    const outer = weather === 'warm' ? null : pickRandom(outerwear);
    const acc = pickRandom(accessories);
    combos.push([top, bottom, outer, shoe, acc].filter(Boolean));
  }

  let aiNote = '';
  if (apiKey) {
    try {
      const prompt = `Дай краткий совет стилиста (1-2 предложения на русском) для образа на повод "${STYLE_LABELS[occasion]}" и погоду "${SEASON_LABELS[weather]}".`;
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const data = await res.json();
      aiNote = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    } catch (_) {
      aiNote = '';
    }
  }

  combos.forEach((outfit, idx) => {
    const card = document.createElement('div');
    card.className = 'bg-[#FAF7F2] border border-[#E2D6C5] rounded-2xl p-5 flex flex-col justify-between gap-4';
    const noteText = aiNote || `Гармоничное сочетание для формата «${STYLE_LABELS[occasion]}» с акцентом на комфорт и баланс фактур.`;

    card.innerHTML = `
      <div>
        <div class="flex items-center justify-between mb-3">
          <h3 class="font-serif text-xl font-medium">Образ #${idx + 1}</h3>
          <span class="text-xs px-2.5 py-0.5 rounded-full bg-[#EDE4D7] text-[#5E5044]">${STYLE_LABELS[occasion]}</span>
        </div>
        <div class="grid grid-cols-3 gap-2">
          ${outfit.slice(0, 3).map(it => `<img src="${it.image}" alt="${it.name}" class="w-full h-28 object-cover rounded-xl bg-[#EDE4D7]" />`).join('')}
        </div>
        <ul class="mt-3 space-y-1 text-xs text-[#5E5044]">
          ${outfit.map(it => `<li>• <strong>${CATEGORY_LABELS[it.category]}:</strong> ${it.name}</li>`).join('')}
        </ul>
        <p class="text-xs italic text-[#7D6E61] mt-3">${noteText}</p>
      </div>
      <button class="w-full border border-[#2A211C] text-[#2A211C] hover:bg-[#2A211C] hover:text-[#F6F1EA] py-2 rounded-full text-xs transition"
        onclick='saveGeneratedOutfit(${JSON.stringify(outfit.map(o => o.id))}, "Образ #${idx + 1} (${STYLE_LABELS[occasion]})")'>
        Сохранить в мои образы
      </button>
    `;
    container.appendChild(card);
  });
});

window.saveGeneratedOutfit = function(ids, title) {
  savedOutfits.unshift({ id: Date.now().toString(), name: title, itemIds: ids });
  persist();
  alert('Образ сохранён во вкладке «Конструктор»!');
};

// Builder
function renderBuilder() {
  const selectors = document.getElementById('builderSelectors');
  selectors.innerHTML = '';

  Object.keys(CATEGORY_LABELS).forEach(cat => {
    const catItems = items.filter(i => i.category === cat);
    const block = document.createElement('div');
    block.innerHTML = `<h4 class="text-xs uppercase tracking-wider text-[#7D6E61] mb-2">${CATEGORY_LABELS[cat]}</h4>`;

    if (!catItems.length) {
      block.innerHTML += `<p class="text-xs text-[#9C8B7A]">Нет вещей в этой категории.</p>`;
    } else {
      const row = document.createElement('div');
      row.className = 'flex gap-3 overflow-x-auto pb-2';
      catItems.forEach(item => {
        const selected = builderSelection[cat] === item.id;
        const btn = document.createElement('button');
        btn.className = `shrink-0 w-24 rounded-xl border p-1.5 text-left transition ${selected ? 'border-[#2A211C] bg-[#EDE4D7]' : 'border-[#E2D6C5] bg-white hover:border-[#B8A896]'}`;
        btn.innerHTML = `
          <img src="${item.image}" alt="${item.name}" class="w-full h-24 object-cover rounded-lg mb-1" />
          <p class="text-[11px] leading-tight line-clamp-2">${item.name}</p>
        `;
        btn.onclick = () => {
          builderSelection[cat] = selected ? null : item.id;
          renderBuilder();
        };
        row.appendChild(btn);
      });
      block.appendChild(row);
    }
    selectors.appendChild(block);
  });

  renderBuilderPreview();
  renderSavedOutfits();
}

function renderBuilderPreview() {
  const preview = document.getElementById('builderPreview');
  const chosenIds = Object.values(builderSelection).filter(Boolean);
  if (!chosenIds.length) {
    preview.innerHTML = 'Выберите вещи слева, чтобы собрать образ.';
    return;
  }
  preview.innerHTML = chosenIds.map(id => {
    const it = items.find(i => i.id === id);
    if (!it) return '';
    return `<div class="flex items-center gap-3">
      <img src="${it.image}" class="w-10 h-12 object-cover rounded-lg" />
      <div>
        <p class="text-xs font-medium text-[#2A211C]">${it.name}</p>
        <p class="text-[11px] text-[#7D6E61]">${CATEGORY_LABELS[it.category]}</p>
      </div>
    </div>`;
  }).join('');
}

document.getElementById('saveOutfitBtn').addEventListener('click', () => {
  const chosenIds = Object.values(builderSelection).filter(Boolean);
  if (!chosenIds.length) {
    alert('Выберите хотя бы одну вещь для образа.');
    return;
  }
  const name = document.getElementById('outfitNameInput').value.trim() || `Мой образ ${savedOutfits.length + 1}`;
  savedOutfits.unshift({ id: Date.now().toString(), name, itemIds: chosenIds });
  builderSelection = { top: null, bottom: null, outerwear: null, shoes: null, accessory: null };
  document.getElementById('outfitNameInput').value = '';
  persist();
  renderBuilder();
});

function renderSavedOutfits() {
  const list = document.getElementById('savedOutfitsList');
  if (!savedOutfits.length) {
    list.innerHTML = `<p class="text-sm text-[#7D6E61] col-span-full">Пока нет сохранённых образов.</p>`;
    return;
  }
  list.innerHTML = savedOutfits.map(outfit => {
    const outfitItems = outfit.itemIds.map(id => items.find(i => i.id === id)).filter(Boolean);
    return `
      <div class="bg-[#FAF7F2] border border-[#E2D6C5] rounded-2xl p-4">
        <div class="flex items-center justify-between mb-2">
          <h4 class="font-medium text-sm">${outfit.name}</h4>
          <button onclick="deleteOutfit('${outfit.id}')" class="text-xs text-[#7D6E61] hover:text-red-700">&times;</button>
        </div>
        <div class="flex gap-2 overflow-x-auto">
          ${outfitItems.map(it => `<img src="${it.image}" title="${it.name}" class="w-14 h-18 object-cover rounded-lg shrink-0" />`).join('')}
        </div>
      </div>
    `;
  }).join('');
}

window.deleteOutfit = function(id) {
  savedOutfits = savedOutfits.filter(o => o.id !== id);
  persist();
  renderSavedOutfits();
};

// Analytics
function renderAnalytics() {
  const totalItems = items.length;
  const totalWears = items.reduce((sum, i) => sum + (i.wears || 0), 0);
  const unworn = items.filter(i => (i.wears || 0) === 0).length;

  document.getElementById('statsCards').innerHTML = `
    <div class="bg-[#FAF7F2] border border-[#E2D6C5] rounded-2xl p-4">
      <p class="text-xs text-[#7D6E61]">Всего вещей</p>
      <p class="font-serif text-3xl mt-1">${totalItems}</p>
    </div>
    <div class="bg-[#FAF7F2] border border-[#E2D6C5] rounded-2xl p-4">
      <p class="text-xs text-[#7D6E61]">Всего выходов</p>
      <p class="font-serif text-3xl mt-1">${totalWears}</p>
    </div>
    <div class="bg-[#FAF7F2] border border-[#E2D6C5] rounded-2xl p-4">
      <p class="text-xs text-[#7D6E61]">Сохранённых образов</p>
      <p class="font-serif text-3xl mt-1">${savedOutfits.length}</p>
    </div>
    <div class="bg-[#FAF7F2] border border-[#E2D6C5] rounded-2xl p-4">
      <p class="text-xs text-[#7D6E61]">Ни разу не надето</p>
      <p class="font-serif text-3xl mt-1">${unworn}</p>
    </div>
  `;

  const bars = document.getElementById('categoryBars');
  bars.innerHTML = Object.keys(CATEGORY_LABELS).map(cat => {
    const count = items.filter(i => i.category === cat).length;
    const pct = totalItems ? Math.round((count / totalItems) * 100) : 0;
    return `
      <div>
        <div class="flex justify-between text-xs mb-1">
          <span>${CATEGORY_LABELS[cat]}</span>
          <span class="text-[#7D6E61]">${count} (${pct}%)</span>
        </div>
        <div class="w-full h-2 bg-[#EDE4D7] rounded-full overflow-hidden">
          <div class="h-full bg-[#2A211C] rounded-full" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }).join('');

  const topWorn = [...items].sort((a, b) => (b.wears || 0) - (a.wears || 0)).slice(0, 5);
  document.getElementById('topWornList').innerHTML = topWorn.map(it => `
    <div class="flex items-center justify-between text-sm">
      <div class="flex items-center gap-3">
        <img src="${it.image}" class="w-9 h-11 object-cover rounded-lg" />
        <span>${it.name}</span>
      </div>
      <span class="text-xs px-2.5 py-0.5 rounded-full bg-[#EDE4D7]">${it.wears || 0} раз</span>
    </div>
  `).join('') || '<p class="text-xs text-[#7D6E61]">Нет данных.</p>';
}

// Init
renderWardrobe();
