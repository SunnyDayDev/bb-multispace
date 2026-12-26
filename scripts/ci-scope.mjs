import { execFileSync } from 'node:child_process'
import { appendFileSync, readFileSync } from 'node:fs'

function git(cwd, ...args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
}

function validSha(value) {
  return typeof value === 'string' && /^[a-f0-9]{40}$/.test(value) && !/^0+$/.test(value)
}

function scope(cwd, from, to) {
  // Report moves as deletion + addition so both paths must qualify.
  const paths = git(cwd, 'diff', '--no-renames', '--name-only', '-z', from, to, '--')
  if (!paths.endsWith('\0')) return 'unknown'
  return paths.slice(0, -1).split('\0').every(path => path.startsWith('openspec/'))
    ? 'specs' : 'other'
}

async function previousRuns(sha) {
  const { GITHUB_API_URL, GITHUB_REPOSITORY, GH_TOKEN } = process.env
  const url = `${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/actions/workflows/test.yml/runs`
  const response = await fetch(`${url}?event=pull_request&head_sha=${sha}`, {
    headers: { Authorization: `Bearer ${GH_TOKEN}` },
    signal: AbortSignal.timeout(10000)
  })
  if (!response.ok) throw new Error('Run lookup failed')
  return (await response.json()).workflow_runs
}

export async function canSkip(eventName, event, cwd = '.', runs = previousRuns) {
  try {
    const { before, after, pull_request: pr, number } = event
    if (git(cwd, 'rev-parse', '--is-shallow-repository').trim() !== 'false') return false
    const specOnlyUpdate = () => {
      if (!validSha(before) || !validSha(after) || event.forced) return false
      git(cwd, 'merge-base', '--is-ancestor', before, after)
      return scope(cwd, before, after) === 'specs'
    }
    if (eventName === 'push') return specOnlyUpdate()
    if (eventName !== 'pull_request' || !Number.isSafeInteger(number)) return false

    const base = pr.base.sha
    const head = pr.head.sha
    if (!validSha(base) || !validSha(head)) return false
    const common = git(cwd, 'merge-base', '--all', base, head).trim()
    if (!validSha(common) || common === head) return false
    const total = scope(cwd, common, head)
    if (total !== 'other') return total === 'specs'
    if (event.action !== 'synchronize' || head !== after || !specOnlyUpdate()) return false

    // The run title records the PR and base at trigger time, even if the PR moves.
    const prior = (await runs(before)).find(run =>
      run.event === 'pull_request' && run.head_sha === before &&
      run.display_title === `PR ${number} base ${base}`)
    return prior?.status === 'completed' && prior.conclusion === 'success'
  } catch {
    console.warn('Cannot verify CI scope. Running all checks.')
    return false
  }
}

if (import.meta.main) {
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, 'utf8'))
  const skip = await canSkip(process.env.GITHUB_EVENT_NAME, event)
  appendFileSync(process.env.GITHUB_OUTPUT, `skip=${skip}\n`)
}
