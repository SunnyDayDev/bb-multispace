import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { canSkip } from './ci-scope.mjs'

test('CI scope with a disposable Git history', async t => {
  const cwd = mkdtempSync(join(tmpdir(), 'ci-scope-'))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const git = (...args) => execFileSync('git', [
    '-c', 'user.name=CI', '-c', 'user.email=ci@example.invalid',
    '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...args
  ], { cwd, encoding: 'utf8' }).trim()
  function commit(path, text) {
    if (path) writeFileSync(join(cwd, path), text)
    git('add', '.')
    git('commit', '-qm', 'fixture')
    return git('rev-parse', 'HEAD')
  }

  git('init', '-qb', 'main')
  mkdirSync(join(cwd, 'openspec'))
  const base = commit('code', 'old')
  const code = commit('code', 'new')
  const head = commit('openspec/a\nb', 'spec')
  renameSync(join(cwd, 'code'), join(cwd, 'openspec/moved'))
  const inside = commit()
  renameSync(join(cwd, 'openspec/moved'), join(cwd, 'code'))
  const outside = commit()
  git('switch', '-qc', 'diverged', base)
  mkdirSync(join(cwd, 'openspec'))
  const specs = commit('openspec/only', 'spec')
  const rewritten = commit('code', 'new')
  const push = (before, after) => canSkip('push', { before, after }, cwd)
  const update = {
    action: 'synchronize', number: 7, before: code, after: head,
    pull_request: { base: { sha: base }, head: { sha: head } }
  }
  const success = {
    event: 'pull_request', status: 'completed', conclusion: 'success',
    display_title: `PR 7 base ${base}`, head_sha: code
  }
  const pr = (changes = {}, runs = async () => [success]) =>
    canSkip('pull_request', { ...update, ...changes }, cwd, runs)

  await t.test('only nonempty spec diffs qualify, including newline paths', async () => {
    assert.equal(await push(code, head), true)
    assert.equal(await push(base, head), false)
    assert.equal(await push(head, head), false)
    assert.equal(await push('0'.repeat(40), head), false)
    assert.equal(await pr({ action: 'opened', pull_request: {
      base: { sha: code }, head: { sha: specs }
    } }, async () => []), true)
  })
  await t.test('moves across the boundary count in both directions', async () => {
    assert.equal(await push(head, inside), false)
    assert.equal(await push(inside, outside), false)
  })
  await t.test('mixed PR requires a spec-only increment with verified success', async () => {
    assert.equal(await pr(), true)
    assert.equal(await pr({ action: 'opened' }), false)
    assert.equal(await pr({ before: base }), false)
    assert.equal(await pr({ before: head }), false)
    assert.equal(await pr({ number: 8 }), false)
    assert.equal(await pr({ pull_request: {
      base: { sha: specs }, head: { sha: head }
    } }), false)
    for (const mismatch of [
      { head_sha: base }, { event: 'push' }, { conclusion: 'failure' },
      { status: 'in_progress' }, { conclusion: null }
    ]) {
      assert.equal(await pr({}, async () => [{ ...success, ...mismatch }]), false)
    }
  })
  await t.test('missing evidence, lookup errors and rewritten history run everything', async () => {
    assert.equal(await pr({}, async () => []), false)
    assert.equal(await pr({}, async () => { throw new Error('offline') }), false)
    assert.equal(await pr({ before: 'f'.repeat(40) }), false)
    assert.equal(await pr({ before: rewritten }, async () => [{ ...success, head_sha: rewritten }]), false)
    assert.equal(await push(rewritten, head), false)
    assert.equal(await canSkip('push', { before: code, after: head, forced: true }, cwd), false)
    writeFileSync(join(cwd, '.git/shallow'), base + '\n')
    assert.equal(await pr(), false)
  })
})
