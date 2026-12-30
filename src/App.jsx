import { useState, useEffect, useRef } from "react";

// ─────────────────────────────────────────────────────────────
// SYSTÈME DE THÈMES
// T (couleurs/formes) et F (polices) sont mutés en place via
// Object.assign() à chaque changement de thème, jamais réaffectés.
// Tous les composants lisent T.xxx / F.xxx au moment du rendu, donc
// un simple re-rendu global (themeTick) suffit à tout propager.
// ─────────────────────────────────────────────────────────────
const THEMES = {
  ticket: {
    label: "Ticket de cinéma",
    colors: {
      bg: "#14100C",
      surface: "#1F1912",
      surfaceRaised: "#2A2216",
      accent: "#C58D29",
      accentDim: "#583F12",
      accentSoft: "#3A2C13",
      accentSecondary: "#56929F",
      accentSecondarySoft: "#16262A",
      cream: "#F3EEE3",
      muted: "#9C9284",
      mutedDim: "#6B6355",
      line: "#332B22",
      alert: "#B85C4A",
      alertSoft: "#2E1A15",
      radius: 16,
      radiusSm: 8,
      shadow: "none",
      borderWidth: 1,
    },
    fonts: { marquee: "'Bebas Neue', sans-serif", serif: "'Source Serif 4', serif", mono: "'IBM Plex Mono', monospace" },
  },
  bleu: {
    label: "Bleu moderne",
    colors: {
      bg: "#0B0E14",
      surface: "#131720",
      surfaceRaised: "#1B212C",
      accent: "#3D7DFF",
      accentDim: "#1B3872",
      accentSoft: "#152244",
      accentSecondary: "#7FB4FF",
      accentSecondarySoft: "#16223F",
      cream: "#EDEFF3",
      muted: "#7C8494",
      mutedDim: "#4E5666",
      line: "#1F2530",
      alert: "#E85D6E",
      alertSoft: "#301A20",
      radius: 16,
      radiusSm: 8,
      shadow: "none",
      borderWidth: 1,
    },
    fonts: { marquee: "'Sora', sans-serif", serif: "'Source Serif 4', serif", mono: "'IBM Plex Mono', monospace" },
  },
  table: {
    label: "Table lumineuse",
    colors: {
      bg: "#EDEEE8",
      surface: "#FFFFFF",
      surfaceRaised: "#E2E3DB",
      accent: "#E8432F",
      accentDim: "#681E15",
      accentSoft: "#F5D9D4",
      accentSecondary: "#6B6E64",
      accentSecondarySoft: "#DEDFD8",
      cream: "#14171C",
      muted: "#4A4D45",
      mutedDim: "#7A7D75",
      line: "#14171C22",
      alert: "#E8432F",
      alertSoft: "#F5D9D4",
      radius: 2,
      radiusSm: 2,
      shadow: "none",
      borderWidth: 2,
    },
    fonts: { marquee: "'Source Serif 4', serif", serif: "'Source Serif 4', serif", mono: "'IBM Plex Mono', monospace" },
  },
  affiche: {
    label: "Affiche de festival",
    colors: {
      bg: "#F2F0E8",
      surface: "#FFFFFF",
      surfaceRaised: "#F0F0EA",
      accent: "#00D9C0",
      accentDim: "#006156",
      accentSoft: "#FF7A1A",
      accentSecondary: "#2F6BFF",
      accentSecondarySoft: "#FFF1DC",
      gold: "#FFD400",
      cream: "#0D0D0D",
      muted: "#0D0D0DB3",
      mutedDim: "#0D0D0D80",
      line: "#0D0D0D33",
      alert: "#FF7A1A",
      alertSoft: "#FFE9D6",
      radius: 0,
      radiusSm: 0,
      shadow: "4px 4px 0 #0D0D0D",
      borderWidth: 3,
    },
    fonts: { marquee: "'Archivo Black', sans-serif", serif: "'Source Serif 4', serif", mono: "'IBM Plex Mono', monospace" },
  },
  salle: {
    label: "Salle privée",
    colors: {
      bg: "#1B1720",
      surface: "#241F2C",
      surfaceRaised: "#2E2836",
      accent: "#C9A876",
      accentDim: "#5A4B35",
      accentSoft: "#3A3226",
      accentSecondary: "#8E7F9E",
      accentSecondarySoft: "#332C42",
      cream: "#F0EAE2",
      muted: "#A69AAE",
      mutedDim: "#6E637A",
      line: "#332C3D",
      alert: "#C97C6E",
      alertSoft: "#3A2620",
      radius: 20,
      radiusSm: 16,
      shadow: "0 8px 20px rgba(0,0,0,0.35)",
      borderWidth: 1,
    },
    fonts: { marquee: "'Playfair Display', serif", serif: "'Source Serif 4', serif", mono: "'Inter', sans-serif" },
  },
  letterboxd: {
    label: "Letterboxd",
    colors: {
      bg: "#14181C",
      surface: "#1C2228",
      surfaceRaised: "#242C33",
      accent: "#00E054",
      accentDim: "#006425",
      accentSoft: "#0F2A1C",
      accentSecondary: "#40BCF4",
      accentSecondarySoft: "#0F222E",
      gold: "#FF8000",
      cream: "#F5F5F5",
      muted: "#8CA3B3",
      mutedDim: "#5A6E7B",
      line: "#2A333A",
      alert: "#FF8000",
      alertSoft: "#2E1F0A",
      radius: 6,
      radiusSm: 4,
      shadow: "none",
      borderWidth: 1,
    },
    fonts: { marquee: "'Inter', sans-serif", serif: "'Source Serif 4', serif", mono: "'IBM Plex Mono', monospace" },
  },
  popart: {
    label: "Pop Art",
    colors: {
      bg: "#FFF8ED",
      surface: "#FFFFFF",
      surfaceRaised: "#F3EAD6",
      accent: "#FF2D78",
      accentDim: "#721435",
      accentSoft: "rgba(255,45,120,0.14)",
      accentSecondary: "#00C2D1",
      accentSecondarySoft: "rgba(0,194,209,0.14)",
      accentTertiary: "#8B2FE0",
      gold: "#F4E409",
      cream: "#161414",
      muted: "#6B6458",
      mutedDim: "#A89F8E",
      line: "rgba(22,20,20,0.14)",
      alert: "#FF2D78",
      alertSoft: "rgba(255,45,120,0.14)",
      radius: 4,
      radiusSm: 3,
      shadow: "none",
      borderWidth: 3,
    },
    fonts: { marquee: "'Inter', sans-serif", serif: "'Inter', sans-serif", mono: "'IBM Plex Mono', monospace" },
  },
  canalplus: {
    label: "Chaîne Cryptée",
    colors: {
      bg: "#0A0A0A",
      surface: "#161616",
      surfaceRaised: "#1E1E1E",
      accent: "#EC1953",
      accentDim: "#6A0B25",
      accentSoft: "rgba(236,25,83,0.14)",
      accentSecondary: "#EC1953",
      accentSecondarySoft: "rgba(236,25,83,0.14)",
      gold: "#EC1953",
      cream: "#F2F2F2",
      muted: "#999999",
      mutedDim: "#666666",
      line: "#232323",
      alert: "#EC1953",
      alertSoft: "rgba(236,25,83,0.14)",
      radius: 10,
      radiusSm: 8,
      shadow: "none",
      borderWidth: 1,
    },
    fonts: { marquee: "'Archivo Black', sans-serif", serif: "'Inter', sans-serif", mono: "'IBM Plex Mono', monospace" },
  },
  springfield: {
    label: "Springfield",
    colors: {
      bg: "#FFD23F",
      surface: "#FFFFFF",
      surfaceRaised: "#FFF3B0",
      accent: "#D62828",
      accentDim: "#601212",
      accentSoft: "rgba(214,40,40,0.12)",
      accentSecondary: "#2E5EAA",
      accentSecondarySoft: "rgba(46,94,170,0.12)",
      gold: "#FFD23F",
      cream: "#1A1400",
      muted: "#7a6a2f",
      mutedDim: "#a8975c",
      line: "#1A1400",
      alert: "#D62828",
      alertSoft: "rgba(214,40,40,0.12)",
      radius: 10,
      radiusSm: 8,
      shadow: "none",
      borderWidth: 2,
    },
    fonts: { marquee: "'Simpsonfont', 'Archivo Black', sans-serif", serif: "'Inter', sans-serif", mono: "'IBM Plex Mono', monospace" },
  },
  cacartoon: {
    label: "Ça Cartoon",
    colors: {
      bg: "#0D0D0D",
      surface: "#161616",
      surfaceRaised: "#1E1E1E",
      accent: "#E13A2E",
      accentDim: "#651A14",
      accentSoft: "rgba(225,58,46,0.14)",
      accentSecondary: "#1B4F9C",
      accentSecondarySoft: "rgba(27,79,156,0.14)",
      accentTertiary: "#4F9A55",
      accentQuaternary: "#8E4B9E",
      gold: "#F4B92A",
      cream: "#F2F2F2",
      muted: "#999999",
      mutedDim: "#666666",
      line: "#262626",
      alert: "#E13A2E",
      alertSoft: "rgba(225,58,46,0.14)",
      radius: 10,
      radiusSm: 8,
      shadow: "none",
      borderWidth: 3,
    },
    fonts: { marquee: "'Archivo Black', sans-serif", serif: "'Inter', sans-serif", mono: "'IBM Plex Mono', monospace" },
  },
  bento: {
    label: "Bento Moderne",
    colors: {
      bg: "#F1E9D8",
      surface: "#FFFFFF",
      surfaceRaised: "#FBF6EC",
      accent: "#A8603F",
      accentDim: "#4B2B1C",
      accentSoft: "#F3DED2",
      accentSecondary: "#5B7A5E",
      accentSecondarySoft: "#E2E8DE",
      gold: "#C9A24B",
      cream: "#33281C",
      muted: "#8A7A63",
      mutedDim: "#B0A38C",
      line: "#A8603F22",
      alert: "#A8603F",
      alertSoft: "#F3DED2",
      radius: 24,
      radiusSm: 18,
      shadow: "0 8px 24px rgba(168,96,63,0.12)",
      borderWidth: 1,
    },
    fonts: { marquee: "'Inter', sans-serif", serif: "'Inter', sans-serif", mono: "'IBM Plex Mono', monospace" },
  },
  bd: {
    label: "Bulle BD",
    colors: {
      bg: "#FFF8E7",
      surface: "#FFFFFF",
      surfaceRaised: "#FFF3D0",
      accent: "#E8394A",
      accentDim: "#681921",
      accentSoft: "#FFC93C",
      accentSecondary: "#2E6FE0",
      accentSecondarySoft: "#E0EBFF",
      gold: "#FFC93C",
      cream: "#161414",
      muted: "#161414B3",
      mutedDim: "#16141480",
      line: "#16141433",
      alert: "#E8394A",
      alertSoft: "#FFE1E4",
      radius: 4,
      radiusSm: 4,
      shadow: "5px 5px 0 #161414",
      borderWidth: 3,
    },
    fonts: { marquee: "'Archivo Black', sans-serif", serif: "'Inter', sans-serif", mono: "'IBM Plex Mono', monospace" },
  },
  jardin: {
    label: "Jardin d'Hiver",
    colors: {
      bg: "#F4EFE6",
      surface: "#FFFDF8",
      surfaceRaised: "#EDE6D8",
      accent: "#8A9A80",
      accentDim: "#3E4539",
      accentSoft: "#E6EAE0",
      accentSecondary: "#C97C5D",
      accentSecondarySoft: "#F5E4DC",
      gold: "#C97C5D",
      cream: "#3A3630",
      muted: "#8A8377",
      mutedDim: "#B0AA9C",
      line: "#8A9A8033",
      alert: "#C97C5D",
      alertSoft: "#F5E4DC",
      radius: 32,
      radiusSm: 24,
      shadow: "none",
      borderWidth: 1,
    },
    fonts: { marquee: "'Source Serif 4', serif", serif: "'Source Serif 4', serif", mono: "'IBM Plex Mono', monospace" },
  },
  palais: {
    label: "Palais 1932",
    colors: {
      bg: "#160D24",
      surface: "#1D1329",
      surfaceRaised: "#241735",
      accent: "#B66A3C",
      accentDim: "#512F1A",
      accentSoft: "#3A2413",
      accentSecondary: "#39736D",
      accentSecondarySoft: "#16302C",
      gold: "#FFD24A",
      cream: "#F4DEB3",
      muted: "#C7B491",
      mutedDim: "#8A7A5C",
      line: "#F4DEB326",
      alert: "#E85D4A",
      alertSoft: "#3A1F18",
      radius: 4,
      radiusSm: 4,
      shadow: "0 18px 50px rgba(4,0,10,0.42)",
      borderWidth: 1,
    },
    fonts: { marquee: "'Cormorant Garamond', serif", serif: "'Cormorant Garamond', serif", mono: "'Manrope', sans-serif" },
  },
  nvague: {
    label: "Nouvelle Vague 74",
    colors: {
      bg: "#F2E7CF",
      surface: "#FFFDF6",
      surfaceRaised: "#EAE0C4",
      accent: "#E64124",
      accentDim: "#671D10",
      accentSoft: "#F6D9CE",
      accentSecondary: "#2155CD",
      accentSecondarySoft: "#DCE4F7",
      gold: "#E6B83D",
      cream: "#171717",
      muted: "#5C584C",
      mutedDim: "#8F8A76",
      line: "#17171733",
      alert: "#E64124",
      alertSoft: "#F6D9CE",
      radius: 0,
      radiusSm: 0,
      shadow: "8px 8px 0 #171717",
      borderWidth: 1,
    },
    fonts: { marquee: "'Bebas Neue', sans-serif", serif: "'Source Serif 4', serif", mono: "'IBM Plex Sans Condensed', sans-serif" },
  },
  kansoHeritage: {
    label: "Kanso Héritage",
    colors: {
      bg: "#F4EEDF",
      surface: "#FFFFFF",
      surfaceRaised: "#EDE4CE",
      accent: "#C85A32",
      accentDim: "#592816",
      accentSoft: "#F3DFD2",
      accentSecondary: "#26354A",
      accentSecondarySoft: "#DCE1E8",
      gold: "#B79A58",
      cream: "#181713",
      muted: "#68705A",
      mutedDim: "#9C9584",
      line: "#18171322",
      alert: "#C85A32",
      alertSoft: "#F3DFD2",
      radius: 6,
      radiusSm: 4,
      shadow: "0 6px 18px rgba(24,23,19,0.08)",
      borderWidth: 1,
    },
    fonts: { marquee: "'Noto Serif Display', serif", serif: "'Noto Sans', sans-serif", mono: "'IBM Plex Mono', monospace" },
  },
  popbrutal: {
    label: "Studio Pop Brutal",
    colors: {
      bg: "#FFF7E8",
      surface: "#FFFFFF",
      surfaceRaised: "#FFF0D2",
      accent: "#FF4B36",
      accentDim: "#722118",
      accentSoft: "#FFD9D2",
      accentSecondary: "#2348FF",
      accentSecondarySoft: "#D6DEFF",
      gold: "#C7FF2E",
      cream: "#090909",
      muted: "#333333",
      mutedDim: "#666666",
      line: "#090909",
      alert: "#FF4B36",
      alertSoft: "#FFD9D2",
      radius: 0,
      radiusSm: 0,
      shadow: "6px 6px 0 #090909",
      borderWidth: 2,
    },
    fonts: { marquee: "'Anton', sans-serif", serif: "'Anton', sans-serif", mono: "'Archivo', sans-serif" },
  },
  projectionniste: {
    label: "Le Projectionniste",
    colors: {
      bg: "#0A0908",
      surface: "#161310",
      surfaceRaised: "#201B16",
      accent: "#B8763A",
      accentDim: "#52351A",
      accentSoft: "#3A2A16",
      accentSecondary: "#5C6B6F",
      accentSecondarySoft: "#1A2224",
      gold: "#B8763A",
      cream: "#E8E0D0",
      muted: "#7A6F5C",
      mutedDim: "#4A4030",
      line: "#2A241D",
      alert: "#8B3A2A",
      alertSoft: "#2A1510",
      radius: 3,
      radiusSm: 2,
      shadow: "none",
      borderWidth: 1,
    },
    fonts: { marquee: "'Oswald', sans-serif", serif: "'Special Elite', monospace", mono: "'IBM Plex Mono', monospace" },
  },
};
let T = { ...THEMES.ticket.colors };
let F = { ...THEMES.ticket.fonts };
let CURRENT_THEME = "ticket";

function applyTheme_(name) {
  const theme = THEMES[name] || THEMES.ticket;
  Object.assign(T, theme.colors);
  Object.assign(F, theme.fonts);
  CURRENT_THEME = THEMES[name] ? name : "ticket";
  try {
    localStorage.setItem("cineradar_theme", name);
  } catch {}
  // Aligne la barre d'état du téléphone et le fond visible au-delà des
  // bords de l'écran (effet de rebond) sur la couleur du thème choisi, au
  // lieu de rester figés sur la couleur du thème par défaut.
  if (typeof document !== "undefined") {
    const bg = theme.colors.bg;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", bg);
    document.documentElement.style.background = bg;
    document.body.style.background = bg;
  }
}

// Écrans accessibles directement par adresse (raccourcis de l'icône de
// l'app : appui long sur Android). Liste fermée : toute autre valeur est
// ignorée. L'adresse est nettoyée aussitôt pour ne pas rester collée.
const DEEP_LINK_VIEWS = ["add", "search", "history"];

export function getInitialView(search) {
  try {
    const value = new URLSearchParams(search || "").get("view");
    return DEEP_LINK_VIEWS.includes(value) ? value : "home";
  } catch {
    return "home";
  }
}

// ─────────────────────────────────────────────────────────────
// AJOUT PAR LIEN LETTERBOXD
// ─────────────────────────────────────────────────────────────
// Le texte collé ressemble-t-il à un lien Letterboxd (court ou complet) ?
export function looksLikeLetterboxdLink(text) {
  return /(?:^|[\s/])(?:www\.)?(?:boxd\.it|letterboxd\.com)\/\S+/i.test(String(text || ""));
}

// Parmi les résultats d'une recherche TMDB, retrouve le film désigné par un
// titre et une année Letterboxd. Titre identique exigé ; année identique
// préférée, à un an près acceptée (la date de sortie diffère parfois d'un an
// entre Letterboxd et TMDB, ex. première en festival). Retourne null en cas de
// doute : mieux vaut laisser choisir dans la liste que se tromper de film.
// Indique comment le serveur a retrouvé le film (champ "source" de
// /api/resolve-letterboxd) : page Letterboxd lue, repli sur le nom dans le
// lien, ou identifiant TMDB direct. Affiché dans le message d'ajout.
export function describeLetterboxdSource(source) {
  if (source === "page") return "Lecture : page Letterboxd lue.";
  if (source === "slug") return "Lecture : page Letterboxd refusée, titre déduit du lien.";
  if (source === "tmdb") return "Lecture : identifiant TMDB lu dans le lien.";
  return "";
}

// Un film signalé « pas disponible sur cette plateforme » (champ "reported")
// quitte la liste « Disponible » pour la section « Disponibilité douteuse ».
// Quand TMDB a lui-même retiré la plateforme (reported.dropped, noté par le
// robot), le film n'est plus « douteux » : il n'est simplement plus
// disponible, et le signalement attend en silence un éventuel retour.
export function isReportedUnavailable(movie) {
  return Boolean(movie && movie.reported && !movie.reported.dropped);
}

// Découpe des fiches pour l'accueil : films disponibles (hors signalés),
// films à disponibilité douteuse (signalés, du plus récent signalement au
// plus ancien) et derniers ajouts.
// Nom de la plateforme posée par le robot pour la Médiathèque numérique.
export const MEDIATHEQUE_PLATFORM = "Médiathèque numérique";

// Film dont la SEULE plateforme d'abonnement est la Médiathèque numérique :
// il va dans sa ligne dédiée et pas dans « Disponible ».
// Ligne « année · réalisateur » ; pour une série : année · Série · saisons · créateur.
export function formatMovieLine(movie) {
  if (movie && movie.mediaType === "tv") {
    const parts = [movie.year, movie.seasons ? `Série · ${movie.seasons} saison${movie.seasons > 1 ? "s" : ""}` : "Série", movie.director];
    return parts.filter(Boolean).join(" · ");
  }
  return `${movie.year} · ${movie.director}`;
}

export function isMediathequeOnly(movie) {
  const ab = movie?.providers?.abonnement || [];
  return ab.length > 0 && ab.every((p) => p === MEDIATHEQUE_PLATFORM);
}

export function splitHomeSections(movies) {
  const list = movies || [];
  const byAvailability = (a, b) => new Date(b.availableSince) - new Date(a.availableSince);
  const available = list
    .filter((m) => m.availableSince && !isReportedUnavailable(m) && !isMediathequeOnly(m))
    .sort(byAvailability);
  // Tous les films de la Médiathèque (y compris ceux aussi présents ailleurs,
  // qui restent en plus dans « Disponible »).
  const mediatheque = list
    .filter((m) => (m.providers?.abonnement || []).includes(MEDIATHEQUE_PLATFORM) && !isReportedUnavailable(m))
    .sort((a, b) => new Date(b.availableSince || 0) - new Date(a.availableSince || 0));
  const doubtful = list
    .filter(isReportedUnavailable)
    .sort((a, b) => String(b.reported.at || "").localeCompare(String(a.reported.at || "")));
  const lastAdded = list
    .filter((m) => m.updatedAt)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 5);
  return { available, mediatheque, doubtful, lastAdded };
}

// Second avis Watchmode (champ "wm" posé par le robot) : badge à afficher
// sur la fiche. null = pas de badge (plateforme non couverte, film inconnu de
// Watchmode, ou pas encore contrôlé).
export function getWatchmodeBadge(movie) {
  const wm = movie?.wm;
  if (!wm || !(movie.providers?.abonnement?.length > 0) || isReportedUnavailable(movie)) return null;
  if (wm.status === "ok") return { kind: "ok", label: "✓ 2 sources" };
  if (wm.status === "mismatch") return { kind: "warn", label: "⚠️ À vérifier" };
  return null;
}

const WATCHMODE_FAMILY_NAMES = { netflix: "Netflix", disney: "Disney+", paramount: "Paramount+", prime: "Prime Video" };

// Phrase d'explication affichée sur la fiche quand les deux sources ne sont
// pas d'accord. Chaîne vide s'il n'y a pas de désaccord.
export function describeWatchmodeMismatch(movie) {
  const wm = movie?.wm;
  if (!wm || wm.status !== "mismatch") return "";
  const names = (wm.missing || []).map((f) => WATCHMODE_FAMILY_NAMES[f] || f);
  if (names.length === 0) return "";
  return `TMDB annonce le film sur ${names.join(" et ")}, mais Watchmode ne le confirme pas. Vérifie sur la plateforme avant de t'y fier.`;
}

export function pickBestTmdbMatch(results, title, year) {
  const wanted = normalizeText(title);
  if (!wanted) return null;
  const sameTitle = (results || []).filter((r) => normalizeText(r.title) === wanted);
  if (sameTitle.length === 0) return null;
  const y = Number(year);
  if (!y) return sameTitle.length === 1 ? sameTitle[0] : null;
  const exact = sameTitle.find((r) => Number(r.year) === y);
  if (exact) return exact;
  const close = sameTitle.filter((r) => Math.abs(Number(r.year) - y) <= 1);
  return close.length === 1 ? close[0] : null;
}

function getStoredTheme_() {
  try {
    return localStorage.getItem("cineradar_theme") || "ticket";
  } catch {
    return "ticket";
  }
}

// ─────────────────────────────────────────────────────────────
// MOT DE PASSE MÉMORISÉ SUR L'APPAREIL
// Demandé une seule fois via window.prompt(), stocké en localStorage.
// Effacé automatiquement si le serveur répond 401 (mauvais mot de passe).
// ─────────────────────────────────────────────────────────────
const PWD_KEY = "cineradar_pwd";

function getStoredPassword() {
  try {
    return localStorage.getItem(PWD_KEY) || "";
  } catch {
    return "";
  }
}

function askAndStorePassword() {
  const pwd = window.prompt("Mot de passe CinéRadar :");
  if (pwd) {
    try {
      localStorage.setItem(PWD_KEY, pwd);
    } catch {}
  }
  return pwd || "";
}

async function apiWrite(url, body) {
  let password = getStoredPassword();
  if (!password) password = askAndStorePassword();
  if (!password) return { ok: false, error: "Mot de passe requis" };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, password }),
  });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401) {
    try {
      localStorage.removeItem(PWD_KEY);
    } catch {}
    return { ok: false, error: "Mot de passe incorrect (redemandé au prochain essai)" };
  }
  if (!res.ok) return { ok: false, error: data.error || "Erreur serveur" };
  return { ok: true, data };
}

// ─────────────────────────────────────────────────────────────
// PASSERELLE VERS CINÉMAISON — envoie une fiche film vers l'autre appli
// (base Google Sheets séparée). Mot de passe propre à CinéMaison, mémorisé
// à part de celui de CinéRadar.
// ─────────────────────────────────────────────────────────────
const CINEMAISON_URL = "https://cinemaison-v2.vercel.app";
const CINEMAISON_PWD_KEY = "cineradar_cinemaison_pwd";

// CinéMaison n'accepte qu'une seule plateforme parmi ces 4 valeurs exactes.
// On fait correspondre les noms fournisseurs TMDB (souvent légèrement
// différents, avec des suffixes du type "Amazon Channel" ou "Apple TV
// Channel" ajoutés par TMDB selon le mode de souscription) à ces 4 valeurs ;
// tout le reste n'est pas transférable.
// Correspondance par mot-clé (et non plus par égalité stricte) pour absorber
// ces variantes : ex. "Cine+ OCS Amazon Channel" doit quand même matcher OCS.
const CINEMAISON_PLATFORM_RULES = [
  // Shadowz en premier : TMDB le renvoie souvent sous la forme
  // "Shadowz Amazon Channel", qui ne doit surtout pas être pris pour Prime Video.
  { platform: "Shadowz", match: (n) => n.includes("shadowz") },
  { platform: "Netflix", match: (n) => n.includes("netflix") },
  { platform: "Disney+", match: (n) => n.includes("disney") },
  // Paramount+ est désormais une plateforme à part entière côté CinéMaison :
  // cette règle doit rester avant celle de Canal+ (qui l'englobait avant).
  { platform: "Paramount+", match: (n) => n.includes("paramount") },
  { platform: "Prime Video", match: (n) => n.includes("prime video") },
  {
    // Toutes ces chaînes sont incluses dans la formule Canal+ (accès via la
    // même app) — CinéMaison n'a pas de plateforme dédiée pour le reste, donc tout ce qui
    // se regarde via Canal+ y est envoyé comme "Canal+", peu importe le
    // studio d'origine du contenu.
    platform: "Canal+",
    match: (n) =>
      n.includes("canal+") ||
      n.includes("canal plus") ||
      n.includes("apple tv") ||
      n.includes("ocs") ||
      n.includes("max"),
  },
];

export function mapToCinemaisonPlatform(name) {
  const n = normalizeText(name);
  if (!n) return null;
  const rule = CINEMAISON_PLATFORM_RULES.find((r) => r.match(n));
  return rule ? rule.platform : null;
}

function getCinemaisonPassword() {
  try {
    return localStorage.getItem(CINEMAISON_PWD_KEY) || "";
  } catch {
    return "";
  }
}

function askCinemaisonPassword() {
  const pwd = window.prompt("Mot de passe CinéMaison :");
  if (pwd) {
    try {
      localStorage.setItem(CINEMAISON_PWD_KEY, pwd);
    } catch {}
  }
  return pwd || "";
}

async function sendToCinemaison(body) {
  let password = getCinemaisonPassword();
  if (!password) password = askCinemaisonPassword();
  if (!password) return { ok: false, error: "Mot de passe requis" };

  try {
    const res = await fetch(`${CINEMAISON_URL}/api/add-film`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...body, password }),
    });
    const data = await res.json().catch(() => ({}));

    if (res.status === 401) {
      try {
        localStorage.removeItem(CINEMAISON_PWD_KEY);
      } catch {}
      return { ok: false, error: "Mot de passe CinéMaison incorrect (redemandé au prochain essai)" };
    }
    if (!res.ok) return { ok: false, error: data.error || "Erreur serveur CinéMaison" };
    return { ok: true, data };
  } catch (e) {
    return {
      ok: false,
      error: "Impossible de contacter CinéMaison — vérifie ta connexion, ou que CinéMaison autorise bien les requêtes venant de CinéRadar (CORS).",
    };
  }
}

const PROVIDER_META = {
  "Canal+": { bg: "#000000", fg: "#FFFFFF", label: "CANAL+", weight: 800, category: "abonnement" },
  Netflix: { bg: "#E50914", fg: "#FFFFFF", label: "N", weight: 800, category: "abonnement" },
  "Disney+": { bg: "#0E1A2B", fg: "#FFFFFF", label: "D+", weight: 800, category: "abonnement" },
  "Prime Video": { bg: "#00A8E1", fg: "#0E1E25", label: "prime", weight: 700, category: "abonnement" },
  Max: { bg: "#001A1A", fg: "#FFFFFF", label: "max", weight: 700, italic: true, category: "abonnement" },
  "Orange VOD": { bg: "#FF7900", fg: "#FFFFFF", label: "orange", weight: 400, category: "vod" },
  "Apple TV Store": { bg: "#000000", fg: "#FFFFFF", label: "", weight: 700, category: "vod" },
  "Google Play Movies": { bg: "#FFFFFF", fg: "#5F6368", label: "▶", weight: 700, category: "vod" },
  "Canal VOD": { bg: "#000000", fg: "#FFFFFF", label: "CANAL+", weight: 800, category: "vod" },
  YouTube: { bg: "#FF0000", fg: "#FFFFFF", label: "▶", weight: 700, category: "vod" },
  "Médiathèque numérique": { bg: "#1F3A5F", fg: "#FFFFFF", label: "MN", weight: 800, category: "abonnement" },
};

// TMDB ne fournit pas d'identifiant de fiche propre à chaque plateforme,
// seulement le titre/l'année — donc pas de lien profond garanti vers LA
// fiche exacte. À la place : un lien de recherche (titre + année) qui ouvre
// l'appli native si elle est installée (lien universel) et tombe en général
// directement sur le bon film. Fonctions plutôt que chaînes, pour construire
// l'URL avec le titre/l'année du film au moment du clic.
const PROVIDER_SEARCH_URL = {
  netflix: (q) => `https://www.netflix.com/search?q=${q}`,
  // app.primevideo.com (et non amazon.fr) est le domaine qui déclenche le
  // lien universel vers l'appli Prime Video plutôt que le site Amazon —
  // couvre aussi les chaînes vendues "en Amazon Channel" (ex. Insomnia),
  // qui se regardent de toute façon depuis l'appli Prime Video.
  prime: (q) => `https://app.primevideo.com/search/ref=atv_nb_sug?ie=UTF8&phrase=${q}`,
  "prime video": (q) => `https://app.primevideo.com/search/ref=atv_nb_sug?ie=UTF8&phrase=${q}`,
  "amazon prime video": (q) => `https://app.primevideo.com/search/ref=atv_nb_sug?ie=UTF8&phrase=${q}`,
  "amazon video": (q) => `https://app.primevideo.com/search/ref=atv_nb_sug?ie=UTF8&phrase=${q}`,
  "amazon channel": (q) => `https://app.primevideo.com/search/ref=atv_nb_sug?ie=UTF8&phrase=${q}`,
  "disney+": (q) => `https://www.disneyplus.com/search?q=${q}`,
  "disney plus": (q) => `https://www.disneyplus.com/search?q=${q}`,
  // myCANAL regroupe Canal+, Canal VOD et tout le bouquet Ciné+/Insomnia/Polar+
  // dans une seule et même appli — on y renvoie donc tout ce groupe.
  "canal+": (q) => `https://www.canalplus.com/recherche/?q=${q}`,
  "canal vod": (q) => `https://www.canalplus.com/recherche/?q=${q}`,
  insomnia: (q) => `https://www.canalplus.com/recherche/?q=${q}`,
  "polar+": (q) => `https://www.canalplus.com/recherche/?q=${q}`,
  ocs: (q) => `https://www.ocs.fr/recherche?q=${q}`,
  "apple tv": (q) => `https://tv.apple.com/search?term=${q}`,
  paramount: (q) => `https://www.paramountplus.com/search/?q=${q}`,
  max: (q) => `https://play.max.com/search?q=${q}`,
  "hbo max": (q) => `https://play.max.com/search?q=${q}`,
  youtube: (q) => `https://www.youtube.com/results?search_query=${q}`,
  "google play": (q) => `https://play.google.com/store/search?q=${q}&c=movies`,
  arte: (q) => `https://www.arte.tv/fr/search/?q=${q}`,
  // Médiathèque numérique : recherche du catalogue (la fiche exacte, quand elle
  // est connue, est passée en 4e argument de getPlatformSearchUrl).
  "mediatheque numerique": (q) => `https://vod.mediatheque-numerique.com/products?q=${q}&sortType=SCORE`,
};

export function getPlatformSearchUrl(providerName, movieTitle, movieYear, directUrl) {
  const n = normalizeText(providerName);
  // Lien direct vers la fiche quand le robot l'a trouvée (Médiathèque numérique)
  if (directUrl && n.includes("mediatheque numerique")) return directUrl;
  const key = Object.keys(PROVIDER_SEARCH_URL).find((k) => n.includes(k));
  const q = encodeURIComponent(movieYear ? `${movieTitle} ${movieYear}` : movieTitle);
  if (key) return PROVIDER_SEARCH_URL[key](q);
  // Repli : plateforme non reconnue (petite offre régionale, appli sans
  // recherche par URL connue...) — une recherche Google reste plus utile
  // que ne rien faire du tout.
  return `https://www.google.com/search?q=${encodeURIComponent(`regarder ${movieTitle}${movieYear ? ` ${movieYear}` : ""} streaming ${providerName}`)}`;
}

const SUBSCRIPTION_OPTIONS = [
  { key: "netflix", label: "Netflix" },
  { key: "prime", label: "Prime Video" },
  { key: "disney", label: "Disney+" },
  { key: "canal", label: "Canal+" },
  { key: "canalseries", label: "Canal+ Séries" },
  { key: "appletv", label: "Apple TV+" },
  { key: "paramount", label: "Paramount+" },
  { key: "ocs", label: "OCS" },
  { key: "max", label: "Max (HBO)" },
  { key: "shadowz", label: "Shadowz" },
  { key: "mediatheque", label: "Médiathèque numérique" },
];

// Les affiches sont stockées en w500 (grand format, pour la fiche détail),
// mais affichées à peine plus grandes qu'une vignette dans les listes et
// carrousels (~110-150px) — télécharger du w500 à cet endroit, c'est
// imprimer une affiche grand format pour la glisser dans une boîte
// d'allumettes. Les URLs TMDB sont prévisibles (toujours
// https://image.tmdb.org/t/p/{taille}{chemin}), donc un simple remplacement
// de texte suffit à demander une taille plus légère, sans toucher aux
// données stockées ni devoir les régénérer.
export function toPosterSize(url, size) {
  if (!url) return url;
  return url.replace("/t/p/w500", `/t/p/${size}`);
}

export function normalizeText(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// Largeur maximale du conteneur principal, adaptée à la taille de l'écran —
// équivalent du pattern Tailwind max-w-[460px] lg:max-w-[900px]
// xl:max-w-[1100px] 2xl:max-w-[1700px] utilisé sur CinéMaison (même paliers,
// mêmes valeurs). CinéRadar n'utilise pas Tailwind (tout est en style
// inline), donc on obtient le même résultat via un hook qui suit la largeur
// de la fenêtre. Au-delà de 1700px le contenu perdrait en lisibilité étalé
// sur toute la largeur de l'écran — mieux vaut garder de la marge de chaque
// côté sur les grands écrans.
function useResponsiveMaxWidth() {
  const getMaxWidth = () => {
    if (typeof window === "undefined") return 460;
    const w = window.innerWidth;
    if (w >= 1536) return 1700;
    if (w >= 1280) return 1100;
    if (w >= 1024) return 900;
    return 460;
  };
  const [maxWidth, setMaxWidth] = useState(getMaxWidth);
  useEffect(() => {
    const onResize = () => setMaxWidth(getMaxWidth());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return maxWidth;
}

export function formatRelativeDate(iso) {
  if (!iso) return "Date inconnue";
  const date = new Date(iso);
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays === 0) {
    return `Aujourd'hui à ${date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}`;
  }
  if (diffDays === 1) return "Hier";
  if (diffDays < 7) return `Il y a ${diffDays} jours`;
  return date.toLocaleDateString("fr-FR");
}

function LetterboxdMark({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-label="Letterboxd">
      <circle cx="28" cy="50" r="22" fill="#FF8000" />
      <circle cx="50" cy="50" r="22" fill="#00E054" />
      <circle cx="72" cy="50" r="22" fill="#40BCF4" />
      <ellipse cx="21" cy="39" rx="7.5" ry="4.5" fill="rgba(255,255,255,0.32)" />
      <ellipse cx="43" cy="39" rx="7.5" ry="4.5" fill="rgba(255,255,255,0.32)" />
      <ellipse cx="65" cy="39" rx="7.5" ry="4.5" fill="rgba(255,255,255,0.32)" />
    </svg>
  );
}

// Logos officiels des plateformes (fournis par TMDB), récoltés par le robot
// dans /data/provider-logos.json : { "Netflix": "/abc.jpg", ... }. Chargé une
// seule fois pour toute l'appli ; absent ou en échec = on garde les pastilles
// de lettres, rien ne casse.
let providerLogosPromise = null;
function loadProviderLogos() {
  if (!providerLogosPromise) {
    try {
      providerLogosPromise = fetch(`/data/provider-logos.json?t=${Date.now()}`)
        .then((res) => (res.ok ? res.json() : {}))
        .then((data) => (data && typeof data === "object" && !Array.isArray(data) ? data : {}))
        .catch(() => ({}));
    } catch {
      providerLogosPromise = Promise.resolve({});
    }
  }
  return providerLogosPromise;
}

function useProviderLogos() {
  const [logos, setLogos] = useState({});
  useEffect(() => {
    let alive = true;
    loadProviderLogos().then((data) => {
      if (alive) setLogos(data);
    });
    return () => {
      alive = false;
    };
  }, []);
  return logos;
}

export function getProviderLogoUrl(logos, name, size = "w92") {
  const path = logos && logos[name];
  if (typeof path !== "string" || !path.startsWith("/")) return null;
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

function PlatformBadge({ name }) {
  const logos = useProviderLogos();
  const [logoFailed, setLogoFailed] = useState(false);
  const logoUrl = logoFailed ? null : getProviderLogoUrl(logos, name);
  const meta = PROVIDER_META[name] || {
    bg: T.surfaceRaised,
    fg: T.cream,
    label: name.slice(0, 1),
    weight: 700,
  };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      {logoUrl ? (
        <img
          src={logoUrl}
          alt=""
          width={32}
          height={32}
          loading="lazy"
          onError={() => setLogoFailed(true)}
          style={{ width: 32, height: 32, borderRadius: 8, objectFit: "cover", flexShrink: 0, display: "block" }}
        />
      ) : (
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            background: meta.bg,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            border: meta.bg === "#FFFFFF" ? `1px solid ${T.line}` : "none",
          }}
        >
          <span
            style={{
              color: meta.fg,
              fontWeight: meta.weight,
              fontStyle: meta.italic ? "italic" : "normal",
              fontSize: meta.label.length > 2 ? 8 : 13,
            }}
          >
            {meta.label}
          </span>
        </div>
      )}
      <span style={{ fontFamily: F.serif, fontSize: 14, color: T.cream }}>{name}</span>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// INTRO RADAR — jouée UNE FOIS au vrai lancement de l'appli, pas à
// chaque navigation. Couleurs et polices volontairement FIXES (pas
// liées au thème actif T/F) : la vision bleue d'origine reste la même
// quel que soit le thème choisi ensuite dans Paramètres — même principe
// que le rideau de CinéMaison, qui garde sa propre palette indépendamment
// du thème actif.
//
// Séquence, calée sur `ready` plutôt que sur un minutage fixe : le
// balayage tourne en boucle tant que les données ne sont pas prêtes
// (le balayage EST l'indicateur de chargement, pas besoin d'un spinner
// séparé), puis seulement une fois `ready` vrai la séquence de
// verrouillage → révélation → maintien → fondu se déclenche.
// ─────────────────────────────────────────────────────────────
function playRadarPing_() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(700, now + 0.35);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  } catch {
    // Contexte audio indisponible/bloqué — silencieux, pas grave.
  }
}

// ─────────────────────────────────────────────────────────────
// GLYPHE DU LOGO — cadre de visée + ondes radar concentriques + point
// central. Même dessin que l'icône de l'app (voir icon-512.png), réutilisé
// à la fois dans la révélation de l'intro (couleur bleue fixe) et dans le
// Header présent sur tous les écrans (couleur qui suit le thème actif).
// ─────────────────────────────────────────────────────────────
function LogoGlyph({ size = 36, color = "#3D7DFF" }) {
  const corners = [
    { sx: -1, sy: -1 },
    { sx: 1, sy: -1 },
    { sx: -1, sy: 1 },
    { sx: 1, sy: 1 },
  ];
  const half = 25.5;
  const arm = 11.5;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      {corners.map(({ sx, sy }, i) => {
        const x0 = 50 + sx * half;
        const y0 = 50 + sy * half;
        const x1 = x0 - sx * arm;
        const y1 = y0 - sy * arm;
        return (
          <g key={i}>
            <line x1={x0} y1={y0} x2={x1} y2={y0} stroke={color} strokeWidth="3.6" strokeLinecap="round" />
            <line x1={x0} y1={y0} x2={x0} y2={y1} stroke={color} strokeWidth="3.6" strokeLinecap="round" />
          </g>
        );
      })}
      <circle cx="50" cy="50" r="17.5" fill="none" stroke={color} strokeWidth="1.7" opacity="0.45" />
      <circle cx="50" cy="50" r="11.5" fill="none" stroke={color} strokeWidth="1.9" opacity="0.68" />
      <circle cx="50" cy="50" r="3.6" fill={color} />
    </svg>
  );
}

function RadarIntro({ ready, onDone }) {
  const [phase, setPhase] = useState("sweep"); // sweep -> lock -> reveal -> fadeout
  const [hidden, setHidden] = useState(false);
  const [showSkip, setShowSkip] = useState(false);

  const MIN_SWEEP_DURATION = 2200;
  const LOCK_DELAY = 300;
  const LOCK_DURATION = 800;
  const HOLD_DURATION = 1700;
  const FADE_OUT_DURATION = 800;

  const [minSweepDone, setMinSweepDone] = useState(false);

  // Couleurs fixes — la "vision bleue" d'origine, indépendante du thème actif.
  const BLUE = "#3D7DFF";
  const BLUE_LIGHT = "#7FB4FF";
  const BG = "#0B0E14";
  const SURFACE = "#131720";
  const CREAM = "#EDEFF3";
  const MUTED = "#7C8494";
  const LINE = "#1F2530";
  const MONO = "'IBM Plex Mono', monospace";
  const MARQUEE = "'Bebas Neue', sans-serif";

  useEffect(() => {
    const t = setTimeout(() => setShowSkip(true), 1400);
    return () => clearTimeout(t);
  }, []);

  // Durée minimale de balayage, même si les données arrivent plus vite —
  // sans ça, sur une connexion rapide, le balayage ne dure quasiment rien.
  useEffect(() => {
    const t = setTimeout(() => setMinSweepDone(true), MIN_SWEEP_DURATION);
    return () => clearTimeout(t);
  }, []);

  // sweep -> lock : uniquement déclenché par `ready` ET le minimum de
  // balayage écoulé, aucune minuterie propre à cet effet (voir la note
  // dans le composant précédent sur le piège d'un setTimeout programmé
  // dans le même effet que celui qui change la dépendance qui le déclenche).
  useEffect(() => {
    if (!ready || !minSweepDone) return;
    const t = setTimeout(() => setPhase("lock"), LOCK_DELAY);
    return () => clearTimeout(t);
  }, [ready, minSweepDone]);

  // lock -> reveal
  useEffect(() => {
    if (phase !== "lock") return;
    playRadarPing_();
    try {
      navigator.vibrate && navigator.vibrate([20, 30, 20]);
    } catch {}
    const t = setTimeout(() => setPhase("reveal"), LOCK_DURATION);
    return () => clearTimeout(t);
  }, [phase]);

  // reveal -> fadeout (maintien du logo affiché quelques instants)
  useEffect(() => {
    if (phase !== "reveal") return;
    const t = setTimeout(() => setPhase("fadeout"), HOLD_DURATION);
    return () => clearTimeout(t);
  }, [phase]);

  // fadeout -> fin
  useEffect(() => {
    if (phase !== "fadeout") return;
    const t = setTimeout(() => {
      setHidden(true);
      onDone?.();
    }, FADE_OUT_DURATION);
    return () => clearTimeout(t);
  }, [phase]);

  if (hidden) return null;

  const revealed = phase === "reveal" || phase === "fadeout";
  const stamped = phase !== "sweep";
  const PAPER = "#E9E4D8";
  const INK = "#14161C";
  const INK_SOFT = "#14161CAA";

  const tag = { fontFamily: MONO, fontSize: 9.5, letterSpacing: 2.2, textTransform: "uppercase", color: INK_SOFT };
  const big = { fontFamily: MARQUEE, fontSize: 28, lineHeight: 1, letterSpacing: 1, color: INK };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: BG,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 100,
        overflow: "hidden",
        opacity: phase === "fadeout" ? 0 : 1,
        transition: `opacity ${FADE_OUT_DURATION}ms ease`,
      }}
    >
      {/* Le billet : monte du bas, est scanné (en boucle tant que les      */}
      {/* données ne sont pas prêtes), validé, puis se déchire en deux.     */}
      <div
        style={{
          position: "relative",
          width: 200,
          height: 340,
          animation: "cr-ticket-up 0.85s cubic-bezier(0.2, 0.8, 0.2, 1) both",
        }}
      >
        {[{ left: -11 }, { right: -11 }].map((side, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              top: 110,
              width: 22,
              height: 22,
              borderRadius: "50%",
              background: BG,
              zIndex: 2,
              animation: revealed ? "cr-fade-gone 0.2s linear forwards" : "none",
              ...side,
            }}
          />
        ))}

        <div
          style={{
            position: "absolute",
            left: -6,
            right: -6,
            top: 0,
            height: 3,
            background: BLUE,
            boxShadow: `0 0 14px 4px ${BLUE}AA, 0 -26px 26px 0 ${BLUE}33`,
            zIndex: 3,
            opacity: 0,
            animation: phase === "sweep" ? "cr-ticket-scan 1.1s ease-in-out infinite" : "none",
          }}
        />

        <div
          style={{
            position: "absolute",
            zIndex: 4,
            left: "50%",
            top: "56%",
            width: 120,
            marginLeft: -60,
            textAlign: "center",
            fontFamily: MARQUEE,
            fontSize: 32,
            letterSpacing: 3,
            color: "#2D63E0",
            border: "3px solid #2D63E0",
            borderRadius: 6,
            paddingTop: 2,
            opacity: 0,
            transform: "rotate(-12deg) scale(1.7)",
            animation: revealed
              ? "cr-stamp-out 0.3s ease-in forwards"
              : stamped
                ? "cr-stamp 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.2) forwards"
                : "none",
          }}
        >
          VALIDÉ
        </div>

        {/* Moitié haute (talon) */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 120,
            padding: "18px 18px 0",
            background: PAPER,
            borderRadius: "10px 10px 0 0",
            borderBottom: `2px dashed ${INK}55`,
            transformOrigin: "0 100%",
            animation: revealed ? "cr-tear-top 0.75s cubic-bezier(0.5, 0, 0.8, 0.4) forwards" : "none",
          }}
        >
          <div style={tag}>Guichet</div>
          <div style={{ fontFamily: MARQUEE, fontSize: 29, lineHeight: 1, letterSpacing: 1, color: INK, marginTop: 12, whiteSpace: "nowrap" }}>
            CINÉ<span style={{ color: "#2D63E0" }}>RADAR</span>
          </div>
        </div>

        {/* Moitié basse */}
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 0,
            right: 0,
            height: 220,
            padding: "16px 18px 0",
            background: PAPER,
            borderRadius: "0 0 10px 10px",
            transformOrigin: "100% 0",
            animation: revealed ? "cr-tear-bot 0.75s cubic-bezier(0.5, 0, 0.8, 0.4) forwards" : "none",
          }}
        >
          <div style={tag}>Séance privée</div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 12 }}>
            {[
              ["Places", "2"],
              ["Salle", "1"],
              ["Rangs", "7 · 8"],
            ].map(([label, value]) => (
              <div key={label} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <span style={tag}>{label}</span>
                <span style={big}>{value}</span>
              </div>
            ))}
          </div>
          <div
            style={{
              position: "absolute",
              left: 18,
              right: 18,
              bottom: 16,
              height: 42,
              background: `repeating-linear-gradient(90deg, ${INK} 0 2px, transparent 2px 4px, ${INK} 4px 5px, transparent 5px 9px, ${INK} 9px 12px, transparent 12px 14px)`,
            }}
          />
        </div>
      </div>

      {phase === "sweep" && (
        <p style={{ position: "absolute", bottom: 74, margin: 0, fontFamily: MONO, fontSize: 9.5, letterSpacing: 3, color: MUTED }}>
          SCAN EN COURS…
        </p>
      )}

      {/* Révélation : badge + wordmark + tagline, maintenus affichés     */}
      {/* jusqu'au fondu final (voir HOLD_DURATION).                      */}
      <div
        style={{
          position: "absolute",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
          opacity: revealed ? 1 : 0,
          transform: revealed ? "scale(1)" : "scale(0.85)",
          transition: "opacity 0.5s ease 0.35s, transform 0.5s ease 0.35s",
        }}
      >
        <div style={{ filter: `drop-shadow(0 0 10px ${BLUE}66)` }}>
          <LogoGlyph size={76} color={BLUE} />
        </div>

        <div style={{ textAlign: "center" }}>
          <div style={{ display: "flex", gap: 4, justifyContent: "center", marginBottom: 12 }}>
            {Array.from({ length: 14 }).map((_, i) => (
              <span
                key={i}
                style={{
                  width: 3,
                  height: 3,
                  borderRadius: "50%",
                  background: i % 3 === 0 ? BLUE : LINE,
                }}
              />
            ))}
          </div>
          <div
            style={{
              padding: "8px 18px",
              borderRadius: 4,
              background: SURFACE,
              boxShadow: `0 0 26px ${BLUE}33`,
            }}
          >
            <div
              style={{
                fontFamily: MARQUEE,
                fontSize: 30,
                letterSpacing: 1,
                color: CREAM,
                lineHeight: 1,
                textShadow: `0 0 16px ${BLUE}77`,
              }}
            >
              CINÉ<span style={{ color: BLUE_LIGHT }}>RADAR</span>
            </div>
          </div>
          <div style={{ fontFamily: MONO, fontSize: 10, color: MUTED, letterSpacing: 2, marginTop: 12 }}>
            SÉANCE PRIVÉE · 2 PLACES
          </div>
        </div>
      </div>

      {showSkip && !revealed && (
        <button
          onClick={() => onDone?.()}
          style={{
            position: "absolute",
            bottom: 36,
            fontFamily: MONO,
            fontSize: 11,
            letterSpacing: 0.5,
            color: MUTED,
          }}
        >
          Passer →
        </button>
      )}
    </div>
  );
}

function Header({ onBack }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 16px 16px",
        paddingTop: "calc(14px + env(safe-area-inset-top))",
        position: "relative",
        zIndex: 2,
      }}
    >
      {onBack && (
        <button onClick={onBack} style={{ padding: 4, marginLeft: -4 }} aria-label="Retour">
          <span style={{ color: T.cream, fontSize: 22 }}>←</span>
        </button>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <LogoGlyph size={36} color={T.accent} />
        <div>
          <div
            style={{
              fontFamily: F.marquee,
              fontSize: 24,
              letterSpacing: 1,
              color: T.cream,
              lineHeight: 1,
            }}
          >
            CINÉ<span style={{ color: T.accent }}>RADAR</span>
          </div>
          <div
            style={{
              fontFamily: F.mono,
              fontSize: 9,
              color: T.muted,
              letterSpacing: 1,
            }}
          >
            SÉANCE PRIVÉE · 2 PLACES
          </div>
        </div>
      </div>
    </div>
  );
}

function MarqueeBadge({ children }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        background: "rgba(231,162,58,0.12)",
        color: T.accent,
        border: `1px solid ${T.accentDim}`,
        borderRadius: 3,
        fontFamily: F.mono,
        fontSize: 11,
      }}
    >
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: T.accent,
          boxShadow: `0 0 6px ${T.accent}`,
        }}
      />
      {children}
    </span>
  );
}

function StampBadge({ children, size = "normal" }) {
  const pad = size === "small" ? "3px 8px" : "5px 12px";
  const fontSize = size === "small" ? 9 : 11;
  return (
    <div
      style={{
        display: "inline-block",
        transform: "rotate(-7deg)",
        padding: pad,
        border: `2px solid ${T.accent}`,
        borderRadius: 4,
        boxShadow: `0 0 0 2px ${T.bg}, 0 0 0 3px ${T.accent}`,
        background: "rgba(19,16,12,0.6)",
        color: T.accent,
        fontFamily: F.mono,
        fontSize,
        letterSpacing: 1.5,
        textTransform: "uppercase",
        fontWeight: 600,
      }}
    >
      {children}
    </div>
  );
}

function CompactCard({ movie, onOpen, colorIndex = 0, forceProvider = null, hideWatchmode = false }) {
  const borderColors = [T.accent, T.accentSecondary, T.accentDim];
  const borderColor = borderColors[colorIndex % borderColors.length];
  const rating = movie.letterboxdRating ?? movie.tmdbRating;
  const providerLabel = forceProvider || movie.providers?.abonnement?.[0] || movie.providers?.vod?.[0] || null;
  const providerLogos = useProviderLogos();
  const providerLogoUrl = providerLabel ? getProviderLogoUrl(providerLogos, providerLabel) : null;

  return (
    <button
      onClick={() => onOpen(movie)}
      style={{
        flexShrink: 0,
        width: 108,
        textAlign: "left",
        background: T.surface,
        borderRadius: T.radiusSm,
        overflow: "hidden",
        border: `2px solid ${borderColor}`,
        // Un <button> centre son contenu à la verticale : une carte plus courte
        // (sans nom de plateforme) voyait son affiche décalée vers le bas dans
        // la rangée. On aligne tout en haut : affiches toutes au même endroit.
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
        alignItems: "stretch",
      }}
    >
      <div style={{ width: 108, height: 152, flexShrink: 0, background: "#000", position: "relative" }}>
        {movie.poster ? (
          <img src={toPosterSize(movie.poster, "w185")} alt={movie.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: T.muted,
              fontFamily: F.mono,
              fontSize: 9,
            }}
          >
            —
          </div>
        )}
        {movie.wantedBy && (
          <div
            style={{
              position: "absolute",
              top: 5,
              right: 5,
              width: 18,
              height: 18,
              borderRadius: "50%",
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(3px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            title={movie.wantedBy === "romy" ? "Voulu par Romy" : "Voulu par Benoit"}
          >
            <span style={{ fontFamily: F.mono, fontSize: 9, color: "#fff" }}>
              {movie.wantedBy === "romy" ? "R" : "B"}
            </span>
          </div>
        )}
        {!hideWatchmode && <WatchmodeChip movie={movie} compact />}
      </div>
      <div style={{ padding: "7px 8px 9px" }}>
        <div
          style={{
            fontFamily: F.serif,
            fontWeight: 600,
            fontSize: 11.5,
            lineHeight: 1.25,
            color: T.cream,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            minHeight: 28,
          }}
        >
          {movie.title}
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 8.5, color: T.muted, marginTop: 4, lineHeight: 1.4 }}>
          {providerLabel && (
            <span style={{ color: T.accent }}>
              {!providerLogoUrl && providerLabel === MEDIATHEQUE_PLATFORM && (
                <span
                  aria-hidden="true"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: 16,
                    height: 16,
                    borderRadius: 4,
                    background: "#1F3A5F",
                    color: "#FFFFFF",
                    fontSize: 7,
                    fontWeight: 700,
                    verticalAlign: "-4px",
                    marginRight: 5,
                  }}
                >
                  MN
                </span>
              )}
              {providerLogoUrl && (
                <img
                  src={providerLogoUrl}
                  alt=""
                  width={16}
                  height={16}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                  style={{ width: 16, height: 16, borderRadius: 4, objectFit: "cover", verticalAlign: "-4px", marginRight: 5, display: "inline-block" }}
                />
              )}
              {providerLabel}
            </span>
          )}
          {providerLabel ? " · " : ""}
          {movie.year}
          {rating != null ? ` · ★ ${rating}` : ""}
        </div>
      </div>
    </button>
  );
}

function HorizontalRow({ icon, label, movies, onOpen, emptyText }) {
  const isSpringfield = CURRENT_THEME === "springfield";
  return (
    <div style={{ marginTop: 22 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
        <span style={{ fontSize: 14 }}>{icon}</span>
        {isSpringfield ? (
          <span style={{ position: "relative", whiteSpace: "nowrap" }}>
            <span aria-hidden="true" style={{ position: "absolute", top: 0, left: 0, fontFamily: F.marquee, fontSize: 17, color: "transparent", WebkitTextStroke: "4px #2E5EAA" }}>
              {label}
            </span>
            <span style={{ position: "relative", fontFamily: F.marquee, fontSize: 17, color: "#FFD23F" }}>{label}</span>
          </span>
        ) : (
          <span style={{ fontFamily: F.marquee, fontSize: 17, color: T.cream, whiteSpace: "nowrap" }}>{label}</span>
        )}
        <span style={{ flex: 1, height: 1, background: isSpringfield ? "#2E5EAA" : T.line }} />
      </div>
      {movies.length === 0 ? (
        <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted }}>{emptyText}</div>
      ) : (
        <div style={{ display: "flex", gap: 10, overflowX: "auto", margin: "0 -16px", padding: "0 16px 4px" }}>
          {movies.map((m, i) => (
            <CompactCard key={m.tmdbId} movie={m} onOpen={onOpen} colorIndex={i} />
          ))}
        </div>
      )}
    </div>
  );
}

// Petit badge "second avis Watchmode" posé en bas à gauche d'une affiche
// (le parent doit être en position: relative). Rien si pas de second avis.
function WatchmodeChip({ movie, compact = false }) {
  const badge = getWatchmodeBadge(movie);
  if (!badge) return null;
  // Couleurs fixes, indépendantes du thème : le badge est posé sur une affiche
  // (image sombre ou claire), il doit rester lisible avec les thèmes clairs
  // comme sombres. (Avant, le texte prenait la couleur du thème et devenait
  // invisible sur fond sombre avec un thème clair.)
  const color = badge.kind === "warn" ? "#FFC857" : "#F6F2EA";
  return (
    <div
      style={{
        position: "absolute",
        left: 5,
        bottom: 5,
        padding: compact ? "1px 5px" : "2px 6px",
        borderRadius: 3,
        background: "rgba(14,12,10,0.88)",
        boxShadow: "0 1px 4px rgba(0,0,0,0.45)",
        border: `1px solid ${color}`,
        color,
        fontFamily: F.mono,
        fontSize: compact ? 8 : 9,
        fontWeight: 600,
        letterSpacing: 0.3,
        whiteSpace: "nowrap",
      }}
    >
      {badge.label}
    </div>
  );
}

function MovieCard({ movie, onOpen }) {
  return (
    <button
      onClick={() => onOpen(movie)}
      style={{
        textAlign: "left",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        background: T.surface,
        border: `${T.borderWidth}px solid ${T.line}`,
        borderRadius: T.radius,
        boxShadow: T.shadow,
      }}
    >
      <div style={{ aspectRatio: "2 / 3", position: "relative", background: "#000" }}>
        {movie.poster ? (
          <img src={toPosterSize(movie.poster, "w185")} alt={movie.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: T.muted,
              fontFamily: F.mono,
              fontSize: 10,
            }}
          >
            Affiche indisponible
          </div>
        )}
        {movie.providers?.abonnement?.length > 0 && !isReportedUnavailable(movie) && (
          <div style={{ position: "absolute", top: 6, right: 6 }}>
            <StampBadge size="small">Abonné</StampBadge>
          </div>
        )}
        <WatchmodeChip movie={movie} />
      </div>
      <div style={{ padding: "8px 10px" }}>
        <div style={{ fontFamily: F.marquee, fontSize: 16, color: T.cream, lineHeight: 1 }}>
          {movie.title}
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 9, color: T.muted, marginTop: 3 }}>
          {formatMovieLine(movie)}
        </div>
      </div>
    </button>
  );
}

function SectionTitle({ children }) {
  return (
    <div style={{ fontFamily: F.marquee, fontSize: 20, color: T.cream, marginBottom: 10 }}>
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// TIRER POUR RAFRAÎCHIR — tirer vers le bas en haut d'un écran recharge
// les données, en plus du bouton 🔄. N'agit que si le doigt part du tout
// haut du scroll (scrollTop === 0), pour ne pas gêner le défilement normal.
// ─────────────────────────────────────────────────────────────
const PULL_THRESHOLD = 64;
const PULL_MAX = 92;

function PullToRefresh({ onRefresh, children }) {
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const stateRef = useRef({ active: false, startY: 0 }).current;

  const pageScrollTop = () => window.scrollY || document.documentElement.scrollTop || 0;

  const handleTouchStart = (e) => {
    if (refreshing) return;
    if (pageScrollTop() > 0) return;
    stateRef.active = true;
    stateRef.startY = e.touches[0].clientY;
  };

  const handleTouchMove = (e) => {
    if (!stateRef.active) return;
    if (pageScrollTop() > 0) {
      stateRef.active = false;
      setPullDistance(0);
      return;
    }
    const delta = e.touches[0].clientY - stateRef.startY;
    if (delta <= 0) {
      setPullDistance(0);
      return;
    }
    setPullDistance(Math.min(delta * 0.5, PULL_MAX));
  };

  const handleTouchEnd = async () => {
    if (!stateRef.active) return;
    stateRef.active = false;
    if (pullDistance >= PULL_THRESHOLD) {
      setRefreshing(true);
      setPullDistance(PULL_THRESHOLD);
      try {
        await onRefresh();
      } finally {
        setRefreshing(false);
        setPullDistance(0);
      }
    } else {
      setPullDistance(0);
    }
  };

  return (
    <div
      style={{ position: "relative" }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {pullDistance > 0 && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            height: pullDistance,
            transition: refreshing ? "none" : "height 0.2s ease",
            zIndex: 5,
          }}
        >
          <span
            style={{
              fontSize: 17,
              color: T.accent,
              display: "inline-block",
              transform: `rotate(${pullDistance * 3}deg)`,
              animation: refreshing ? "cr-radar-spin 0.8s linear infinite" : "none",
              opacity: Math.min(pullDistance / PULL_THRESHOLD, 1),
            }}
          >
            🔄
          </span>
        </div>
      )}
      {children}
    </div>
  );
}

function BottomNav({ view, onChange }) {
  const maxWidth = useResponsiveMaxWidth();
  const items = [
    { key: "home", label: "Accueil", icon: "🏠" },
    { key: "add", label: "Ajouter", isAdd: true },
    { key: "library", label: "Bibliothèque", icon: "📚" },
    { key: "history", label: "Historique", icon: "🕘" },
    { key: "settings", label: "Paramètres", icon: "⚙️" },
  ];
  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: "50%",
        transform: "translateX(-50%)",
        width: "100%",
        maxWidth,
        display: "flex",
        background: T.surface,
        borderTop: `1px solid ${T.line}`,
        paddingBottom: "env(safe-area-inset-bottom)",
        zIndex: 10,
      }}
    >
      {items.map((item) => (
        <button
          key={item.key}
          onClick={() => onChange(item.key)}
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            padding: "10px 0 8px",
            color: view === item.key ? T.accent : T.muted,
          }}
        >
          {item.isAdd ? (
            <span
              style={{
                width: 18,
                height: 18,
                position: "relative",
                display: "block",
              }}
            >
              <span
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  width: 15,
                  height: 3.5,
                  background: T.accent,
                  borderRadius: 2,
                  transform: "translate(-50%, -50%)",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  width: 3.5,
                  height: 15,
                  background: T.accent,
                  borderRadius: 2,
                  transform: "translate(-50%, -50%)",
                }}
              />
            </span>
          ) : (
            <span style={{ width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>
              {item.icon}
            </span>
          )}
          <span style={{ fontFamily: F.mono, fontSize: 9, letterSpacing: 0.5 }}>
            {item.label}
          </span>
        </button>
      ))}
    </div>
  );
}

function DetailView({ movie, onBack, onEdit, onDeleted, onRemoved, onUpdated, onPatched }) {
  const maxWidth = useResponsiveMaxWidth();
  const [showLinks, setShowLinks] = useState(false);
  const [showVod, setShowVod] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteStatus, setDeleteStatus] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [reverifyStatus, setReverifyStatus] = useState(null);
  const [reverifyError, setReverifyError] = useState("");
  const [reportStatus, setReportStatus] = useState(null);
  const [reportError, setReportError] = useState("");

  // « Pas disponible sur cette plateforme » (ou retour en arrière) : le film
  // quitte / réintègre la liste « Disponible » tout de suite.
  const handleReport = async (clear) => {
    setReportStatus("loading");
    setReportError("");
    const result = await apiWrite("/api/reverify-movie", {
      tmdbId: movie.tmdbId,
      action: clear ? "clear-report" : "report-unavailable",
    });
    if (!result.ok) {
      setReportStatus("error");
      setReportError(result.error);
      return;
    }
    setReportStatus(null);
    onPatched?.(result.data.movie, { reported: result.data.movie?.reported ?? null });
  };

  const handleReverify = async () => {
    setReverifyStatus("loading");
    setReverifyError("");
    const result = await apiWrite("/api/reverify-movie", { tmdbId: movie.tmdbId });
    if (!result.ok) {
      setReverifyStatus("error");
      setReverifyError(result.error);
      return;
    }
    setReverifyStatus("success");
    onUpdated?.(result.data.movie);
    setTimeout(() => setReverifyStatus(null), 2500);
  };

  const [showCinemaisonPanel, setShowCinemaisonPanel] = useState(false);
  const [cinemaisonPlatform, setCinemaisonPlatform] = useState(null);
  const [cinemaisonStatus, setCinemaisonStatus] = useState(null);
  const [cinemaisonError, setCinemaisonError] = useState("");

  const abonnement = movie.providers?.abonnement || [];
  const vod = movie.providers?.vod || [];

  const cinemaisonPlatformOptions = [
    ...new Set(abonnement.map(mapToCinemaisonPlatform).filter(Boolean)),
  ];

  const openCinemaisonPanel = () => {
    setCinemaisonPlatform(cinemaisonPlatformOptions[0] || null);
    setCinemaisonStatus(null);
    setCinemaisonError("");
    setShowCinemaisonPanel(true);
  };

  const confirmSendToCinemaison = async () => {
    if (!cinemaisonPlatform) return;
    setCinemaisonStatus("loading");
    setCinemaisonError("");
    const result = await sendToCinemaison({
      titre: movie.title,
      annee: String(movie.year),
      plateforme: cinemaisonPlatform,
      type: "Film",
      urlLetterboxd: movie.letterboxdUrl || undefined,
    });
    if (!result.ok) {
      setCinemaisonStatus("error");
      setCinemaisonError(result.error);
      return;
    }
    // Une fois envoyée vers CinéMaison, la fiche n'a plus besoin de rester
    // dans CinéRadar — son rôle (repérer le film et le rendre trouvable)
    // est rempli.
    const deleteResult = await apiWrite("/api/delete-movie", {
      title: movie.title,
      year: movie.year,
      tmdbId: movie.tmdbId,
      reason: "cinemaison",
    });
    if (deleteResult.ok) {
      setCinemaisonStatus("success");
      onRemoved?.(movie);
      setTimeout(() => onDeleted?.(), 1000);
    } else {
      // Le retrait automatique a échoué (souci réseau ponctuel) — on place
      // la fiche dans la file "À nettoyer" d'Historique plutôt que de la
      // perdre de vue, pour une suppression manuelle en un tap plus tard.
      await apiWrite("/api/mark-cinemaison-cleanup", {
        title: movie.title,
        year: movie.year,
        tmdbId: movie.tmdbId,
      });
      setCinemaisonStatus("success_no_delete");
    }
  };

  const confirmDelete = async () => {
    setDeleteStatus("loading");
    setDeleteError("");
    const result = await apiWrite("/api/delete-movie", {
      title: movie.title,
      year: movie.year,
      tmdbId: movie.tmdbId,
    });
    if (!result.ok) {
      setDeleteStatus("error");
      setDeleteError(result.error);
      return;
    }
    setDeleteStatus("success");
    onRemoved?.(movie);
    setTimeout(() => onDeleted?.(), 800);
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, maxWidth, margin: "0 auto" }}>
      <button
        onClick={onBack}
        aria-label="Retour"
        style={{
          position: "fixed",
          top: "calc(14px + env(safe-area-inset-top))",
          left: "max(16px, calc(50% - 240px + 16px))",
          zIndex: 30,
          width: 38,
          height: 38,
          borderRadius: "50%",
          background: "rgba(0,0,0,0.45)",
          backdropFilter: "blur(6px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span style={{ color: "#fff", fontSize: 20 }}>←</span>
      </button>
      <Header />
      <div style={{ padding: "0 16px 96px" }}>
        <div style={{ background: T.surface, border: `${T.borderWidth}px solid ${T.line}`, borderRadius: T.radius, boxShadow: T.shadow, overflow: "hidden" }}>
          <div style={{ height: "42vh", background: "#000" }}>
            {movie.poster && (
              <img src={movie.poster} alt={movie.title} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
            )}
          </div>
          <div style={{ padding: "14px 16px 18px" }}>
            {abonnement.length > 0 && !isReportedUnavailable(movie) && (
              <div style={{ marginBottom: 10, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                <StampBadge>Abonné</StampBadge>
                {(() => {
                  const wmBadge = getWatchmodeBadge(movie);
                  if (!wmBadge) return null;
                  const color = wmBadge.kind === "warn" ? T.accentSecondary : T.cream;
                  return (
                    <span
                      style={{
                        padding: "3px 8px",
                        borderRadius: 3,
                        border: `1px solid ${color}`,
                        color,
                        fontFamily: F.mono,
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      {wmBadge.label}
                    </span>
                  );
                })()}
              </div>
            )}
            <div style={{ fontFamily: F.marquee, fontSize: 32, color: T.cream, lineHeight: 1 }}>
              {movie.title}
            </div>
            <div style={{ fontFamily: F.mono, fontSize: 12, color: T.muted, marginTop: 6 }}>
              {formatMovieLine(movie)}
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
              {(movie.genres || []).map((g) => (
                <span
                  key={g}
                  style={{
                    padding: "4px 10px",
                    fontFamily: F.mono,
                    fontSize: 10,
                    color: T.cream,
                    border: `1px solid ${T.line}`,
                    borderRadius: 3,
                  }}
                >
                  {g}
                </span>
              ))}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 16 }}>
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: "50%",
                  border: `2px solid ${T.accentSecondary}`,
                  transform: "rotate(-6deg)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span style={{ color: T.accentSecondary, fontSize: 12 }}>★</span>
                <span style={{ fontFamily: F.marquee, fontSize: 20, color: T.accentSecondary, lineHeight: 1 }}>
                  {movie.letterboxdRating ?? movie.tmdbRating}
                </span>
              </div>
              <div>
                <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted }}>
                  {movie.letterboxdRating ? "LETTERBOXD" : "TMDB (Letterboxd indisponible)"}
                </div>
                <div style={{ fontFamily: F.mono, fontSize: 13, color: T.cream }}>
                  {movie.letterboxdVotes
                    ? `${movie.letterboxdVotes.toLocaleString("fr-FR")} votes`
                    : `${movie.tmdbVotes} votes TMDB`}
                </div>
              </div>
            </div>
          </div>
        </div>

        {movie.letterboxdUrl && (
          <a
            href={movie.letterboxdUrl}
            style={{
              display: "flex",
              marginTop: 16,
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              padding: "12px 0",
              background: T.surface,
              border: `1.5px solid ${T.accent}`,
              borderRadius: 6,
              fontFamily: F.mono,
              fontSize: 13,
              color: T.accent,
              letterSpacing: 0.5,
            }}
          >
            <LetterboxdMark size={30} /> OUVRIR DANS LETTERBOXD
          </a>
        )}

        {movie.synopsis && (
          <div style={{ marginTop: 24 }}>
            <SectionTitle>Synopsis</SectionTitle>
            <p style={{ fontFamily: F.serif, fontSize: 15, lineHeight: 1.6, color: T.cream }}>
              {movie.synopsis}
            </p>
          </div>
        )}

        {movie.cast && movie.cast.length > 0 && (
          <div style={{ marginTop: 24 }}>
            <SectionTitle>Casting principal</SectionTitle>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {movie.cast.map((c) => (
                <div
                  key={c}
                  style={{
                    padding: "10px 12px",
                    background: T.surface,
                    border: `1px solid ${T.line}`,
                    borderRadius: 6,
                    fontFamily: F.serif,
                    fontSize: 14,
                    color: T.cream,
                  }}
                >
                  {c}
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ marginTop: 24 }}>
          <SectionTitle>Informations</SectionTitle>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <div style={{ padding: 12, background: T.surface, border: `${T.borderWidth}px solid ${T.line}`, borderRadius: T.radiusSm }}>
              <div style={{ fontFamily: F.mono, fontSize: 9, color: T.muted }}>
                {movie.mediaType === "tv" ? "CRÉATION" : "RÉALISATION"}
              </div>
              <div style={{ fontFamily: F.mono, fontSize: 13, color: T.cream, marginTop: 4 }}>
                {movie.director}
              </div>
            </div>
            <button
              onClick={() => setShowLinks((v) => !v)}
              style={{ padding: 12, background: T.surface, border: `${T.borderWidth}px solid ${T.line}`, borderRadius: T.radiusSm, textAlign: "left" }}
            >
              <div style={{ fontFamily: F.mono, fontSize: 9, color: T.muted }}>
                NOTE TMDB · toucher
              </div>
              <div style={{ fontFamily: F.mono, fontSize: 13, color: T.cream, marginTop: 4 }}>
                {movie.tmdbRating}/10
              </div>
            </button>
          </div>
          {showLinks && (
            <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
              <a
                href={`https://www.themoviedb.org/movie/${movie.tmdbId}`}
                style={{
                  flex: 1,
                  textAlign: "center",
                  padding: "10px 0",
                  border: `1px solid ${T.line}`,
                  borderRadius: 6,
                  fontFamily: F.mono,
                  fontSize: 12,
                  color: T.cream,
                }}
              >
                TMDB ↗
              </a>
              {movie.imdbId && (
                <a
                  href={`https://www.imdb.com/title/${movie.imdbId}/`}
                  style={{
                    flex: 1,
                    textAlign: "center",
                    padding: "10px 0",
                    border: `1px solid ${T.line}`,
                    borderRadius: 6,
                    fontFamily: F.mono,
                    fontSize: 12,
                    color: T.cream,
                  }}
                >
                  IMDb ↗
                </a>
              )}
            </div>
          )}
        </div>

        <div style={{ marginTop: 24 }}>
          <SectionTitle>Où regarder</SectionTitle>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {abonnement.length > 0 && (
              <div style={{ padding: 12, background: T.surface, border: `${T.borderWidth}px solid ${T.line}`, borderRadius: T.radiusSm }}>
                <div style={{ fontFamily: F.mono, fontSize: 10, color: T.accent, marginBottom: 8 }}>
                  MES ABONNEMENTS
                </div>
                {describeWatchmodeMismatch(movie) && (
                  <div style={{ fontFamily: F.mono, fontSize: 11, color: T.accentSecondary, marginBottom: 10, lineHeight: 1.5 }}>
                    {describeWatchmodeMismatch(movie)}
                  </div>
                )}
                {abonnement.map((p) => (
                  <div
                    key={p}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "10px 0",
                      borderTop: `1px solid ${T.line}`,
                    }}
                  >
                    <PlatformBadge name={p} />
                    <a
                      href={getPlatformSearchUrl(p, movie.title, movie.year, movie.mn?.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontFamily: F.mono, fontSize: 11, color: T.accent, textDecoration: "none" }}
                    >
                      Voir →
                    </a>
                  </div>
                ))}
                {isReportedUnavailable(movie) ? (
                  <div style={{ marginTop: 10, borderTop: `1px solid ${T.line}`, paddingTop: 10 }}>
                    <div style={{ fontFamily: F.mono, fontSize: 11, color: T.accentSecondary, lineHeight: 1.5 }}>
                      🤔 Tu as signalé ce film comme absent de cette plateforme
                      {movie.reported.at ? ` le ${new Date(movie.reported.at).toLocaleDateString("fr-FR")}` : ""}. Il est classé dans « Disponibilité douteuse ».
                    </div>
                    <button
                      onClick={() => handleReport(true)}
                      disabled={reportStatus === "loading"}
                      style={{
                        width: "100%",
                        marginTop: 8,
                        padding: "10px 0",
                        border: `1px solid ${T.line}`,
                        borderRadius: 6,
                        fontFamily: F.mono,
                        fontSize: 11,
                        color: T.muted,
                        letterSpacing: 0.5,
                        opacity: reportStatus === "loading" ? 0.6 : 1,
                      }}
                    >
                      {reportStatus === "loading" ? "..." : "↩︎ REMETTRE DANS « DISPONIBLE »"}
                    </button>
                  </div>
                ) : (
                  <div style={{ marginTop: 10, borderTop: `1px solid ${T.line}`, paddingTop: 10 }}>
                    <button
                      onClick={() => handleReport(false)}
                      disabled={reportStatus === "loading"}
                      style={{
                        width: "100%",
                        padding: "10px 0",
                        border: `1px solid ${T.line}`,
                        borderRadius: 6,
                        fontFamily: F.mono,
                        fontSize: 11,
                        color: T.muted,
                        letterSpacing: 0.5,
                        opacity: reportStatus === "loading" ? 0.6 : 1,
                      }}
                    >
                      {reportStatus === "loading" ? "..." : "🚫 PAS DISPONIBLE SUR CETTE PLATEFORME"}
                    </button>
                  </div>
                )}
                {reportStatus === "error" && (
                  <div style={{ fontFamily: F.mono, fontSize: 11, color: T.accentSecondary, marginTop: 6 }}>Erreur : {reportError}</div>
                )}
                {getWatchmodeBadge(movie) && (
                  <div style={{ fontFamily: F.mono, fontSize: 9, color: T.muted, marginTop: 8, borderTop: `1px solid ${T.line}`, paddingTop: 8 }}>
                    Second avis :{" "}
                    <a href="https://api.watchmode.com/" target="_blank" rel="noopener noreferrer" style={{ color: T.muted }}>
                      données Watchmode
                    </a>
                  </div>
                )}
              </div>
            )}
            {vod.length > 0 && (
              <div style={{ padding: 12, background: T.surface, border: `${T.borderWidth}px solid ${T.line}`, borderRadius: T.radiusSm }}>
                <button
                  onClick={() => setShowVod((v) => !v)}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    textAlign: "left",
                  }}
                >
                  <span style={{ fontFamily: F.mono, fontSize: 10, color: T.muted }}>
                    VOD · LOCATION / ACHAT ({vod.length})
                  </span>
                  <span style={{ fontFamily: F.mono, fontSize: 12, color: T.accent }}>
                    {showVod ? "▲" : "▼"}
                  </span>
                </button>
                {showVod && (
                  <div style={{ marginTop: 8 }}>
                    {vod.map((p) => (
                      <div
                        key={p}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "10px 0",
                          borderTop: `1px solid ${T.line}`,
                        }}
                      >
                        <PlatformBadge name={p} />
                        <a
                          href={getPlatformSearchUrl(p, movie.title, movie.year, movie.mn?.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ fontFamily: F.mono, fontSize: 11, color: T.accent, textDecoration: "none" }}
                        >
                          Voir →
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {abonnement.length === 0 && vod.length === 0 && (
              <div style={{ fontFamily: F.mono, fontSize: 12, color: T.muted }}>
                Aucune offre trouvée en France pour le moment.
              </div>
            )}
          </div>
        </div>

        {!showCinemaisonPanel ? (
          <button
            onClick={openCinemaisonPanel}
            disabled={cinemaisonPlatformOptions.length === 0}
            style={{
              width: "100%",
              marginTop: 24,
              padding: "12px 0",
              border: `1px solid ${T.accent}`,
              borderRadius: 6,
              fontFamily: F.mono,
              fontSize: 12,
              color: T.accent,
              letterSpacing: 0.5,
              opacity: cinemaisonPlatformOptions.length === 0 ? 0.4 : 1,
            }}
          >
            📤 ENVOYER VERS CINÉMAISON
          </button>
        ) : (
          <div style={{ marginTop: 24, padding: 14, border: `1px solid ${T.accent}`, borderRadius: 6 }}>
            <div style={{ fontFamily: F.mono, fontSize: 12, color: T.cream, marginBottom: 10 }}>
              Envoyer « {movie.title} » vers CinéMaison — sur quelle plateforme ?
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
              {cinemaisonPlatformOptions.map((p) => (
                <button
                  key={p}
                  onClick={() => setCinemaisonPlatform(p)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: 20,
                    border: `1px solid ${cinemaisonPlatform === p ? T.accent : T.line}`,
                    background: cinemaisonPlatform === p ? T.accent : T.surface,
                    fontFamily: F.mono,
                    fontSize: 11,
                    color: cinemaisonPlatform === p ? "#1A1206" : T.muted,
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => setShowCinemaisonPanel(false)}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  border: `1px solid ${T.line}`,
                  borderRadius: 6,
                  fontFamily: F.mono,
                  fontSize: 12,
                  color: T.muted,
                }}
              >
                Annuler
              </button>
              <button
                onClick={confirmSendToCinemaison}
                disabled={!cinemaisonPlatform || cinemaisonStatus === "loading"}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  background: T.accent,
                  borderRadius: 6,
                  fontFamily: F.mono,
                  fontSize: 12,
                  color: "#1A1206",
                  opacity: !cinemaisonPlatform || cinemaisonStatus === "loading" ? 0.5 : 1,
                }}
              >
                {cinemaisonStatus === "loading" ? "Envoi..." : "Envoyer"}
              </button>
            </div>
            {cinemaisonStatus === "success" && (
              <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 12, color: T.accent }}>
                Envoyé ! Retiré de CinéRadar — retrouve-le dans CinéMaison.
              </div>
            )}
            {cinemaisonStatus === "success_no_delete" && (
              <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 11, color: T.accent, lineHeight: 1.5 }}>
                Envoyé vers CinéMaison ! Le retrait automatique a échoué — retrouve cette fiche dans Historique, section "À nettoyer", pour la supprimer.
              </div>
            )}
            {cinemaisonStatus === "error" && (
              <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 11, color: T.accentSecondary, lineHeight: 1.5 }}>
                Erreur : {cinemaisonError}
              </div>
            )}
          </div>
        )}
        {cinemaisonPlatformOptions.length === 0 && !showCinemaisonPanel && (
          <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 10, color: T.muted, textAlign: "center" }}>
            Aucun de tes abonnements (Canal+, Netflix, Prime, Disney+, Paramount+, Shadowz) ne couvre ce film — rien à envoyer.
          </div>
        )}

        <button
          onClick={() => onEdit(movie)}
          style={{
            width: "100%",
            marginTop: 24,
            padding: "12px 0",
            border: `1px solid ${T.line}`,
            borderRadius: 6,
            fontFamily: F.mono,
            fontSize: 12,
            color: T.muted,
            letterSpacing: 0.5,
          }}
        >
          MODIFIER CETTE FICHE
        </button>

        <button
          onClick={handleReverify}
          disabled={reverifyStatus === "loading"}
          style={{
            width: "100%",
            marginTop: 10,
            padding: "12px 0",
            border: `1px solid ${T.line}`,
            borderRadius: 6,
            fontFamily: F.mono,
            fontSize: 12,
            color: T.muted,
            letterSpacing: 0.5,
            opacity: reverifyStatus === "loading" ? 0.6 : 1,
          }}
        >
          {reverifyStatus === "loading" ? "VÉRIFICATION EN COURS..." : "🔄 REDEMANDER UNE VÉRIFICATION"}
        </button>
        {reverifyStatus === "success" && (
          <div style={{ fontFamily: F.mono, fontSize: 11, color: T.accent, marginTop: 6, textAlign: "center" }}>
            Fiche remise à jour depuis TMDB.
          </div>
        )}
        {reverifyStatus === "error" && (
          <div style={{ fontFamily: F.mono, fontSize: 11, color: T.accentSecondary, marginTop: 6, textAlign: "center" }}>
            Erreur : {reverifyError}
          </div>
        )}

        {!showDeleteConfirm ? (
          <button
            onClick={() => setShowDeleteConfirm(true)}
            style={{
              width: "100%",
              marginTop: 10,
              padding: "12px 0",
              border: `1px solid ${T.accentSecondary}`,
              borderRadius: 6,
              fontFamily: F.mono,
              fontSize: 12,
              color: T.accentSecondary,
              letterSpacing: 0.5,
            }}
          >
            SUPPRIMER CETTE FICHE
          </button>
        ) : (
          <div
            style={{
              marginTop: 10,
              padding: 14,
              border: `1px solid ${T.accentSecondary}`,
              borderRadius: 6,
            }}
          >
            <div style={{ fontFamily: F.mono, fontSize: 12, color: T.cream, marginBottom: 10 }}>
              Confirmer la suppression de « {movie.title} » ?
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteStatus(null);
                }}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  border: `1px solid ${T.line}`,
                  borderRadius: 6,
                  fontFamily: F.mono,
                  fontSize: 12,
                  color: T.muted,
                }}
              >
                Annuler
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteStatus === "loading"}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  background: T.accentSecondary,
                  borderRadius: 6,
                  fontFamily: F.mono,
                  fontSize: 12,
                  color: T.cream,
                  opacity: deleteStatus === "loading" ? 0.5 : 1,
                }}
              >
                {deleteStatus === "loading" ? "Suppression..." : "Confirmer"}
              </button>
            </div>
            {deleteStatus === "success" && (
              <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 12, color: T.accent }}>
                Supprimé ! Retour à l'accueil...
              </div>
            )}
            {deleteStatus === "error" && (
              <div style={{ marginTop: 10, fontFamily: F.mono, fontSize: 12, color: T.accentSecondary }}>
                Erreur : {deleteError}
              </div>
            )}
          </div>
        )}

        <div style={{ marginTop: 16, textAlign: "center", fontFamily: F.mono, fontSize: 10, color: T.muted, lineHeight: 1.8 }}>
          {(movie.addedAt || movie.updatedAt) && (
            <div>Ajoutée le · {new Date(movie.addedAt || movie.updatedAt).toLocaleString("fr-FR")}</div>
          )}
          {movie.updatedAt && (
            <div>Dernière modification · {new Date(movie.updatedAt).toLocaleString("fr-FR")}</div>
          )}
          <div>Dernière vérification · {new Date(movie.lastChecked).toLocaleString("fr-FR")}</div>
        </div>
      </div>
    </div>
  );
}

// Recherche de la barre de l'accueil : sans accents ni casse, et tous les mots
// tapés doivent se trouver dans le titre, dans n'importe quel ordre (ex.
// "retour morts" trouve "Le Retour des morts-vivants 3"). Les titres qui
// commencent par la recherche passent en premier, puis ordre alphabétique.
export function filterMoviesByTitle(movies, query) {
  const tokens = normalizeText(query).split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];
  const joined = tokens.join(" ");
  const rank = (title) => (title.startsWith(joined) ? 0 : 1);
  return (movies || [])
    .map((m) => ({ m, title: normalizeText(m.title) }))
    .filter(({ title }) => tokens.every((t) => title.includes(t)))
    .sort((a, b) => rank(a.title) - rank(b.title) || a.title.localeCompare(b.title))
    .map(({ m }) => m);
}

// Ligne spéciale « Médiathèque numérique » : bandeau teinté avec « Tout voir »
// qui déplie tous les films en grille (puis « Réduire »). Couleurs du bandeau
// fixes (bleu nuit) pour rester lisibles quel que soit le thème.
function MediathequeBand({ movies, onOpen }) {
  const [expanded, setExpanded] = useState(false);
  if (!movies || movies.length === 0) return null;
  return (
    <div
      data-testid="mediatheque-band"
      style={{
        marginTop: 22,
        padding: "14px 0 14px 14px",
        borderRadius: 14,
        background: "rgba(31,58,95,0.16)",
        border: "1px solid rgba(31,58,95,0.35)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, paddingRight: 14, marginBottom: 12 }}>
        <div
          aria-hidden="true"
          style={{
            width: 40,
            height: 40,
            borderRadius: 9,
            background: "#1F3A5F",
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontFamily: F.mono,
            fontSize: 14,
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          MN
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontFamily: F.marquee, fontSize: 18, lineHeight: 1.1, color: T.cream }}>{MEDIATHEQUE_PLATFORM}</div>
          <div style={{ fontFamily: F.mono, fontSize: 9.5, letterSpacing: 0.4, color: T.muted, marginTop: 3 }}>
            {movies.length} FILM{movies.length > 1 ? "S" : ""} · AVEC TA CARTE DE BIBLIOTHÈQUE
          </div>
        </div>
        <button
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          style={{
            background: "#1F3A5F",
            color: "#FFFFFF",
            fontFamily: F.mono,
            fontSize: 10.5,
            letterSpacing: 0.6,
            padding: "0 12px",
            minHeight: 44,
            borderRadius: 8,
            whiteSpace: "nowrap",
          }}
        >
          {expanded ? "RÉDUIRE ↑" : "TOUT VOIR →"}
        </button>
      </div>
      <div
        style={
          expanded
            ? { display: "flex", flexWrap: "wrap", gap: 10, paddingRight: 14 }
            : {
                display: "flex",
                gap: 10,
                overflowX: "auto",
                paddingRight: 14,
                paddingBottom: 4,
                WebkitMaskImage: "linear-gradient(90deg, #000 calc(100% - 36px), transparent)",
                maskImage: "linear-gradient(90deg, #000 calc(100% - 36px), transparent)",
              }
        }
      >
        {movies.map((m, i) => (
          <CompactCard key={m.tmdbId} movie={m} onOpen={onOpen} colorIndex={i} forceProvider={MEDIATHEQUE_PLATFORM} hideWatchmode />
        ))}
      </div>
    </div>
  );
}

function HomeView({ movies, onOpen, loading, error, offline, lastSyncedAt, onAdd, onRefresh, refreshing, query, onQueryChange }) {
  const maxWidth = useResponsiveMaxWidth();
  const searchActive = (query || "").trim().length > 0;
  const searchResults = searchActive ? filterMoviesByTitle(movies, query) : [];
  // Toutes les fiches disponibles sur un abonnement, par ordre chronologique
  // (plus récente disponibilité en premier) — plus de limite à 5, sur
  // demande explicite : on veut voir toute la liste, pas juste un aperçu.
  const { available: recentlyAvailable, mediatheque, doubtful, lastAdded } = splitHomeSections(movies);

  const isSpringfield = CURRENT_THEME === "springfield";

  return (
    <div
      style={{
        minHeight: "100vh",
        background: isSpringfield ? "linear-gradient(180deg, #3F9BDB 0%, #6EC0EA 45%, #A9DCF2 100%)" : T.bg,
        maxWidth,
        margin: "0 auto",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {isSpringfield &&
        [
          [-30, 55, 0.9],
          [190, 40, 0.7],
          [-40, 145, 0.6],
          [210, 160, 0.85],
          [60, 230, 0.5],
          [-20, 520, 0.65],
          [200, 560, 0.55],
          [40, 780, 0.6],
          [-30, 980, 0.5],
        ].map(([x, y, s], i) => (
          <div key={i} style={{ position: "absolute", left: x, top: y, zIndex: 0, pointerEvents: "none" }}>
            <div style={{ position: "absolute", background: "#fff", borderRadius: 50, width: 130 * s, height: 38 * s, left: 0, top: 26 * s }} />
            <div style={{ position: "absolute", background: "#fff", borderRadius: "50%", width: 55 * s, height: 55 * s, left: 5 * s, top: 0 }} />
            <div style={{ position: "absolute", background: "#fff", borderRadius: "50%", width: 75 * s, height: 75 * s, left: 35 * s, top: -14 * s }} />
            <div style={{ position: "absolute", background: "#fff", borderRadius: "50%", width: 58 * s, height: 58 * s, left: 82 * s, top: 2 * s }} />
            <div style={{ position: "absolute", background: "#fff", borderRadius: "50%", width: 40 * s, height: 40 * s, left: 105 * s, top: 14 * s }} />
          </div>
        ))}
      <Header />
      <div style={{ padding: "0 16px 90px", position: "relative", zIndex: 2 }}>
        <div style={{ fontFamily: F.mono, fontSize: 11, color: isSpringfield ? "#1A1400" : T.accent, letterSpacing: 1 }}>
          GUICHET
        </div>
        {isSpringfield ? (
          <p style={{ fontFamily: F.marquee, fontSize: 26, letterSpacing: 1, position: "relative", margin: "4px 0 0" }}>
            <span aria-hidden="true" style={{ position: "absolute", top: 0, left: 0, color: "transparent", WebkitTextStroke: "6px #2E5EAA" }}>
              Où regarder votre prochain film ?
            </span>
            <span style={{ position: "relative", color: "#FFD23F" }}>Où regarder votre prochain film ?</span>
          </p>
        ) : (
          <div style={{ fontFamily: F.marquee, fontSize: 25, color: T.cream, marginTop: 4, lineHeight: 1.05 }}>
            Où regarder votre prochain film ?
          </div>
        )}

        <div style={{ display: "flex", gap: 8, marginTop: 20 }}>
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: "9px 8px",
              background: T.surface,
              border: `${T.borderWidth}px solid ${T.line}`,
              borderRadius: T.radiusSm,
            }}
          >
            <span style={{ fontFamily: F.marquee, fontSize: 20, color: T.cream }}>{movies.length}</span>
            <span style={{ fontFamily: F.mono, fontSize: 10, color: T.muted }}>SUIVIS</span>
          </div>
          <button
            onClick={onRefresh}
            disabled={refreshing}
            style={{
              padding: "0 16px",
              border: `${T.borderWidth}px solid ${T.line}`,
              borderRadius: T.radiusSm,
              fontSize: 16,
              opacity: refreshing ? 0.5 : 1,
            }}
          >
            {refreshing ? "..." : "🔄"}
          </button>
        </div>

        <div style={{ position: "relative", marginTop: 12 }}>
          <input
            placeholder="Rechercher dans ta bibliothèque..."
            aria-label="Rechercher un film dans la bibliothèque"
            value={query || ""}
            onChange={(e) => onQueryChange(e.target.value)}
            enterKeyHint="search"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            style={{
              width: "100%",
              background: T.surface,
              border: `${T.borderWidth}px solid ${T.line}`,
              borderRadius: T.radiusSm,
              color: T.cream,
              fontFamily: F.serif,
              fontSize: 16,
              padding: "11px 40px 11px 14px",
            }}
          />
          {searchActive && (
            <button
              onClick={() => onQueryChange("")}
              aria-label="Effacer la recherche"
              style={{
                position: "absolute",
                right: 4,
                top: "50%",
                transform: "translateY(-50%)",
                width: 36,
                height: 36,
                fontSize: 16,
                color: T.muted,
              }}
            >
              ✕
            </button>
          )}
        </div>

        {searchActive && (
          <div style={{ marginTop: 16 }}>
            {searchResults.length === 0 ? (
              <div style={{ fontFamily: F.mono, fontSize: 12, color: T.muted }}>
                Aucun film de ta bibliothèque ne correspond.
              </div>
            ) : (
              <>
                <div style={{ fontFamily: F.mono, fontSize: 11, color: T.muted, marginBottom: 10 }}>
                  {searchResults.length} film{searchResults.length > 1 ? "s" : ""} trouvé{searchResults.length > 1 ? "s" : ""}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 12 }}>
                  {searchResults.map((m) => (
                    <MovieCard key={m.tmdbId} movie={m} onOpen={onOpen} />
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {loading && (
          <div style={{ fontFamily: F.mono, fontSize: 12, color: T.muted, marginTop: 20 }}>
            Chargement des données...
          </div>
        )}
        {error && (
          <div style={{ fontFamily: F.mono, fontSize: 12, color: T.accentSecondary, marginTop: 20 }}>
            Erreur : {error}
          </div>
        )}
        {offline && (
          <div
            style={{
              fontFamily: F.mono,
              fontSize: 11,
              color: T.muted,
              marginTop: 20,
              padding: "8px 12px",
              border: `1px solid ${T.line}`,
              borderRadius: T.radiusSm,
              background: T.surface,
            }}
          >
            📡 Hors ligne — dernières données du{" "}
            {lastSyncedAt
              ? new Date(lastSyncedAt).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })
              : "dernier chargement"}
          </div>
        )}

        {!searchActive && (
          <>
            <HorizontalRow
              icon="✨"
              label="Disponible"
              movies={recentlyAvailable}
              onOpen={onOpen}
              emptyText="Rien de nouveau sur tes abonnements pour l'instant."
            />

            <MediathequeBand movies={mediatheque} onOpen={onOpen} />

            {doubtful.length > 0 && (
              <HorizontalRow
                icon="🤔"
                label="Disponibilité douteuse"
                movies={doubtful}
                onOpen={onOpen}
                emptyText=""
              />
            )}

            <HorizontalRow
              icon="🎬"
              label="Derniers ajouts"
              movies={lastAdded}
              onOpen={onOpen}
              emptyText="Aucun film ajouté récemment."
            />
          </>
        )}
      </div>
    </div>
  );
}

function SearchView({ movies, onOpen }) {
  const maxWidth = useResponsiveMaxWidth();
  const [query, setQuery] = useState("");
  const normalizedQuery = normalizeText(query);
  const filtered = query.trim() ? movies.filter((m) => normalizeText(m.title).includes(normalizedQuery)) : movies;

  return (
    <div style={{ minHeight: "100vh", background: T.bg, maxWidth, margin: "0 auto" }}>
      <Header />
      <div style={{ padding: "0 16px 90px" }}>
        <div style={{ fontFamily: F.mono, fontSize: 11, color: T.accent, letterSpacing: 1 }}>
          RECHERCHE
        </div>
        <div style={{ fontFamily: F.marquee, fontSize: 26, color: T.cream, marginTop: 4, marginBottom: 16 }}>
          Trouver un film
        </div>
        <input
          placeholder="Rechercher un titre..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            width: "100%",
            marginBottom: 20,
            background: T.surface,
            border: `1px solid ${T.line}`,
            borderRadius: 6,
            color: T.cream,
            fontFamily: F.serif,
            fontSize: 16,
            padding: "12px 14px",
          }}
        />
        {filtered.length === 0 ? (
          <div style={{ fontFamily: F.mono, fontSize: 12, color: T.muted }}>
            Aucun film ne correspond à cette recherche.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 12 }}>
            {filtered.map((m) => (
              <MovieCard key={m.tmdbId} movie={m} onOpen={onOpen} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function LibraryView({ movies, onOpen }) {
  const maxWidth = useResponsiveMaxWidth();
  const [query, setQuery] = useState("");
  const [sortMode, setSortMode] = useState("az");
  const [genre, setGenre] = useState("Tous");
  const [subsOnly, setSubsOnly] = useState(false);
  const [addedBy, setAddedBy] = useState("Tous");

  let filtered = movies;
  if (query.trim()) {
    const nq = normalizeText(query);
    filtered = filtered.filter((m) => normalizeText(m.title).includes(nq));
  }
  if (genre !== "Tous") {
    filtered = filtered.filter((m) => (m.genres || []).includes(genre));
  }
  if (subsOnly) {
    filtered = filtered.filter((m) => (m.providers?.abonnement || []).length > 0 && !isReportedUnavailable(m));
  }
  if (addedBy !== "Tous") {
    filtered = filtered.filter((m) => m.wantedBy === addedBy);
  }

  const sorted = [...filtered].sort((a, b) => {
    if (sortMode === "az") return normalizeText(a.title).localeCompare(normalizeText(b.title));
    if (sortMode === "za") return normalizeText(b.title).localeCompare(normalizeText(a.title));
    const ra = a.letterboxdRating ?? a.tmdbRating ?? 0;
    const rb = b.letterboxdRating ?? b.tmdbRating ?? 0;
    if (sortMode === "ratingDesc") return rb - ra;
    if (sortMode === "ratingAsc") return ra - rb;
    return 0;
  });

  const genreOptions = ["Tous", ...[...new Set(movies.flatMap((m) => m.genres || []))].sort((a, b) => a.localeCompare(b))];

  const ADDED_BY_LABELS = { benoit: "Benoit", romy: "Romy" };
  const addedByOptions = [
    "Tous",
    ...[...new Set(movies.map((m) => m.wantedBy).filter(Boolean))].sort(),
  ];

  const sortOptions = [
    { key: "az", label: "A → Z" },
    { key: "za", label: "Z → A" },
    { key: "ratingDesc", label: "★ ↓" },
    { key: "ratingAsc", label: "★ ↑" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: T.bg, maxWidth, margin: "0 auto" }}>
      <Header />
      <div style={{ padding: "0 16px 90px" }}>
        <div style={{ fontFamily: F.mono, fontSize: 11, color: T.accent, letterSpacing: 1 }}>
          BIBLIOTHÈQUE
        </div>
        <div style={{ fontFamily: F.marquee, fontSize: 26, color: T.cream, marginTop: 4, marginBottom: 16 }}>
          Toute ta collection
        </div>

        <input
          placeholder="Rechercher un titre..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            width: "100%",
            marginBottom: 14,
            background: T.surface,
            border: `1px solid ${T.line}`,
            borderRadius: 6,
            color: T.cream,
            fontFamily: F.serif,
            fontSize: 16,
            padding: "12px 14px",
          }}
        />

        <button
          onClick={() => setSubsOnly((v) => !v)}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            marginBottom: 14,
            padding: "10px 12px",
            background: T.surface,
            border: `1px solid ${subsOnly ? T.accent : T.line}`,
            borderRadius: T.radiusSm,
          }}
        >
          <span style={{ fontFamily: F.mono, fontSize: 11, color: subsOnly ? T.accent : T.muted }}>
            Disponible sur mes abonnements uniquement
          </span>
          <span
            style={{
              width: 36,
              height: 20,
              borderRadius: 10,
              background: subsOnly ? T.accent : T.line,
              position: "relative",
              flexShrink: 0,
              marginLeft: 10,
            }}
          >
            <span
              style={{
                position: "absolute",
                top: 2,
                left: subsOnly ? 18 : 2,
                width: 16,
                height: 16,
                borderRadius: "50%",
                background: T.bg,
              }}
            />
          </span>
        </button>

        <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
          {sortOptions.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setSortMode(opt.key)}
              style={{
                flex: 1,
                padding: "9px 4px",
                background: T.surface,
                border: `1px solid ${sortMode === opt.key ? T.accent : T.line}`,
                borderRadius: 6,
                fontFamily: F.mono,
                fontSize: 10,
                color: sortMode === opt.key ? T.accent : T.muted,
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {addedByOptions.length > 1 && (
          <div style={{ display: "flex", gap: 8, overflowX: "auto", margin: "0 -16px 12px", padding: "0 16px" }}>
            {addedByOptions.map((a) => (
              <button
                key={a}
                onClick={() => setAddedBy(a)}
                style={{
                  flexShrink: 0,
                  padding: "6px 13px",
                  borderRadius: 20,
                  border: `1px solid ${addedBy === a ? T.accent : T.line}`,
                  background: addedBy === a ? T.accent : T.surface,
                  fontFamily: F.mono,
                  fontSize: 10.5,
                  color: addedBy === a ? "#1A1206" : T.muted,
                  whiteSpace: "nowrap",
                }}
              >
                {a === "Tous" ? "Tous" : ADDED_BY_LABELS[a] || a}
              </button>
            ))}
          </div>
        )}

        {genreOptions.length > 1 && (
          <div style={{ display: "flex", gap: 8, overflowX: "auto", margin: "0 -16px 16px", padding: "0 16px" }}>
            {genreOptions.map((g) => (
              <button
                key={g}
                onClick={() => setGenre(g)}
                style={{
                  flexShrink: 0,
                  padding: "6px 13px",
                  borderRadius: 20,
                  border: `1px solid ${genre === g ? T.accent : T.line}`,
                  background: genre === g ? T.accent : T.surface,
                  fontFamily: F.mono,
                  fontSize: 10.5,
                  color: genre === g ? "#1A1206" : T.muted,
                  whiteSpace: "nowrap",
                }}
              >
                {g}
              </button>
            ))}
          </div>
        )}

        {sorted.length === 0 ? (
          <div style={{ fontFamily: F.mono, fontSize: 12, color: T.muted }}>
            Aucun film ne correspond à ces critères.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, 108px)", gap: 10 }}>
            {sorted.map((m, i) => (
              <CompactCard key={m.tmdbId} movie={m} onOpen={onOpen} colorIndex={i} />
            ))}
          </div>
        )}

        <div style={{ marginTop: 16, fontFamily: F.mono, fontSize: 10, color: T.mutedDim, textAlign: "center" }}>
          {sorted.length} film{sorted.length > 1 ? "s" : ""} affiché{sorted.length > 1 ? "s" : ""} sur {movies.length}
        </div>
      </div>
    </div>
  );
}

const WATCHLIST_REASON_LABELS = {
  introuvable: "Introuvable sur TMDB",
  deja_present: "Déjà dans ta bibliothèque",
  deja_recherche: "Déjà recherché par le passé (supprimé depuis)",
};

const DELETION_REASON_LABELS = {
  manuel: "Suppression manuelle",
  cinemaison: "Envoyé vers CinéMaison",
  watchlist: "Plus sur la watchlist",
};

function DeletionLogItem({ item }) {
  return (
    <div style={{ padding: 10, background: T.surface, border: `1px solid ${T.line}`, borderRadius: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
        <div style={{ fontFamily: F.serif, fontSize: 14, color: T.cream }}>
          {item.title} {item.year ? `(${item.year})` : ""}
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 9, color: T.muted, flexShrink: 0 }}>
          {formatRelativeDate(item.deletedAt)}
        </div>
      </div>
      <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginTop: 3 }}>
        {DELETION_REASON_LABELS[item.reason] || item.reason}
        {item.wantedBy ? ` — ${item.wantedBy === "romy" ? "Romy" : "Benoit"}` : ""}
      </div>
    </div>
  );
}

function CinemaisonCleanupItem({ item, onDeleted }) {
  const [status, setStatus] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const resolve = async () => {
    setStatus("loading");
    setErrorMsg("");
    const result = await apiWrite("/api/resolve-cinemaison-cleanup", {
      title: item.title,
      year: item.year,
      tmdbId: item.tmdbId,
    });
    if (!result.ok) {
      setStatus("error");
      setErrorMsg(result.error);
      return;
    }
    onDeleted(item);
  };

  return (
    <div style={{ padding: 12, background: T.surface, border: `1px solid ${T.accent}`, borderRadius: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
        <div>
          <div style={{ fontFamily: F.marquee, fontSize: 16, color: T.cream, lineHeight: 1 }}>{item.title}</div>
          <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginTop: 4 }}>
            Déjà envoyé vers CinéMaison
          </div>
          {status === "error" && (
            <div style={{ fontFamily: F.mono, fontSize: 10, color: T.accentSecondary, marginTop: 6 }}>
              Erreur : {errorMsg}
            </div>
          )}
        </div>
        <button
          onClick={resolve}
          disabled={status === "loading"}
          style={{
            flexShrink: 0,
            padding: "6px 10px",
            border: `1px solid ${T.accent}`,
            borderRadius: 6,
            fontFamily: F.mono,
            fontSize: 10,
            color: T.accent,
            opacity: status === "loading" ? 0.5 : 1,
          }}
        >
          {status === "loading" ? "..." : "Supprimer"}
        </button>
      </div>
    </div>
  );
}

function WatchlistReviewItem({ item, onDismissed }) {
  const [status, setStatus] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const dismiss = async () => {
    setStatus("loading");
    setErrorMsg("");
    const result = await apiWrite("/api/dismiss-watchlist-review", {
      key: item.key,
      title: item.title,
      person: item.person,
    });
    if (!result.ok) {
      setStatus("error");
      setErrorMsg(result.error);
      return;
    }
    onDismissed(item);
  };

  return (
    <div style={{ padding: 12, background: T.surface, border: `1px solid ${T.accentSecondary}`, borderRadius: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
        <div>
          <div style={{ fontFamily: F.marquee, fontSize: 16, color: T.cream, lineHeight: 1 }}>{item.title}</div>
          <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginTop: 4 }}>
            Watchlist de {item.person === "romy" ? "Romy" : "Benoit"}
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 10, color: T.accentSecondary, marginTop: 6 }}>
            {WATCHLIST_REASON_LABELS[item.reason] || item.reason}
          </div>
          {status === "error" && (
            <div style={{ fontFamily: F.mono, fontSize: 10, color: T.accentSecondary, marginTop: 6 }}>
              Erreur : {errorMsg}
            </div>
          )}
        </div>
        <button
          onClick={dismiss}
          disabled={status === "loading"}
          style={{
            flexShrink: 0,
            padding: "6px 10px",
            border: `1px solid ${T.line}`,
            borderRadius: 6,
            fontFamily: F.mono,
            fontSize: 10,
            color: T.muted,
            opacity: status === "loading" ? 0.5 : 1,
          }}
        >
          {status === "loading" ? "..." : "Ignorer"}
        </button>
      </div>
    </div>
  );
}

function UnmatchedItem({ item, onDeleted, onEdit }) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [status, setStatus] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const confirmDelete = async () => {
    setStatus("loading");
    setErrorMsg("");
    const result = await apiWrite("/api/delete-unmatched", {
      title: item.title,
      year: item.year,
      director: item.director,
      updatedAt: item.updatedAt,
    });
    if (!result.ok) {
      setStatus("error");
      setErrorMsg(result.error);
      return;
    }
    onDeleted(item);
  };

  return (
    <div style={{ padding: 12, background: T.surface, border: `1px solid ${T.accentSecondary}`, borderRadius: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
        <div>
          <div style={{ fontFamily: F.marquee, fontSize: 16, color: T.cream, lineHeight: 1 }}>
            {item.title}
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginTop: 4 }}>
            {item.year} · {item.director}
          </div>
          <div style={{ fontFamily: F.mono, fontSize: 10, color: T.accentSecondary, marginTop: 6 }}>
            Introuvable sur TMDB · vérifie le titre / l'année
          </div>
        </div>
        {!showConfirm && (
          <div style={{ display: "flex", flexDirection: "column", gap: 6, flexShrink: 0 }}>
            <button
              onClick={() => onEdit(item)}
              style={{
                padding: "6px 10px",
                border: `1px solid ${T.accent}`,
                borderRadius: 6,
                fontFamily: F.mono,
                fontSize: 10,
                color: T.accent,
              }}
            >
              Modifier
            </button>
            <button
              onClick={() => setShowConfirm(true)}
              style={{
                padding: "6px 10px",
                border: `1px solid ${T.accentSecondary}`,
                borderRadius: 6,
                fontFamily: F.mono,
                fontSize: 10,
                color: T.accentSecondary,
              }}
            >
              Supprimer
            </button>
          </div>
        )}
      </div>
      {showConfirm && (
        <div style={{ marginTop: 10 }}>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => {
                setShowConfirm(false);
                setStatus(null);
              }}
              style={{
                flex: 1,
                padding: "8px 0",
                border: `1px solid ${T.line}`,
                borderRadius: 6,
                fontFamily: F.mono,
                fontSize: 11,
                color: T.muted,
              }}
            >
              Annuler
            </button>
            <button
              onClick={confirmDelete}
              disabled={status === "loading"}
              style={{
                flex: 1,
                padding: "8px 0",
                background: T.accentSecondary,
                borderRadius: 6,
                fontFamily: F.mono,
                fontSize: 11,
                color: T.cream,
                opacity: status === "loading" ? 0.5 : 1,
              }}
            >
              {status === "loading" ? "..." : "Confirmer"}
            </button>
          </div>
          {status === "error" && (
            <div style={{ marginTop: 8, fontFamily: F.mono, fontSize: 10, color: T.accentSecondary }}>
              Erreur : {errorMsg}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function HistoryView({ movies, unmatched, watchlistReview, cinemaisonCleanup, deletionLog, lastRun, onOpen, onEditUnmatched }) {
  const maxWidth = useResponsiveMaxWidth();
  const [localUnmatched, setLocalUnmatched] = useState(unmatched || []);
  const [localWatchlistReview, setLocalWatchlistReview] = useState(watchlistReview || []);
  const [localCinemaisonCleanup, setLocalCinemaisonCleanup] = useState(cinemaisonCleanup || []);

  useEffect(() => {
    setLocalUnmatched(unmatched || []);
  }, [unmatched]);

  useEffect(() => {
    setLocalWatchlistReview(watchlistReview || []);
  }, [watchlistReview]);

  useEffect(() => {
    setLocalCinemaisonCleanup(cinemaisonCleanup || []);
  }, [cinemaisonCleanup]);

  const sorted = [...movies]
    .filter((m) => m.updatedAt)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  return (
    <div style={{ minHeight: "100vh", background: T.bg, maxWidth, margin: "0 auto" }}>
      <Header />
      <div style={{ padding: "0 16px 90px" }}>
        <div style={{ fontFamily: F.mono, fontSize: 11, color: T.accent, letterSpacing: 1 }}>
          HISTORIQUE
        </div>
        <div style={{ fontFamily: F.marquee, fontSize: 26, color: T.cream, marginTop: 4, marginBottom: 16 }}>
          Activité récente
        </div>

        {lastRun && (
          <div
            style={{
              marginBottom: 24,
              padding: "12px 14px",
              background: T.surface,
              border: `1px solid ${lastRun.status === "success" ? T.line : T.accentSecondary}`,
              borderRadius: T.radiusSm,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span style={{ fontSize: 14 }}>{lastRun.status === "success" ? "✅" : "⚠️"}</span>
              <span style={{ fontFamily: F.mono, fontSize: 11, letterSpacing: 0.5, color: lastRun.status === "success" ? T.cream : T.accentSecondary }}>
                DERNIER CONTRÔLE DU ROBOT
              </span>
            </div>
            <div style={{ fontFamily: F.serif, fontSize: 13, color: T.muted }}>
              {new Date(lastRun.finishedAt).toLocaleString("fr-FR")} · déclenchement {lastRun.trigger}
            </div>
            <div style={{ fontFamily: F.serif, fontSize: 13, color: T.muted, marginTop: 2 }}>
              {lastRun.status === "fatal"
                ? "Le passage a échoué avant d'aboutir."
                : `${lastRun.moviesChecked} fiche(s) vérifiée(s)${lastRun.unmatchedCount > 0 ? `, ${lastRun.unmatchedCount} introuvable(s) sur TMDB` : ""}${lastRun.newlyAvailableCount > 0 ? `, ${lastRun.newlyAvailableCount} nouvelle(s) disponibilité(s)` : ""}.`}
            </div>
            {lastRun.errors?.length > 0 && (
              <div style={{ marginTop: 6, fontFamily: F.mono, fontSize: 11, color: T.accentSecondary }}>
                {lastRun.errors.map((err, i) => (
                  <div key={i}>⚠️ {err.title ? `${err.title} : ` : ""}{err.message}</div>
                ))}
              </div>
            )}
          </div>
        )}

        {localUnmatched.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontFamily: F.mono, fontSize: 11, color: T.accentSecondary, letterSpacing: 1, marginBottom: 10 }}>
              ERREURS ({localUnmatched.length})
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {localUnmatched.map((item, i) => (
                <UnmatchedItem
                  key={item.updatedAt || `${item.title}-${i}`}
                  item={item}
                  onEdit={onEditUnmatched}
                  onDeleted={(deletedItem) => {
                    setLocalUnmatched((prev) => prev.filter((u) => u !== deletedItem));
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {localCinemaisonCleanup.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontFamily: F.mono, fontSize: 11, color: T.accent, letterSpacing: 1, marginBottom: 10 }}>
              À NETTOYER ({localCinemaisonCleanup.length})
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {localCinemaisonCleanup.map((item, i) => (
                <CinemaisonCleanupItem
                  key={`${item.title}-${item.year}-${i}`}
                  item={item}
                  onDeleted={(deletedItem) => {
                    setLocalCinemaisonCleanup((prev) => prev.filter((c) => c !== deletedItem));
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {localWatchlistReview.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontFamily: F.mono, fontSize: 11, color: T.accentSecondary, letterSpacing: 1, marginBottom: 10 }}>
              WATCHLISTS À VÉRIFIER ({localWatchlistReview.length})
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {localWatchlistReview.map((item, i) => (
                <WatchlistReviewItem
                  key={`${item.title}-${item.person}-${i}`}
                  item={item}
                  onDismissed={(dismissedItem) => {
                    setLocalWatchlistReview((prev) => prev.filter((w) => w !== dismissedItem));
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {deletionLog.length > 0 && (
          <details style={{ marginBottom: 24 }}>
            <summary
              style={{
                fontFamily: F.mono,
                fontSize: 11,
                color: T.muted,
                letterSpacing: 1,
                marginBottom: 10,
                cursor: "pointer",
              }}
            >
              SUPPRESSIONS RÉCENTES ({deletionLog.length})
            </summary>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
              {[...deletionLog]
                .sort((a, b) => new Date(b.deletedAt) - new Date(a.deletedAt))
                .slice(0, 30)
                .map((item, i) => (
                  <DeletionLogItem key={`${item.title}-${item.deletedAt}-${i}`} item={item} />
                ))}
            </div>
          </details>
        )}

        {sorted.length === 0 ? (
          <div style={{ fontFamily: F.mono, fontSize: 12, color: T.muted }}>
            Aucune activité récente pour l'instant.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {sorted.map((m) => (
              <button
                key={m.tmdbId}
                onClick={() => onOpen(m)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: 10,
                  background: T.surface,
                  border: `1px solid ${T.line}`,
                  borderRadius: 8,
                  textAlign: "left",
                }}
              >
                <div style={{ width: 44, height: 66, borderRadius: 4, overflow: "hidden", background: "#000", flexShrink: 0 }}>
                  {m.poster && (
                    <img src={toPosterSize(m.poster, "w185")} alt={m.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  )}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: F.marquee, fontSize: 16, color: T.cream, lineHeight: 1 }}>
                    {m.title}
                  </div>
                  <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginTop: 4 }}>
                    Mis à jour · {formatRelativeDate(m.updatedAt)}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function SettingsView({ theme, onChangeTheme }) {
  const maxWidth = useResponsiveMaxWidth();
  const [enabled, setEnabled] = useState([]);
  const [notifyEmail, setNotifyEmail] = useState("");
  const [notifyEmail2, setNotifyEmail2] = useState("");
  const [watchlistBenoit, setWatchlistBenoit] = useState("");
  const [watchlistRomy, setWatchlistRomy] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [fullCheckStatus, setFullCheckStatus] = useState(null);
  const [fullCheckError, setFullCheckError] = useState("");

  useEffect(() => {
    fetch("/api/get-settings")
      .then((res) => {
        if (!res.ok) throw new Error("Impossible de charger les paramètres");
        return res.json();
      })
      .then((data) => {
        setEnabled(data.enabled || []);
        // Repli sur l'ancien champ "notifyEmail" (une seule adresse) tant que
        // les paramètres n'ont pas encore été resauvegardés au nouveau format.
        const emails = Array.isArray(data.notifyEmails) ? data.notifyEmails : data.notifyEmail ? [data.notifyEmail] : [];
        setNotifyEmail(emails[0] || "");
        setNotifyEmail2(emails[1] || "");
        setWatchlistBenoit(data.letterboxdWatchlists?.benoit || "");
        setWatchlistRomy(data.letterboxdWatchlists?.romy || "");
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const toggle = (key) => {
    setEnabled((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
    setStatus(null);
  };

  const save = async () => {
    setStatus("loading");
    setErrorMsg("");
    const result = await apiWrite("/api/update-settings", {
      enabled,
      notifyEmails: [notifyEmail.trim(), notifyEmail2.trim()].filter(Boolean),
      letterboxdWatchlists: {
        benoit: watchlistBenoit.trim(),
        romy: watchlistRomy.trim(),
      },
    });
    if (!result.ok) {
      setStatus("error");
      setErrorMsg(result.error);
      return;
    }
    setStatus("success");
  };

  const handleFullCheck = async () => {
    setFullCheckStatus("loading");
    setFullCheckError("");
    const result = await apiWrite("/api/trigger-full-check", {});
    if (!result.ok) {
      setFullCheckStatus("error");
      setFullCheckError(result.error);
      return;
    }
    setFullCheckStatus("success");
    setTimeout(() => setFullCheckStatus(null), 4000);
  };

  const forgetPassword = () => {
    try {
      localStorage.removeItem(PWD_KEY);
    } catch {}
    window.alert("Mot de passe oublié. Il sera redemandé à la prochaine action.");
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, maxWidth, margin: "0 auto" }}>
      <Header />
      <div style={{ padding: "0 16px 90px" }}>
        <div style={{ fontFamily: F.mono, fontSize: 11, color: T.accent, letterSpacing: 1 }}>PARAMÈTRES</div>

        <div style={{ marginTop: 4, marginBottom: 4 }}>
          <SectionTitle>Apparence</SectionTitle>
        </div>
        <p style={{ fontFamily: F.serif, fontSize: 13, color: T.muted, marginBottom: 12 }}>
          Choisis l'ambiance visuelle de l'app.
        </p>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 28 }}>
          {Object.entries(THEMES).map(([key, def]) => {
            const isActive = theme === key;
            return (
              <button
                key={key}
                onClick={() => onChangeTheme(key)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 12px",
                  background: T.surface,
                  border: `${isActive ? 2 : 1}px solid ${isActive ? T.accent : T.line}`,
                  borderRadius: T.radiusSm,
                  textAlign: "left",
                }}
              >
                <span
                  style={{
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    background: def.colors.accent,
                    border: `1px solid ${def.colors.line}`,
                    flexShrink: 0,
                    boxShadow: `0 0 0 3px ${def.colors.bg} inset`,
                  }}
                />
                <span style={{ fontFamily: F.serif, fontSize: 12, color: T.cream }}>{def.label}</span>
              </button>
            );
          })}
        </div>

        <SectionTitle>Mes abonnements</SectionTitle>
        <p style={{ fontFamily: F.serif, fontSize: 13, color: T.muted, marginBottom: 16 }}>
          Active uniquement les plateformes auxquelles tu es abonné. Les autres apparaîtront en "VOD" sur les fiches
          films.
        </p>

        {loading && <div style={{ fontFamily: F.mono, fontSize: 12, color: T.muted }}>Chargement...</div>}
        {error && <div style={{ fontFamily: F.mono, fontSize: 12, color: T.accentSecondary }}>Erreur : {error}</div>}

        {!loading && !error && (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {SUBSCRIPTION_OPTIONS.map((opt) => {
                const isOn = enabled.includes(opt.key);
                return (
                  <button
                    key={opt.key}
                    onClick={() => toggle(opt.key)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "12px 14px",
                      background: T.surface,
                      border: `1px solid ${isOn ? T.accent : T.line}`,
                      borderRadius: 8,
                    }}
                  >
                    <span style={{ fontFamily: F.serif, fontSize: 14, color: T.cream }}>{opt.label}</span>
                    <span
                      style={{
                        width: 40,
                        height: 22,
                        borderRadius: 11,
                        background: isOn ? T.accent : T.line,
                        position: "relative",
                      }}
                    >
                      <span
                        style={{
                          position: "absolute",
                          top: 2,
                          left: isOn ? 20 : 2,
                          width: 18,
                          height: 18,
                          borderRadius: "50%",
                          background: T.bg,
                        }}
                      />
                    </span>
                  </button>
                );
              })}
            </div>

            <div style={{ marginTop: 28 }}>
              <SectionTitle>Maintenance</SectionTitle>
              <p style={{ fontFamily: F.serif, fontSize: 13, color: T.muted, marginBottom: 10 }}>
                Relance immédiatement le robot pour recontrôler toutes les fiches (affiche, plateformes,
                notes...) sans attendre les passages automatiques (3 par jour). Le robot tourne en arrière-plan sur
                GitHub Actions — ça prend en général quelques minutes selon le nombre de films, pas
                instantané.
              </p>
              <button
                onClick={handleFullCheck}
                disabled={fullCheckStatus === "loading"}
                style={{
                  width: "100%",
                  padding: "12px 0",
                  border: `1px solid ${T.line}`,
                  borderRadius: 6,
                  fontFamily: F.mono,
                  fontSize: 12,
                  color: T.muted,
                  letterSpacing: 0.5,
                  opacity: fullCheckStatus === "loading" ? 0.6 : 1,
                }}
              >
                {fullCheckStatus === "loading" ? "DÉCLENCHEMENT..." : "🔄 DEMANDE CONTRÔLE DE TOUTES LES FICHES"}
              </button>
              {fullCheckStatus === "success" && (
                <div style={{ fontFamily: F.mono, fontSize: 11, color: T.accent, marginTop: 6, textAlign: "center" }}>
                  Robot lancé — les fiches se mettront à jour dans les prochaines minutes.
                </div>
              )}
              {fullCheckStatus === "error" && (
                <div style={{ fontFamily: F.mono, fontSize: 11, color: T.accentSecondary, marginTop: 6, textAlign: "center" }}>
                  Erreur : {fullCheckError}
                </div>
              )}
            </div>

            <div style={{ marginTop: 28 }}>
              <SectionTitle>Notifications</SectionTitle>
              <p style={{ fontFamily: F.serif, fontSize: 13, color: T.muted, marginBottom: 10 }}>
                Reçois un email dès qu'un film de ta liste devient disponible sur l'un de tes abonnements.
              </p>
              <input
                placeholder="ton.email@exemple.com"
                type="email"
                value={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.value)}
                style={{
                  width: "100%",
                  marginBottom: 10,
                  background: T.surface,
                  border: `1px solid ${T.line}`,
                  borderRadius: 6,
                  color: T.cream,
                  fontFamily: F.serif,
                  fontSize: 16,
                  padding: "10px 12px",
                }}
              />
              <input
                placeholder="deuxième email (optionnel)"
                type="email"
                value={notifyEmail2}
                onChange={(e) => setNotifyEmail2(e.target.value)}
                style={{
                  width: "100%",
                  background: T.surface,
                  border: `1px solid ${T.line}`,
                  borderRadius: 6,
                  color: T.cream,
                  fontFamily: F.serif,
                  fontSize: 16,
                  padding: "10px 12px",
                }}
              />
            </div>

            <div style={{ marginTop: 28 }}>
              <SectionTitle>Watchlist Letterboxd</SectionTitle>
              <p style={{ fontFamily: F.serif, fontSize: 13, color: T.muted, marginBottom: 10 }}>
                Renseigne vos pseudos Letterboxd : tout nouveau film ajouté à l'une de vos watchlists sera
                automatiquement suivi ici. Change juste le pseudo ici si tu changes de compte, aucun code à
                retoucher.
              </p>
              <input
                placeholder="Pseudo Letterboxd — Benoit"
                value={watchlistBenoit}
                onChange={(e) => setWatchlistBenoit(e.target.value)}
                style={{
                  width: "100%",
                  marginBottom: 10,
                  background: T.surface,
                  border: `1px solid ${T.line}`,
                  borderRadius: 6,
                  color: T.cream,
                  fontFamily: F.serif,
                  fontSize: 16,
                  padding: "10px 12px",
                }}
              />
              <input
                placeholder="Pseudo Letterboxd — Romy"
                value={watchlistRomy}
                onChange={(e) => setWatchlistRomy(e.target.value)}
                style={{
                  width: "100%",
                  background: T.surface,
                  border: `1px solid ${T.line}`,
                  borderRadius: 6,
                  color: T.cream,
                  fontFamily: F.serif,
                  fontSize: 16,
                  padding: "10px 12px",
                }}
              />
            </div>

            <div style={{ marginTop: 20 }}>
              <button
                onClick={save}
                disabled={status === "loading"}
                style={{
                  width: "100%",
                  padding: "12px 0",
                  background: T.accent,
                  borderRadius: 6,
                  fontFamily: F.mono,
                  fontSize: 13,
                  color: "#1A1206",
                  letterSpacing: 0.5,
                  opacity: status === "loading" ? 0.5 : 1,
                }}
              >
                {status === "loading" ? "ENREGISTREMENT..." : "ENREGISTRER"}
              </button>
              {status === "success" && (
                <div style={{ marginTop: 12, fontFamily: F.mono, fontSize: 12, color: T.accent }}>
                  Paramètres enregistrés !
                </div>
              )}
              {status === "error" && (
                <div style={{ marginTop: 12, fontFamily: F.mono, fontSize: 12, color: T.accentSecondary }}>
                  Erreur : {errorMsg}
                </div>
              )}
            </div>

            <button
              onClick={forgetPassword}
              style={{
                width: "100%",
                marginTop: 24,
                padding: "10px 0",
                border: `1px solid ${T.line}`,
                borderRadius: 6,
                fontFamily: F.mono,
                fontSize: 11,
                color: T.muted,
              }}
            >
              Oublier le mot de passe enregistré sur cet appareil
            </button>
          </>
        )}
      </div>
    </div>
  );
}


function AddView({ onCancel, editingMovie, movies, history, onSuccess, onSaved }) {
  const maxWidth = useResponsiveMaxWidth();
  const isEditing = Boolean(editingMovie);
  const [title, setTitle] = useState(editingMovie?.title || "");
  const [year, setYear] = useState(editingMovie ? String(editingMovie.year) : "");
  const [director, setDirector] = useState(editingMovie?.director || "");
  const [letterboxdUrl, setLetterboxdUrl] = useState(editingMovie?.letterboxdUrl || "");
  const [status, setStatus] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [duplicateMatch, setDuplicateMatch] = useState(null);
  const [duplicateConfirmed, setDuplicateConfirmed] = useState(false);

  const [selectedTmdbId, setSelectedTmdbId] = useState(editingMovie?.tmdbId || null);
  const [lastPickedTitle, setLastPickedTitle] = useState(editingMovie?.title || null);
  const [searchResults, setSearchResults] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!title.trim() || title.trim().length < 2 || title === lastPickedTitle) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    const t = setTimeout(() => {
      fetch(`/api/search-tmdb?q=${encodeURIComponent(title.trim())}`)
        .then((res) => res.json())
        .then((data) => {
          setSearchResults(data.results || []);
          setShowResults(true);
        })
        .catch(() => setSearchResults([]))
        .finally(() => setSearching(false));
    }, 350);
    return () => clearTimeout(t);
  }, [title, lastPickedTitle]);

  const handleTitleChange = (e) => {
    setTitle(e.target.value);
    setSelectedTmdbId(null);
  };

  const [fetchingDetails, setFetchingDetails] = useState(false);

  const pickResult = (r) => {
    setTitle(r.title);
    setYear(r.year);
    setSelectedTmdbId(r.tmdbId);
    setLastPickedTitle(r.title);
    setShowResults(false);
    setSearchResults([]);

    // letterboxd.com/tmdb/{id} redirige automatiquement vers la bonne fiche
    // — fiable à 100% puisque basé sur l'identifiant TMDB confirmé, plutôt
    // qu'une estimation du lien à partir du titre (qui pouvait tomber sur
    // un homonyme).
    setLetterboxdUrl(`https://letterboxd.com/tmdb/${r.tmdbId}/`);

    setFetchingDetails(true);
    fetch(`/api/search-tmdb?id=${r.tmdbId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.director) setDirector(data.director);
      })
      .catch(() => {})
      .finally(() => setFetchingDetails(false));
  };

  // Ajout par lien Letterboxd : colle un lien partagé (boxd.it/xxxx), le
  // serveur retrouve le film, puis les champs se remplissent comme si tu
  // avais choisi le film dans la liste de recherche.
  const [lbStatus, setLbStatus] = useState(null); // null | "loading" | "ok" | "error"
  const [lbMessage, setLbMessage] = useState("");

  const resolveLetterboxdLink = async (text) => {
    if (!looksLikeLetterboxdLink(text)) {
      setLbStatus("error");
      setLbMessage("Ce texte ne ressemble pas à un lien Letterboxd (boxd.it/… ou letterboxd.com/film/…).");
      return;
    }
    setLbStatus("loading");
    setLbMessage("");
    const result = await apiWrite("/api/resolve-letterboxd", { link: text });
    if (!result.ok) {
      setLbStatus("error");
      setLbMessage(result.error);
      return;
    }
    const { tmdbId, title: foundTitle, year: foundYear, letterboxdUrl: foundUrl, source: foundSource } = result.data;
    const sourceNote = describeLetterboxdSource(foundSource);
    try {
      let match = null;
      if (tmdbId) {
        const details = await fetch(`/api/search-tmdb?id=${tmdbId}`).then((r) => r.json());
        if (details?.title) match = { tmdbId: details.tmdbId, title: details.title, year: details.year };
      }
      if (!match && foundTitle) {
        const found = await fetch(`/api/search-tmdb?q=${encodeURIComponent(foundTitle)}`).then((r) => r.json());
        match = pickBestTmdbMatch(found.results, foundTitle, foundYear);
      }
      if (match) {
        pickResult(match);
        if (foundUrl) setLetterboxdUrl(foundUrl);
        setLbStatus("ok");
        setLbMessage(`✓ Film retrouvé : ${match.title} (${match.year}). Vérifie puis ajoute. ${sourceNote}`.trim());
        return;
      }
      // Pas de certitude : on pré-remplit la recherche, tu choisis dans la liste.
      if (foundTitle) {
        setLastPickedTitle(null);
        setSelectedTmdbId(null);
        setTitle(foundTitle);
        if (foundYear) setYear(String(foundYear));
        if (foundUrl) setLetterboxdUrl(foundUrl);
        setLbStatus("ok");
        setLbMessage(`Film pas identifié avec certitude : choisis le bon dans la liste qui s'affiche sous « Titre ». ${sourceNote}`.trim());
        return;
      }
      setLbStatus("error");
      setLbMessage("Lien lu, mais le film n'a pas pu être identifié. Saisis le titre à la main.");
    } catch {
      setLbStatus("error");
      setLbMessage("Le lien est valide mais la recherche du film a échoué. Réessaie dans un instant.");
    }
  };

  const pasteLetterboxdLink = async () => {
    let text = "";
    try {
      text = await navigator.clipboard.readText();
    } catch {
      // Presse-papiers non accessible (refus, navigateur) : voir message ci-dessous.
    }
    if (!text) {
      setLbStatus("error");
      setLbMessage("Presse-papiers inaccessible. Colle le lien dans le champ « Lien Letterboxd » plus bas : le film sera retrouvé automatiquement.");
      return;
    }
    resolveLetterboxdLink(text);
  };

  const fieldStyle = {
    background: T.surface,
    border: `1px solid ${T.line}`,
    borderRadius: 6,
    color: T.cream,
    fontFamily: F.serif,
    fontSize: 16,
    padding: "10px 12px",
    width: "100%",
  };

  const canSubmit = title && director && /^\d{4}$/.test(year) && status !== "loading";

  const findDuplicate = () => {
    if (selectedTmdbId) {
      const activeMatch = (movies || []).find((m) => String(m.tmdbId) === String(selectedTmdbId));
      if (activeMatch) return { title: activeMatch.title, year: activeMatch.year, source: "active" };
      const historyMatch = (history || []).find((h) => String(h.tmdbId) === String(selectedTmdbId));
      if (historyMatch) return { title: historyMatch.title, year: historyMatch.year, source: "history" };
      return null;
    }
    const normTitle = normalizeText(title);
    const activeMatch = (movies || []).find(
      (m) => normalizeText(m.title) === normTitle && String(m.year) === String(year)
    );
    if (activeMatch) return { title: activeMatch.title, year: activeMatch.year, source: "active" };
    const historyMatch = (history || []).find(
      (h) => normalizeText(h.title) === normTitle && String(h.year) === String(year)
    );
    if (historyMatch) return { title: historyMatch.title, year: historyMatch.year, source: "history" };
    return null;
  };

  const submit = async () => {
    setStatus("loading");
    setErrorMsg("");
    const result = await apiWrite("/api/add-movie", {
      title,
      year,
      director,
      letterboxdUrl,
      originalTitle: editingMovie?.title,
      originalYear: editingMovie?.year,
      originalTmdbId: editingMovie?.tmdbId,
      originalUpdatedAt: editingMovie?.updatedAt,
      confirmedTmdbId: !isEditing ? selectedTmdbId : undefined,
    });
    if (!result.ok) {
      setStatus("error");
      setErrorMsg(result.error);
      return;
    }
    setStatus("success");
    onSaved?.(result.data?.movie, editingMovie?.tmdbId);
    setTitle("");
    setYear("");
    setDirector("");
    setLetterboxdUrl("");
    setDuplicateMatch(null);
    setDuplicateConfirmed(false);
    setSelectedTmdbId(null);
    setLastPickedTitle(null);
    setTimeout(() => onSuccess?.(), 900);
  };

  const handleSubmitClick = () => {
    if (!isEditing && !duplicateConfirmed) {
      const match = findDuplicate();
      if (match) {
        setDuplicateMatch(match);
        return;
      }
    }
    submit();
  };

  return (
    <div style={{ minHeight: "100vh", background: T.bg, maxWidth, margin: "0 auto" }}>
      <Header onBack={onCancel} />
      <div style={{ padding: "0 16px 60px" }}>
        <div style={{ fontFamily: F.mono, fontSize: 11, color: T.accent, letterSpacing: 1 }}>
          COMMANDE
        </div>
        <div
          style={{
            fontFamily: F.marquee,
            fontSize: 30,
            color: T.cream,
            margin: "4px 0 20px",
          }}
        >
          {isEditing ? "Modifier la fiche" : "Ajouter un film"}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {!isEditing && (
            <div>
              <button
                onClick={pasteLetterboxdLink}
                disabled={lbStatus === "loading"}
                style={{
                  width: "100%",
                  padding: "12px 0",
                  border: `1px solid ${T.accent}`,
                  borderRadius: 6,
                  fontFamily: F.mono,
                  fontSize: 12,
                  color: T.accent,
                  letterSpacing: 0.5,
                  opacity: lbStatus === "loading" ? 0.6 : 1,
                }}
              >
                {lbStatus === "loading" ? "RECHERCHE DU FILM..." : "📋 COLLER UN LIEN LETTERBOXD"}
              </button>
              {lbMessage && (
                <div
                  style={{
                    marginTop: 8,
                    fontFamily: F.mono,
                    fontSize: 11,
                    lineHeight: 1.5,
                    color: lbStatus === "error" ? T.accentSecondary : T.accent,
                  }}
                >
                  {lbMessage}
                </div>
              )}
            </div>
          )}
          <div style={{ position: "relative" }}>
            <input
              placeholder="Titre *"
              value={title}
              onChange={handleTitleChange}
              onFocus={() => searchResults.length > 0 && setShowResults(true)}
              style={{
                ...fieldStyle,
                border: `1px solid ${selectedTmdbId ? T.accent : T.line}`,
              }}
            />
            {selectedTmdbId && (
              <span
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  fontFamily: F.mono,
                  fontSize: 10,
                  color: T.accent,
                }}
              >
                ✓ TMDB
              </span>
            )}
            {searching && !selectedTmdbId && (
              <span
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  fontFamily: F.mono,
                  fontSize: 10,
                  color: T.muted,
                }}
              >
                ...
              </span>
            )}
            {showResults && searchResults.length > 0 && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 4px)",
                  left: 0,
                  right: 0,
                  background: T.surfaceRaised,
                  border: `1px solid ${T.line}`,
                  borderRadius: T.radiusSm,
                  overflow: "hidden",
                  zIndex: 20,
                  maxHeight: 280,
                  overflowY: "auto",
                }}
              >
                {searchResults.map((r) => (
                  <button
                    key={r.tmdbId}
                    onClick={() => pickResult(r)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      width: "100%",
                      padding: "8px 10px",
                      borderBottom: `1px solid ${T.line}`,
                      textAlign: "left",
                    }}
                  >
                    <div style={{ width: 32, height: 46, flexShrink: 0, background: "#000", borderRadius: 3, overflow: "hidden" }}>
                      {r.poster && (
                        <img src={r.poster} alt={r.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      )}
                    </div>
                    <div>
                      <div style={{ fontFamily: F.serif, fontSize: 13, color: T.cream }}>{r.title}</div>
                      <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginTop: 2 }}>{r.year}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
          <input
            placeholder="Année * (ex. 1997)"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            style={fieldStyle}
          />
          <input
            placeholder="Réalisateur *"
            value={director}
            onChange={(e) => setDirector(e.target.value)}
            style={fieldStyle}
          />
          {fetchingDetails && (
            <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginTop: -6 }}>
              Récupération du réalisateur...
            </div>
          )}
          <input
            placeholder="Lien Letterboxd (optionnel)"
            value={letterboxdUrl}
            onChange={(e) => setLetterboxdUrl(e.target.value)}
            onPaste={(e) => {
              if (isEditing) return;
              const pasted = e.clipboardData?.getData("text") || "";
              if (looksLikeLetterboxdLink(pasted)) {
                e.preventDefault();
                setLetterboxdUrl(pasted.trim());
                resolveLetterboxdLink(pasted);
              }
            }}
            style={fieldStyle}
          />
          {selectedTmdbId && letterboxdUrl && (
            <div style={{ fontFamily: F.mono, fontSize: 10, color: T.muted, marginTop: -6 }}>
              Lien Letterboxd rempli automatiquement à partir du film choisi.
            </div>
          )}
        </div>

        <button
          onClick={handleSubmitClick}
          disabled={!canSubmit}
          style={{
            width: "100%",
            marginTop: 16,
            padding: "12px 0",
            background: T.accent,
            borderRadius: 6,
            fontFamily: F.mono,
            fontSize: 13,
            color: "#1A1206",
            letterSpacing: 0.5,
            opacity: canSubmit ? 1 : 0.5,
          }}
        >
          {status === "loading" ? "ENVOI EN COURS..." : isEditing ? "METTRE À JOUR" : "AJOUTER À LA LISTE"}
        </button>

        {duplicateMatch && (
          <div style={{ marginTop: 14, padding: 14, border: `1px solid ${T.accentSecondary}`, borderRadius: 6 }}>
            <div style={{ fontFamily: F.mono, fontSize: 12, color: T.cream, lineHeight: 1.5 }}>
              ⚠️ « {duplicateMatch.title} » ({duplicateMatch.year}) {duplicateMatch.source === "active"
                ? "est déjà dans ta bibliothèque"
                : "a déjà été recherché par le passé"} — déjà recherché.
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <button
                onClick={() => setDuplicateMatch(null)}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  border: `1px solid ${T.line}`,
                  borderRadius: 6,
                  fontFamily: F.mono,
                  fontSize: 12,
                  color: T.muted,
                }}
              >
                Annuler
              </button>
              <button
                onClick={() => {
                  setDuplicateConfirmed(true);
                  setDuplicateMatch(null);
                  submit();
                }}
                style={{
                  flex: 1,
                  padding: "10px 0",
                  background: T.accentSecondary,
                  borderRadius: 6,
                  fontFamily: F.mono,
                  fontSize: 12,
                  color: T.cream,
                }}
              >
                Ajouter quand même
              </button>
            </div>
          </div>
        )}

        {status === "success" && (
          <div style={{ marginTop: 16, fontFamily: F.mono, fontSize: 12, color: T.accent }}>
            {isEditing
              ? "Fiche mise à jour ! Les changements seront visibles d'ici quelques minutes."
              : "Film ajouté ! Il apparaîtra sur l'accueil d'ici quelques minutes, le temps que les infos se récupèrent automatiquement."}
          </div>
        )}
        {status === "error" && (
          <div style={{ marginTop: 16, fontFamily: F.mono, fontSize: 12, color: T.accentSecondary }}>
            Erreur : {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// CHANGEMENTS RÉCENTS — quand tu ajoutes, modifies ou supprimes un film,
// la fiche apparaît ou disparaît tout de suite à l'écran. Les fichiers de
// données publiés sur Vercel, eux, ne changent qu'après le redéploiement du
// site (30 à 60 s) : sans cette mémoire, une relecture trop rapide
// ramènerait l'ancienne liste et la fiche réapparaîtrait ou disparaîtrait
// à nouveau. Chaque changement est retenu 5 minutes, puis oublié.
// ─────────────────────────────────────────────────────────────
const PENDING_KEY = "cineradar_pending_v1";
const PENDING_TTL_MS = 5 * 60 * 1000;

export function applyPendingChanges(list, pending, now = Date.now()) {
  const active = (pending || []).filter((p) => p && p.tmdbId && p.until > now);
  if (active.length === 0) return list;
  const result = [...(list || [])];
  for (const p of active) {
    const idx = result.findIndex((m) => String(m.tmdbId) === String(p.tmdbId));
    if (p.type === "removed") {
      if (idx >= 0) result.splice(idx, 1);
    } else if (p.type === "patched" && p.patch) {
      // Petite modification d'une fiche (ex. signalement « pas disponible »).
      if (idx >= 0) result[idx] = { ...result[idx], ...p.patch };
    } else if (p.type === "upserted" && p.movie) {
      if (idx < 0) result.push(p.movie);
      // On ne remplace que par une version plus récente : si le site a déjà
      // les vraies données à jour, ce sont elles qui l'emportent.
      else if (String(result[idx].updatedAt || "") < String(p.movie.updatedAt || "")) result[idx] = p.movie;
    }
  }
  return result;
}

function loadPending_() {
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((p) => p && p.until > Date.now()) : [];
  } catch {
    return [];
  }
}

function registerPending_(entry) {
  if (!entry || !entry.tmdbId) return;
  const now = Date.now();
  // Une suppression ou un ajout remplace tout ce qui était retenu pour ce
  // film ; une simple modification ne remplace que la précédente modification.
  const sameFilm = (p) => String(p.tmdbId) === String(entry.tmdbId);
  const list = loadPending_().filter((p) => (entry.type === "patched" ? !(sameFilm(p) && p.type === "patched") : !sameFilm(p)));
  list.push({ ...entry, until: now + PENDING_TTL_MS });
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify(list));
  } catch {
    // Stockage indisponible : pas grave, l'écran sera simplement mis à jour
    // à la prochaine synchronisation.
  }
}

// ─────────────────────────────────────────────────────────────
// CACHE LOCAL — sauvegarde la dernière version connue des données sur
// l'appareil (localStorage), pour que l'app affiche quelque chose
// immédiatement au lancement même sans réseau, pendant qu'elle essaie de
// se resynchroniser discrètement en arrière-plan.
// ─────────────────────────────────────────────────────────────
const CACHE_KEY = "cineradar_cache_v1";

function loadCache_() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveCache_(data) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Stockage indisponible ou quota dépassé — l'app continue de
    // fonctionner normalement, juste sans filet de sécurité hors-ligne.
  }
}

export default function App() {
  const [movies, setMovies] = useState([]);
  const [unmatched, setUnmatched] = useState([]);
  const [history, setHistory] = useState([]);
  const [watchlistReview, setWatchlistReview] = useState([]);
  const [cinemaisonCleanup, setCinemaisonCleanup] = useState([]);
  const [deletionLog, setDeletionLog] = useState([]);
  const [lastRun, setLastRun] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [offline, setOffline] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const hasDataRef = useRef(false);
  const [selected, setSelected] = useState(null);
  // Recherche de l'accueil gardée ici (et non dans HomeView) : ouvrir une
  // fiche remplace l'accueil, donc son état local serait perdu au retour.
  const [homeQuery, setHomeQuery] = useState("");
  const [view, setView] = useState(() =>
    typeof window !== "undefined" ? getInitialView(window.location.search) : "home"
  );
  const [previousView, setPreviousView] = useState("home");
  const [editingMovie, setEditingMovie] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [theme, setTheme] = useState("ticket");
  const [, setThemeTick] = useState(0);
  const [showIntro, setShowIntro] = useState(true);

  // Nettoie l'adresse après un raccourci (/?view=add → /) pour qu'un
  // rechargement ou une mise en favori ne rouvre pas ce même écran.
  useEffect(() => {
    if (window.location.search.includes("view=")) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  useEffect(() => {
    const stored = getStoredTheme_();
    setTheme(stored);
    applyTheme_(stored);
    setThemeTick((n) => n + 1);
  }, []);

  const changeTheme = (name) => {
    setTheme(name);
    applyTheme_(name);
    setThemeTick((n) => n + 1);
  };

  const fetchMovies = () => {
    const moviesPromise = fetch(`/data/enriched.json?t=${Date.now()}`).then((res) => {
      if (!res.ok) throw new Error("fichier introuvable");
      return res.json();
    });
    const unmatchedPromise = fetch(`/data/unmatched.json?t=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : []))
      .catch(() => []);
    const historyPromise = fetch(`/data/history.json?t=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : []))
      .catch(() => []);
    const watchlistReviewPromise = fetch(`/data/watchlist-review.json?t=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : []))
      .catch(() => []);
    const cinemaisonCleanupPromise = fetch(`/data/cinemaison-cleanup.json?t=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : []))
      .catch(() => []);
    const deletionLogPromise = fetch(`/data/deletion-log.json?t=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : []))
      .catch(() => []);
    const lastRunPromise = fetch(`/data/last-run.json?t=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null);
    return Promise.all([moviesPromise, unmatchedPromise, historyPromise, watchlistReviewPromise, cinemaisonCleanupPromise, deletionLogPromise, lastRunPromise])
      .then(([rawMoviesData, unmatchedData, historyData, watchlistReviewData, cinemaisonCleanupData, deletionLogData, lastRunData]) => {
        // Réapplique les ajouts/suppressions des dernières minutes, que le
        // site publié ne reflète peut-être pas encore.
        const moviesData = applyPendingChanges(rawMoviesData, loadPending_());
        setMovies(moviesData);
        setUnmatched(unmatchedData);
        setHistory(historyData);
        setWatchlistReview(watchlistReviewData);
        setCinemaisonCleanup(cinemaisonCleanupData);
        setDeletionLog(deletionLogData);
        setLastRun(lastRunData);
        setError(null);
        setOffline(false);
        hasDataRef.current = true;
        const now = new Date().toISOString();
        setLastSyncedAt(now);
        saveCache_({
          movies: moviesData,
          unmatched: unmatchedData,
          history: historyData,
          watchlistReview: watchlistReviewData,
          cinemaisonCleanup: cinemaisonCleanupData,
          deletionLog: deletionLogData,
          lastRun: lastRunData,
          cachedAt: now,
        });
      })
      .catch((err) => {
        // Le réseau a coupé (ou le fichier est temporairement inaccessible).
        // Si on a déjà quelque chose à montrer (cache ou chargement
        // précédent), on ne casse pas l'affichage : on signale juste
        // discrètement qu'on est hors ligne plutôt que de tout effacer.
        if (hasDataRef.current) {
          setOffline(true);
        } else {
          setError(err.message);
        }
      });
  };

  useEffect(() => {
    const cached = loadCache_();
    if (cached) {
      setMovies(applyPendingChanges(cached.movies || [], loadPending_()));
      setUnmatched(cached.unmatched || []);
      setHistory(cached.history || []);
      setWatchlistReview(cached.watchlistReview || []);
      setCinemaisonCleanup(cached.cinemaisonCleanup || []);
      setDeletionLog(cached.deletionLog || []);
      setLastRun(cached.lastRun || null);
      setLastSyncedAt(cached.cachedAt || null);
      hasDataRef.current = true;
      setLoading(false);
    }
    fetchMovies().finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [selected, view]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchMovies().finally(() => setRefreshing(false));
  };

  // Mise à jour immédiate de l'écran après une suppression ou un ajout.
  const handleMovieRemoved = (movie) => {
    if (!movie?.tmdbId) return;
    registerPending_({ type: "removed", tmdbId: movie.tmdbId });
    setMovies((prev) => applyPendingChanges(prev, loadPending_()));
  };

  const handleMovieSaved = (savedMovie, originalTmdbId) => {
    if (!savedMovie?.tmdbId) return;
    // Modification qui change de film : l'ancienne fiche disparaît.
    if (originalTmdbId && String(originalTmdbId) !== String(savedMovie.tmdbId)) {
      registerPending_({ type: "removed", tmdbId: originalTmdbId });
    }
    registerPending_({ type: "upserted", tmdbId: savedMovie.tmdbId, movie: savedMovie });
    setMovies((prev) => applyPendingChanges(prev, loadPending_()));
  };

  // Petite modification d'une fiche (signalement « pas disponible »).
  const handleMoviePatched = (updatedMovie, patch) => {
    if (!updatedMovie?.tmdbId) return;
    registerPending_({ type: "patched", tmdbId: updatedMovie.tmdbId, patch });
    setMovies((prev) => applyPendingChanges(prev, loadPending_()));
    setSelected(updatedMovie);
  };

  const handleNavChange = (key) => {
    if (key === "add") {
      setEditingMovie(null);
      setPreviousView(view);
      setView("add");
      return;
    }
    setView(key);
  };

  if (showIntro) {
    return <RadarIntro ready={!loading} onDone={() => setShowIntro(false)} />;
  }

  if (view === "add") {
    return (
      <AddView
        editingMovie={editingMovie}
        onSaved={handleMovieSaved}
        movies={movies}
        history={history}
        onCancel={() => {
          setEditingMovie(null);
          setView(previousView);
        }}
        onSuccess={() => {
          setEditingMovie(null);
          setView(previousView);
        }}
      />
    );
  }

  if (selected) {
    return (
      <DetailView
        movie={selected}
        onBack={() => setSelected(null)}
        onEdit={(movie) => {
          setEditingMovie(movie);
          setSelected(null);
          setPreviousView(view);
          setView("add");
        }}
        onRemoved={handleMovieRemoved}
        onPatched={handleMoviePatched}
        onDeleted={() => setSelected(null)}
        onUpdated={(updatedMovie) => {
          setSelected(updatedMovie);
          handleRefresh();
        }}
      />
    );
  }

  return (
    <>
      <PullToRefresh onRefresh={handleRefresh}>
        {view === "home" && (
          <HomeView
            movies={movies}
            onOpen={setSelected}
            loading={loading}
            error={error}
            offline={offline}
            lastSyncedAt={lastSyncedAt}
            onAdd={() => {
              setEditingMovie(null);
              setPreviousView(view);
              setView("add");
            }}
            onRefresh={handleRefresh}
            refreshing={refreshing}
            query={homeQuery}
            onQueryChange={setHomeQuery}
          />
        )}
        {view === "search" && <SearchView movies={movies} onOpen={setSelected} />}
        {view === "library" && <LibraryView movies={movies} onOpen={setSelected} />}
        {view === "history" && (
          <HistoryView
            movies={movies}
            unmatched={unmatched}
            watchlistReview={watchlistReview}
            cinemaisonCleanup={cinemaisonCleanup}
            deletionLog={deletionLog}
            lastRun={lastRun}
            onOpen={setSelected}
            onEditUnmatched={(item) => {
              setEditingMovie({
                title: item.title,
                year: item.year,
                director: item.director,
                letterboxdUrl: item.letterboxdUrl || null,
                updatedAt: item.updatedAt,
              });
              setPreviousView(view);
              setView("add");
            }}
          />
        )}
        {view === "settings" && <SettingsView theme={theme} onChangeTheme={changeTheme} />}
      </PullToRefresh>
      <BottomNav view={view} onChange={handleNavChange} />
    </>
  );
}
