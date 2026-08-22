# GIT_WORKFLOW.md

## Branch Structure

- `main` — always deployable; only receives merges from `develop` at integration checkpoints (Hour 18, Hour 27, Hour 33).
- `develop` — integration branch; feature branches merge here first.
- Feature branches:
  - `feature/scheduler` (Member 2)
  - `feature/conflict-engine` (Member 3)
  - `feature/backend` (Member 4)
  - `feature/frontend` (Member 5)
  - `feature/database` (Member 6)
  - `feature/devops` (Member 6)

## Branch Naming

`feature/<area>` for the six standing branches above; for sub-tasks within an area, `feature/<area>/<short-description>` (e.g., `feature/backend/conflicts-endpoints`) is acceptable to avoid one person's branch becoming a bottleneck.

## Commit Conventions

Conventional Commits style, kept lightweight for hackathon speed:

```
feat(scheduler): encode HC-2 faculty no-double-booking constraint
fix(api): return 404 for unknown disruption_id
docs(constraints): clarify HC-7 priority as P1
test(conflict-engine): add impact analysis fixture for Lab-2 scenario
```

Types: `feat`, `fix`, `docs`, `test`, `chore`, `refactor`. Scope matches the module/area, not the person.

## Pull Requests

- Every feature branch → `develop` via PR, even solo — this keeps a reviewable diff trail for six people working in parallel.
- PR description must state which `TASK_BREAKDOWN.md` task ID(s) it closes.
- No PR merges without at least a self-declared "ran locally, tests pass" note given the time constraint — full peer review is a P1 nicety, not a P0 gate, except for changes touching `optimization/constraints.py` or `services/validator.py`, which require a second pair of eyes given their correctness-critical role.

## Merge Strategy

Squash-merge feature branches into `develop` (keeps history readable). `develop` → `main` is a regular merge at each integration checkpoint so the checkpoint is visible in history.

## Conflict Resolution (Git Merge Conflicts)

Ownership boundaries in `TASK_BREAKDOWN.md`/`TEAM_ROLES.md` are drawn specifically to minimize file-level collisions (each member owns a distinct set of files). If a merge conflict occurs anyway, the file's owning member has final say on resolution; Member 1 breaks ties.

## Code Review Expectations

Given the 36-hour window, review is fast and targeted: does it match `API_CONTRACTS.md`/`DATABASE_DESIGN.md`, does it violate a hard constraint, does it break an existing passing test. Style nitpicks are explicitly deprioritized.

## Integration Checkpoints

| Checkpoint | Hour | Action |
|---|---|---|
| Skeletons merged | 6 | All Hour 2–6 skeletons land in `develop` |
| Core pipeline merged | 18 | Full generate + disruption pipeline in `develop`, promoted to `main` |
| Polish merged | 27 | UI polish + analytics in `develop`, promoted to `main` |
| Final freeze | 33 | Last merge to `main` before demo rehearsal; only P0 bug fixes after this point |
