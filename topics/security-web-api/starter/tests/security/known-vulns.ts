/**
 * Vulnerabilities known to be present on the target, by test id (rule SEC-06, pattern of known-bug.ts in the base topic).
 *
 * A test listed here still runs every check; when its "correct today" checks pass it calls gateThenFail(reason), so the
 * known vulnerability counts as "expected to fail" and any other failure stays a real red. When the target no longer has
 * the vulnerability, the test becomes "unexpectedly passed" (red): the list and the security requirement are reviewed.
 *
 * Kinds:
 * - `bug`: a finding approved at HITL #3, `ref` = BUG-xx of defects.md;
 * - `calibration`: a vulnerability the target ships on purpose (training application), approved as a calibration case
 *   in the test plan; `ref` = the version of the target it was observed on.
 *
 * The entries below are the calibration cases of the sample spec, observed on OWASP Juice Shop 20.5.0. A project on
 * another system empties this list and fills it from its own HITL #3 decisions.
 */
export type KnownVuln = { kind: 'bug' | 'calibration'; ref: string; reason: string };

export const KNOWN_VULNS: Record<string, KnownVuln> = {
  'SAMPLE-API1': { kind: 'calibration', ref: 'Juice Shop 20.5.0', reason: 'API1:2023: người dùng đọc được giỏ hàng của người khác qua API (lỗ hổng chủ đích của hệ thống mẫu)' },
  'SAMPLE-API3': { kind: 'calibration', ref: 'Juice Shop 20.5.0', reason: 'API3:2023: đăng ký nhận thuộc tính role do người gửi đặt (lỗ hổng chủ đích của hệ thống mẫu)' },
  'SAMPLE-API5': { kind: 'calibration', ref: 'Juice Shop 20.5.0', reason: 'API5:2023: tài khoản khách hàng gọi được chức năng liệt kê mọi người dùng (lỗ hổng chủ đích của hệ thống mẫu)' },
};
