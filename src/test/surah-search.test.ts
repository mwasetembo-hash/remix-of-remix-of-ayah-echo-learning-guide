import { describe, expect, it } from "vitest";
import { searchSurahs } from "@/lib/surah-search";

describe("Surah library search", () => {
  it("lists all 114 surahs in traditional order when the query is empty", () => {
    expect(searchSurahs("").map((surah) => surah.number)).toEqual(Array.from({ length: 114 }, (_, index) => index + 1));
  });
  it("finds surahs by English meaning", () => { expect(searchSurahs("cow").map((surah) => surah.number)).toEqual([2]); });
  it("finds surahs by Arabic name even with diacritics", () => { expect(searchSurahs("الْبَقَرَة").map((surah) => surah.number)).toEqual([2]); });
  it("ignores English punctuation in a surah name", () => { expect(searchSurahs("Al Baqara").map((surah) => surah.number)).toEqual([2]); });
  it("finds the last surah by number", () => { expect(searchSurahs("114").map((surah) => surah.number)).toEqual([114]); });
  it("returns no results for an unmatched query", () => { expect(searchSurahs("unmatched-example")).toEqual([]); });
});
