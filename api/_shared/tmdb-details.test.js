import { describe, it, expect } from "vitest";
import { mediaTypeOf, detailsUrl, normalizeDetails } from "./tmdb-details.cjs";

describe("mediaTypeOf", () => {
  it("série seulement si mediaType = tv, film sinon", () => {
    expect(mediaTypeOf({ mediaType: "tv" })).toBe("tv");
    expect(mediaTypeOf({})).toBe("movie");
    expect(mediaTypeOf(null)).toBe("movie");
  });
});

describe("detailsUrl", () => {
  it("film : /movie/, série : /tv/ avec identifiants externes", () => {
    expect(detailsUrl(311, "movie", "K")).toContain("/movie/311?");
    const tv = detailsUrl(3763, "tv", "K");
    expect(tv).toContain("/tv/3763?");
    expect(tv).toContain("external_ids");
  });
});

describe("normalizeDetails", () => {
  it("film : inchangé", () => {
    const raw = { title: "X" };
    expect(normalizeDetails(raw, "movie")).toBe(raw);
  });
  it("série : forme d'un film, créateur en « réalisateur »", () => {
    const n = normalizeDetails(
      { name: "Dinosaures", original_name: "Dinosaurs", first_air_date: "1991-04-26", created_by: [{ name: "Michael Jacobs" }, { name: "Bob Young" }], external_ids: { imdb_id: "tt0101081" }, number_of_seasons: 4, credits: { cast: [{ name: "A" }], crew: [] } },
      "tv"
    );
    expect(n.title).toBe("Dinosaures");
    expect(n.release_date).toBe("1991-04-26");
    expect(n.imdb_id).toBe("tt0101081");
    expect(n.credits.crew.find((c) => c.job === "Director").name).toBe("Michael Jacobs, Bob Young");
    expect(n.number_of_seasons).toBe(4);
  });
  it("série sans créateur ni identifiants : pas de plantage", () => {
    const n = normalizeDetails({ name: "S" }, "tv");
    expect(n.imdb_id).toBeNull();
    expect(n.credits.crew).toEqual([]);
  });
});
