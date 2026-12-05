# Storytelling-Driven Design (StoryDD)

StoryDD is a method for specifying the behaviour of a user-interface flow as a verifiable contract. The flow is modelled as a sequence of scenes, each scene as a state machine, and the resulting contract (SceneSpec) is statically validated, compiled into derived artefacts and checked against the implemented interface.

Method version: 1.0 candidate · SceneSpec format: 0.2

The repository is written in Spanish; field names and code are in English. This page is a summary of [README.md](README.md).

## Scope

StoryDD covers the states a flow must resolve beyond the nominal path: waits, empty results, failures, permissions, partial results, cancellation and returning to an earlier point. For each one, the contract fixes what the user perceives, which actions are available and which state each action leads to.

Visual design, static content and business logic are out of scope: the contract names business rules as guards and actions but does not implement them.

## Components

| Component | Location | Purpose |
|---|---|---|
| Method | [METHOD.md](METHOD.md), [method/](method/) | Process, principles, patterns and quality gates. |
| SceneSpec 0.2 | [spec/specification.md](spec/specification.md), [spec/scenespec.schema.json](spec/scenespec.schema.json) | YAML contract format: scenes, typed states, events, guards, acceptance criteria and traceability. |
| Validator | [tools/scenespec/](tools/scenespec/) | JSON Schema plus 20 graph and coverage invariants (E001–E020) and 9 warnings (W101–W109). |
| Generators | [tools/scenespec/](tools/scenespec/) | XState v5 machine, Mermaid diagram, Gherkin scenarios, path plan and traceability matrix. |
| Conformance harness | [tools/conformance/](tools/conformance/), [spec/conformance-contract.md](spec/conformance-contract.md) | Runs the path plan against an interface in the browser and compares states, controls, messages and input fields with the contract. |
| Player | [tools/play.mjs](tools/play.mjs), [prototype/](prototype/) | Runs any SceneSpec as a minimal interface, with a simulator for system events. |
| Reference case | [examples/site-selection/](examples/site-selection/) | Contract, derived artefacts and interface for a five-scene flow. |

## Model

1. **Scenes.** The flow is split into scenes. A scene is a stretch in which the user resolves one question, not a screen: several scenes can share a surface.
2. **Typed states.** Each state declares a kind (`interactive`, `waiting`, `empty`, `partial`, `error`, `blocked`, `success`). The kind carries obligations: a wait needs a system response, a failure outcome and a user exit; an error needs a recovery backed by a transition.
3. **Contract.** Events, guards, transitions and acceptance criteria live in a single YAML document. The validator rejects unreachable states, dead-end states, requirements without a criterion and criteria that contradict the model.
4. **Derived artefacts and conformance.** The contract generates the state machine, the diagram, the acceptance scenarios and a path plan covering every transition. The harness runs that plan against the interface.

## Example

A waiting state whose cancel exit returns to the originating state:

```yaml
working:
  kind: waiting
  feedback: { message: En curso… }
  on:
    DONE:         { to: done }
    FAILED:       { to: failed }
    STOP_WAITING: { to: editing }
```

The validator reports warning `W108` (tool output is in Spanish): leaving the wait returns to the state that launches the operation again. The operation is not idempotent and the client does not know its outcome when the wait is abandoned, so repeating it may duplicate it. The template [templates/scenespec-starter.yaml](templates/scenespec-starter.yaml) resolves this with an `uncertain` state of kind `partial` and an explicit check before a retry is allowed.

## Reference case: site selection

[examples/site-selection/](examples/site-selection/) specifies and implements a site-selection flow for an agro-industrial plant, using synthetic data.

| Measure | Value |
|---|---|
| Scenes / states | 5 / 24 |
| Transitions | 49 |
| Requirements / acceptance criteria | 8 / 21 |
| Validation | 0 errors, 2 warnings (W103, W105) |
| Generated paths | 30, covering all 49 transitions |
| Conformance, generated interface | 30 of 30 paths |
| Conformance, hand-built interface | 30 of 30 paths |
| axe-core (WCAG 2.2 A/AA) | 0 violations in the audited states |

## Usage

Requires [Node.js](https://nodejs.org) 20 or later.

```bash
npm install
npx playwright install chromium     # interface tests only

npm run validate                    # validates the reference case and the template
npm run dev                         # prototype at http://localhost:5199
npm run play -- templates/scenespec-starter.yaml   # runs a contract from disk in the player

npm test                            # 61 contract tests
npm run e2e                         # 77 interface tests in Chromium
```

On your own contract:

```bash
node tools/scenespec/cli.mjs validate my-flow.scenespec.yaml
node tools/scenespec/cli.mjs diff before.scenespec.yaml after.scenespec.yaml --fail-on-relaxation
```

CLI commands: `validate`, `xstate`, `mermaid`, `gherkin`, `paths`, `trace`, `criteria`, `diff`, `rules`.

## Related work

StoryDD combines existing techniques: scenario-based design (Carroll; Rosson and Carroll), statecharts (Harel), behaviour-driven development and model-based testing. The state machine runs on [XState](https://stately.ai/docs/xstate). See [method/04-novelty-and-limits.md](method/04-novelty-and-limits.md) and [research/](research/).

The short name is StoryDD. It is unrelated to *Story Test-Driven Development* and *Story-Driven Development*.

## License

Code, schema, templates and examples: Apache-2.0 ([LICENSE](LICENSE)). Method and documentation: CC BY 4.0 ([LICENSE-docs](LICENSE-docs)). The per-file split is in [NOTICE](NOTICE). The licenses grant no rights over the names.
