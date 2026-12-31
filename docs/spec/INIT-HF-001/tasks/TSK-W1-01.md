---
contract-version: 3
skill: build-task
skill-version: 3.0.0-rc.9.2
kind: initiative
repo: nirman-box/healthy-foods
role: software-engineer
lane: build
act: code
actor: cursor-agent
actor-type: agent
on-behalf-of: Cursor Agent
contributors: none
model: grok-4.7
---

# Task TSK-W1-01 — INIT-HF-001

## built

This task built the sign-in, sign-up, and plan screens. A subscriber can sign in, start a plan, pause it, and save a diet profile. A failed sign-in stays on the sign-in screen.

## cases

Each covering case has a test in `tests/unit/plan-tsk-w1-01.test.tsx`. The tests failed before the screens existed.

## deviations

Task-scope: add the sign-up and plan screens and the BFF routes they call. Files: `app/(auth)/signup/page.tsx`, `app/plan/page.tsx`, `app/api/auth/login/route.ts`, `app/api/auth/signup/route.ts`, `app/api/plans/route.ts`, `app/api/plans/pause/route.ts`, `app/api/plans/diet/route.ts`, `app/api/plans/skip/route.ts`, `lib/healthy-foods-api.ts`.

## manifest

```json
{
  "task": "TSK-W1-01",
  "wave": 1,
  "flow": "feature",
  "branch": "initiative/INIT-HF-001-TSK-W1-01",
  "base": "feature/INIT-HF-001",
  "cases": [
    { "case": "TCS-001", "test": "tests/unit/plan-tsk-w1-01.test.tsx::test_tcs_001_start_plan" },
    { "case": "TCS-002", "test": "tests/unit/plan-tsk-w1-01.test.tsx::test_tcs_002_pause_plan" },
    { "case": "TCS-013", "test": "tests/unit/plan-tsk-w1-01.test.tsx::test_tcs_013_plan_wait" },
    {
      "case": "TCS-017",
      "test": "tests/unit/plan-tsk-w1-01.test.tsx::test_tcs_017_plan_change_refused"
    },
    {
      "case": "TCS-018",
      "test": "tests/unit/plan-tsk-w1-01.test.tsx::test_tcs_018_plan_save_failed"
    },
    {
      "case": "TCS-034",
      "test": "tests/unit/plan-tsk-w1-01.test.tsx::test_tcs_034_signup_and_signin"
    },
    { "case": "TCS-043", "test": "tests/unit/plan-tsk-w1-01.test.tsx::test_tcs_043_skip_week" },
    { "case": "TCS-044", "test": "tests/unit/plan-tsk-w1-01.test.tsx::test_tcs_044_diet_profile" },
    {
      "case": "TCS-045",
      "test": "tests/unit/plan-tsk-w1-01.test.tsx::test_tcs_045_diet_saved_pause_failed"
    },
    { "case": "TCS-046", "test": "tests/unit/plan-tsk-w1-01.test.tsx::test_tcs_046_failed_signin" }
  ],
  "files": [
    "app/(auth)/login/page.tsx",
    "app/(auth)/signup/page.tsx",
    "app/plan/page.tsx",
    "app/api/auth/login/route.ts",
    "app/api/auth/signup/route.ts",
    "app/api/plans/route.ts",
    "app/api/plans/pause/route.ts",
    "app/api/plans/diet/route.ts",
    "app/api/plans/skip/route.ts",
    "lib/healthy-foods-api.ts",
    "tests/unit/plan-tsk-w1-01.test.tsx"
  ],
  "commits": ["775aadbfedf48d828d7e8d6f0397e8406556c273"],
  "deviations": [
    {
      "q": "Q1",
      "kind": "task-scope",
      "decision": "add the sign-up and plan screens and the BFF routes they call",
      "answered_by": "owner",
      "files": [
        "app/(auth)/signup/page.tsx",
        "app/plan/page.tsx",
        "app/api/auth/login/route.ts",
        "app/api/auth/signup/route.ts",
        "app/api/plans/route.ts",
        "app/api/plans/pause/route.ts",
        "app/api/plans/diet/route.ts",
        "app/api/plans/skip/route.ts",
        "lib/healthy-foods-api.ts"
      ]
    }
  ],
  "read": [
    "docs/spec/INIT-HF-001/manifest.yaml",
    "docs/spec/INIT-HF-001/test-cases.md",
    "app/(auth)/login/page.tsx"
  ],
  "handoff": {
    "stage": "build-task",
    "outcome": "pass",
    "forge": {
      "title": "TSK-W1-01 plan screens: INIT-HF-001",
      "head_ref": "initiative/INIT-HF-001-TSK-W1-01",
      "base_ref": "feature/INIT-HF-001",
      "body-from": "docs/spec/INIT-HF-001/tasks/TSK-W1-01.md",
      "includable": [
        "docs/spec/INIT-HF-001/tasks/TSK-W1-01.md",
        "app/(auth)/login/page.tsx",
        "app/(auth)/signup/page.tsx",
        "app/plan/page.tsx",
        "tests/unit/plan-tsk-w1-01.test.tsx"
      ]
    }
  },
  "sources": [
    {
      "artifact": "work-manifest",
      "repo": "nirman-box/healthy-foods",
      "path": "docs/spec/INIT-HF-001/manifest.yaml",
      "commit": "1a17243c5e9c3d240f8a85fe93496a54e891ed11",
      "status": "signed"
    },
    {
      "artifact": "test-cases",
      "repo": "nirman-box/healthy-foods",
      "path": "docs/spec/INIT-HF-001/test-cases.md",
      "commit": "1a17243c5e9c3d240f8a85fe93496a54e891ed11",
      "status": "signed"
    },
    {
      "artifact": "contract",
      "repo": "nirman-box/healthy-foods-api",
      "path": "contracts/INIT-HF-001-CTR-01/v1/contract.md",
      "commit": "f30d0cef565de3d901950a96e891821c683925e4",
      "status": "signed"
    },
    {
      "artifact": "contract",
      "repo": "nirman-box/healthy-foods-api",
      "path": "contracts/INIT-HF-001-CTR-02/v1/contract.md",
      "commit": "f30d0cef565de3d901950a96e891821c683925e4",
      "status": "signed"
    }
  ],
  "callouts": []
}
```
