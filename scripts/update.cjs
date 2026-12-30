const fs = require("fs");
const path = require("path");

const API_KEY = process.env.TMDB_API_KEY;
const BASE = "https://api.themoviedb.org/3";

const { normalize, DEFAULT_ENABLED, createIsMySubscription } = require("../api/_shared/subscriptions.cjs");
const { applyWatchmodeChecks } = require("../api/_shared/watchmode.cjs");
const { applyReportEvaluation } = require("../api/_shared/reports.cjs");
const { savePending, loadPending, clearPending } = require("../api/_shared/pending-notification.cjs");
const { checkMediatheque, PLATFORM_NAME: MN_PLATFORM } = require("../api/_shared/mediatheque.cjs");
const { lookupLetterboxd, isUnresolvedLink } = require("../api/_shared/letterboxd-titles.cjs");
const { mediaTypeOf, detailsUrl, normalizeDetails } = require("../api/_shared/tmdb-details.cjs");
const { collectProviderLogos, sortedLogoMap } = require("../api/_shared/provider-logos.cjs");

function loadSettings() {
  try {
    const raw = fs.readFileSync("data/settings.json", "utf-8");
    const parsed = JSON.parse(raw);
    return {
      enabled: Array.isArray(parsed.enabled) ? parsed.enabled : DEFAULT_ENABLED,
      // Repli sur l'ancien champ "notifyEmail" (une seule adresse) pour les
      // settings.json enregistrés avant l'introduction du champ "notifyEmails" —
      // une fois resauvegardé depuis l'app, le nouveau format prend le relais.
      notifyEmails: Array.isArray(parsed.notifyEmails)
        ? parsed.notifyEmails.filter(Boolean)
        : parsed.notifyEmail
        ? [parsed.notifyEmail]
        : [],
      letterboxdWatchlists: {
        benoit: parsed.letterboxdWatchlists?.benoit || "",
        romy: parsed.letterboxdWatchlists?.romy || "",
      },
    };
  } catch (e) {
    console.log("  data/settings.json introuvable ou invalide, utilisation des valeurs par défaut.");
    return { enabled: DEFAULT_ENABLED, notifyEmails: [], letterboxdWatchlists: { benoit: "", romy: "" } };
  }
}

const SETTINGS = loadSettings();
const ENABLED_KEYS = SETTINGS.enabled;
const isMySubscription = createIsMySubscription(ENABLED_KEYS);

// Résultats du second avis Watchmode du passage précédent (champ "wm" des
// fiches), pour ne pas refaire d'appels inutiles.
function loadPreviousWm() {
  try {
    const parsed = JSON.parse(fs.readFileSync("public/data/enriched.json", "utf-8"));
    const map = {};
    for (const m of parsed) if (m.wm) map[m.tmdbId] = m.wm;
    return map;
  } catch (e) {
    return {};
  }
}

// Résultat Médiathèque numérique du passage précédent (champ "mn" des fiches) :
// conservé quand la recherche échoue ponctuellement.
function loadPreviousMn() {
  try {
    const parsed = JSON.parse(fs.readFileSync("public/data/enriched.json", "utf-8"));
    const map = {};
    for (const m of parsed) if (m.mn) map[m.tmdbId] = m.mn;
    return map;
  } catch (e) {
    return {};
  }
}

// Signalements « pas disponible sur cette plateforme » posés depuis l'app
// (champ "reported" de enriched.json) : le robot reconstruit les fiches à
// chaque passage, il doit donc les recopier pour ne pas les perdre.
function loadPreviousReported() {
  try {
    const parsed = JSON.parse(fs.readFileSync("public/data/enriched.json", "utf-8"));
    const map = {};
    for (const m of parsed) if (m.reported) map[m.tmdbId] = m.reported;
    return map;
  } catch (e) {
    return {};
  }
}

function loadPreviousAbonnements() {
  try {
    const raw = fs.readFileSync("public/data/enriched.json", "utf-8");
    const parsed = JSON.parse(raw);
    const map = {};
    const availableSinceMap = {};
    for (const m of parsed) {
      map[m.tmdbId] = new Set(m.providers?.abonnement || []);
      if (m.availableSince) availableSinceMap[m.tmdbId] = m.availableSince;
    }
    return { abonnements: map, availableSince: availableSinceMap };
  } catch (e) {
    return { abonnements: {}, availableSince: {} };
  }
}

function loadHistory() {
  try {
    const raw = fs.readFileSync("public/data/history.json", "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

// Journal des suppressions — trace visible dans Historique de toute fiche
// retirée de CinéRadar (manuellement, après envoi vers CinéMaison, ou
// automatiquement car sortie d'une watchlist), pour repérer facilement un
// souci éventuel (ex: retrait automatique inattendu).
function loadDeletionLog() {
  try {
    const raw = fs.readFileSync("public/data/deletion-log.json", "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

async function findMovie(title, year) {
  const url = `${BASE}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(title)}&year=${year}&language=fr-FR`;
  const res = await fetch(url);
  if (!res.ok) {
    console.log(`  ⚠️ TMDB a répondu ${res.status} pour la recherche de "${title}" — ignoré pour cette fois.`);
    return null;
  }
  const data = await res.json();
  return data.results?.[0] || null;
}

// Utilisée pour les titres venus d'une watchlist Letterboxd, où l'année
// n'est pas disponible côté scraping — on prend le résultat le plus
// populaire (tri par défaut de TMDB), qui correspond en pratique presque
// toujours au bon film pour un titre suffisamment précis.
async function findMovieByTitleOnly(title) {
  const url = `${BASE}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(title)}&language=fr-FR`;
  const res = await fetch(url);
  if (!res.ok) {
    console.log(`  ⚠️ TMDB a répondu ${res.status} pour la recherche de "${title}" — ignoré pour cette fois.`);
    return null;
  }
  const data = await res.json();
  return data.results?.[0] || null;
}

// ─────────────────────────────────────────────────────────────
// WATCHLISTS LETTERBOXD — scraping "best effort" des pages publiques.
// Comme pour les notes Letterboxd, il n'y a pas d'API officielle : on
// extrait les titres depuis le HTML. Plusieurs motifs de repli sont
// tentés, et un avertissement clair est loggé si rien n'est trouvé (utile
// si Letterboxd change la structure de sa page un jour).
// ─────────────────────────────────────────────────────────────
function decodeHtmlEntities(str) {
  return str
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?34;/g, '"');
}

function extractWatchlistTitles(html) {
  // On retourne des triplets {title, year, slug} — year peut être null si
  // non trouvée. Le texte alt des affiches Letterboxd est généralement au
  // format "Titre (Année)" : on sépare les deux plutôt que de chercher le
  // titre brut sur TMDB avec l'année collée dedans (ce qui fait échouer la
  // recherche à tous les coups). Le "slug" (ex: "dune-1984") est capturé
  // séparément puis recollé par position d'apparition dans la page, pour
  // reconstruire le vrai lien Letterboxd du film (plutôt que de le deviner
  // depuis le titre, ce qui risquerait de tomber sur la mauvaise fiche).
  function splitTitleYear(raw) {
    const m = raw.match(/^(.*)\s\((\d{4})\)$/);
    if (m) return { title: m[1].trim(), year: m[2] };
    return { title: raw.trim(), year: null };
  }

  // Slugs, dans l'ordre d'apparition (ex: /film/dune-1984/ -> "dune-1984")
  const slugs = [];
  let slugRe = /data-target-link="\/film\/([^"\/]+)\/"/g;
  let sm;
  while ((sm = slugRe.exec(html))) slugs.push(sm[1]);

  // Titres (+ année si dispo), dans l'ordre d'apparition — même ordre que
  // les slugs puisque chaque affiche a les deux dans son bloc HTML.
  const rawItems = [];
  function pushRaw(rawTitle, rawYear) {
    const { title, year } = rawYear ? { title: rawTitle.trim(), year: rawYear } : splitTitleYear(rawTitle);
    if (!title || title.length < 2) return;
    rawItems.push({ title, year });
  }

  let re = /data-film-name="([^"]+)"[^>]*data-film-release-year="(\d{4})"/g;
  let m;
  while ((m = re.exec(html))) pushRaw(decodeHtmlEntities(m[1]), m[2]);

  if (rawItems.length === 0) {
    re = /data-film-name="([^"]+)"/g;
    while ((m = re.exec(html))) pushRaw(decodeHtmlEntities(m[1]), null);
  }

  if (rawItems.length === 0) {
    re = /data-item-name="([^"]+)"/g;
    while ((m = re.exec(html))) pushRaw(decodeHtmlEntities(m[1]), null);
  }

  if (rawItems.length === 0) {
    re = /<img[^>]+alt="([^"]+)"[^>]*class="image"/g;
    while ((m = re.exec(html))) {
      const t = decodeHtmlEntities(m[1]);
      if (t && t.length > 1) pushRaw(t, null);
    }
  }

  // Recolle titre/année avec le slug au même index (même ordre d'apparition
  // dans la page). Si les décomptes ne correspondent pas (structure de page
  // inattendue), on garde quand même les titres, juste sans lien direct.
  const items = new Map();
  rawItems.forEach((it, i) => {
    const key = `${it.title}::${it.year || ""}`;
    if (!items.has(key)) {
      items.set(key, { ...it, slug: slugs[i] || null });
    }
  });

  return [...items.values()];
}

async function fetchWatchlistPage(username, page) {
  const url = `https://letterboxd.com/${username}/watchlist/page/${page}/`;
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      },
    });
    if (!res.ok) return { items: [], hasNext: false };
    const html = await res.text();
    const items = extractWatchlistTitles(html);
    const hasNext = html.includes(`/${username}/watchlist/page/${page + 1}/`);
    return { items, hasNext };
  } catch (e) {
    console.log(`  Erreur en lisant la watchlist de ${username} (page ${page}) : ${e.message}`);
    return { items: [], hasNext: false };
  }
}

async function fetchFullWatchlist(username) {
  const all = new Map();
  let page = 1;
  while (page <= 15) {
    const { items, hasNext } = await fetchWatchlistPage(username, page);
    items.forEach((it) => all.set(`${it.title}::${it.year || ""}`, it));
    if (items.length === 0 || !hasNext) break;
    page++;
  }
  if (all.size === 0) {
    console.log(
      `  ⚠️ Aucun film trouvé sur la watchlist de ${username} — soit elle est vide, soit la structure de la page Letterboxd a changé.`
    );
  }
  return [...all.values()];
}

function loadWatchlistDismissed() {
  try {
    const raw = fs.readFileSync("public/data/watchlist-dismissed.json", "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

async function syncWatchlists(inputMovies, history) {
  const watchlists = SETTINGS.letterboxdWatchlists || {};
  const people = Object.entries(watchlists).filter(([, username]) => username && username.trim());
  if (people.length === 0) return { newEntries: [], review: [], removedTmdbIds: [] };

  const knownTitleYear = new Set(
    inputMovies.map((m) => `${normalize(m.title)}::${m.year}`).concat(history.map((h) => `${normalize(h.title)}::${h.year}`))
  );
  const knownTmdbIds = new Set(
    [...inputMovies.map((m) => m.tmdbId), ...history.map((h) => h.tmdbId)].filter(Boolean).map(String)
  );

  // Mémoire permanente des conflits déjà "Ignorés" via l'app — sans ça, le
  // fichier de file d'attente étant régénéré à chaque passage, un film
  // ignoré réapparaissait à la synchronisation suivante (bug signalé).
  const dismissedKeys = new Set(loadWatchlistDismissed());

  const newEntries = [];
  const review = [];

  // Utilisés pour détecter les retraits (film plus sur la watchlist) —
  // seules les personnes dont le scan a trouvé AU MOINS un film comptent
  // comme "fiables" ce coup-ci. Si le scan d'une watchlist ne trouve rien
  // du tout, on ne supprime rien pour elle par sécurité (mieux vaut garder
  // un film en trop qu'en perdre par erreur suite à un scan raté).
  const currentWatchlistTmdbIds = new Set();
  const reliableScanPeople = new Set();

  for (const [person, username] of people) {
    console.log(`Lecture de la watchlist Letterboxd de ${person} (${username})...`);
    const items = await fetchFullWatchlist(username);
    console.log(`  ${items.length} film(s) trouvé(s) sur la watchlist.`);
    if (items.length === 0) continue;
    reliableScanPeople.add(person);

    for (const { title, year, slug } of items) {
      try {
        // Petite pause entre chaque appel TMDB — une watchlist peut
        // contenir plusieurs dizaines de titres à vérifier d'affilée, sans
        // throttle on risque de se faire limiter (429) par TMDB en rafale.
        await new Promise((resolve) => setTimeout(resolve, 150));

        const found = year ? await findMovie(title, year) : await findMovieByTitleOnly(title);
        if (!found) {
          const key = `title:${normalize(title)}:${person}`;
          if (dismissedKeys.has(key)) continue;
          review.push({
            key,
            title: year ? `${title} (${year})` : title,
            person,
            reason: "introuvable",
            detectedAt: new Date().toISOString(),
          });
          continue;
        }

        // Toujours enregistré, même pour un film déjà connu — sert à la
        // détection des retraits ci-dessous.
        currentWatchlistTmdbIds.add(String(found.id));

        if (knownTmdbIds.has(String(found.id))) {
          const key = `tmdb:${found.id}:${person}`;
          if (dismissedKeys.has(key)) continue;
          const inActive = inputMovies.some((m) => String(m.tmdbId) === String(found.id));
          review.push({
            key,
            title: found.title,
            person,
            reason: inActive ? "deja_present" : "deja_recherche",
            detectedAt: new Date().toISOString(),
          });
          continue;
        }

        const newEntry = {
          title: found.title,
          year: found.release_date ? parseInt(found.release_date.slice(0, 4), 10) : null,
          director: "",
          // Priorité au vrai slug capturé sur la page (le plus précis) ; à
          // défaut, letterboxd.com/tmdb/{id} redirige automatiquement vers la
          // bonne fiche — fiable à 100%, contrairement à une estimation basée
          // sur le titre qui pouvait tomber sur un homonyme.
          letterboxdUrl: slug ? `https://letterboxd.com/film/${slug}/` : `https://letterboxd.com/tmdb/${found.id}/`,
          tmdbId: found.id,
          wantedBy: person,
          addedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        newEntries.push(newEntry);
        knownTmdbIds.add(String(found.id));
        knownTitleYear.add(`${normalize(newEntry.title)}::${newEntry.year}`);
        console.log(`  + Nouveau film détecté : "${newEntry.title}" (${newEntry.year}) — voulu par ${person}`);
      } catch (e) {
        console.log(`  ⚠️ Erreur en traitant "${title}" (watchlist de ${person}) : ${e.message} — ignoré pour cette fois.`);
      }
    }
  }

  // Retrait : tout film "voulu par" quelqu'un dont le scan a réussi ce
  // coup-ci, mais qui n'apparaît plus sur AUCUNE watchlist actuellement
  // scannée avec succès (peu importe pourquoi il en est sorti — vu,
  // changement d'avis, etc.).
  const removedTmdbIds = [];
  for (const movie of inputMovies) {
    if (!movie.wantedBy || !movie.tmdbId) continue;
    if (!reliableScanPeople.has(movie.wantedBy)) continue;
    if (!currentWatchlistTmdbIds.has(String(movie.tmdbId))) {
      removedTmdbIds.push(String(movie.tmdbId));
      console.log(`  - "${movie.title}" n'est plus sur la watchlist de ${movie.wantedBy} — retiré de CinéRadar.`);
    }
  }

  return { newEntries, review, removedTmdbIds };
}

const LB_RETRY_DAYS = 7;

// Titres connus du film, du plus fiable au moins fiable : Letterboxd nomme ses
// pages d'après le titre international (souvent anglais).
async function collectLetterboxdTitles(details, movie) {
  const titles = [details.original_title, details.title, movie.title];
  try {
    const res = await fetch(`${BASE}/movie/${details.id}/translations?api_key=${API_KEY}`);
    if (res.ok) {
      const data = await res.json();
      const en = (data.translations || []).find((t) => t.iso_639_1 === "en");
      if (en?.data?.title) titles.splice(1, 0, en.data.title);
    }
  } catch {
    // les titres connus suffisent
  }
  return [...new Set(titles.filter(Boolean))].slice(0, 4);
}

async function getDetails(id, mediaType = "movie") {
  const res = await fetch(detailsUrl(id, mediaType, API_KEY));
  if (!res.ok) {
    throw new Error(`TMDB a répondu ${res.status} pour ${mediaType === "tv" ? "la série" : "le film"} ${id}`);
  }
  return normalizeDetails(await res.json(), mediaType);
}

function splitProviders(fr) {
  const allFlatrate = (fr?.flatrate || []).map((p) => p.provider_name);

  // Seuls tes abonnements réels (activés dans Paramètres) sont classés en "abonnement"
  const abonnement = allFlatrate.filter((name) => isMySubscription(name));

  // Le reste (location/achat, + les abonnements TMDB que tu n'as pas activés) va en "vod"
  const flatrateNonAbonnes = allFlatrate.filter((name) => !isMySubscription(name));
  const vod = [...flatrateNonAbonnes, ...(fr?.rent || []), ...(fr?.buy || [])].map((p) =>
    typeof p === "string" ? p : p.provider_name
  );

  return {
    abonnement: [...new Set(abonnement)],
    vod: [...new Set(vod)],
  };
}

async function getLetterboxdRating(url, attempt = 1) {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      },
    });
    if (!res.ok) {
      console.log(`  ⚠️ Letterboxd a répondu ${res.status} pour ${url}`);
      return { rating: null, votes: null };
    }
    const html = await res.text();

    // Diagnostic : le lien /tmdb/{id} est censé rediriger automatiquement
    // (HTTP 301/302) vers la vraie fiche /film/{slug}/ — fetch() suit ces
    // redirections tout seul, donc res.url doit refléter l'URL finale. Si
    // ce n'est pas le cas (toujours /tmdb/...), la redirection n'a pas eu
    // lieu comme attendu, ce qui explique une note introuvable.
    if (attempt === 1 && url.includes("/tmdb/")) {
      console.log(`  Lien tmdb → URL finale après redirection : ${res.url}`);
    }

    const ldJsonMatch = html.match(/"ratingValue"\s*:\s*"?([\d.]+)"?[\s\S]{0,200}?"ratingCount"\s*:\s*"?([\d,]+)"?/);
    if (ldJsonMatch) {
      const rating = parseFloat(ldJsonMatch[1]);
      const votes = parseInt(ldJsonMatch[2].replace(/,/g, ""), 10);
      if (!isNaN(rating) && !isNaN(votes)) {
        return { rating, votes };
      }
    }

    const tooltipMatch = html.match(/Weighted average of ([\d.]+) based on ([\d,]+)\s*ratings?/i);
    if (tooltipMatch) {
      const rating = parseFloat(tooltipMatch[1]);
      const votes = parseInt(tooltipMatch[2].replace(/,/g, ""), 10);
      if (!isNaN(rating) && !isNaN(votes)) {
        return { rating, votes };
      }
    }

    const metaMatch = html.match(/name="twitter:data2" content="([\d.]+) out of 5"/);
    if (metaMatch) {
      const rating = parseFloat(metaMatch[1]);
      if (!isNaN(rating)) {
        return { rating, votes: null };
      }
    }

    // Repli : si res.url n'a pas changé (redirection non suivie par
    // fetch, ex: redirection faite en JavaScript côté client plutôt qu'en
    // HTTP), on cherche l'URL réelle dans le HTML lui-même (balise
    // canonique ou meta-refresh) et on retente une seule fois dessus.
    if (attempt === 1 && url.includes("/tmdb/")) {
      const canonicalMatch = html.match(/<link rel="canonical" href="(https:\/\/letterboxd\.com\/film\/[^"]+)"/);
      const refreshMatch = html.match(/http-equiv="refresh" content="[^"]*url=(https:\/\/letterboxd\.com\/film\/[^"]+)"/i);
      const realUrl = canonicalMatch?.[1] || refreshMatch?.[1];
      if (realUrl && realUrl !== url) {
        console.log(`  Repli : nouvelle tentative sur l'URL réelle trouvée dans la page (${realUrl})`);
        return getLetterboxdRating(realUrl, 2);
      }
    }

    console.log(`  ⚠️ Aucune note trouvée sur la page Letterboxd (${res.url}) — structure inattendue ou fiche vide.`);
    return { rating: null, votes: null };
  } catch (e) {
    console.log(`  Letterboxd indisponible (${e.message})`);
    return { rating: null, votes: null };
  }
}

function buildMovieRowHtml(item) {
  const posterCell = item.poster
    ? `<img src="${item.poster}" width="60" height="90" style="display:block;border-radius:4px;object-fit:cover;" alt="${item.title}" />`
    : `<div style="width:60px;height:90px;background:#241D16;border-radius:4px;"></div>`;

  const letterboxdButton = item.letterboxdUrl
    ? `<a href="${item.letterboxdUrl}" style="display:inline-block;margin-top:10px;padding:6px 12px;border:1px solid #E7A23A;border-radius:4px;font-family:'Courier New',monospace;font-size:10px;color:#E7A23A;text-decoration:none;letter-spacing:0.5px;">VOIR SUR LETTERBOXD →</a>`
    : "";

  return `
    <tr>
      <td style="padding:14px 20px;border-top:1px solid #37301F;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
          <tr>
            <td width="60" valign="top">${posterCell}</td>
            <td style="padding-left:14px;" valign="top">
              <div style="font-family:Georgia,'Times New Roman',serif;font-size:17px;font-weight:700;color:#F3ECDF;line-height:1.2;">${item.title}</div>
              <div style="font-family:'Courier New',monospace;font-size:11px;letter-spacing:0.5px;color:#E7A23A;margin-top:6px;text-transform:uppercase;">
                Disponible sur ${item.providers.join(", ")}
              </div>
              ${letterboxdButton}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  `;
}

function buildEmailHtml(newlyAvailable) {
  const rows = newlyAvailable.map(buildMovieRowHtml).join("");
  const intro =
    newlyAvailable.length > 1
      ? `${newlyAvailable.length} films sont maintenant disponibles sur tes abonnements :`
      : "Un film est maintenant disponible sur tes abonnements :";

  return `
    <div style="background:#0D0B08;padding:32px 12px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:480px;margin:0 auto;background:#1D1812;border:1px solid #37301F;border-radius:10px;overflow:hidden;">
        <tr>
          <td style="padding:24px 20px 18px;text-align:center;border-bottom:1px solid #37301F;">
            <div style="font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:700;letter-spacing:1px;color:#F3ECDF;">
              CINÉ<span style="color:#E7A23A;">RADAR</span>
            </div>
            <div style="font-family:'Courier New',monospace;font-size:10px;letter-spacing:2px;color:#93877A;margin-top:6px;text-transform:uppercase;">
              Nouvelle disponibilité
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:18px 20px 6px;">
            <div style="font-family:Georgia,'Times New Roman',serif;font-size:15px;color:#F3ECDF;">
              ${intro}
            </div>
          </td>
        </tr>
        <tr>
          <td>
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
              ${rows}
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 20px 22px;text-align:center;">
            <div style="font-family:'Courier New',monospace;font-size:10px;color:#5A5148;">
              Envoyé automatiquement par CinéRadar
            </div>
          </td>
        </tr>
      </table>
    </div>
  `;
}

async function sendNotificationEmail(newlyAvailable, notifyEmails) {
  if (!notifyEmails || notifyEmails.length === 0) {
    console.log("Aucune adresse email configurée dans Paramètres, notification ignorée.");
    return;
  }
  if (!process.env.RESEND_API_KEY) {
    console.log("RESEND_API_KEY absent, impossible d'envoyer l'email.");
    return;
  }
  const textVersion = newlyAvailable
    .map((item) => `${item.title} - disponible sur ${item.providers.join(", ")}`)
    .join("\n");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "CinéRadar <onboarding@resend.dev>",
        to: notifyEmails,
        subject: `CinéRadar : ${newlyAvailable.length} film(s) disponible(s) sur vos abonnements`,
        html: buildEmailHtml(newlyAvailable),
        text: textVersion,
      }),
    });
    if (!res.ok) {
      const details = await res.text();
      console.log(`Erreur d'envoi d'email (${res.status}) : ${details}`);
      return;
    }
    console.log(`Email envoyé à ${notifyEmails.join(", ")} (${newlyAvailable.length} film(s)).`);
  } catch (e) {
    console.log(`Erreur d'envoi d'email : ${e.message}`);
  }
}

async function main() {
  const startedAt = new Date().toISOString();
  clearPending();
  let input = JSON.parse(fs.readFileSync("data/movies.json", "utf-8"));
  const previousAbonnements = loadPreviousAbonnements();
  let history = loadHistory();
  const historyIds = new Set(history.map((h) => String(h.tmdbId)));
  let deletionLog = loadDeletionLog();
  // Logos des plateformes : on repart du fichier précédent pour ne rien perdre.
  let providerLogos = {};
  try {
    providerLogos = JSON.parse(fs.readFileSync("public/data/provider-logos.json", "utf-8")) || {};
  } catch {
    providerLogos = {};
  }

  // Watchlists Letterboxd : les nouveaux films détectés sont ajoutés à
  // `input` avant la boucle d'enrichissement, pour être traités dans la
  // même passe (affiche, disponibilité, etc. calculés directement).
  const { newEntries: watchlistNewEntries, review: watchlistReview, removedTmdbIds } = await syncWatchlists(input, history);
  input.push(...watchlistNewEntries);

  // Retire les films qui ne sont plus sur leur watchlist d'origine — et
  // retire aussi leur trace de la mémoire permanente (history.json), pour
  // qu'un retour ultérieur sur la même watchlist soit traité comme un
  // ajout normal plutôt que d'être bloqué par la protection anti-doublon.
  if (removedTmdbIds.length > 0) {
    const removedSet = new Set(removedTmdbIds);
    const removedMovies = input.filter((m) => removedSet.has(String(m.tmdbId)));
    removedMovies.forEach((m) => {
      deletionLog.push({
        title: m.title,
        year: m.year,
        tmdbId: m.tmdbId,
        reason: "watchlist",
        wantedBy: m.wantedBy || null,
        deletedAt: new Date().toISOString(),
      });
    });
    input = input.filter((m) => !removedSet.has(String(m.tmdbId)));
    history = history.filter((h) => !removedSet.has(String(h.tmdbId)));
    historyIds.clear();
    history.forEach((h) => historyIds.add(String(h.tmdbId)));
    console.log(`${removedTmdbIds.length} film(s) retiré(s) de CinéRadar (plus sur leur watchlist d'origine).`);
  }

  const newlyAvailable = [];
  const unmatched = [];
  // Vraies erreurs (panne TMDB, réseau...) distinctes des "introuvables sur
  // TMDB" (cas normal, déjà visible dans l'onglet Historique via unmatched) —
  // celles-ci sont ce qu'on veut signaler comme un vrai souci du passage.
  const runErrors = [];
  const output = [];
  const MN_ENABLED = ENABLED_KEYS.includes("mediatheque");
  const previousMn = MN_ENABLED ? loadPreviousMn() : {};
  let lbResolved = 0;
  let mnFound = 0;
  let mnKept = 0;

  for (const movie of input) {
    console.log(`Recherche : ${movie.title} (${movie.year})`);
    try {
    // Si le tmdbId est déjà connu (film ajouté via recherche en direct ou
    // via une watchlist), on va droit au but au lieu de re-chercher par
    // titre/année — plus fiable, et indispensable si l'année est absente.
    const found = movie.tmdbId ? { id: movie.tmdbId } : await findMovie(movie.title, movie.year);
    if (!found) {
      console.log(`  Introuvable sur TMDB, marqué en erreur.`);
      unmatched.push({
        title: movie.title,
        year: movie.year,
        director: movie.director,
        letterboxdUrl: movie.letterboxdUrl || null,
        addedAt: movie.addedAt || movie.updatedAt || null,
        updatedAt: movie.updatedAt || null,
      });
      continue;
    }
    const mediaType = mediaTypeOf(movie);
    const details = await getDetails(found.id, mediaType);

    // Mémorise le tmdbId dès la première synchronisation (pas seulement à
    // l'édition) : ça fiabilise tout futur matching (édition, suppression)
    // même si le titre/année saisis à l'origine diffèrent légèrement de
    // ceux que TMDB renvoie — évite les fiches en double.
    if (String(movie.tmdbId) !== String(details.id)) {
      movie.tmdbId = details.id;
    }

    // Historique permanent : mémorise ce film comme "déjà recherché" une
    // bonne fois pour toutes, même s'il est supprimé de la bibliothèque
    // plus tard — sert à prévenir les doublons (ajout manuel ou watchlist).
    if (!historyIds.has(String(details.id))) {
      historyIds.add(String(details.id));
      history.push({
        title: details.title,
        year: details.release_date?.slice(0, 4) || movie.year,
        tmdbId: details.id,
        addedAt: movie.updatedAt || new Date().toISOString(),
      });
    }

    const director = details.credits?.crew?.find((c) => c.job === "Director");
    const cast = (details.credits?.cast || []).slice(0, 5).map((c) => c.name);
    const fr = details["watch/providers"]?.results?.FR;
    const providers = splitProviders(fr);

    // Médiathèque numérique : absente de TMDB, détectée via la fonction Paris
    // de CinéRadar (voir api/_shared/mediatheque.cjs). Jamais bloquant, et en
    // cas d'échec on garde le résultat précédent.
    let mn = null;
    if (MN_ENABLED && mediaType === "movie") {
      const res = await checkMediatheque(
        { title: details.title, altTitle: movie.title, year: details.release_date?.slice(0, 4) || movie.year, director: director?.name || movie.director },
        previousMn[details.id],
        { baseUrl: process.env.CINERADAR_BASE_URL || undefined }
      );
      mn = res.mn;
      if (res.kept) mnKept++;
      if (mn) {
        mnFound++;
        if (!providers.abonnement.includes(MN_PLATFORM)) providers.abonnement.push(MN_PLATFORM);
      }
    }
    try {
      collectProviderLogos(fr, providerLogos);
    } catch {
      // les logos ne doivent jamais faire échouer le passage
    }
    const posterUrl = details.poster_path ? `https://image.tmdb.org/t/p/w500${details.poster_path}` : null;

    const prevSet = previousAbonnements.abonnements[details.id] || new Set();
    const newProviders = providers.abonnement.filter((p) => !prevSet.has(p));
    if (newProviders.length > 0) {
      newlyAvailable.push({
        title: details.title,
        providers: newProviders,
        poster: posterUrl,
        letterboxdUrl: movie.letterboxdUrl || null,
      });
    }

    // Date à laquelle le film est devenu disponible sur un abonnement : ne change
    // que si un nouveau fournisseur vient d'apparaître, sinon on garde la valeur
    // précédente (pour ne pas faire "remonter" un film déjà disponible depuis longtemps).
    let availableSinceValue = null;
    if (providers.abonnement.length > 0) {
      const previousValue = previousAbonnements.availableSince[details.id];
      availableSinceValue = newProviders.length > 0 || !previousValue ? new Date().toISOString() : previousValue;
    }

    let letterboxdRating = null;
    let letterboxdVotes = null;
    if (movie.letterboxdUrl && isUnresolvedLink(movie.letterboxdUrl)) {
      // Letterboxd bloque (403) les liens /tmdb/<id>/ et /imdb/<id>/ depuis les
      // serveurs. On retrouve la vraie fiche /film/<nom>/ à partir des titres
      // (via la fonction de production), puis on mémorise ce lien direct.
      const lastTry = movie.lbTriedAt ? Date.parse(movie.lbTriedAt) : 0;
      if (Date.now() - lastTry < LB_RETRY_DAYS * 86400000) {
        console.log(`  Letterboxd : fiche introuvable récemment, nouvel essai plus tard.`);
      } else {
        console.log(`  Recherche de la fiche Letterboxd par titre...`);
        const titles = await collectLetterboxdTitles(details, movie);
        const res = await lookupLetterboxd(
          { tmdbId: details.id, year: details.release_date?.slice(0, 4) || movie.year, titles },
          { baseUrl: process.env.CINERADAR_BASE_URL || undefined }
        );
        if (res.status === "found") {
          console.log(`  Fiche Letterboxd trouvée : ${res.url} (${res.rating ?? "sans note"})`);
          movie.letterboxdUrl = res.url;
          delete movie.lbTriedAt;
          letterboxdRating = res.rating;
          letterboxdVotes = res.votes;
          lbResolved++;
        } else if (res.status === "absent") {
          console.log(`  Letterboxd : aucune fiche trouvée par titre.`);
          movie.lbTriedAt = new Date().toISOString();
        } else {
          console.log(`  ⚠️ Letterboxd : recherche impossible (${res.why}), nouvel essai au prochain passage.`);
        }
      }
    } else if (movie.letterboxdUrl) {
      console.log(`  Récupération de la note Letterboxd...`);
      const lb = await getLetterboxdRating(movie.letterboxdUrl);
      letterboxdRating = lb.rating;
      letterboxdVotes = lb.votes;
    }

    output.push({
      tmdbId: details.id,
      title: details.title,
      year: details.release_date?.slice(0, 4),
      director: director?.name || movie.director,
      poster: posterUrl,
      synopsis: details.overview,
      genres: (details.genres || []).map((g) => g.name),
      cast,
      tmdbRating: details.vote_average,
      tmdbVotes: details.vote_count,
      letterboxdRating,
      letterboxdVotes,
      imdbId: details.imdb_id,
      letterboxdUrl: movie.letterboxdUrl || null,
      providers,
      ...(mn ? { mn } : {}),
      ...(mediaType === "tv" ? { mediaType: "tv", seasons: details.number_of_seasons || null } : {}),
      availableSince: availableSinceValue,
      wantedBy: movie.wantedBy || null,
      // "addedAt" ne change jamais après la création (contrairement à
      // "updatedAt", qui avance à chaque modification via l'app) — repli
      // sur updatedAt pour les fiches créées avant l'introduction de ce champ.
      addedAt: movie.addedAt || movie.updatedAt || null,
      updatedAt: movie.updatedAt || null,
      lastChecked: new Date().toISOString(),
    });
    } catch (e) {
      // Un souci ponctuel (TMDB en erreur, réseau, etc.) sur CE film ne
      // doit jamais faire échouer tout le passage — on le signale, on le
      // marque en erreur, et on continue avec les films suivants. Avant ce
      // correctif, une seule panne isolée faisait échouer "All jobs" sur
      // GitHub Actions, empêchant même les films sans souci d'être
      // rafraîchis ce jour-là.
      console.log(`  ⚠️ Erreur en traitant "${movie.title}" : ${e.message} — ignoré pour cette fois.`);
      runErrors.push({ title: movie.title, message: e.message });
      unmatched.push({
        title: movie.title,
        year: movie.year,
        director: movie.director,
        letterboxdUrl: movie.letterboxdUrl || null,
        addedAt: movie.addedAt || movie.updatedAt || null,
        updatedAt: movie.updatedAt || null,
      });
    }
  }

  if (lbResolved > 0) console.log(`Letterboxd : ${lbResolved} fiche(s) retrouvée(s) par titre (lien direct mémorisé).`);
  if (MN_ENABLED) {
    console.log(`Médiathèque numérique : ${mnFound} film(s) disponible(s)${mnKept ? `, ${mnKept} recherche(s) en échec (résultat précédent conservé)` : ""}.`);
  }

  const previousReported = loadPreviousReported();
  for (const entry of output) {
    if (previousReported[entry.tmdbId]) entry.reported = previousReported[entry.tmdbId];
  }
  // Retour automatique des films signalés « pas disponible » (voir
  // api/_shared/reports.cjs). Jamais bloquant.
  try {
    const reportStats = applyReportEvaluation(output, new Date().toISOString());
    if (reportStats.dropped || reportStats.returned || reportStats.newPlatform) {
      console.log(
        `Signalements : ${reportStats.returned} retour(s) effacé(s), ${reportStats.newPlatform} nouvelle(s) plateforme(s) effacée(s), ${reportStats.dropped} disparition(s) notée(s).`
      );
    }
  } catch (e) {
    console.log(`Signalements : évaluation ignorée (${e.message}).`);
  }

  // Second avis Watchmode sur la disponibilité (voir api/_shared/watchmode.cjs).
  // Jamais bloquant : sans clé, en cas de quota atteint ou de panne, le
  // passage continue normalement et les anciens résultats sont conservés.
  try {
    const wmStats = await applyWatchmodeChecks(output.filter((e) => e.mediaType !== "tv"), loadPreviousWm(), {
      apiKey: process.env.WATCHMODE_API_KEY,
      log: console.log,
    });
    if (wmStats.skippedNoKey) {
      console.log("Watchmode : pas de clé configurée, second avis ignoré.");
    } else {
      console.log(`Watchmode : ${wmStats.checked} film(s) contrôlé(s), ${wmStats.mismatches} désaccord(s)${wmStats.stoppedEarly ? " (contrôle interrompu : plafond ou quota)" : ""}.`);
    }
  } catch (e) {
    console.log(`Watchmode : second avis ignoré (${e.message}).`);
  }

  fs.mkdirSync(path.dirname("public/data/enriched.json"), { recursive: true });
  fs.writeFileSync("public/data/enriched.json", JSON.stringify(output, null, 2));
  fs.writeFileSync("public/data/unmatched.json", JSON.stringify(unmatched, null, 2));
  try {
    fs.writeFileSync("public/data/provider-logos.json", JSON.stringify(sortedLogoMap(providerLogos), null, 2));
  } catch (e) {
    console.log(`Logos des plateformes non enregistrés (${e.message}).`);
  }
  fs.writeFileSync("public/data/history.json", JSON.stringify(history, null, 2));
  fs.writeFileSync("public/data/watchlist-review.json", JSON.stringify(watchlistReview, null, 2));
  // Plafonné aux 100 suppressions les plus récentes, pour ne pas grossir indéfiniment
  fs.writeFileSync("public/data/deletion-log.json", JSON.stringify(deletionLog.slice(-100), null, 2));
  // Réécrit data/movies.json avec les tmdbId mémorisés au passage (voir plus
  // haut) — sans effet si rien n'a changé, le workflow ne commitera rien.
  fs.writeFileSync("data/movies.json", JSON.stringify(input, null, 2) + "\n");

  // Trace du passage — lue par l'app (onglet Historique) pour savoir quand
  // le robot est passé pour la dernière fois, ce qui l'a déclenché, et s'il
  // y a eu un souci. GITHUB_EVENT_NAME est fourni automatiquement par
  // GitHub Actions ; absent en local (juste "local" dans ce cas).
  const triggerLabels = {
    workflow_dispatch: "manuel (bouton dans l'app)",
    schedule: "automatique",
    push: "push sur movies.json",
  };
  fs.writeFileSync(
    "public/data/last-run.json",
    JSON.stringify(
      {
        startedAt,
        finishedAt: new Date().toISOString(),
        trigger: triggerLabels[process.env.GITHUB_EVENT_NAME] || "local",
        status: runErrors.length > 0 ? "error" : "success",
        moviesChecked: output.length,
        unmatchedCount: unmatched.length,
        newlyAvailableCount: newlyAvailable.length,
        errors: runErrors,
      },
      null,
      2
    )
  );

  console.log(
    `Terminé : ${output.length} film(s) mis à jour, ${unmatched.length} en erreur, ${watchlistNewEntries.length} ajouté(s) via watchlist, ${removedTmdbIds.length} retiré(s) (plus sur leur watchlist), ${watchlistReview.length} à vérifier.`
  );

  if (newlyAvailable.length > 0) {
    if (process.env.DEFER_EMAIL === "1") {
      // Workflow GitHub : l'e-mail part après l'enregistrement réussi (voir
      // sendPendingNotification), pour ne pas être renvoyé à chaque nouvelle
      // tentative de calcul en cas de collision.
      console.log(`${newlyAvailable.length} film(s) nouvellement disponible(s), notification mise en attente (envoyée après l'enregistrement).`);
      savePending(newlyAvailable);
    } else {
      console.log(`${newlyAvailable.length} film(s) nouvellement disponible(s), envoi de la notification...`);
      await sendNotificationEmail(newlyAvailable, SETTINGS.notifyEmails);
    }
  } else {
    console.log("Aucune nouvelle disponibilité à notifier.");
    clearPending();
  }
}

// Appelé par le workflow une fois l'enregistrement réussi : envoie l'e-mail
// mis en attente (une seule fois), puis retire le fichier. Ne fait jamais
// échouer le passage.
async function sendPendingNotification() {
  try {
    const pending = loadPending();
    if (pending.length === 0) {
      console.log("Aucune notification en attente.");
      return;
    }
    console.log(`${pending.length} film(s) nouvellement disponible(s), envoi de la notification...`);
    await sendNotificationEmail(pending, SETTINGS.notifyEmails);
    clearPending();
  } catch (e) {
    console.log(`Notification en attente non envoyée : ${e.message}`);
  }
}

const entry = process.argv.includes("--send-pending") ? sendPendingNotification() : main();
entry.catch((e) => {
  console.error("Le passage a échoué :", e);
  // Erreur fatale (ex: movies.json illisible) — le passage n'a même pas pu
  // aller au bout, donc pas de compteurs détaillés disponibles, mais on
  // laisse quand même une trace claire plutôt que rien du tout.
  try {
    fs.mkdirSync("public/data", { recursive: true });
    fs.writeFileSync(
      "public/data/last-run.json",
      JSON.stringify(
        {
          startedAt: new Date().toISOString(),
          finishedAt: new Date().toISOString(),
          trigger:
            { workflow_dispatch: "manuel (bouton dans l'app)", schedule: "automatique", push: "push sur movies.json" }[
              process.env.GITHUB_EVENT_NAME
            ] || "local",
          status: "fatal",
          moviesChecked: 0,
          unmatchedCount: 0,
          newlyAvailableCount: 0,
          errors: [{ title: null, message: e.message }],
        },
        null,
        2
      )
    );
  } catch {}
  process.exit(1);
});
