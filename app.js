// ============================================================
//  app.js  –  GameVault main application logic
// ============================================================

// --------- STATE ---------
let games  = JSON.parse(localStorage.getItem('gamevault_games') || '[]');
let filter = 'all';
let sort   = 'recent';

// --------- SAVE ---------
function saveGames() {
  localStorage.setItem('gamevault_games', JSON.stringify(games));
}

// --------- TOAST ---------
function showToast(msg, duration = 2800) {
  const old = document.querySelector('.toast');
  if (old) old.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), duration);
}

// --------- STATS ---------
function updateStats() {
  document.getElementById('stat-playing').textContent  = games.filter(g => g.status === 'playing').length;
  document.getElementById('stat-completed').textContent= games.filter(g => g.status === 'completed').length;
  document.getElementById('stat-dropped').textContent  = games.filter(g => g.status === 'dropped').length;
}

// --------- HERO ---------
function renderHero() {
  const hero    = document.getElementById('heroSection');
  const heroCard= document.getElementById('heroCard');
  const playing = games.filter(g => g.status === 'playing');

  if (filter !== 'all' && filter !== 'playing') { hero.style.display = 'none'; return; }
  if (!playing.length) { hero.style.display = 'none'; return; }

  hero.style.display = 'block';
  const g = playing[0];
  const coverHtml = g.cover
    ? `<img class="hero-cover" src="${g.cover}" alt="${g.title}" onerror="this.parentNode.innerHTML='<div class=hero-cover-placeholder>🎮</div>'">`
    : `<div class="hero-cover-placeholder">🎮</div>`;

  heroCard.innerHTML = `
    ${coverHtml}
    <div class="hero-info">
      <div class="hero-badge badge-playing">Now Playing</div>
      <div class="hero-title">${g.title}</div>
      <div class="hero-meta">
        ${g.hours   ? `<div class="hero-meta-item">⏱ <strong>${g.hours}h</strong> played</div>` : ''}
        ${g.platform? `<div class="hero-meta-item">🖥 <strong>${g.platform}</strong></div>` : ''}
        ${g.genre   ? `<div class="hero-meta-item">🏷 ${g.genre}</div>` : ''}
        ${g.rating  ? `<div class="hero-meta-item">⭐ <strong>${g.rating}/10</strong></div>` : ''}
      </div>
    </div>
  `;
}

// --------- GRID ---------
function renderGrid() {
  const query  = document.getElementById('localSearch').value.toLowerCase().trim();
  const grid   = document.getElementById('gameGrid');
  const empty  = document.getElementById('emptyState');
  const title  = document.getElementById('gridTitle');

  const labels = { all: 'All Games', playing: 'Now Playing', completed: 'Completed', dropped: 'Dropped' };
  title.textContent = labels[filter] || 'All Games';

  let list = [...games];

  // Filter by status
  if (filter !== 'all') list = list.filter(g => g.status === filter);

  // Filter by search
  if (query) list = list.filter(g =>
    g.title.toLowerCase().includes(query) ||
    (g.genre   || '').toLowerCase().includes(query) ||
    (g.platform|| '').toLowerCase().includes(query)
  );

  // Sort
  if (sort === 'name')   list.sort((a,b) => a.title.localeCompare(b.title));
  if (sort === 'rating') list.sort((a,b) => (b.rating||0) - (a.rating||0));
  // 'recent' = default insertion order (last added first)
  if (sort === 'recent') list.reverse();

  if (!list.length) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }
  empty.style.display = 'none';

  grid.innerHTML = list.map(g => {
    const coverHtml = g.cover
      ? `<img class="card-cover" src="${g.cover}" alt="${g.title}" onerror="this.parentNode.innerHTML='<div class=card-cover-placeholder>🎮</div>'">`
      : `<div class="card-cover-placeholder">🎮</div>`;

    const starRating = g.rating ? `<span class="card-rating">★ ${g.rating}</span>` : '';
    const hours      = g.hours  ? `⏱ ${g.hours}h` : '';

    return `
      <div class="game-card" data-id="${g.id}" onclick="openDetail('${g.id}')">
        <div class="card-cover-wrap">
          ${coverHtml}
          <div class="card-status-dot dot-${g.status}"></div>
          <div class="card-actions" onclick="event.stopPropagation()">
            <button class="card-action-btn" onclick="openEdit('${g.id}')">✏ Edit</button>
            <button class="card-action-btn" onclick="deleteGame('${g.id}')">🗑 Del</button>
          </div>
        </div>
        <div class="card-body">
          <div class="card-title">${g.title}</div>
          <div class="card-meta">
            <span>${hours}</span>
            ${starRating}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function render() {
  updateStats();
  renderHero();
  renderGrid();
}

// --------- DETAIL MODAL ---------
function openDetail(id) {
  const g = games.find(g => g.id === id);
  if (!g) return;

  const statusLabel = { playing: 'Now Playing', completed: 'Completed', dropped: 'Dropped' };
  const coverHtml = g.cover
    ? `<img class="detail-cover" src="${g.cover}" alt="${g.title}" onerror="this.parentNode.innerHTML='<div class=detail-cover-placeholder>🎮</div>'">`
    : `<div class="detail-cover-placeholder">🎮</div>`;

  document.getElementById('detailContent').innerHTML = `
    ${coverHtml}
    <div class="hero-badge badge-${g.status}">${statusLabel[g.status]}</div>
    <div class="detail-title">${g.title}</div>
    <div class="detail-grid">
      ${g.hours    ? `<div class="detail-item"><label>Hours Played</label><span>${g.hours}h</span></div>` : ''}
      ${g.rating   ? `<div class="detail-item"><label>My Rating</label><span>★ ${g.rating}/10</span></div>` : ''}
      ${g.platform ? `<div class="detail-item"><label>Platform</label><span>${g.platform}</span></div>` : ''}
      ${g.genre    ? `<div class="detail-item"><label>Genre</label><span>${g.genre}</span></div>` : ''}
    </div>
    ${g.notes ? `<div class="detail-notes">${g.notes}</div>` : ''}
    <div class="detail-actions">
      <button class="btn-secondary" onclick="closeDetail();openEdit('${g.id}')">✏ Edit</button>
      <button class="btn-secondary" style="color:var(--dropped)" onclick="closeDetail();deleteGame('${g.id}')">🗑 Delete</button>
    </div>
  `;

  document.getElementById('detailOverlay').classList.add('open');
}

function closeDetail() {
  document.getElementById('detailOverlay').classList.remove('open');
}

// --------- ADD / EDIT MODAL ---------
function resetForm() {
  document.getElementById('gameForm').reset();
  document.getElementById('fEditId').value = '';
  document.getElementById('fIgdbId').value = '';
  document.getElementById('igdbResults').innerHTML = '';
  document.getElementById('igdbSearch').value = '';
}

function openEdit(id) {
  const g = games.find(g => g.id === id);
  if (!g) return;

  resetForm();
  document.getElementById('fTitle').value    = g.title   || '';
  document.getElementById('fStatus').value   = g.status  || 'playing';
  document.getElementById('fHours').value    = g.hours   || '';
  document.getElementById('fRating').value   = g.rating  || '';
  document.getElementById('fPlatform').value = g.platform|| '';
  document.getElementById('fGenre').value    = g.genre   || '';
  document.getElementById('fCover').value    = g.cover   || '';
  document.getElementById('fNotes').value    = g.notes   || '';
  document.getElementById('fEditId').value   = g.id;
  document.getElementById('fIgdbId').value   = g.igdbId  || '';

  document.getElementById('modalOverlay').classList.add('open');
}

document.getElementById('openModal').addEventListener('click', () => {
  resetForm();
  document.getElementById('modalOverlay').classList.add('open');
});

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
}

document.getElementById('closeModal').addEventListener('click', closeModal);
document.getElementById('cancelModal').addEventListener('click', closeModal);
document.getElementById('closeDetail').addEventListener('click', closeDetail);

// Close modals on backdrop click
['modalOverlay','detailOverlay','configOverlay'].forEach(id => {
  document.getElementById(id).addEventListener('click', e => {
    if (e.target.id === id) {
      document.getElementById(id).classList.remove('open');
    }
  });
});

// --------- IGDB SEARCH IN MODAL ---------
document.getElementById('igdbSearchBtn').addEventListener('click', doIGDBSearch);
document.getElementById('igdbSearch').addEventListener('keydown', e => {
  if (e.key === 'Enter') doIGDBSearch();
});

async function doIGDBSearch() {
  const q = document.getElementById('igdbSearch').value.trim();
  if (!q) return;

  const container = document.getElementById('igdbResults');
  container.innerHTML = `<div><span class="spinner"></span>Searching IGDB…</div>`;

  try {
    const results = await API.searchIGDB(q);
    if (!results.length) { container.innerHTML = '<div style="color:var(--muted);font-size:.85rem">No results found.</div>'; return; }

    container.innerHTML = results.map(r => `
      <div class="igdb-result-item" onclick="selectIGDBGame(${r.id}, '${escHtml(r.name)}', '${escHtml(r.cover||'')}', '${escHtml(r.genres||'')}', ${r.year||'null'})">
        ${r.cover ? `<img src="${r.cover}" alt="${escHtml(r.name)}">` : '<div style="width:36px;height:48px;background:var(--surface);border-radius:4px;flex-shrink:0"></div>'}
        <div>
          <div class="igdb-result-name">${r.name}</div>
          ${r.year ? `<div class="igdb-result-year">${r.year}</div>` : ''}
        </div>
      </div>
    `).join('');
  } catch(err) {
    container.innerHTML = `<div style="color:var(--dropped);font-size:.82rem">Error: ${err.message}</div>`;
  }
}

async function selectIGDBGame(igdbId, name, coverUrl, genres, year) {
  document.getElementById('fTitle').value  = name;
  document.getElementById('fGenre').value  = genres;
  document.getElementById('fIgdbId').value = igdbId;
  document.getElementById('igdbResults').innerHTML = '';
  document.getElementById('igdbSearch').value = '';

  // Try SteamGridDB first for cover art, fall back to IGDB cover
  document.getElementById('fCover').value = ''; 
  const sgdbCover = await API.getSteamGridCover(name);
  document.getElementById('fCover').value = sgdbCover || coverUrl || '';

  showToast(`"${name}" selected from IGDB ✓`);
}

function escHtml(str) {
  return (str||'').replace(/'/g,"&#39;").replace(/"/g,'&quot;');
}

// --------- SAVE GAME FORM ---------
document.getElementById('gameForm').addEventListener('submit', e => {
  e.preventDefault();

  const editId = document.getElementById('fEditId').value;
  const title  = document.getElementById('fTitle').value.trim();
  if (!title) return;

  const gameData = {
    id:       editId || `g_${Date.now()}`,
    title,
    status:   document.getElementById('fStatus').value,
    hours:    parseFloat(document.getElementById('fHours').value) || null,
    rating:   parseInt(document.getElementById('fRating').value) || null,
    platform: document.getElementById('fPlatform').value.trim() || null,
    genre:    document.getElementById('fGenre').value.trim()    || null,
    cover:    document.getElementById('fCover').value.trim()    || null,
    notes:    document.getElementById('fNotes').value.trim()    || null,
    igdbId:   document.getElementById('fIgdbId').value          || null,
    addedAt:  editId ? (games.find(g=>g.id===editId)?.addedAt || Date.now()) : Date.now(),
  };

  if (editId) {
    const idx = games.findIndex(g => g.id === editId);
    if (idx !== -1) games[idx] = gameData;
    showToast(`"${title}" updated ✓`);
  } else {
    games.push(gameData);
    showToast(`"${title}" added to your library ✓`);
  }

  saveGames();
  closeModal();
  render();
});

// --------- DELETE ---------
function deleteGame(id) {
  const g = games.find(g => g.id === id);
  if (!g) return;
  if (!confirm(`Remove "${g.title}" from your library?`)) return;
  games = games.filter(g => g.id !== id);
  saveGames();
  render();
  showToast(`"${g.title}" removed.`);
}

// --------- FILTERS / SORT ---------
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filter = btn.dataset.filter;
    render();
  });
});

document.getElementById('localSearch').addEventListener('input', render);
document.getElementById('sortSelect').addEventListener('change', e => {
  sort = e.target.value;
  render();
});

// --------- CONFIG MODAL ---------
document.getElementById('openConfig').addEventListener('click', () => {
  const keys = API.getKeys();
  document.getElementById('cfgClientId').value    = keys.clientId;
  document.getElementById('cfgClientSecret').value= keys.clientSecret;
  document.getElementById('cfgSteamGridKey').value= keys.steamGridKey;
  document.getElementById('configOverlay').classList.add('open');
});

document.getElementById('closeConfig').addEventListener('click', () => {
  document.getElementById('configOverlay').classList.remove('open');
});
document.getElementById('cancelConfig').addEventListener('click', () => {
  document.getElementById('configOverlay').classList.remove('open');
});

document.getElementById('saveConfig').addEventListener('click', () => {
  localStorage.setItem('cfg_client_id',     document.getElementById('cfgClientId').value.trim());
  localStorage.setItem('cfg_client_secret',  document.getElementById('cfgClientSecret').value.trim());
  localStorage.setItem('cfg_steamgrid_key',  document.getElementById('cfgSteamGridKey').value.trim());
  // Clear cached token so a new one is fetched with new keys
  localStorage.removeItem('igdb_token');
  localStorage.removeItem('igdb_token_exp');
  document.getElementById('configOverlay').classList.remove('open');
  showToast('API keys saved ✓');
});

// --------- INIT ---------
render();
