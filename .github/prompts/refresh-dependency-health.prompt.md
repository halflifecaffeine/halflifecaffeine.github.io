---
name: "Refresh Dependency Health"
description: "Update project dependencies, runtimes, GitHub Actions, and versioned tooling; validate builds, tests, and security scans without git mutations."
argument-hint: "Optional scope or constraints, for example: 'skip major framework upgrades'"
agent: "agent"
---

Use the `dependency-health` skill for this repository.

Refresh every applicable versioned component to the latest compatible stable release, including direct dependencies and lockfiles, language/runtime pins, package-manager tooling, GitHub Actions, devcontainer/Docker assets, and related CI configuration.

Before editing, inspect the repository and establish a narrow, falsifiable update hypothesis. Preserve local conventions and unrelated working-tree changes.

Run the available clean install, typecheck, build, unit/integration tests, lint, package-manager audit, OSV Scanner, Semgrep if available, and image/OS vulnerability checks if available. Address compatibility failures caused by the upgrade, but do not broaden into unrelated refactors.

Never create, delete, switch, merge, rebase, or otherwise mutate git branches. Never stage, commit, push, create or edit pull requests, or clean/reset the working tree. Dependabot PR and branch cleanup are explicitly out of scope.

Finish with a concise report of changed versioned surfaces, validation/scanner results, known remaining warnings or compatibility holds, and confirmation that no git mutations occurred.

Additional user constraints: ${input:constraints:None}
