import { describe, expect, it } from "vitest";

import { blockSchema } from "./schema";

describe("blockSchema", () => {
  it("accepts a time and a title, trimmed", () => {
    expect(blockSchema.parse({ startsAt: "07:00", title: "  Wake up " })).toEqual({
      startsAt: "07:00",
      title: "Wake up",
    });
  });

  it("drops seconds", () => {
    expect(blockSchema.parse({ startsAt: "07:00:30", title: "Wake up" }).startsAt).toBe("07:00");
  });

  it("rejects a missing or bad time", () => {
    expect(blockSchema.safeParse({ title: "Wake up" }).error?.issues[0]?.message).toBe(
      "Pick a time.",
    );
    expect(blockSchema.safeParse({ startsAt: "25:00", title: "x" }).success).toBe(false);
  });

  it("rejects an empty or long title", () => {
    expect(
      blockSchema.safeParse({ startsAt: "07:00", title: "  " }).error?.issues[0]?.message,
    ).toBe("Add a title.");
    expect(blockSchema.safeParse({ startsAt: "07:00", title: "x".repeat(61) }).success).toBe(false);
  });

  it("rejects an id that isn't a uuid", () => {
    expect(blockSchema.safeParse({ id: "1", startsAt: "07:00", title: "x" }).success).toBe(false);
  });
});
