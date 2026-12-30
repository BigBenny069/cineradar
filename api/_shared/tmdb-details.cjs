// Lecture d'une fiche TMDB, film ou série. Les séries ont d'autres champs
// (name, first_air_date, created_by, external_ids) : on les ramène à la forme
// d'un film pour que le reste du code (robot, revérification) n'ait pas à
// distinguer les deux.

const TMDB_BASE = "https://api.themoviedb.org/3";

function mediaTypeOf(entry) {
  return entry && entry.mediaType === "tv" ? "tv" : "movie";
}

function detailsUrl(id, mediaType, apiKey) {
  const append = mediaType === "tv" ? "credits,watch/providers,external_ids" : "credits,watch/providers";
  return `${TMDB_BASE}/${mediaType}/${id}?api_key=${apiKey}&language=fr-FR&append_to_response=${append}`;
}

function normalizeDetails(raw, mediaType) {
  if (mediaType !== "tv") return raw;
  const creators = (raw.created_by || []).map((c) => c.name).filter(Boolean).slice(0, 2).join(", ");
  const crew = raw.credits?.crew || [];
  return {
    ...raw,
    title: raw.name,
    original_title: raw.original_name,
    release_date: raw.first_air_date,
    imdb_id: raw.external_ids?.imdb_id || null,
    credits: {
      ...(raw.credits || {}),
      // Pas de « réalisateur » pour une série : on met le ou les créateurs à la place.
      crew: creators ? [{ job: "Director", name: creators }, ...crew] : crew,
    },
  };
}

module.exports = { mediaTypeOf, detailsUrl, normalizeDetails, TMDB_BASE };
