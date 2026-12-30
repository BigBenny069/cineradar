import { mediaTypeOf, detailsUrl, normalizeDetails } from "./_shared/tmdb-details.cjs";
import { checkRateLimit, recordFailedAttempt, recordSuccess, getClientIdentifier } from "./_shared/rateLimiter.cjs";

import { normalize, DEFAULT_ENABLED, createIsMySubscription } from "./_shared/subscriptions.cjs";
import { withMediathequeProvider } from "./_shared/mediatheque.cjs";

async function githubGet(apiUrl, token) {
  const res = await fetch(apiUrl, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
  });
  if (res.status === 404) return { content: null, sha: null };
  if (!res.ok) throw new Error(`Lecture impossible (${res.status})`);
  const fileData = await res.json();
  const content = Buffer.from(fileData.content, "base64").toString("utf-8");
  return { content: JSON.parse(content), sha: fileData.sha };
}

async function githubPut(apiUrl, token, data, sha, message) {
  const body = { message, content: Buffer.from(JSON.stringify(data, null, 2), "utf-8").toString("base64") };
  if (sha) body.sha = sha;
  const res = await fetch(apiUrl, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const details = await res.text();
    throw new Error(`Écriture impossible (${res.status}) : ${details}`);
  }
}

// Signalement « pas disponible sur cette plateforme » : pose (ou retire) le
// champ "reported" sur la fiche, dans enriched.json uniquement. Le robot
// recopie ce champ d'un passage à l'autre (scripts/update.cjs). Ajouté ici
// plutôt que dans une nouvelle fonction : le plan Vercel gratuit limite à 12
// fonctions et la limite est atteinte.
// Deux essais : si le robot écrit enriched.json au même moment, le premier
// envoi est refusé par GitHub et on repart de la version la plus récente.
async function setReported({ tmdbId, report, repo, token }) {
  const enrichedUrl = `https://api.github.com/repos/${repo}/contents/public/data/enriched.json`;
  let lastError = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const { content: enrichedList, sha } = await githubGet(enrichedUrl, token);
    const list = enrichedList || [];
    const index = list.findIndex((m) => String(m.tmdbId) === String(tmdbId));
    if (index < 0) return { status: 404, error: "Cette fiche n'existe pas dans enriched.json" };

    const updated = { ...list[index] };
    if (report) {
      updated.reported = { platforms: [...(updated.providers?.abonnement || [])], at: new Date().toISOString() };
    } else {
      delete updated.reported;
    }
    const newList = [...list];
    newList[index] = updated;
    try {
      await githubPut(
        enrichedUrl,
        token,
        newList,
        sha,
        report ? `Signalé non disponible : "${updated.title}"` : `Signalement retiré : "${updated.title}"`
      );
      return { status: 200, movie: updated };
    } catch (e) {
      lastError = e;
    }
  }
  return { status: 500, error: lastError ? lastError.message : "Écriture impossible" };
}

// Redemande une vérification immédiate auprès de TMDB pour un film précis
// (affiche, synopsis, casting, plateformes, note TMDB) — sans attendre le
// prochain passage du robot. La note Letterboxd n'est pas retouchée ici
// (scraping séparé, plus lent, laissé au robot).
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  // Anti brute-force : bloque les tentatives répétées avant même de lire
  // le corps de la requête.
  const identifier = getClientIdentifier(req);
  const rateLimit = checkRateLimit(identifier);
  if (!rateLimit.allowed) {
    return res.status(429).json({ error: `Trop de tentatives. Réessaie dans ${rateLimit.retryAfterSeconds}s.` });
  }
  const { tmdbId, password, action } = req.body || {};
  if (password !== process.env.ADD_MOVIE_PASSWORD) {
    recordFailedAttempt(identifier);
    return res.status(401).json({ error: "Mot de passe incorrect" });
  }
  recordSuccess(identifier);
  if (!tmdbId) {
    return res.status(400).json({ error: "tmdbId manquant" });
  }
  if (action === "report-unavailable" || action === "clear-report") {
    try {
      const outcome = await setReported({
        tmdbId,
        report: action === "report-unavailable",
        repo: process.env.GITHUB_REPO,
        token: process.env.GITHUB_TOKEN,
      });
      if (outcome.status !== 200) return res.status(outcome.status).json({ error: outcome.error });
      return res.status(200).json({ success: true, movie: outcome.movie });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  }
  if (action !== undefined && action !== "reverify") {
    return res.status(400).json({ error: "Action inconnue" });
  }
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "TMDB_API_KEY manquante côté serveur" });
  }
  const repo = process.env.GITHUB_REPO;
  const token = process.env.GITHUB_TOKEN;

  try {
    const enrichedUrl = `https://api.github.com/repos/${repo}/contents/public/data/enriched.json`;
    const { content: enrichedList, sha: enrichedSha } = await githubGet(enrichedUrl, token);
    const list = enrichedList || [];
    const existingIndex = list.findIndex((m) => String(m.tmdbId) === String(tmdbId));
    const existing = existingIndex >= 0 ? list[existingIndex] : null;
    if (!existing) {
      return res.status(404).json({ error: "Cette fiche n'existe pas dans enriched.json" });
    }

    // Film ou série : la fiche existante le dit (les numéros TMDB des films et
    // des séries sont deux listes séparées).
    const mediaType = mediaTypeOf(existing);
    const detailsRes = await fetch(detailsUrl(tmdbId, mediaType, apiKey));
    if (!detailsRes.ok) {
      return res.status(500).json({ error: `TMDB a répondu ${detailsRes.status}` });
    }
    const details = normalizeDetails(await detailsRes.json(), mediaType);

    const settingsUrl = `https://api.github.com/repos/${repo}/contents/data/settings.json`;
    let enabledKeys = DEFAULT_ENABLED;
    try {
      const { content } = await githubGet(settingsUrl, token);
      if (content?.enabled) enabledKeys = content.enabled;
    } catch {}
    const isMySubscription = createIsMySubscription(enabledKeys);

    const fr = details["watch/providers"]?.results?.FR;
    const allFlatrate = (fr?.flatrate || []).map((p) => p.provider_name);
    const abonnement = [...new Set(allFlatrate.filter(isMySubscription))];
    const vod = [
      ...new Set(
        [...allFlatrate.filter((n) => !isMySubscription(n)), ...(fr?.rent || []), ...(fr?.buy || [])].map((p) =>
          typeof p === "string" ? p : p.provider_name
        )
      ),
    ];

    const director = details.credits?.crew?.find((c) => c.job === "Director");
    const cast = (details.credits?.cast || []).slice(0, 5).map((c) => c.name);
    const posterUrl = details.poster_path ? `https://image.tmdb.org/t/p/w500${details.poster_path}` : null;

    // On préserve la disponibilité connue si elle existait déjà et reste
    // valable, sinon on marque une nouvelle disponibilité à partir de
    // maintenant — même logique que le robot.
    const availableSince = abonnement.length > 0 || existing.mn ? existing.availableSince || new Date().toISOString() : null;

    const updatedEntry = {
      ...existing,
      ...(mediaType === "tv" ? { seasons: details.number_of_seasons || existing.seasons || null } : {}),
      title: details.title,
      year: details.release_date?.slice(0, 4) || existing.year,
      director: director?.name || existing.director,
      poster: posterUrl,
      synopsis: details.overview,
      genres: (details.genres || []).map((g) => g.name),
      cast,
      tmdbRating: details.vote_average,
      tmdbVotes: details.vote_count,
      imdbId: details.imdb_id,
      providers: { abonnement: withMediathequeProvider(abonnement, existing), vod },
      availableSince,
      lastChecked: new Date().toISOString(),
    };

    const newList = [...list];
    newList[existingIndex] = updatedEntry;
    await githubPut(enrichedUrl, token, newList, enrichedSha, `Vérification redemandée : "${details.title}"`);

    return res.status(200).json({ success: true, movie: updatedEntry });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
}
