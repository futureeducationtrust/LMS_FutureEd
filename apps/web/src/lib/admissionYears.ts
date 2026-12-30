import { istDateString } from "./istDate";

const FIRST_ADMISSION_YEAR = 2017;

/**
 * Years for admission-year filters, newest first. Always runs one year ahead
 * of the current IST year, since admissions for the next session start early.
 */
export function getAdmissionYearOptions(): number[] {
  const lastYear = Number(istDateString().slice(0, 4)) + 1;
  return Array.from(
    { length: lastYear - FIRST_ADMISSION_YEAR + 1 },
    (_, index) => lastYear - index,
  );
}
