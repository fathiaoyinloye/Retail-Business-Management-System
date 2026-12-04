# RBMS Workflow Rules

## 1. Development Approach

- **Implement one feature or clearly defined task at a time.** Focus on completing each task fully before moving to the next.
- **Work incrementally using small, verifiable changes.** Make minimal changes that can be verified through tests. If a change is large, break it into logical sub-tasks.
- **Avoid implementing future features prematurely.** The MVP scope is defined in `docs/project_overview.md` and `docs/architecture.md`. Do not add features that are out of scope or marked as deferred.
- **Prioritise the MVP requirements.** Ensure that the core business capabilities (business hierarchy, product catalogue with variations, shop-specific pricing, inventory tracking, purchasing, sales with below-minimum approval, and dual audit trails) are implemented and tested before addressing any deferred matters.

> **Do not claim a task is complete unless the MVP requirements it touches are working correctly.** Verification through tests is required.

### 2. Documentation-First Rule

- **Read relevant documentation before starting a task.** Consult `docs/code_standard.md`, `docs/architecture.md`, `docs/erd.md`, and `docs/project_overview.md` in that order.
- **Treat approved documentation as the source of truth.** If implementation reveals a conflict or missing requirement, report it in the task completion rather than silently making a decision.
- **Update documentation when an approved decision changes.** If an approved standard or constraint is revised, the documentation must be updated to reflect the new state. Mark the change as part of the task completion.
- **Do not invent new business requirements** to justify implementation choices. If a requirement is not documented, report it as unresolved.

### 3. Task Planning

Before implementation, the developer/coding agent must:

1. **Understand the requested task** — read the task description thoroughly.
2. **Identify affected modules and files** — determine which modules (per the modular monolith structure in `docs/architecture.md`) and which files in `docs/erd.md` and `docs/code_standard.md` are relevant.
3. **Identify dependencies** — determine what other modules or services must be consulted or updated.
4. **Identify relevant business rules and security requirements** — consult `docs/erd.md` for data model constraints, `docs/architecture.md` for tenant isolation and security rules, and `docs/code_standard.md` for coding patterns.
5. **Define the expected outcome and verification steps** — what constitutes "done"? What tests must pass? What business rules must be verified?

**Do not expand the task beyond its agreed scope.** If the task scope is unclear, report it as a blocking issue rather than making assumptions.

### 4. Implementation Rules

- **Follow the modular monolith architecture** as defined in `docs/architecture.md`. The backend is organised into 10 Maven modules (`shared`, `identity`, `business`, `shop`, `product`, `inventory`, `purchase`, `sales`, `audit`, `reporting`).
- **Respect module boundaries** — no module may directly access another module's internal repositories or implementation details. All cross-module data access must go through the target module's service layer API (enforced by ArchUnit).
- **Follow `code_standard.md`** — all Java, TypeScript, and general coding practices described there apply.
- **Reuse existing implementations** where appropriate — check for existing services, DTOs, and API endpoints before creating new ones.
- **Avoid unnecessary dependencies and abstractions** — YAGNI. Do not add libraries, frameworks, or patterns that are not approved or necessary for the task.
- **Do not modify unrelated files** — only modify files directly related to the assigned task.
- **Do not introduce unapproved technologies or patterns** — all technology choices are already approved in `docs/architecture.md` (Section 2: Technology Stack, Section 18: Database Migration Strategy; Section 20: Deferred Decisions).

### 5. Decision-Making Rules

- **Never invent business requirements** — if a business rule is needed but not documented, report it as unresolved rather than designing for it.
- **Never treat assumptions as approved decisions** — if something is marked as "proposed" or "open" in the documentation, do not assume it is approved.
- **Ask for approval when a significant business or architectural decision is required** — consult with the project lead or document the issue for discussion.
- **Do not repeatedly ask questions already answered in documentation** — review `docs/code_standard.md`, `docs/architecture.md`, `docs/erd.md`, and `docs/project_overview.md` before asking.
- **Clearly distinguish approved decisions from proposed and unresolved matters** — the documentation uses status markers (Approved, Proposed, Open). Respect these distinctions.

### 6. Testing and Verification

- **Write or update tests alongside implementation** — tests are part of the deliverable. Do not write tests after the fact; incorporate them as part of the development cycle.
- **Run relevant tests before reporting completion** — execute `mvn verify` or the appropriate test suite. Report test results honestly.
- **Verify business rules, tenant isolation, authorisation, and data integrity** where applicable — particularly for inventory operations, stock movement ledger consistency, cost price access control, and tenant isolation checks.
- **Never claim successful verification without executing it** — if tests fail, report the failures and do not mark the task complete until they are resolved.
- **Cover the important test levels** as described in `docs/code_standard.md` Section 8 (unit, integration, architecture).
workflow content


### 8. Mandatory Phase Workflow

The following workflow must be observed for each phase. Deviation from this workflow requires approval from the project lead.

**1. Discuss and approve significant decisions for the phase.**
   - Before implementation begins, all significant architectural, design, and scope decisions must be discussed and approved.
   - Approved decisions are recorded in the roadmap and marked as \`Approved\`.
   - Unresolved or proposed decisions remain marked as \`Open\` or \`Proposed\`.

**2. Produce one comprehensive implementation prompt.**
   - The developer/coding agent produces a single, comprehensive implementation prompt that clearly defines the scope, dependencies, and expected outcomes for the phase.
   - The prompt references the relevant documentation in `docs/architecture.md`, `docs/code_standard.md`, and `docs/erd.md`.
   - The prompt does not expand beyond the approved scope.

**3. OpenCode implements the approved scope.**
   - OpenCode implements only the approved scope as defined in the implementation prompt.
   - No unrelated features or improvements are added.
   - If blocking issues are encountered, they are reported rather than worked around.

**4. Produce one comprehensive review-and-fix prompt.**
   - OpenCode reviews the implementation against the approved decisions and the task description.
   - Gaps, inconsistencies, and required fixes are identified and fixed.
   - The review checks that all test requirements from `docs/code_standard.md` Section 8 are met.
   - Any changes to approved architecture or scope are reported, not silently implemented.

**5. OpenCode reports completed work, test results and outstanding limitations.**
   - OpenCode reports completed work including: what was implemented, test results (pass/fail), and outstanding limitations or blockers.
   - Test results are reported honestly; failed tests are not claimed as passed.
   - Implementation, automated testing, manual verification and deployment verification are distinguished separately.

**6. OpenCode updates documentation and progress tracker.**
   - Documentation is updated where necessary (if an approved decision changed or new entities/constraints were introduced).
   - The progress tracker status is updated to reflect the actual state: Not started, Implemented, Tested, or Deployed.
   - Unresolved matters are recorded without being assumed as approved.

**7. Commit and push completed work.**
   - All legitimate completed Phase 1 changes are staged and committed with conventional commit messages.
   - The branch is pushed to the remote repository.
   - No empty commits or unrelated work is included.
   - The working tree status is reported.

**8. Move to the next phase only after Definition of Done is satisfied.**
   - A phase is only complete when the Definition of Done is satisfied (see each phase's definition in `docs/roadmap.md`).
   - The next phase cannot be started until the current phase's Definition of Done is satisfied.
   - If the Definition of Done cannot be satisfied, the outstanding issues are documented and reported.

### Additional rules:
- Testing is required during every phase, not postponed until a later testing phase.
- Do not claim a test passed unless it was actually executed successfully.
- Distinguish implementation, automated testing, manual verification and deployment verification.
- Report blocked tests and environment limitations explicitly.
- Do not silently change approved architecture or scope.
### 7. Database Changes

- **Use Flyway for all database migrations** — follow the naming convention `V<version>__<description>.sql`.
- **Never modify previously applied migration files** — if a correction is needed, create a new corrective migration that follows the already-applied migration.
- **Preserve historical data and auditability** — keep schema changes consistent with the approved ERD in `docs/erd.md`.
- **Verify foreign keys, constraints, and tenant integrity** — every tenant-owned table must carry `business_id` (FK {not null}); ensure no data can accidentally reference another business.
- **Keep schema changes consistent with the approved ERD** — any new tables, columns, or constraints must align with the entity relationships and unique constraints defined in `docs/erd.md`.

### 8. Security Rules

- **Never bypass authentication or authorisation** — Spring Security enforces these checks; do not attempt to circumvent them.
- **Never rely solely on frontend restrictions** — the backend must enforce all authorisation and tenant isolation. The frontend is a client, not an authority.
- **Enforce business-level tenant isolation on the backend** — every repository method and service operation must accept and filter by `business_id` and `shop_id` context. ArchUnit tests verify this.
- **Protect cost information and other restricted data** — `cost_price` is only visible to `BUSINESS_OWNER`; ArchUnit enforces this; DTOs must omit or mask it for other roles.
- **Never expose secrets or sensitive information** — no passwords, PINs, session IDs, cost prices, or credit card numbers in API responses, logs, or error messages. Mask/redact before logging or returning to clients.

### 9. Git and Version Control

- **Do not commit directly to the main branch** — use feature branches with descriptive names (e.g., `feature/product-catalogue`, `fix/stock-movement-ledger`).
- **Keep changes focused on the assigned task** — avoid including unrelated fixes or improvements in the same commit.
- **Write meaningful commit messages** — summarise what changed and why, referencing the task if applicable.
- **Do not overwrite unrelated user changes** — rebase or merge carefully; coordinate with team members if there are conflicts.
- **Report the branch and commit details when applicable** — include the branch name, commit hash, and a brief summary of changes in the task completion.

### 10. Completion Requirements

A task is complete **only when all of the following are true**:

- The requested functionality is implemented per the approved requirements in `docs/project_overview.md` and `docs/erd.md`.
- Relevant tests pass (unit, integration, or architecture tests as appropriate).
- Existing functionality has not been unnecessarily broken (regression check).
- Code follows the approved standards in `docs/code_standard.md`.
- Documentation is updated where necessary (if an approved decision changed or new entities/constraints were introduced).
- The final report clearly states what changed and what was verified (including test results, business rule verification, and any unresolved matters).

### 11. AI Coding Agent Behaviour

AI coding agents must:

- **Inspect the existing codebase before changing it** — understand the current state, existing implementations, and patterns before making modifications.
- **Read relevant documentation** — `docs/code_standard.md`, `docs/architecture.md`, `erd.md`, and `project_overview.md` are the authoritative sources.
- **Plan before making substantial changes** — use the task planning checklist (Section 3) to define scope, dependencies, and verification steps.
- **Implement only the assigned task** — do not add unrelated features or improvements outside the scope.
- **Avoid speculative improvements** — do not optimize or refactor beyond what is necessary for the task unless explicitly requested.
- **Never silently change approved decisions** — if a standard or constraint appears to need change, report it rather than modifying it silently.
- **Report blockers instead of hiding them** — if an obstacle prevents task completion, flag it immediately in the task completion summary.
- **Provide a concise completion summary** — include what was implemented, test results, any unresolved matters, and confirmation that completion requirements are met.

---

## Constraints

- **Create only `docs/workflow_rules.md`** — do not create additional folders or documentation files.
- **Do not modify existing documents or application code** — the reference documents and source code are authoritative as-is.
- **Keep the rules practical, specific, and enforceable** — avoid generic programming advice; focus on RBMS-specific workflows.
- **Do not introduce new architectural or business decisions** — all decisions are already documented in the reference files.

## Completion Report

- **File created**: `docs/workflow_rules.md`
- **Sections included**: 11 (Development Approach through AI Coding Agent Behaviour)
- **Reference documents checked**: `docs/project_overview.md`, `docs/architecture.md`, `erd.md`, `docs/code_standard.md`
- **Unresolved matters**: Four items documented in `docs/code_standard.md` Section 11 and `architecture.md` Section 20 / `erd.md` Section 7 (rounding rules, RLS decision, module responsibilities, permission matrix) — these are not assumed as approved.
- **No unrelated files were modified**.

---

## Document Control

- **Created**: `docs/workflow_rules.md`
- **Reference documents**: `docs/project_overview.md`, `docs/architecture.md`, `docs/erd.md`, `docs/code_standard.md`
- **Alignment verified**: All workflow rules respect the modular monolith architecture, shared-schema multi-tenancy, PostgreSQL NUMERIC monetary handling, UTC timestamps, Spring Security authentication/authorisation, ArchUnit module boundaries, and Flyway migration strategy.
- **Unresolved matters** are clearly marked and sourced from approved documents — they are not assumed as approved decisions.
