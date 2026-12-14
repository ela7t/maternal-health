import { describe, expect, it } from "vitest";
import { calculateAgeYears, enrolmentAgeError } from "@/lib/clinical/maternal-age";
import { parseClinicalDate } from "@/lib/time/eat";

const now = new Date("2026-12-14T09:00:00Z");
const check = (dob: string) => enrolmentAgeError(parseClinicalDate(dob), now);

describe("minimum enrolment age", () => {
  it("refuses under 15 and accepts from the 15th birthday", () => {
    expect(check("2016-12-14")).toContain("at least 15");
    expect(check("2011-12-15")).toContain("at least 15");
    expect(check("2011-12-14")).toBeNull();
  });
  it("refuses a missing, malformed or future date of birth", () => {
    for (const dob of ["", "2000-02-31", "2027-01-01"]) expect(check(dob)).toContain("valid date of birth");
  });
  it("counts completed years for a leap-day birth", () => {
    const dob = parseClinicalDate("2008-02-29")!;
    expect(calculateAgeYears(dob, new Date("2023-02-28T09:00:00Z"))).toBe(14);
    expect(calculateAgeYears(dob, new Date("2023-03-01T09:00:00Z"))).toBe(15);
  });
});
