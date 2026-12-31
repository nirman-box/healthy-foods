---
contract-version: "3"
skill: write-spec
skill-version: 3.0.0-rc.9.2
kind: initiative
repo: nirman-box/healthy-foods
role: tech-lead
lane: spec
act: author
actor: cursor-agent
actor-type: agent
model: grok-4.7
on-behalf-of: Cursor Agent
---

# Questions — INIT-HF-001

## Q1 — How healthy-foods calls contract CTR-01 · round 1, 1 of 3

- question: How does healthy-foods call contract CTR-01 version 1?
- scenario: Contract CTR-01 says the pay screen shows payment accepted or failed for requirement REQ-06. healthy-foods already calls the API through `app/api/healthy-foods-api/status/route.ts`. The spec cannot pick the call without the owner.
- example: spec-only: the pay screen calls a BFF route, and the BFF calls POST /api/v1/plans/{plan_id}/pay.
- recommendation: A — Requirement REQ-06 and product decision PDC-23 keep payment details in the application. The BFF already calls the API. B puts the pay call in the browser.
- rests-on: contract CTR-01 promises pay accepted or failed [observed: healthy-foods-api contracts/INIT-HF-001-CTR-01/v1/contract.md]; the BFF already calls the API [observed: app/api/healthy-foods-api/status/route.ts]
- options:

| option | text | pros | cons |
|---|---|---|---|
| **A** | spec-only: the pay screen calls a BFF route, and the BFF calls `POST /api/v1/plans/{plan_id}/pay` | payment details stay off the browser; the screen shows accepted or failed | the BFF route is new |
| **B** | spec-only: the browser calls the API pay route directly | one less hop | payment details can leave the application |

- raiser: tech-lead
- blocks: true
- kind: interface
- answer: A — spec-only: the pay screen calls a BFF route, and the BFF calls POST /api/v1/plans/{plan_id}/pay
- answered-by: owner
- round: 1
- applies-to: 1
- targets: ASM-01

## Q2 — How healthy-foods calls contract CTR-02 · round 1, 2 of 3

- question: How does healthy-foods call contract CTR-02 version 1?
- scenario: Contract CTR-02 says the meal screens show booked, ready, cancelled, and delivered for requirement REQ-12. healthy-foods already calls the API through `app/api/healthy-foods-api/status/route.ts`. The spec cannot pick the call without the owner.
- example: spec-only: the meal screens call BFF routes, and the BFF calls the signed meal routes.
- recommendation: A — Requirement REQ-12 needs every screen to read the same meal booking record. The BFF already calls the API. B splits the record.
- rests-on: contract CTR-02 promises booked, ready, cancelled, and delivered [observed: healthy-foods-api contracts/INIT-HF-001-CTR-02/v1/contract.md]; the BFF already calls the API [observed: app/api/healthy-foods-api/status/route.ts]
- options:

| option | text | pros | cons |
|---|---|---|---|
| **A** | spec-only: the meal screens call BFF routes, and the BFF calls the signed meal routes | every screen reads the same booking states | the BFF routes are new |
| **B** | spec-only: each screen keeps its own meal copy | screens can start alone | two copies can disagree on booked versus delivered |

- raiser: tech-lead
- blocks: true
- kind: interface
- answer: A — spec-only: the meal screens call BFF routes, and the BFF calls the signed meal routes
- answered-by: owner
- round: 1
- applies-to: 1
- targets: ASM-01

## Q3 — Where healthy-foods keeps screen session state · round 1, 3 of 3

- question: Where does healthy-foods keep the signed-in session while the screens call the API?
- scenario: Requirement REQ-34 says a subscriber signs in and sees they are signed in. healthy-foods already has a login page and a session token read in `app/api/healthy-foods-api/status/route.ts`. The spec cannot pick the session store without the owner.
- example: spec-only: keep the existing session token and send it on every BFF call.
- recommendation: A — Requirement REQ-34 needs the actor to see they are signed in. The status route already reads the session token. B cannot refuse another actor.
- rests-on: the status route reads the session token [observed: app/api/healthy-foods-api/status/route.ts]; requirement REQ-34 needs sign-in [observed: docs/prd/INIT-HF-001.md]
- options:

| option | text | pros | cons |
|---|---|---|---|
| **A** | spec-only: keep the existing session token and send it on every BFF call | sign-in already works this way | the new screens must use the same session |
| **B** | spec-only: keep meal state only in the browser and skip the session on meal calls | fewer checks | requirement REQ-34 and the unauthorized paths cannot refuse another actor |

- raiser: tech-lead
- blocks: true
- kind: data-model
- answer: A — spec-only: keep the existing session token and send it on every BFF call
- answered-by: owner
- round: 1
- applies-to: 1
- targets: ASM-01
