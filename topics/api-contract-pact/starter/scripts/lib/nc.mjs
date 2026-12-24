// Verdict of a negative control run in a child process: red only when the child failed AND its output shows the
// expected mismatch (and, when given, exactly that many pact failures). Red for another reason (connection refused,
// missing file) is not the control: it would pass whatever the contract says.

export function ncVerdict({ code, output }, { mustInclude = [], failures } = {}) {
  const problems = [];
  const out = String(output ?? '');
  if (code === 0) problems.push('tiến trình con thoát 0: đối chứng âm xanh');
  for (const s of mustInclude) if (!out.includes(s)) problems.push(`đầu ra không có "${s}": đỏ vì lý do khác`);
  if (failures !== undefined) {
    const m = /There (?:were|was) (\d+) pact failures?/.exec(out);
    const n = m ? Number(m[1]) : null;
    if (n !== failures) problems.push(`số tương tác đỏ ${n ?? 'không đọc được'}, cần đúng ${failures}`);
  }
  const where = mustInclude.find((s) => out.includes(s)) ?? null;
  return { red: problems.length === 0, where, problems };
}
