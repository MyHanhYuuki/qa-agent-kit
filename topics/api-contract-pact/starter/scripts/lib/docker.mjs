// Docker helpers: every command goes through `docker --context <QA_DOCKER_CONTEXT>` without a shell (no path rewriting
// by Git Bash on Windows). Container checks: the image the container was created from is the pinned reference of
// docker-compose.yml, that image carries the pinned digest, every published port binds 127.0.0.1.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { DOCKER_CONTEXT } from './env.mjs';

export function docker(args, { env, timeoutMs = 600000, cwd } = {}) {
  const r = spawnSync('docker', ['--context', DOCKER_CONTEXT, ...args], { encoding: 'utf8', env, cwd, timeout: timeoutMs, maxBuffer: 64 * 1024 * 1024 });
  if (r.error) return { code: 3, stdout: '', stderr: String(r.error.message) };
  return { code: r.status ?? 3, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
}

/** { service: { image, ports: ['127.0.0.1:8080:8080'] } } of a compose file written like the starter's (two-space indent). */
export function composeServices(text) {
  const res = {};
  let inServices = false, service = null;
  for (const line of text.replace(/\r/g, '').split('\n')) {
    if (/^\S/.test(line)) { inServices = /^services:\s*$/.test(line); service = null; continue; }
    if (!inServices) continue;
    let m;
    if ((m = /^ {2}([A-Za-z0-9_.-]+):\s*$/.exec(line))) { service = m[1]; res[service] = { image: null, ports: [] }; }
    else if (service && (m = /^ {4}image:\s*["']?([^"'\s#]+)/.exec(line))) res[service].image = m[1];
    else if (service && (m = /^ {4}ports:\s*\[(.*)\]/.exec(line))) res[service].ports = [...m[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]);
  }
  return res;
}

export const composeFile = (root) => path.join(root, 'docker-compose.yml');
export const projectName = (root) => (/^name:\s*(\S+)/m.exec(fs.readFileSync(composeFile(root), 'utf8')) ?? [])[1] ?? 'qa-contract';
export const pinnedServices = (root) => composeServices(fs.readFileSync(composeFile(root), 'utf8'));

/** Facts of the running containers of the compose project: { service: { running, health, configImage, imageId, repoDigests, ports } }. */
export function containerInfo(root, env = process.env) {
  const out = {};
  const ps = docker(['compose', '-f', composeFile(root), '-p', projectName(root), 'ps', '-a', '-q'], { env, cwd: root });
  if (ps.code !== 0) throw new Error(`docker compose ps lỗi: ${ps.stderr.trim().split('\n')[0]}`);
  const ids = ps.stdout.split('\n').map((x) => x.trim()).filter(Boolean);
  if (!ids.length) return out;
  const ins = docker(['inspect', ...ids]);
  if (ins.code !== 0) throw new Error(`docker inspect lỗi: ${ins.stderr.trim().split('\n')[0]}`);
  for (const c of JSON.parse(ins.stdout)) {
    const service = c.Config?.Labels?.['com.docker.compose.service'];
    if (!service) continue;
    const img = docker(['image', 'inspect', c.Image, '--format', '{{json .RepoDigests}}']);
    out[service] = {
      id: c.Id.slice(0, 12), running: c.State?.Running === true, health: c.State?.Health?.Status ?? null,
      configImage: c.Config?.Image, imageId: c.Image, repoDigests: img.code === 0 ? JSON.parse(img.stdout || '[]') : [],
      ports: c.NetworkSettings?.Ports ?? {},
    };
  }
  return out;
}

/** Problems of the containers against the pinned services (missing, not running, other image, digest, non-loopback port). */
export function verifyContainers(infos, pinned) {
  const issues = [];
  for (const [service, want] of Object.entries(pinned)) {
    const c = infos[service];
    if (!c) { issues.push(`${service}: không có container`); continue; }
    if (!c.running) issues.push(`${service}: container không chạy`);
    const digest = (want.image ?? '').split('@')[1];
    if (!digest) issues.push(`${service}: docker-compose.yml không ghim digest`);
    else if (c.configImage !== want.image || !(c.repoDigests ?? []).some((d) => d.endsWith(`@${digest}`))) issues.push(`${service}: container chạy ảnh ${c.configImage} khác ảnh ghim ${want.image}`);
    for (const [port, binds] of Object.entries(c.ports ?? {})) for (const b of binds ?? []) if (b.HostIp !== '127.0.0.1') issues.push(`${service}: cổng ${port} công bố trên ${b.HostIp || 'mọi địa chỉ'}:${b.HostPort}, phải là 127.0.0.1`);
  }
  return issues;
}
