// ============================================================
//  api.js  –  IGDB + SteamGridDB integration
//  All API keys are read from localStorage (set via Config modal)
// ============================================================

const API = (() => {

  // ---------- KEY HELPERS ----------
  function getKeys() {
    return {
      clientId:     localStorage.getItem('cfg_client_id')     || '',
      clientSecret: localStorage.getItem('cfg_client_secret') || '',
      steamGridKey: localStorage.getItem('cfg_steamgrid_key') || '',
      igdbToken:    localStorage.getItem('igdb_token')        || '',
      igdbTokenExp: parseInt(localStorage.getItem('igdb_token_exp') || '0'),
    };
  }

  // ---------- TWITCH OAUTH (needed for IGDB) ----------
  // IGDB is owned by Twitch. You get a short-lived Bearer token
  // using your Client ID + Secret (Client Credentials flow).
  // We cache it in localStorage until it expires.
  async function getIGDBToken() {
    const keys = getKeys();
    if (!keys.clientId || !keys.clientSecret) {
      throw new Error('IGDB keys not configured. Click ⚙ API Config.');
    }

    // Return cached token if still valid (with 60s buffer)
    if (keys.igdbToken && Date.now() < keys.igdbTokenExp - 60000) {
      return keys.igdbToken;
    }

    // Fetch a new token
    // NOTE: This requires a CORS proxy because Twitch blocks direct
    // browser requests to their token endpoint from localhost.
    // We use a public CORS proxy for local use only.
    const url = `https://id.twitch.tv/oauth2/token` +
                `?client_id=${keys.clientId}` +
                `&client_secret=${keys.clientSecret}` +
                `&grant_type=client_credentials`;

    const res = await fetch('https://corsproxy.io/?' + encodeURIComponent(url), {
      method: 'POST',
    });
    if (!res.ok) throw new Error('Failed to get Twitch token. Check your Client ID and Secret.');

    const data = await res.json();
    localStorage.setItem('igdb_token', data.access_token);
    localStorage.setItem('igdb_token_exp', Date.now() + data.expires_in * 1000);
    return data.access_token;
  }

  // ---------- IGDB SEARCH ----------
  // Returns array of { id, name, year, cover }
  async function searchIGDB(query) {
    const keys  = getKeys();
    const token = await getIGDBToken();

    const body = `
      search "${query}";
      fields name, first_release_date, cover.url, genres.name, summary;
      limit 8;
    `;

    const res = await fetch('https://corsproxy.io/?' + encodeURIComponent('https://api.igdb.com/v4/games'), {
      method: 'POST',
      headers: {
        'Client-ID':     keys.clientId,
        'Authorization': `Bearer ${token}`,
        'Content-Type':  'text/plain',
      },
      body,
    });

    if (!res.ok) throw new Error('IGDB search failed. Check your keys.');
    const games = await res.json();

    return games.map(g => ({
      id:      g.id,
      name:    g.name,
      year:    g.first_release_date
               ? new Date(g.first_release_date * 1000).getFullYear()
               : null,
      cover:   g.cover?.url
               ? 'https:' + g.cover.url.replace('t_thumb', 't_cover_big')
               : null,
      genres:  g.genres?.map(gn => gn.name).join(', ') || '',
      summary: g.summary || '',
    }));
  }

  // ---------- STEAMGRIDDB COVER ----------
  // Given a game name, fetches the best grid image from SteamGridDB.
  // Returns image URL string or null.
  async function getSteamGridCover(gameName) {
    const keys = getKeys();
    if (!keys.steamGridKey) return null;

    try {
      // Step 1: search for the game to get its SGDB id
      const searchRes = await fetch(
        `https://corsproxy.io/?` +
        encodeURIComponent(`https://www.steamgriddb.com/api/v2/search/autocomplete/${encodeURIComponent(gameName)}`),
        { headers: { Authorization: `Bearer ${keys.steamGridKey}` } }
      );
      if (!searchRes.ok) return null;
      const searchData = await searchRes.json();
      if (!searchData.data?.length) return null;

      const sgdbId = searchData.data[0].id;

      // Step 2: get grids (portrait covers) for that game
      const gridRes = await fetch(
        `https://corsproxy.io/?` +
        encodeURIComponent(`https://www.steamgriddb.com/api/v2/grids/game/${sgdbId}?dimensions=600x900`),
        { headers: { Authorization: `Bearer ${keys.steamGridKey}` } }
      );
      if (!gridRes.ok) return null;
      const gridData = await gridRes.json();
      if (!gridData.data?.length) return null;

      return gridData.data[0].url;
    } catch {
      return null;
    }
  }

  // ---------- PUBLIC API ----------
  return { searchIGDB, getSteamGridCover, getKeys };
})();
