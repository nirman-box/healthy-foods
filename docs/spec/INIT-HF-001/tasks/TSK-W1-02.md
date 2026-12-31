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

# Task TSK-W1-02 — INIT-HF-001

## built

This task built the meal screen for booking, cancel, ready, deliver, drop-off, and the empty and refused states.

## cases

Each covering case has a test in `tests/unit/meals-tsk-w1-02.test.tsx`. The tests failed before the screen existed.

## deviations

Task-scope: add the meal BFF routes the screen calls. Files: `app/api/meals/route.ts`, `app/api/meals/[mealId]/[action]/route.ts`, `app/api/drop-off/route.ts`.

## manifest

```json
{
  "task": "TSK-W1-02",
  "wave": 1,
  "flow": "feature",
  "branch": "initiative/INIT-HF-001-TSK-W1-02",
  "base": "feature/INIT-HF-001",
  "cases": [
    {
      "case": "TCS-003",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_003_book_meal"
    },
    {
      "case": "TCS-004",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_004_cancel_meal"
    },
    {
      "case": "TCS-005",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_005_cancel_closed"
    },
    {
      "case": "TCS-008",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_008_mark_ready"
    },
    {
      "case": "TCS-009",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_009_mark_delivered"
    },
    {
      "case": "TCS-010",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_010_missed_meal"
    },
    {
      "case": "TCS-014",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_014_no_booked_meal"
    },
    {
      "case": "TCS-015",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_015_no_ready_meal"
    },
    {
      "case": "TCS-019",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_019_failed_book"
    },
    {
      "case": "TCS-020",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_020_book_wait"
    },
    {
      "case": "TCS-022",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_022_failed_ready"
    },
    {
      "case": "TCS-023",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_023_ready_wait"
    },
    {
      "case": "TCS-024",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_024_failed_deliver"
    },
    {
      "case": "TCS-025",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_025_deliver_wait"
    },
    {
      "case": "TCS-028",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_028_book_refused"
    },
    {
      "case": "TCS-030",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_030_ready_refused"
    },
    {
      "case": "TCS-031",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_031_deliver_refused"
    },
    {
      "case": "TCS-033",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_033_kitchen_cancel"
    },
    {
      "case": "TCS-035",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_035_kitchen_screen"
    },
    {
      "case": "TCS-037",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_037_drop_off"
    },
    {
      "case": "TCS-038",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_038_meal_and_slot"
    },
    {
      "case": "TCS-039",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_039_lifecycle"
    },
    {
      "case": "TCS-047",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_047_count_pending"
    },
    {
      "case": "TCS-049",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_049_delivery_held"
    },
    {
      "case": "TCS-050",
      "test": "tests/unit/meals-tsk-w1-02.test.tsx::test_tcs_050_handover_unrecorded"
    }
  ],
  "files": [
    "app/meals/page.tsx",
    "app/api/meals/route.ts",
    "app/api/meals/[mealId]/[action]/route.ts",
    "app/api/drop-off/route.ts",
    "tests/unit/meals-tsk-w1-02.test.tsx"
  ],
  "commits": [
    "aa67d3972c587df6b6e88f635f344992dbdd8661"
  ],
  "deviations": [
    {
      "q": "Q1",
      "kind": "task-scope",
      "decision": "add the meal BFF routes the screen calls",
      "answered_by": "owner",
      "files": [
        "app/api/meals/route.ts",
        "app/api/meals/[mealId]/[action]/route.ts",
        "app/api/drop-off/route.ts"
      ]
    }
  ],
  "read": [
    "docs/spec/INIT-HF-001/manifest.yaml",
    "docs/spec/INIT-HF-001/test-cases.md",
    "app/api/healthy-foods-api/status/route.ts"
  ],
  "handoff": {
    "stage": "build-task",
    "outcome": "pass",
    "forge": {
      "title": "TSK-W1-02 meal screens: INIT-HF-001",
      "head_ref": "initiative/INIT-HF-001-TSK-W1-02",
      "base_ref": "feature/INIT-HF-001",
      "body-from": "docs/spec/INIT-HF-001/tasks/TSK-W1-02.md",
      "includable": [
        "docs/spec/INIT-HF-001/tasks/TSK-W1-02.md",
        "app/meals/page.tsx",
        "tests/unit/meals-tsk-w1-02.test.tsx"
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
