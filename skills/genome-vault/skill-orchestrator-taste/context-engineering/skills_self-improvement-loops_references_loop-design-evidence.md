# Loop Design Evidence

Dated per-system evidence backing `self-improvement-loops`. Numbers here are volatile: they describe specific papers, models, and benchmarks at retrieval time (2026-07-08) and should be revalidated before being quoted as current. Claim IDs map to `researcher/claims/index.jsonl`.

## Anchor survey

Weng, "Harness Engineering for Self-Improvement", Lil'Log, July 2026.
https://lilianweng.github.io/posts/2026-07-04-harness/

Defines a harness as the system around a base model that orchestrates execution: how the model thinks and plans, calls tools, perceives and manages context, stores artifacts, and evaluates results. Frames the optimization ladder (instruction prompts -> structured context -> workflow -> harness code -> optimizer code) and names seven open challenges: weak and fuzzy evaluators, context and memory lifecycle, missing negative results in training data, diversity collapse, reward hacking, short-term optimization objectives, and the role of humans ("move up the stack, not be removed from the loop"). States the outside-the-loop principle: "The evaluator and permission control should likely sit outside the loop that evolves harness, with held-out tests, trace audits, and human review at decision points that matter."

## Failure-driven bounded self-edits (Self-Harness)

Zhang et al., "Self-Harness: Harnesses That Improve Themselves", arXiv 2606.09498, June 2026.
https://arxiv.org/abs/2606.09498

- Loop: weakness mining -> bounded proposal -> two-split validation, over a harness lineage with the model and evaluator held fixed.
- Failure clustering signature is three-part: terminal verifier-level cause, causal status of the agent behavior, and the abstract agent mechanism exposed by the trace. Clustering is by exact signature agreement, not embeddings or error strings.
- Proposer context is exactly four inputs: editable surfaces, verifier-grounded failure patterns, passing behaviors to preserve, and summaries of prior edit attempts.
- Acceptance rule: delta on held-in >= 0, delta on held-out >= 0, and max of the two > 0, applied to aggregate pass counts under repeated evaluation. Trade-offs between splits are rejected even when net-positive.
- Results (claim-self-improvement-two-split-acceptance): Terminal-Bench-2.0, fixed 64-task subset, pass rate over two attempts. MiniMax M2.5 held-out 40.5 -> 61.9; Qwen3.5-35B-A3B held-out 23.8 -> 38.1; GLM-5 held-out 42.9 -> 57.1. Accepted edits were model-specific (artifact-creation discipline, dependency prechecks, persistent-environment handling), with artifact reliability the common theme.
- Authors' own limits: bounded edits under fixed benchmarks, not open-ended self-improvement; protocol depends on verifier and trace quality; higher-stakes changes need stronger gates than pass-rate non-regression. External criticism: the proposer and approver are the same agent, so an independent reviewer outside the loop is still required.

## Meta-level harness search (Meta-Harness)

Lee et al., "Meta-Harness: End-to-End Optimization of Model Harnesses", arXiv 2603.28052, March 2026.
https://arxiv.org/abs/2603.28052

- Outer loop: a coding-agent proposer queries a filesystem of prior candidates (source, scores, raw traces per directory), proposes k new single-file harness programs, evaluates those passing interface validation, and returns the Pareto frontier. No parent-selection rule and no mutation operators; diagnosis is delegated to the coding agent.
- Trace-access ablation (claim-self-improvement-raw-trace-ablation): scores-only feedback reached 34.6 median accuracy, scores plus LLM-written summaries 34.9, full raw-trace access 50.0 on their text-classification suite. The median full-access candidate beat the best candidate of either ablation; summaries recovered none of the signal and sometimes hurt.
- Measured proposer behavior: median 82 files read per iteration, roughly 40% of reads in prior source code and 40% in execution traces; a single evaluation can produce on the order of 10M tokens of diagnostic information, navigated by grep/cat rather than ingested.
- TerminalBench-2: initialized from Terminus 2 and Terminus-KIRA; discovered winner added roughly 80 lines (an environment-bootstrap snapshot injected into the initial prompt) to Terminus-KIRA and reached 76.4% pass with Opus 4.6 versus 74.7% for the seed.
- Stated limits: search and final evaluation share the same 89-task benchmark on TerminalBench-2 (overfitting checked by manual audit only); all experiments use one strong proposer; evaluation cost dominates.

## Context evolution (ACE and MCE)

Zhang et al., "Agentic Context Engineering", arXiv 2510.04618, ICLR 2026.
https://arxiv.org/abs/2510.04618

- Generator / Reflector / Curator roles over a playbook of itemized bullets, each with a stable identifier and helpful/harmful counters; deltas merged deterministically by non-model logic; embedding-based deduplication.
- Context collapse (claim-self-improvement-context-collapse): in the AppWorld case study, a monolithic LLM rewrite shrank the accumulated context from 18,282 tokens to 122 tokens in one step, dropping accuracy from 66.7 to 57.1, below the 63.7 no-adaptation baseline.
- Caveat: without ground-truth labels or reliable execution signals, adaptive context degrades below the static baseline; a weak Reflector makes the context noisy or harmful.

Ye et al., "Meta Context Engineering via Agentic Skill Evolution", arXiv 2601.21557, January 2026.
https://arxiv.org/abs/2601.21557

- Separates the mechanism (a skill: static components plus dynamic operators, instantiated as a directory of files with a fixed callable interface) from the artifact (the produced context). Inner loop optimizes context on training data given a skill; outer loop evolves the skill on validation performance, with an append-only history of (skill, context, train metric, validation metric).
- Authors' own limits: advantage concentrates in domain-knowledge and pattern-matching tasks; may not