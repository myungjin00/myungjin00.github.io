---
title: "AgreementPred: when you cannot train, vote"
date: 2025-06-24
description: "Natural products carry almost no pharmacological labels · similarity fused across 22 of 29 molecular representations · how much they agree used as the confidence · where the labels come from · and the baseline that still wins on precision"
category: review
updated: 2026-12
lang: en
topic: Cheminformatics
subtopic: Prediction
venue: Digital Discovery
venueYear: 2025
group: agreementpred
tags: [review, molecular representation, similarity, natural products]
---

> Sutcharitchan, Chayanis, et al. "AgreementPred: a cheminformatic framework for drug and natural product category recommendation based on multi-representation structural similarity data fusion." *Digital Discovery*, vol. 4, no. 11, 2025, pp. 3304–3319, [doi.org/10.1039/d5dd00329f](https://doi.org/10.1039/d5dd00329f).

## The problem: no labels to learn from

Natural products are a real source of drugs — ephedrine, artemisinin, paclitaxel — and the field has moved from single isolated compounds towards the combined effects of multi-component extracts. Understanding those requires knowing what each constituent does pharmacologically.

<mark>For natural products, that data is largely missing.</mark> Synthetic drugs come with standardised classification: ATC (anatomical therapeutic chemical) codes, MeSH (medical subject headings) terms, catalogued side effects. Natural products do not. ChEMBL and NPASS carry target-level activity — IC₅₀, Kᵢ — but going from "binds this target" to "is used clinically for this" is a leap the data does not support, because the datasets are incomplete, not just small.

So the usual move, train a classifier on labelled examples, has no foothold. Most frameworks that do this were built for conventional drugs and inherit their label distribution.

## Where the labels come from

The method is a recommender, so the labelled side is the whole asset. It is assembled from six
public databases with a resolvable PubChem CID: **DrugBank**, **SIDER**, **LOTUS**, **NPASS**,
**HERB 2.0** and **TM-MC 2.0**. That pull returned 331,326 PubChem records, of which only
**9,721 carried a classification annotation** — the ratio is the premise of the paper restated
as a number.

Annotations are ATC and MeSH strings taken from PubChem, which arrive as ontology chains
(`Enzyme Inhibitors > HMG-CoA Reductase Inhibitors|…`). They are normalised by stripping codes,
lowercasing and de-duplicating, but **deliberately not merged by hand**: *antiparkinsonian agent*
and *antiparkinson agents* sit in different ontology chains, and collapsing them would break
traceability back to the source. That choice is why the label space stays large.

| Dataset | What it is | Pairs | Unique labels |
| --- | --- | --- | --- |
| **Annotated-Compound** | the 9,721 annotated compounds, the pool every search runs against | 54,675 | **1,520** |
| **AnnoCom1000** | 1,000 sampled from it, for development | 5,612 | 872 |
| **DrugBank1000** | 1,000 drugs, to test the drug end | 6,978 | 971 |
| **NP1000** | 1,000 natural products, to test the natural-product end | 3,995 | 544 |
| **Annotated-SE** | 1,376 drugs mapped to SIDER side effects | 139,516 | 4,216 |

In the last column, the natural-product set carries 544 distinct labels against the drug
set's 971 — the label scarcity the method addresses is visible in the data itself.
The side-effect set is the opposite extreme: 101 annotations per drug on average against 5.6 for
categories, and a few terms like headache and nausea are so common that even random compounds
score well on it. The paper attributes the high apparent performance of random
predictions to these frequent terms, so side-effect and category numbers are not directly comparable.

## The idea

Give up on training a label predictor and **recommend by similarity instead** — with two twists that make it more than nearest-neighbour lookup.

<figure>
<img src="/assets/fig/agreementpred-f1.jpg" alt="The AgreementPred framework: similarity under many molecular representations, fused, then filtered by an agreement-score threshold" width="2012" height="874" loading="lazy">
<figcaption><b>The whole framework in one line.</b> An annotated compound and an unannotated natural product are each encoded under many representations; the similarity searches are pooled to recover annotations that any single representation would miss, and an <b>agreement-score threshold</b> then discards the ones only a few representations supported. <mark>Fusion buys recall, the threshold buys back precision.</mark>
<br><span class="credit">Sutcharitchan et al., <a href="https://doi.org/10.1039/d5dd00329f"><i>Digital Discovery</i> <b>4</b>, 3304&ndash;3319 (2025)</a>, Fig. 1 &#183; <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a></span></figcaption>
</figure>

**Twist one: fuse across representations.** The paper evaluates **29 molecular representations** — 28 [fingerprints](../descriptors-fingerprints-en/) plus InfoGraph, an unsupervised learned embedding — then drops the redundant ones and fuses the remaining **22**. The pruning is explicit: within each family, representations correlating above Pearson **r = 0.75** are collapsed to one, which removes seven fingerprints (TT, ASP, Daylight, CDKFP, EC2048, MHFP, PH2) specifically to stop near-duplicates from inflating the agreement. The set spans genuinely different notions of "similar":

| Family | What it encodes |
| --- | --- |
| ECFP (extended-connectivity fingerprint) | circular environments around each atom |
| Atom pair, AP2D, SPFP | atom pairs indexed by topological distance |
| Pharmacophore (PH3) | pharmacophoric features, as triplets |
| EState | electrotopological state |
| Graph FP | path and subgraph patterns |

These disagree by design. ECFP calls two molecules similar when their local neighbourhoods match; a pharmacophore fingerprint calls them similar when the *features that touch a protein* are arranged alike. Two molecules can be close under one and far under the other.

**Twist two: how much they agree is the signal.** Rather than averaging the representations into one score, the framework keeps them separate and computes an **agreement score** — how many representations independently recommend the same category. Predictions below a threshold are discarded.

The paper's rationale is stated as a hypothesis: the degree to which *different* representations agree on a query's most similar compounds indicates the overall similarity of the pair, and that overall similarity indicates how likely the two are to share categories. In the paper's examples, prediction performance increased with the degree of agreement.

## Scale, and the rationale

The framework was applied to **321,605 unannotated compounds**, and **321,596** of them came back with something: roughly **2.89 million** predicted category assignments in total. Each prediction comes with its **most similar compound (MSC)** — the annotated molecule that drove it — so each prediction can be traced back to the compound behind it.

## What it was measured against

Three baselines, on three tasks. **SD-ATC** predicts ATC classes from the Klekota–Roth substructure fingerprint by
network-based inference; **iSEA** averages similarity over three fingerprints; **EC1024** is plain
single-fingerprint nearest-neighbour lookup, included as a single-representation control. The ATC
benchmark is the 1,151 approved drugs from iSEA's own paper, of which 1,107 had a usable CID.

| | AgreementPred (MSC = 2) | EC1024 (MSC = 1) | EC1024 (MSC = 2) | iSEA | SD-ATC |
| --- | --- | --- | --- | --- | --- |
| ATC level 2 — recall | 0.670 | 0.523 | 0.601 | **0.748** | 0.671 |
| ATC level 2 — precision | 0.322 | **0.491** | 0.363 | 0.098 | 0.085 |
| ATC level 4 — recall | **0.529** | 0.369 | 0.459 | — | 0.478 |
| ATC level 4 — precision | 0.311 | **0.365** | 0.307 | — | 0.060 |
| AnnoCom1000 — recall | **0.772** | 0.607 | 0.685 | — | 0.374 |
| AnnoCom1000 — precision | 0.487 | **0.574** | 0.510 | — | 0.173 |

Against the published methods AgreementPred reaches **several times the precision** of
iSEA and SD-ATC at comparable recall. SD-ATC scores lowest on AnnoCom1000 (0.374 /
0.173); it was designed for ATC classes, and this task uses PubChem annotations.

<mark class="blue">The single-fingerprint control EC1024 at MSC = 1 has the highest precision in all three tasks;
fusing 22 representations raises recall rather than precision.</mark>
The paper's stated claim is superiority in the *balance* of the two.

Two details of the comparison. iSEA has no entry for the two harder tasks because it averages three fingerprints over
a thousand permutations for every drug–class pair and the authors judged it infeasible for a label space of
this size; its one result was **quoted from the original paper rather than re-run**. And the
single-representation control is EC1024, chosen as representative because ECFP performed comparably to most other representations in the paper's single-representation analysis.

## Limitations noted by the authors

- **Bound to known similarity.** The authors name as the main limitation that the framework cannot "think outside the box". It relies on known, explicitly defined structural similarity, so it cannot identify compound-specific properties or a novel class of bioactivity that structurally similar compounds do not share — patterns that machine-learning or network-based methods can in principle pick up.
- **Proposed extensions.** To mitigate this, the authors suggest adding representations beyond structure, such as physicochemical property profiles or knowledge-graph embeddings, and using natural language processing or large language models to relate annotation terms semantically, so that related annotations can be found when structural similarity is insufficient.
- **Large-scale predictions.** The authors describe the results on the 321,605 unannotated compounds as preliminary support for the framework's predictive capability.

## Summary

- Natural products have target-level activity data but almost no pharmacological-category labels, so supervised training has no foothold
- AgreementPred recommends by **similarity fused across 22 representations**, chosen from 29 evaluated — 28 fingerprints plus one learned embedding
- The fingerprints encode genuinely different notions of similarity, so they disagree by design
- The **agreement score** — how many representations independently agree — filters predictions, trading recall for precision
- Applied at scale: 321,605 compounds in, 321,596 with a recommendation, ~2.89M assignments, each carrying its most similar annotated compound as a rationale
- Labels come from six databases, and only **9,721 of 331,326 PubChem records** carried one — the premise restated as a number
- Against iSEA and SD-ATC the precision is **several times higher** at comparable recall; against a single good fingerprint it wins recall and **loses precision**
- Near-duplicate representations are pruned at r > 0.75 before fusion
- The authors' stated main limitation: **properties not shared by structurally similar compounds cannot be predicted**

## References

- Sutcharitchan et al., [AgreementPred](https://doi.org/10.1039/d5dd00329f), *Digital Discovery* **4**(11) (2025) — the paper reviewed here
- Zeng et al., [NPASS: natural product activity and species source database](https://doi.org/10.1093/nar/gkx1026), *Nucleic Acids Res.* **46**, D1217–D1222 (2018)
- Bajusz, Rácz & Héberger, [Why is Tanimoto index an appropriate choice for fingerprint-based similarity calculations?](https://doi.org/10.1186/s13321-015-0069-3), *J. Cheminform.* (2015)
