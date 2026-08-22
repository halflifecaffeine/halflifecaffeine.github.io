---
name: dependency-health
description: "Audit and update a repository to current compatible dependency, runtime, CI action, devcontainer, and tool versions. Use when asked to update everything, refresh dependencies, clear vulnerability backlogs, update GitHub Actions, or verify supply-chain health without creating commits, branches, pull requests, or staging changes."
argument-hint: "Optional scope or constraints, for example: 'production dependencies only'"
user-invocable: true
disable-model-invocation: false
---

# Dependency Health Refresh

Bring the repository to current, compatible versions and prove the result works. This workflow is intentionally repository-agnostic: discover the stack before choosing commands.

## Non-Negotiable Safety Rules

- Do not create, delete, checkout, merge, rebase, or switch git branches.
- Do not stage files, commit, push, open or edit pull requests, or run destructive git commands such as `reset --hard` or `clean`.
- Existing ignored Dependabot pull requests and branches are out of scope. Do not inspect or change them unless the user explicitly asks.
- Preserve unrelated working-tree changes. Work with them; never revert them.
- Update files and lockfiles only when required by the requested refresh. Do not hand-edit generated lockfiles or image digests.
- Do not force dependency resolution with `--force` or `--legacy-peer-deps`. Resolve peer/engine incompatibilities honestly or report the blocker.
- Never silently downgrade a dependency just to make a check pass. Explain compatibility holds in the final report.

## 1. Discover the Repository

Start with the smallest concrete anchors:

1. Read repository instructions and inspect the top-level manifests, lockfiles, runtime pins, CI workflows, devcontainer/Docker files, package-manager config, and test/build scripts.
2. Identify every versioned surface that applies, including:
   - npm, pnpm, Yarn, Bun, Python, Go, Rust, Java, .NET, Ruby, PHP, or other package manifests and lockfiles
   - language/runtime pins such as `.nvmrc`, `.node-version`, `packageManager`, `engines`, `.tool-versions`, Dockerfiles, devcontainers, and CI setup steps
   - GitHub Actions `uses:` references and action versions
   - reusable CI actions, container image tags/digests, devcontainer features and feature locks
   - Dependabot/Renovate configuration
3. Inspect the current runtime/tool versions with the appropriate commands, such as `node --version`, `npm --version`, `python --version`, `go version`, or language equivalents.
4. Check the working tree with read-only `git status --short` before editing. Do not modify git state.

State a local, falsifiable hypothesis before the first edit. Example: “The package lock is stale and carries vulnerable transitive dependencies; a clean, compatible lock refresh followed by the package-manager audit should eliminate them.”

## 2. Establish the Baseline

Use ecosystem-native checks where available:

- npm: `npm outdated`, `npm audit`, `npm ci`, `npm run build`, `npm test`, `npm run lint`
- pnpm: `pnpm outdated`, `pnpm audit`, `pnpm install --frozen-lockfile`
- Yarn: `yarn outdated`, `yarn npm audit`, immutable install
- Python: inspect `pyproject.toml`, `requirements*.txt`, locks; use the project’s test/lint commands and a suitable scanner
- Go: `go list -m -u all`, `govulncheck`, `go test ./...`
- Rust: `cargo outdated` when installed, `cargo audit`, `cargo test`
- Java/.NET/Ruby/PHP: use the package manager’s native outdated/audit/test commands

Also examine CI and deployment workflows. Compare action pins to current published releases using authoritative upstream metadata when network access is available.

For container or devcontainer bases, report runtime version, OS release, image tag/digest information if locally available, and package updates from the OS package manager. Do not claim an OS image is vulnerability-free unless an OS/image scanner actually ran.

## 3. Update Conservatively

1. Retrieve current stable registry/upstream versions for direct dependencies and tools.
2. Prefer the latest compatible stable release. Major upgrades are allowed when the application and tests can be repaired and validated in scope.
3. Update runtime pins consistently across package manifests, CI, devcontainers, Dockerfiles, and tool-version files. If local validation cannot use the target runtime, say so explicitly and still validate as much as possible.
4. Regenerate lockfiles with the package manager from the changed manifest. Do not edit lockfile internals manually.
5. Update GitHub Action references to their latest stable major/tag and retain any required compatible runtime settings.
6. Update devcontainer features or lockfiles only through the tooling that owns those lockfiles. If tooling is unavailable, report the stale feature lock instead of fabricating a digest.
7. Make the smallest source/configuration compatibility changes needed to restore build, test, typecheck, or lint behavior after upgrades.

After the first substantive edit, immediately run the narrowest relevant install/build/typecheck/test command. Repair only the directly exposed compatibility issue before widening scope.

## 4. Validate Thoroughly

Run every relevant project check that is available:

1. A clean dependency install matching CI (`npm ci`, frozen/immutable equivalent, etc.).
2. Typecheck, build, unit tests, integration tests, lint, and formatter checks when scripts/configuration exist.
3. Package-manager audit after the final lockfile is generated.
4. OSV Scanner over the repository. Prefer an installed `osv-scanner`; otherwise use an official temporary binary or supported installer without adding it as a project dependency. Report the scanner version and result.
5. Semgrep when installed or readily runnable without changing project dependencies. Use a supply-chain/security-appropriate configuration. If unavailable, report that it was not run rather than treating OSV as a substitute for static analysis.
6. An image/OS scanner such as Trivy, Grype, or Debian/OS-native tooling when available for devcontainer/Docker assets. Clearly state coverage limitations if no scanner is installed.
7. Recheck direct dependency freshness. Treat package-manager output carefully: a package can be on the current `latest` dist-tag while an `outdated` column appears inconsistent.

The desired final security condition is no known high or critical vulnerabilities. Report all remaining vulnerabilities, their severity, affected dependency path, and whether a compatible fix exists. Do not hide lower-severity issues.

## 5. Final Report

Give a concise, evidence-based summary with:

- Updated versioned surfaces: manifests/locks, runtime pins, workflows/actions, devcontainer/container assets, and source compatibility fixes.
- Validation commands and outcomes, including build/tests/lint and scanner versions/results.
- Remaining exceptions, such as a tool held back by a peer dependency, a runtime mismatch, unavailable scanner, or build warning.
- The exact location/URL of a dev server only if one was intentionally started for testing.
- Confirmation that no branches, commits, staging operations, pushes, or PR operations occurred.

Never claim “latest everything” without qualifying compatibility constraints and the sources actually checked.
