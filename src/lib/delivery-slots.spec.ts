import { describe, expect, it } from "vitest";
import {
  getEarliestBookableSlot,
  isSlotBookable,
  isValidIstYmd,
  slotCardsForIstDate,
  slotStartIsoFor,
  slotWindowEnded,
} from "./delivery-slots";

const now = Date.parse("2026-10-06T19:57:00+05:30");

describe("24-hour slot rule", () => {
  it("builds the slot start in IST", () => {
    expect(slotStartIsoFor("2026-10-08", "dinner")).toBe("2026-10-08T19:00:00+05:30");
    expect(slotStartIsoFor("2026-10-08", "breakfast")).toBe("2026-10-08T07:00:00+05:30");
  });

  it("allows a slot exactly 24 hours away and blocks one second short", () => {
    const start = "2026-10-07T19:57:00+05:30";
    expect(isSlotBookable(start, now)).toBe(true);
    expect(isSlotBookable(start, now + 1000)).toBe(false);
  });

  it("rejects an invalid date string", () => {
    expect(isSlotBookable("not-a-date", now)).toBe(false);
  });

  it("marks only the slots at least 24h ahead as available", () => {
    const cards = slotCardsForIstDate("2026-10-07", now);
    expect(cards.map((c) => [c.kind, c.available])).toEqual([
      ["breakfast", false],
      ["lunch", false],
      ["dinner", false],
    ]);
    const later = slotCardsForIstDate("2026-10-08", now);
    expect(later.every((c) => c.available)).toBe(true);
  });

  it("finds the earliest bookable slot after the 24h gate", () => {
    const earliest = getEarliestBookableSlot(now);
    expect(isSlotBookable(earliest.startTime, now)).toBe(true);
  });
});

describe("slot window", () => {
  const start = "2026-10-08T19:00:00+05:30";
  it("is live for two hours after the start", () => {
    expect(slotWindowEnded(start, Date.parse("2026-10-08T20:59:00+05:30"))).toBe(false);
    expect(slotWindowEnded(start, Date.parse("2026-10-08T21:01:00+05:30"))).toBe(true);
  });
  it("is not ended when there is no slot", () => {
    expect(slotWindowEnded(null)).toBe(false);
  });
});

describe("isValidIstYmd", () => {
  it("accepts real dates and rejects junk", () => {
    expect(isValidIstYmd("2026-10-08")).toBe(true);
    expect(isValidIstYmd("08-10-2026")).toBe(false);
    expect(isValidIstYmd("")).toBe(false);
  });
});
