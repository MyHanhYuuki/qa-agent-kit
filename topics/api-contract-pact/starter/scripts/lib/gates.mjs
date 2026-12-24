// Human gates of a feature and committed run files: checked by run_tests.mjs --official and check_docs.mjs (check 6).
// Same forms as the database topic (template-intake-core.md). A label is filled when it holds, with a real date not
// after today, no <…> placeholder and no word saying it is not approved anywhere in the value (chưa, không, TBD …):
//  - "YYYY-MM-DD, <approver>";
//  - HITL #0 only, merged into HITL #1: "gộp HITL #1, YYYY-MM-DD, <approver>";
//  - a gate delegated to an agent: "ủy quyền cho <agent>, xem bảng Cổng ủy quyền …"; the date lives in the first table
//    under the heading "## Cổng ủy quyền" of q-and-a.md (outside HTML comments and code blocks): the row of the gate
//    ("HITL #n", not a later "HITL #n (bổ sung k)") names the same agent in "Người được ủy quyền" and holds a real date
//    not after today in "Ngày ủy quyền" (pipeline-principles-core.md section 3).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

export const GATES = [
  ['intake.md', 'Chốt HITL #0'],
  ['q-and-a.md', 'Chốt HITL #1'],
  ['contract-plan.md', 'Chốt HITL #2'],
];
const APPROVAL = /^(\d{4}-\d{2}-\d{2})\s*,\s*(\S.*)$/;
const MERGED = /^gộp HITL #1\s*,\s*(\d{4}-\d{2}-\d{2})\s*,\s*(\S.*)$/i;
const DELEGATED = /^(?:ủy|uỷ) quyền cho\s+([^,]+?)\s*,\s*xem bảng Cổng (?:ủy|uỷ) quyền(?![\p{L}])/iu;
const NOT_APPROVED = /chưa|không|từ chối|tbd|todo|pending|\?/i;
const DELEGATION_FILE = 'q-and-a.md';
const TABLE_HEADING = /^##\s+Cổng (?:ủy|uỷ) quyền\s*$/;

const isoToday = () => new Date().toISOString().slice(0, 10);

export function labelLine(file, name) {
  if (!fs.existsSync(file)) return null;
  return fs.readFileSync(file, 'utf8').replace(/\r/g, '').split('\n').find((l) => l.startsWith(`- **${name}**:`)) ?? null;
}

/** A real ISO date, not after today. */
export function realDate(text, today = isoToday()) {
  const s = String(text ?? '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) return false;
  return s <= String(today);
}

function value(line) {
  if (!line || /<[^>]*>/.test(line) || !line.includes(':')) return null;
  return line.slice(line.indexOf(':') + 1).trim();
}
const agentName = (t) => String(t ?? '').trim().replace(/^[`*]+|[`*]+$/g, '').trim().toLowerCase();

export function delegated(line) {
  const v = value(line) ?? '';
  const m = DELEGATED.exec(v);
  return m && !NOT_APPROVED.test(v) ? agentName(m[1]) : null;
}

export function filled(line, today = isoToday()) {
  const v = value(line) ?? '';
  let m = APPROVAL.exec(v);
  if (!m && line && line.startsWith('- **Chốt HITL #0**:')) m = MERGED.exec(v);
  return Boolean(m && !NOT_APPROVED.test(m[2]) && realDate(m[1], today));
}

export const written = (line) => filled(line) || delegated(line) !== null;

function visibleLines(text) {
  const out = [];
  let fenced = false;
  for (const line of text.replace(/\r/g, '').replace(/<!--[\s\S]*?-->/g, '').split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; continue; }
    if (!fenced) out.push(line);
  }
  return out;
}

/** { gate: [agent, date] } of the first table under "## Cổng ủy quyền". */
export function delegationRows(file) {
  const rows = {};
  if (!fs.existsSync(file)) return rows;
  let under = false, cols = null, done = false;
  for (const line of visibleLines(fs.readFileSync(file, 'utf8'))) {
    if (line.startsWith('#')) { under = TABLE_HEADING.test(line) && !done; cols = null; continue; }
    if (!under) continue;
    if (!line.startsWith('|')) { if (cols) { under = false; done = true; } continue; }
    const cells = line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    if (!cols) {
      const names = cells.map((c) => c.replace(/^[* ]+|[* ]+$/g, ''));
      const day = names.findIndex((c) => /^Ngày (ủy|uỷ) quyền/.test(c));
      const who = names.findIndex((c) => /^Người được (ủy|uỷ) quyền/.test(c));
      if (names[0] === 'Cổng' && day >= 0 && who >= 0) cols = [who, day];
      else { under = false; done = true; }
      continue;
    }
    if (cells.length > Math.max(...cols) && !/^[-: ]*$/.test(cells[0])) rows[cells[0]] = [agentName(cells[cols[0]]), cells[cols[1]]];
  }
  return rows;
}

export function gateIssues(root, feature, today = isoToday()) {
  const base = path.join(root, 'qa-runs', feature);
  const table = delegationRows(path.join(base, DELEGATION_FILE));
  const issues = [];
  for (const [f, name] of GATES) {
    const line = labelLine(path.join(base, f), name);
    const gate = name.replace('Chốt ', '');
    if (filled(line, today)) continue;
    const agent = delegated(line);
    if (agent) {
      const [who, day] = table[gate] ?? [null, null];
      if (!realDate(day, today)) issues.push(`qa-runs/${feature}/${f}: ${name} ủy quyền nhưng bảng dưới tiêu đề "## Cổng ủy quyền" của ${DELEGATION_FILE} chưa có dòng ${gate} có ngày ủy quyền thật, không sau hôm nay`);
      else if (who !== agent) issues.push(`qa-runs/${feature}/${f}: ${name} ủy quyền cho ${agent} nhưng dòng ${gate} của bảng Cổng ủy quyền ghi ${who || 'trống'}`);
      continue;
    }
    issues.push(`qa-runs/${feature}/${f}: thiếu nhãn "- **${name}**:" đã điền dạng YYYY-MM-DD, người duyệt hay ủy quyền cho <agent>, xem bảng Cổng ủy quyền`);
  }
  return issues;
}

export const git = (root, ...args) => spawnSync('git', ['-C', root, ...args], { encoding: 'utf8' });

/** Files under paths that differ from HEAD or are untracked; a folder that is not the top of a git repo is unclean. */
export function uncommitted(root, paths) {
  const top = git(root, 'rev-parse', '--show-toplevel');
  if (top.status !== 0 || path.resolve(top.stdout.trim()).toLowerCase() !== path.resolve(root).toLowerCase()) return ['(không phải repo git)'];
  if (git(root, 'rev-parse', '--verify', '-q', 'HEAD').status !== 0) return ['(repo chưa có commit)'];
  const st = git(root, 'status', '--porcelain', '--untracked-files=all', '--', ...paths);
  return st.stdout.split('\n').filter((l) => l.trim()).map((l) => l.slice(3).trim().replace(/^"|"$/g, ''));
}

/** Every uncommitted file of the tree (ignored files excluded). */
export const dirtyTree = (root) => uncommitted(root, ['.']);

export function head(root, short = false) {
  const r = git(root, 'rev-parse', ...(short ? ['--short=7'] : []), 'HEAD');
  return r.status === 0 ? r.stdout.trim() : null;
}

export function branch(root) {
  const r = git(root, 'rev-parse', '--abbrev-ref', 'HEAD');
  return r.status === 0 ? r.stdout.trim() : null;
}
