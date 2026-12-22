import { gateThenFail } from '../utils/known-bug';

/**
 * Vulnerabilities known to be present on the target, by test id (rule SEC-06, pattern of known-bug.ts in the base topic).
 *
 * A test listed here still runs every check; when its "correct today" checks pass it calls closeKnown(id), which calls
 * gateThenFail(reason), so the known vulnerability counts as "expected to fail" and any other failure stays a real red.
 * When the target no longer has the vulnerability, the test becomes "unexpectedly passed" (red): the list and the
 * security requirement are reviewed.
 *
 * Kinds:
 * - `bug`: a finding approved at HITL #3, `ref` = BUG-xx of defects.md;
 * - `calibration`: a vulnerability the target ships on purpose (training application), approved as a calibration case
 *   only after HITL #2 (approved at HITL #2 or HITL #3, listed in an appendix of the test plan; SEC-15); `ref` = the
 *   version of the target it was observed on.
 *
 * The list starts EMPTY: the kit ships no conclusion about any system, so the expected results of a project stay
 * independent of what is known about the target (SEC-15, LSEC-01). Entries come only from the project's own decisions
 * (HITL #3 for bugs; HITL #2 or HITL #3 for calibration cases, never before the test cases are approved). Example entry:
 *   'TC-007': { kind: 'bug', ref: 'BUG-03', reason: 'API1:2023: <what the target does today>' },
 */
export type KnownVuln = { kind: 'bug' | 'calibration'; ref: string; reason: string };

export const KNOWN_VULNS: Record<string, KnownVuln> = {};

/**
 * Call at the END of a security test, after every check: a listed test turns into "expected to fail" only when the
 * checks of the part that is correct today (assertion names carrying CORRECT) passed (PW-18).
 */
export function closeKnown(id: string) {
  const known = KNOWN_VULNS[id];
  if (known) gateThenFail(`${known.kind === 'bug' ? known.ref : `hiệu chuẩn, ${known.ref}`}: ${known.reason}`);
}
