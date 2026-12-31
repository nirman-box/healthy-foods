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

# Task TSK-W1-04 — INIT-HF-001

## built

This task built the admin screen for orders, counts, meals, payments, the cancel timeline, and sliced metrics.

## cases

Each covering case has a test in `tests/unit/admin-tsk-w1-04.test.tsx`. The tests failed before the screen existed.

## deviations

Task-scope: add the admin BFF route the screen calls. Files: `app/api/admin/[...path]/route.ts`.

## manifest

```json
{
  "task": "TSK-W1-04",
  "wave": 1,
  "flow": "feature",
  "branch": "initiative/INIT-HF-001-TSK-W1-04",
  "base": "feature/INIT-HF-001",
  "cases": [
    {
      "case": "TCS-011",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_011_admin_orders"
    },
    {
      "case": "TCS-012",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_012_counts_keep_records"
    },
    {
      "case": "TCS-016",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_016_no_orders"
    },
    {
      "case": "TCS-026",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_026_failed_admin_read"
    },
    {
      "case": "TCS-027",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_027_admin_wait"
    },
    {
      "case": "TCS-032",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_032_orders_refused"
    },
    {
      "case": "TCS-036",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_036_admin_screen"
    },
    {
      "case": "TCS-040",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_040_cancel_timeline"
    },
    {
      "case": "TCS-041",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_041_payments_tagged"
    },
    {
      "case": "TCS-042",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_042_sliced_metrics"
    },
    {
      "case": "TCS-051",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_051_missing_counts"
    },
    {
      "case": "TCS-052",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_052_create_meal"
    },
    {
      "case": "TCS-053",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_053_remove_meal"
    },
    {
      "case": "TCS-054",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_054_transfer_message"
    },
    {
      "case": "TCS-055",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_055_create_refused"
    },
    {
      "case": "TCS-056",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_056_no_meals"
    },
    {
      "case": "TCS-057",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_057_failed_create"
    },
    {
      "case": "TCS-058",
      "test": "tests/unit/admin-tsk-w1-04.test.tsx::test_tcs_058_create_wait"
    }
  ],
  "files": [
    "app/admin/page.tsx",
    "app/api/admin/[...path]/route.ts",
    "tests/unit/admin-tsk-w1-04.test.tsx"
  ],
  "commits": [
    "5b039dc18bf7e094c913ff8e3cdfb8d51c3f9404"
  ],
  "deviations": [
    {
      "q": "Q1",
      "kind": "task-scope",
      "decision": "add the admin BFF route the screen calls",
      "answered_by": "owner",
      "files": [
        "app/api/admin/[...path]/route.ts"
      ]
    }
  ],
  "read": [
    "docs/spec/INIT-HF-001/manifest.yaml",
    "docs/spec/INIT-HF-001/test-cases.md",
    "app/(dashboard)/page.tsx"
  ],
  "handoff": {
    "stage": "build-task",
    "outcome": "pass",
    "forge": {
      "title": "TSK-W1-04 admin screens: INIT-HF-001",
      "head_ref": "initiative/INIT-HF-001-TSK-W1-04",
      "base_ref": "feature/INIT-HF-001",
      "body-from": "docs/spec/INIT-HF-001/tasks/TSK-W1-04.md",
      "includable": [
        "docs/spec/INIT-HF-001/tasks/TSK-W1-04.md",
        "app/admin/page.tsx",
        "tests/unit/admin-tsk-w1-04.test.tsx"
      ]
    }
  },
  "sources": [
    {
      "artifact": "work-manifest",
      "repo": "nirman-box/healthy-foods",
      "path": "docs/spec/INIT-HF-001/manifest.yaml",
      "commit": "7fbc25b262a2c23d700208d21f047a7b17332b36",
      "status": "signed"
    },
    {
      "artifact": "test-cases",
      "repo": "nirman-box/healthy-foods",
      "path": "docs/spec/INIT-HF-001/test-cases.md",
      "commit": "f934309e1af3eb40f836b98c3f781d5a9c085208",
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
