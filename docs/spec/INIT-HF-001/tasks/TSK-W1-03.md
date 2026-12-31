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

# Task TSK-W1-03 — INIT-HF-001

## built

This task built the pay screen. A successful pay shows accepted. A failed pay leaves the plan unpaid and shows the payment-failed message.

## cases

Each covering case has a test in `tests/unit/pay-tsk-w1-03.test.tsx`. The tests failed before the screen existed.

## deviations

Task-scope: add the pay BFF route the screen calls. Files: `app/api/pay/route.ts`.

## manifest

```json
{
  "task": "TSK-W1-03",
  "wave": 1,
  "flow": "feature",
  "branch": "initiative/INIT-HF-001-TSK-W1-03",
  "base": "feature/INIT-HF-001",
  "cases": [
    {
      "case": "TCS-006",
      "test": "tests/unit/pay-tsk-w1-03.test.tsx::test_tcs_006_pay_accepted"
    },
    {
      "case": "TCS-007",
      "test": "tests/unit/pay-tsk-w1-03.test.tsx::test_tcs_007_pay_failed"
    },
    {
      "case": "TCS-021",
      "test": "tests/unit/pay-tsk-w1-03.test.tsx::test_tcs_021_pay_wait"
    },
    {
      "case": "TCS-029",
      "test": "tests/unit/pay-tsk-w1-03.test.tsx::test_tcs_029_pay_refused"
    },
    {
      "case": "TCS-048",
      "test": "tests/unit/pay-tsk-w1-03.test.tsx::test_tcs_048_pay_mismatch"
    }
  ],
  "files": [
    "app/pay/page.tsx",
    "app/api/pay/route.ts",
    "tests/unit/pay-tsk-w1-03.test.tsx"
  ],
  "commits": ["a1e50cf42845c26543932bccaca27c8a59ee6c21"],
  "deviations": [
    {
      "q": "Q1",
      "kind": "task-scope",
      "decision": "add the pay BFF route the screen calls",
      "answered_by": "owner",
      "files": ["app/api/pay/route.ts"]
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
      "title": "TSK-W1-03 pay screen: INIT-HF-001",
      "head_ref": "initiative/INIT-HF-001-TSK-W1-03",
      "base_ref": "feature/INIT-HF-001",
      "body-from": "docs/spec/INIT-HF-001/tasks/TSK-W1-03.md",
      "includable": [
        "docs/spec/INIT-HF-001/tasks/TSK-W1-03.md",
        "app/pay/page.tsx",
        "tests/unit/pay-tsk-w1-03.test.tsx"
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
