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

# Task TSK-W4-02 — INIT-HF-001

## built

This task fixed the 5-minute pay hold message, kitchen sign-in, and loaded-screen flashes for REQ-21, REQ-23, REQ-25, REQ-27, and REQ-59.

## cases

The real-clock pay test waits 5 minutes and asserts MSG-06. Unit tests cover the kitchen queue and the delivery and admin screen cache. The end-to-end script covers kitchen sign-in through the queue.

## deviations

none

## manifest

```json
{
  "task": "TSK-W4-02",
  "wave": 4,
  "flow": "feature",
  "branch": "initiative/INIT-HF-001-TSK-W4-02",
  "base": "feature/INIT-HF-001",
  "cases": []
}
```
