// Retrouve la vraie fiche Letterboxd (/film/<nom>/) d'un film à partir de ses
// titres, sans passer par les liens /tmdb/<id>/ ou /imdb/<id>/ que Letterboxd
// bloque (HTTP 403) depuis les serveurs. Méthode reprise de CinéMaison :
// deviner le nom de page, puis vérifier que la page est bien le bon film grâce
// à l'identifiant TMDB lu dans la page elle-même.

const DEFAULT_BASE_URL = "https://cineradar-nu.vercel.app";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";
const MAX_CANDIDATES = 10;

function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Adresses à essayer, dans l'ordre : pour chaque titre (sans doublon), le nom
// seul, puis avec l'année, l'année -1 et l'année +1 (Letterboxd et TMDB
// diffèrent parfois d'un an).
function buildCandidates(titles, year, max = MAX_CANDIDATES) {
  const y = Number(year) || 0;
  const seen = new Set();
  const out = [];
  const add = (slug) => {
    if (!slug || seen.has(slug) || out.length >= max) return;
    seen.add(slug);
    out.push(`https://letterboxd.com/film/${slug}/`);
  };
  const doneSlugs = new Set();
  for (const t of titles || []) {
    const base = slugify(t);
    if (!base || doneSlugs.has(base)) continue;
    doneSlugs.add(base);
    add(base);
    if (y) {
      add(`${base}-${y}`);
      add(`${base}-${y - 1}`);
      add(`${base}-${y + 1}`);
    }
  }
  return out;
}

function ldJsonMovie(html) {
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    try {
      const data = JSON.parse(m[1].replace(/^\s*\/\*[\s\S]*?\*\/\s*/, "").replace(/\s*\/\*[\s\S]*?\*\/\s*$/, ""));
      const list = Array.isArray(data) ? data : [data];
      for (const o of list) if (o && (o["@type"] === "Movie" || o["@type"] === "TVSeries") && o.aggregateRating) return o;
    } catch {
      // bloc suivant
    }
  }
  return null;
}

// Lit une page de film Letterboxd : numéro TMDB, adresse canonique, note, votes.
function parseFilmPage(html) {
  const tmdb = html.match(/themoviedb\.org\/movie\/(\d+)/i);
  const canon = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  let rating = null;
  let votes = null;
  const ld = ldJsonMovie(html);
  if (ld && ld.aggregateRating) {
    const r = Number(String(ld.aggregateRating.ratingValue).replace(",", "."));
    const v = Number(String(ld.aggregateRating.ratingCount).replace(/[,\s]/g, ""));
    if (Number.isFinite(r)) rating = r;
    if (Number.isFinite(v)) votes = v;
  }
  if (rating == null) {
    const meta = html.match(/<meta[^>]+name=["']twitter:data2["'][^>]+content=["']([0-9.]+)\s*out of 5["']/i);
    if (meta) rating = Number(meta[1]);
  }
  return {
    tmdbId: tmdb ? tmdb[1] : null,
    url: canon && /letterboxd\.com\/film\//i.test(canon[1]) ? canon[1] : null,
    rating,
    votes,
  };
}

// Exécuté côté serveur (fonction Vercel). Essaie les adresses une à une et
// s'arrête dès qu'une page porte le bon identifiant TMDB.
async function findLetterboxdFilm({ tmdbId, titles, year }, fetchImpl = fetch) {
  const candidates = buildCandidates(titles, year);
  let blocked = 0;
  let failures = 0;
  const deadline = Date.now() + 8000; // la fonction Vercel (plan gratuit) s'arrête à 10 s
  let first = true;
  for (const url of candidates) {
    if (Date.now() > deadline) break;
    if (!first) await new Promise((r) => setTimeout(r, 150)); // reste poli avec Letterboxd
    first = false;
    try {
      const r = await fetchImpl(url, {
        headers: { "User-Agent": UA, "Accept-Language": "en-US,en;q=0.9,fr;q=0.8", Accept: "text/html" },
        signal: AbortSignal.timeout(4000),
      });
      if (r.status === 403 || r.status === 429) {
        blocked++;
        continue;
      }
      if (!r.ok) continue; // 404 : ce nom de page n'existe pas
      const page = parseFilmPage(await r.text());
      if (page.tmdbId && String(page.tmdbId) === String(tmdbId)) {
        return { found: true, url: page.url || url, rating: page.rating, votes: page.votes, tried: candidates.length };
      }
    } catch {
      failures++;
    }
  }
  return { found: false, tried: candidates.length, blocked, failures };
}

// Appelé par le robot : passe par la fonction de production (Paris) plutôt que
// par les serveurs GitHub. Retourne found / absent / error.
async function lookupLetterboxd(film, { baseUrl = DEFAULT_BASE_URL, fetchImpl = fetch } = {}) {
  const titles = [...new Set((film.titles || []).filter(Boolean))];
  if (!film.tmdbId || titles.length === 0) return { status: "absent" };
  const qs = new URLSearchParams({
    lbfind: String(film.tmdbId),
    year: String(film.year || ""),
    titles: titles.join("|"),
  });
  try {
    const r = await fetchImpl(`${baseUrl}/api/search-tmdb?${qs}`, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) return { status: "error", why: `HTTP ${r.status}` };
    const d = await r.json();
    if (d.error) return { status: "error", why: d.error };
    if (d.found) return { status: "found", url: d.url, rating: d.rating, votes: d.votes };
    // Tout refusé par Letterboxd : on ne peut rien conclure, on retentera.
    if (d.tried > 0 && d.blocked + d.failures >= d.tried) return { status: "error", why: "Letterboxd refuse les requêtes" };
    return { status: "absent" };
  } catch (e) {
    return { status: "error", why: e.message };
  }
}

const isUnresolvedLink = (url) => /letterboxd\.com\/(tmdb|imdb)\//i.test(String(url || ""));

module.exports = {
  slugify,
  buildCandidates,
  parseFilmPage,
  findLetterboxdFilm,
  lookupLetterboxd,
  isUnresolvedLink,
  DEFAULT_BASE_URL,
};
