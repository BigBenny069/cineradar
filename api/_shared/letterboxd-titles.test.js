import { describe, it, expect } from "vitest";
import {
  slugify,
  buildCandidates,
  parseFilmPage,
  findLetterboxdFilm,
  lookupLetterboxd,
  isUnresolvedLink,
} from "./letterboxd-titles.cjs";

const page = (tmdb, rating = 4.22, votes = 349902) =>
  `<html><head><link rel="canonical" href="https://letterboxd.com/film/x/">
  <script type="application/ld+json">{"@type":"Movie","aggregateRating":{"ratingValue":${rating},"ratingCount":${votes}}}</script></head>
  <body><a href="https://www.themoviedb.org/movie/${tmdb}/">TMDB</a></body></html>`;
const resp = (status, body = "") => ({ status, ok: status >= 200 && status < 300, text: async () => body, json: async () => body });

describe("slugify", () => {
  it("retire accents, apostrophes et ponctuation", () => {
    expect(slugify("L'Amour, c'est surcoté !")).toBe("lamour-cest-surcote");
    expect(slugify("Tom & Jerry")).toBe("tom-and-jerry");
    expect(slugify("怪談")).toBe("");
  });
});

describe("buildCandidates", () => {
  it("nom seul puis année, année-1, année+1, sans doublon", () => {
    const c = buildCandidates(["Kwaïdan", "kwaidan"], 1964);
    expect(c).toEqual([
      "https://letterboxd.com/film/kwaidan/",
      "https://letterboxd.com/film/kwaidan-1964/",
      "https://letterboxd.com/film/kwaidan-1963/",
      "https://letterboxd.com/film/kwaidan-1965/",
    ]);
  });
  it("ignore les titres sans lettres latines et plafonne le nombre d'essais", () => {
    expect(buildCandidates(["怪談"], 1964)).toEqual([]);
    expect(buildCandidates(["A", "B", "C", "D"], 2000).length).toBeLessThanOrEqual(10);
  });
  it("sans année, un seul essai par titre", () => {
    expect(buildCandidates(["Brainstorm"], "")).toEqual(["https://letterboxd.com/film/brainstorm/"]);
  });
});

describe("parseFilmPage", () => {
  it("lit l'identifiant TMDB, l'adresse, la note et les votes", () => {
    expect(parseFilmPage(page(311))).toEqual({ tmdbId: "311", url: "https://letterboxd.com/film/x/", rating: 4.22, votes: 349902 });
  });
  it("page vide : tout est nul", () => {
    expect(parseFilmPage("<html></html>")).toEqual({ tmdbId: null, url: null, rating: null, votes: null });
  });
});

describe("findLetterboxdFilm", () => {
  it("passe les 404, refuse un homonyme (autre TMDB) et prend la bonne page", async () => {
    const calls = [];
    const f = async (url) => {
      calls.push(url);
      if (url.endsWith("/film/brainstorm/")) return resp(200, page(999)); // autre film
      if (url.endsWith("/film/brainstorm-1983/")) return resp(200, page(14578, 3.8, 5000));
      return resp(404);
    };
    const r = await findLetterboxdFilm({ tmdbId: 14578, titles: ["Brainstorm"], year: 1983 }, f);
    expect(r).toMatchObject({ found: true, rating: 3.8, votes: 5000 });
    expect(calls).toHaveLength(2);
  });
  it("compte les refus 403", async () => {
    const r = await findLetterboxdFilm({ tmdbId: 1, titles: ["X"], year: 2000 }, async () => resp(403));
    expect(r).toMatchObject({ found: false, blocked: 4 });
  });
});

describe("lookupLetterboxd", () => {
  const film = { tmdbId: 311, year: "1984", titles: ["Once Upon a Time in America", "Il était une fois en Amérique"] };
  const api = (data, status = 200) => async () => ({ ok: status === 200, status, json: async () => data });
  it("trouvé", async () => {
    const r = await lookupLetterboxd(film, { fetchImpl: api({ found: true, url: "u", rating: 4.2, votes: 10 }) });
    expect(r).toEqual({ status: "found", url: "u", rating: 4.2, votes: 10 });
  });
  it("introuvable après de vrais essais = absent", async () => {
    const r = await lookupLetterboxd(film, { fetchImpl: api({ found: false, tried: 8, blocked: 0, failures: 0 }) });
    expect(r.status).toBe("absent");
  });
  it("tout refusé par Letterboxd = erreur (pas absent)", async () => {
    const r = await lookupLetterboxd(film, { fetchImpl: api({ found: false, tried: 4, blocked: 4, failures: 0 }) });
    expect(r.status).toBe("error");
  });
  it("erreur HTTP ou réseau = erreur", async () => {
    expect((await lookupLetterboxd(film, { fetchImpl: api({}, 500) })).status).toBe("error");
    expect((await lookupLetterboxd(film, { fetchImpl: async () => { throw new Error("réseau"); } })).status).toBe("error");
  });
  it("sans tmdbId ni titre, rien à chercher", async () => {
    expect((await lookupLetterboxd({ titles: [] })).status).toBe("absent");
  });
});

describe("isUnresolvedLink", () => {
  it("reconnaît /tmdb/ et /imdb/, pas /film/", () => {
    expect(isUnresolvedLink("https://letterboxd.com/tmdb/311/")).toBe(true);
    expect(isUnresolvedLink("https://letterboxd.com/imdb/tt0087843/")).toBe(true);
    expect(isUnresolvedLink("https://letterboxd.com/film/kwaidan/")).toBe(false);
    expect(isUnresolvedLink(null)).toBe(false);
  });
});
