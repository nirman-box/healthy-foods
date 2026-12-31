---
contract-version: 3
skill: write-solution
skill-version: 3.0.0-rc.9.2
kind: initiative
repo: nirman-box/healthy-foods-design
role: tech-lead
lane: solution
act: author
actor: cursor-agent
actor-type: agent
on-behalf-of: Cursor Agent
contributors: none
model: grok-4.7
---

# Solution — INIT-HF-001

## summary

healthy-foods-api records the repeating plan, payment result, and meal booking states. healthy-foods shows those states to the subscriber, kitchen, delivery person, and admin. Contract CTR-01 takes payment through Razorpay and leaves the plan unpaid when pay fails. Contract CTR-02 records booked, ready, cancelled, and delivered, and records are not deleted. Requirement REQ-01 through requirement REQ-58 land in those two repos: the API holds the records, and the screens show them.

## context

- healthy-foods-api provides interface healthy-foods-api. It holds accounts, plans, payments tagged to users, meals, and the meal booking record.
- healthy-foods consumes interface healthy-foods-api through its BFF routes and shows the screens.
- Razorpay is the payment gateway for contract CTR-01. It is not a programme repo.

## contracts

Contract CTR-01 v1 (interface healthy-foods-api, provider healthy-foods-api, consumer healthy-foods): an extension. The API adds payment accepted or failed for the repeating plan. Razorpay takes the payment. Payment details stay in the application. A failed pay leaves the plan unpaid. Rollout, from question Q1: healthy-foods-api publishes the payment operations first; healthy-foods builds the pay screen against those operations; Razorpay stays the gateway.

Contract CTR-02 v1 (interface healthy-foods-api, provider healthy-foods-api, consumer healthy-foods): an extension. The API adds one row per booked meal and its state: booked, ready, cancelled, delivered. Records are not deleted. Rollout, from question Q2: healthy-foods-api publishes the booking operations first; healthy-foods builds kitchen, delivery, subscriber, and admin screens against those operations.

## decisions

Decision SLD-01: where payment acceptance is recorded. Drivers: requirement REQ-06, requirement REQ-07, contract CTR-01. Options: the API records acceptance after Razorpay returns; the browser calls Razorpay and tells the API later. Chosen: the API records acceptance after Razorpay returns. Consequences: a failed pay leaves the plan unpaid, and the screens never show raw payment details.

Decision SLD-02: where the meal booking record lives. Drivers: requirement REQ-12, contract CTR-02. Options: healthy-foods-api owns the record; healthy-foods keeps its own copy. Chosen: healthy-foods-api owns the record. Consequences: kitchen, delivery, subscriber, and admin read the same states, and records are not deleted.

## order

healthy-foods-api first, then healthy-foods. The screens build against the published operations. Both contracts can be specified together; the screens start after the API operations exist.

## callouts

None.

## manifest

```json
{
  "item": "INIT-HF-001",
  "sources": [
    {"artifact": "prd", "repo": "nirman-box/healthy-foods-meta", "path": "docs/prd/INIT-HF-001.md", "commit": "654e750b4f647ac1db49db26d15a1378a28f16ec", "status": "signed"},
    {"artifact": "impact", "repo": "nirman-box/healthy-foods-design", "path": "docs/impact/INIT-HF-001.md", "commit": "3d60322a4122c182a6d53a06c599f0e701b80d0c", "status": "unsigned"}
  ],
  "callouts": [],
  "read": [
    "../healthy-foods-meta/docs/prd/INIT-HF-001.md",
    "docs/impact/INIT-HF-001.md",
    "docs/solution/INIT-HF-001-questions.md",
    "../healthy-foods-api/src/app.py",
    "../healthy-foods/app/api/healthy-foods-api/status/route.ts"
  ],
  "code_access": ["workspace"],
  "contracts": [
    {"id": "CTR-01", "api": "healthy-foods-api", "type": "api", "provider": "healthy-foods-api", "consumers": ["healthy-foods"], "version": 1, "breaking": false, "compatibility": "extension", "rollout": "healthy-foods-api publishes the payment operations first; healthy-foods builds the pay screen against those operations; Razorpay stays the gateway", "asked": {"rollout": "Q1"}},
    {"id": "CTR-02", "api": "healthy-foods-api", "type": "api", "provider": "healthy-foods-api", "consumers": ["healthy-foods"], "version": 1, "breaking": false, "compatibility": "extension", "rollout": "healthy-foods-api publishes the booking operations first; healthy-foods builds kitchen, delivery, subscriber, and admin screens against those operations", "asked": {"rollout": "Q2"}}
  ],
  "decisions": [
    {"id": "SLD-01", "question": "Where is payment acceptance recorded?", "drivers": ["REQ-06: a subscriber pays for the plan and sees payment accepted", "REQ-07: a failed pay leaves the plan unpaid"], "options": [{"name": "api", "pros": "the plan stays unpaid until the API records acceptance", "cons": "the pay screen waits for the API operations"}, {"name": "browser", "pros": "the screen can start alone", "cons": "payment details can leave the application"}], "chosen": "api", "consequences": "a failed pay leaves the plan unpaid and raw payment details are never shown"},
    {"id": "SLD-02", "question": "Where does the meal booking record live?", "drivers": ["REQ-12: the meal booking record holds booked, cancelled, and delivered counts"], "options": [{"name": "api", "pros": "every screen reads the same record", "cons": "the screens wait for the API operations"}, {"name": "web-copy", "pros": "screens can start alone", "cons": "two records can disagree"}], "chosen": "api", "consequences": "kitchen, delivery, subscriber, and admin read the same states and records are not deleted"}
  ],
  "order": ["healthy-foods-api", "healthy-foods"],
  "data": [
    {"entity": "meal-booking", "owner": "healthy-foods-api"},
    {"entity": "plan", "owner": "healthy-foods-api"}
  ],
  "environment": ["Razorpay gateway credentials for healthy-foods-api"],
  "spikes": [],
  "promote": {"q": "Q3", "chosen_n": 1, "why": "Promote candidate 1. healthy-foods-api owns payment acceptance and the meal booking record; healthy-foods shows the screens."},
  "review": {"cycle": 1, "status": "resolved", "entries": [{"q": "Q1", "from": "review solution-gaps confirm", "answer": "Confirm the promoted solution with no change."}], "comments": ["The gap sweep found nothing. The owner confirms the review."]},
  "folded": ["Q1"],
  "handoff": {
    "stage": "write-solution",
    "outcome": "folded",
    "forge": {
      "title": "solution: INIT-HF-001",
      "body-from": "docs/solution/INIT-HF-001.md",
      "comment-from": "docs/solution/INIT-HF-001-review.md",
      "includable": ["docs/impact/", "docs/solution/"]
    }
  }
}
```
