import { describe, it, expect } from "vitest";
import { formatDueDate, isDueDateOverdue } from "./date";
import { format, addDays, subDays } from "date-fns";

describe("formatDueDate", () => {
  it("returns 'Today' for today's date", () => {
    const today = format(new Date(), "yyyy-MM-dd");
    expect(formatDueDate(today)).toBe("Today");
  });

  it("returns 'Tomorrow' for tomorrow's date", () => {
    const tomorrow = format(addDays(new Date(), 1), "yyyy-MM-dd");
    expect(formatDueDate(tomorrow)).toBe("Tomorrow");
  });

  it("returns formatted date for a past date", () => {
    const result = formatDueDate("2024-01-15");
    expect(result).toBe("Jan 15");
  });

  it("returns formatted date for a future date beyond tomorrow", () => {
    const future = format(addDays(new Date(), 10), "yyyy-MM-dd");
    const result = formatDueDate(future);
    // Should be "MMM d" format, not "Today" or "Tomorrow"
    expect(result).not.toBe("Today");
    expect(result).not.toBe("Tomorrow");
    expect(result).toMatch(/^[A-Z][a-z]{2} \d{1,2}$/);
  });

  it("handles ISO date strings", () => {
    // Use a date without UTC timezone suffix to avoid local timezone conversion
    const result = formatDueDate("2024-06-15");
    expect(result).toBe("Jun 15");
  });
});

describe("isDueDateOverdue", () => {
  it("returns true for a past date", () => {
    const pastDate = format(subDays(new Date(), 5), "yyyy-MM-dd");
    expect(isDueDateOverdue(pastDate)).toBe(true);
  });

  it("returns false for today", () => {
    const today = format(new Date(), "yyyy-MM-dd");
    expect(isDueDateOverdue(today)).toBe(false);
  });

  it("returns false for a future date", () => {
    const future = format(addDays(new Date(), 5), "yyyy-MM-dd");
    expect(isDueDateOverdue(future)).toBe(false);
  });

  it("returns true for yesterday", () => {
    const yesterday = format(subDays(new Date(), 1), "yyyy-MM-dd");
    expect(isDueDateOverdue(yesterday)).toBe(true);
  });

  it("handles midnight boundary correctly", () => {
    // Today as a plain date string (no UTC suffix) should not be overdue
    const todayDate = format(new Date(), "yyyy-MM-dd");
    expect(isDueDateOverdue(todayDate)).toBe(false);
  });
});
