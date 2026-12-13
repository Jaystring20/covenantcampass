import { describe, expect, it } from "vitest";
import { isSafeLink, progressSummary, youtubeEmbedUrl, youtubeVideoId } from "./library";

describe("isSafeLink", () => {
  it("accepts https links only", () => {
    expect(isSafeLink("https://example.org/a")).toBe(true);
    expect(isSafeLink("http://example.org/a")).toBe(false);
    expect(isSafeLink("javascript:alert(1)")).toBe(false);
    expect(isSafeLink("not a url")).toBe(false);
    expect(isSafeLink(null)).toBe(false);
  });
});

describe("youtubeVideoId", () => {
  it("reads the common YouTube link forms", () => {
    expect(youtubeVideoId("https://www.youtube.com/watch?v=dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeVideoId("https://youtu.be/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeVideoId("https://m.youtube.com/watch?v=dQw4w9WgXcQ&t=10")).toBe("dQw4w9WgXcQ");
    expect(youtubeVideoId("https://www.youtube.com/embed/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
    expect(youtubeVideoId("https://www.youtube.com/shorts/dQw4w9WgXcQ")).toBe("dQw4w9WgXcQ");
  });

  it("returns null for other sites and bad ids", () => {
    expect(youtubeVideoId("https://vimeo.com/12345678")).toBeNull();
    expect(youtubeVideoId("https://www.youtube.com/watch?v=short")).toBeNull();
    expect(youtubeVideoId("http://youtu.be/dQw4w9WgXcQ")).toBeNull();
    expect(youtubeVideoId("https://www.youtube.com/")).toBeNull();
  });
});

describe("youtubeEmbedUrl", () => {
  it("uses the privacy-enhanced embed domain", () => {
    expect(youtubeEmbedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
    expect(youtubeEmbedUrl("https://example.org/talk")).toBeNull();
  });
});

describe("progressSummary", () => {
  it("counts completed and started items", () => {
    const s = progressSummary(
      ["a", "b", "c", "d"],
      [
        { resource_id: "a", status: "completed" },
        { resource_id: "b", status: "started" },
        { resource_id: "zzz", status: "completed" },
      ],
    );
    expect(s).toEqual({ total: 4, completed: 1, started: 1, percent: 25, finished: false });
  });

  it("marks a playlist finished only when every item is completed", () => {
    const s = progressSummary(
      ["a", "b"],
      [
        { resource_id: "a", status: "completed" },
        { resource_id: "b", status: "completed" },
      ],
    );
    expect(s.finished).toBe(true);
    expect(s.percent).toBe(100);
  });

  it("handles an empty playlist", () => {
    expect(progressSummary([], [])).toEqual({
      total: 0,
      completed: 0,
      started: 0,
      percent: 0,
      finished: false,
    });
  });
});
