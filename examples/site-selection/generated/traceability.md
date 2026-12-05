# Trazabilidad — Elegir emplazamiento para una planta agroindustrial

| Requisito | Arco | Escena | Criterio | Comportamiento | Componente | Tests | Métrica |
|---|---|---|---|---|---|---|---|
| REQ-S1 | choose-site | criteria | AC-S21 | observacional (automatic) | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | — |
| REQ-S1 | choose-site | criteria | AC-S1 | editing + CONFIRM_CRITERIA → explore/loading | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | — |
| REQ-S1 | choose-site | criteria | AC-S2 | editing + CONFIRM_CRITERIA → criteria/incomplete | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | — |
| REQ-S1 | choose-site | criteria | AC-S3 | incomplete + USE_DEFAULTS → explore/loading | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | — |
| REQ-S2 | choose-site | explore | AC-S4 | browsing + SELECT_ZONE → explore/zoneFocused | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | M-S3 |
| REQ-S2 | choose-site | evaluate | AC-S11 | evaluating + BACK_TO_MAP → explore/zoneFocused | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | — |
| REQ-S3 | choose-site | evaluate | AC-S8 | evaluating + RESULT_EXCLUDED → evaluate/excluded | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | — |
| REQ-S3 | choose-site | evaluate | AC-S13 | observacional (people) | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | — |
| REQ-S4 | choose-site | evaluate | AC-S9 | evaluating + RESULT_INCOMPLETE → evaluate/incomplete | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | — |
| REQ-S4 | choose-site | evaluate | AC-S10 | incomplete + CONTINUE_WITH_GAPS → evaluate/conditioned | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | — |
| REQ-S5 | choose-site | evaluate | AC-S12 | shortlisted + COMPARE → evaluate/needMore | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | — |
| REQ-S5 | choose-site | compare | AC-S14 | comparing + CHOOSE_SITE → resolve/reviewing | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | — |
| REQ-S5 | choose-site | compare | AC-S15 | comparing + REMOVE_CANDIDATE → compare/tooFew | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | — |
| REQ-S6 | choose-site | resolve | AC-S16 | saving + DECISION_SAVED → resolve/saved | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | M-S1 |
| REQ-S6 | choose-site | resolve | AC-S17 | saveError + EXPORT_LOCAL → resolve/savedLocally | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | M-S1 |
| REQ-S6 | choose-site | resolve | AC-S19 | observacional (automatic) | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | M-S1 |
| REQ-S7 | choose-site | explore | AC-S5 | loading + GO_CRITERIA → criteria/editing | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | M-S3 |
| REQ-S7 | choose-site | explore | AC-S6 | loading + ZONES_FAILED → explore/loadError | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | M-S3 |
| REQ-S7 | choose-site | evaluate | AC-S11 | evaluating + BACK_TO_MAP → explore/zoneFocused | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | — |
| REQ-S7 | choose-site | resolve | AC-S18 | saving + STOP_WAITING → resolve/uncertain | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | M-S1 |
| REQ-S7 | choose-site | resolve | AC-S20 | checking + NOT_SAVED → resolve/reviewing | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | M-S1 |
| REQ-S8 | choose-site | explore | AC-S7 | observacional (automatic) | ../../prototype/src/surfaces/SiteSelection.tsx ✔ | ../../prototype/e2e/site-selection.demo.spec.ts ✔ | M-S3 |
