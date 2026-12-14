import { isoDateEAT } from "../time/eat";

/** Lower bound of WHO's reproductive-age group (women aged 15-49 years). */
export const MIN_ENROLMENT_AGE_YEARS = 15;

/** Completed years on the EAT calendar day of `asOf`. */
export function calculateAgeYears(dateOfBirth: Date, asOf: Date = new Date()): number {
  const birth = isoDateEAT(dateOfBirth);
  const today = isoDateEAT(asOf);
  const years = Number(today.slice(0, 4)) - Number(birth.slice(0, 4));
  return today.slice(5) < birth.slice(5) ? years - 1 : years;
}

/** Error message when the date of birth does not allow enrolment, otherwise null. */
export function enrolmentAgeError(dateOfBirth: Date | null, asOf: Date = new Date()): string | null {
  if (!dateOfBirth || dateOfBirth > asOf) return "A valid date of birth is required.";
  if (calculateAgeYears(dateOfBirth, asOf) < MIN_ENROLMENT_AGE_YEARS) {
    return `Mother must be at least ${MIN_ENROLMENT_AGE_YEARS} years old to be enrolled.`;
  }
  return null;
}
