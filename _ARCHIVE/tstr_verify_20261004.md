# TSTR.directory overnight verify — 20261004

**VERDICT: PASS FAIL (history) FAIL (links) FAIL (audit)**

## Live Site
- HTTP status: 200 (target: 200)
- PASS

## Build (SSR)
- exit: 0  ok: 1  time: Completed in 72.18s
- PASS

## Git State
- branch: main
- unpushed commits: 0
- untracked files: 32
- modified files: 103

## Lint
- blocking errors: 0
- PASS

## Secrets (working tree)
- real findings: 0
- CLEAN

## Secrets (history)
- findings: 1
- FAIL: secrets in history

## Dead Links
- dead links: 10 (sampled 50)
- FAIL: too many dead links

## Dependency Audit
- high/critical vulnerabilities: 30
- FAIL: vulnerabilities found

## Warnings
Secrets found in git history — rotate immediately
High/critical dependency vulnerabilities: 30

