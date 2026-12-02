// 按已采纳的证明记录验证归档。练习题使用主分支留存的验证记录，其他证明读取 Prime 的固定 HTTPS 来源。
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstat, readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

// 实时校验固定走正式域名。练习记录中的历史来源保留在已审阅的 manifest 中。
const prime = 'https://prime.x-pay-arc.com';
const problemPattern = /^(?:JSP|LOCAL)-\d{6}$/u;
const artifactPattern = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/u;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

// 禁止重定向和无限响应。以字节为单位计算校验和，不改变换行或编码。
async function download(path, maxBytes) {
  const response = await fetch(new URL(path, prime), { redirect: 'error', signal: AbortSignal.timeout(15_000) });
  assert.ok(response.ok, 'Prime returned HTTP ' + response.status + ' for ' + path);
  const parts = [];
  let total = 0;
  for await (const part of response.body) {
    total += part.length;
    assert.ok(total <= maxBytes, 'Prime response is too large: ' + path);
    parts.push(part);
  }
  return Buffer.concat(parts);
}

// 检查归档目录中只有约定的文件，拒绝符号链接、未知目录名和超限的文件。
async function file(path, maxBytes) {
  const stat = await lstat(path);
  assert.ok(stat.isFile() && stat.size <= maxBytes, 'Invalid archive file: ' + path);
  return readFile(path);
}

// 同一题的多份成果共用一次公开 API 读取。已固定的练习核验记录无需访问线上项目。
const projects = new Map();
async function projectFor(id) {
  if (!projects.has(id)) {
    const project = JSON.parse(await download('/api/public/projects/' + id, 4_194_304));
    assert.equal(project.id, id);
    projects.set(id, project);
  }
  return projects.get(id);
}

async function checkArtifact(problem, artifactId, directory, reviewedPractice) {
  const manifestPath = join(directory, 'manifest.json');
  const manifest = JSON.parse(await file(manifestPath, 65_536));
  const source = await file(join(directory, 'Proof.lean'), 1_048_576);
  if (reviewedPractice.problemId === problem && reviewedPractice.artifactId === artifactId) {
    assert.deepEqual(manifest, reviewedPractice, 'Practice manifest differs from the saved verification');
    assert.equal(sha256(source), reviewedPractice.source.sha256, 'Lean source differs from the saved verification: ' + artifactId);
    return;
  }
  const project = await projectFor(problem);
  const artifact = project.artifacts.find(record => record.id === artifactId);
  assert.ok(artifact?.kind === 'proof' && artifact.status === 'accepted' && artifact.verification?.passed,
    'Archive only a public proof with a passing Lean check: ' + artifactId);
  const sourcePath = '/api/public/artifacts/' + artifactId + '/source';
  const current = await download(sourcePath, 1_048_576);
  const closure = project.closure;
  const evidenceDigest = closure?.stage === 'formal-goal-verified' && closure.proofArtifactId === artifactId
    ? closure.evidenceDigest : null;
  assert.equal(sha256(source), sha256(current), 'Lean source differs from Prime: ' + artifactId);
  assert.deepEqual(manifest, {
    schemaVersion: 1, problemId: problem, artifactId, problemRevision: project.sourceSha,
    statement: artifact.statement, dependencies: artifact.dependsOn, evidenceDigest,
    verification: { profile: artifact.verification.profile, leanVersion: artifact.verification.version, at: artifact.verification.at },
    source: { url: prime + sourcePath, sha256: sha256(current) },
    projectUrl: prime + '/?problem=' + problem + '#proof-' + artifactId,
  }, 'Manifest differs from Prime: ' + artifactId);
}

async function main() {
  const directory = 'proofs';
  const root = await lstat(directory).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  if (!root) {
    console.log('The archive is ready for its first proof.');
    return;
  }
  assert.ok(root.isDirectory(), 'The proofs path must be a directory.');
  const reviewedPractice = JSON.parse(await file(process.env.PRIME_PRACTICE_ROOT ?? 'records/practice-root.json', 65_536));
  let count = 0;
  for (const problem of await readdir(directory, { withFileTypes: true })) {
    assert.ok(problem.isDirectory() && problemPattern.test(problem.name), 'Invalid problem directory');
    const problemDirectory = join(directory, problem.name);
    for (const entry of await readdir(problemDirectory, { withFileTypes: true })) {
      assert.ok(entry.isDirectory() && artifactPattern.test(entry.name), 'Invalid artifact directory');
      const proofDirectory = join(problemDirectory, entry.name);
      assert.deepEqual((await readdir(proofDirectory)).sort(), ['Proof.lean', 'manifest.json']);
      await checkArtifact(problem.name, entry.name, proofDirectory, reviewedPractice);
      count++;
    }
  }
  console.log('Matched ' + count + ' archived proof(s) to Lean verification records.');
}
await main();
