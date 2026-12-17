---
title: "Molecular property prediction (MPP)"
date: 2025-07-18
description: "The shape of the task · why MoleculeNet became the default · how a random split inflates a score · scaffold splits and activity cliffs · why reported numbers depend on the evaluation protocol"
category: concept
updated: 2026-12
lang: en
group: mpp
topic: Cheminformatics
subtopic: Prediction
tags: [molecular ML, ADMET, benchmark]
---

## The shape of the task

Molecular property prediction (MPP) takes one structure and returns one number.

$$
f(\text{molecule}) \rightarrow y
$$

A category makes it classification, a real value makes it regression. The largest family of such properties in drug discovery is **ADMET** — absorption, distribution, metabolism, excretion, toxicity.

Why it matters: alongside lack of efficacy, **safety** is one of the main reasons candidates are dropped during development ([Waring et al., 2015](https://doi.org/10.1038/nrd4609)). A molecule that binds its target well is still not a drug if it is not absorbed or if it damages the liver. Filtering those out **before** synthesis is a large saving.

## MoleculeNet

The de facto benchmark. The datasets that actually get used:

| dataset | task | molecules | what it measures |
| --- | --- | --- | --- |
| BBBP | classification | 2,039 | blood–brain barrier penetration |
| BACE | classification | 1,513 | BACE-1 inhibition |
| ClinTox | classification | 1,478 | clinical toxicity |
| SIDER | classification | 1,427 | 27 side-effect categories |
| Tox21 | classification | 7,831 | 12 toxicity pathways |
| ToxCast | classification | 8,575 | 617 assays |
| ESOL | regression | 1,128 | aqueous solubility |
| FreeSolv | regression | 642 | hydration free energy |
| Lipophilicity | regression | 4,200 | logD |

**The sizes tell you the problem.** FreeSolv has 642 molecules. That is small for deep learning, which is one reason [pre-training](../transfer-learning-en/) is widely used here.

<figure>
<img src="/assets/fig/moleculenet-sizes.svg" alt="Molecule counts for the nine MoleculeNet datasets on a log scale" loading="lazy" />
<figcaption><b>MoleculeNet, to scale.</b> Counted from the released files &mdash; molecules RDKit parses, which differs by a handful either way from the published counts in the table above. Five of the nine sit under 2,000 molecules, and the smallest is 642. Dataset size this small is a main reason pre-training is widely used and why fingerprint baselines remain competitive.</figcaption>
</figure>

## Where evaluation goes wrong

Four factors commonly affect how a score in a results table should be read.

### 1. The split makes the number

A **random split** divides molecules at random. But these datasets contain many near-duplicates — analogues sharing a scaffold with one substituent changed. Split those across train and test and the model succeeds by **memorising**, not generalising.

A **scaffold split** groups by Bemis–Murcko scaffold — the ring systems and the linkers between them, left once every side chain is stripped — so the test set contains frameworks the model never saw. That is much closer to the real use: applying the model to new chemistry.

The same model can score **very differently** on the two splits (see the figure below). <mark class="blue">A score is comparable only to scores obtained under the same split.</mark> The kinds of split and how to choose between them are in [evaluating a model](../evaluation-protocol-en/).

### 2. Activity cliffs

Similarity-based methods rest on the assumption that similar structures have similar activity — and yet pairs exist where one atom changes activity a hundredfold. [Fingerprint similarity](../descriptors-fingerprints-en/) places such pairs close together and so predicts them alike, and a model with a good average often fails on exactly those cases. [MoleculeACE](https://github.com/molML/MoleculeACE) is a benchmark built from them. The definitions and what can be done about them are in [activity cliffs](../activity-cliff-en/).

### 3. Imbalance and the choice of metric

Toxicity labels are usually sparse in positives, and **ROC-AUC (area under the receiver operating characteristic curve) can look high in that situation** because it is computed within each class and barely registers how rare the positives are. When the positives are what you care about, **PR-AUC (area under the precision–recall curve, also AUPR)** reflects performance on the positives more directly, which is why it is often reported alongside ROC-AUC.

### 4. Variance

At a few thousand molecules, **scores move with the seed.** <mark>A small difference from a single seed can fall within seed-to-seed variation.</mark> Results are therefore reported as mean and standard deviation over several seeds, commonly three to ten.

> Walters' [Some Thoughts on Splitting Chemical Datasets](https://practicalcheminformatics.blogspot.com/2024/11/some-thoughts-on-splitting-chemical.html) discusses the split problem specifically.

<figure>
<img src="/assets/fig/split-comparison.svg" alt="Test RMSE under a random split and a scaffold split, on three datasets" loading="lazy" />
<figcaption><b>The same model, the same data, two splits.</b> ECFP4 + random forest, three seeds, mean &plusmn; sd &mdash; run for this note, not quoted. Moving from a random split to a scaffold split costs 20% on Lipophilicity, 46% on ESOL and 125% on FreeSolv. The split alone changes the error by this much, so scores are comparable only under the same split.</figcaption>
</figure>

## The fingerprint baseline

ECFP4 (extended-connectivity fingerprint) plus a random forest is the standard baseline: it fits in about thirty seconds, and a new model is expected to beat it.

At a few hundred to a few thousand molecules, **ECFP with a random forest beating a graph neural network is not unusual** — Deng et al. (2023) found limited benefit from learned representations over fixed representations such as fingerprints on most such datasets — which is why comparisons usually include this baseline.

## Why interpretation keeps coming up

A chemist does not act on a score. "0.83 toxic" does not say what to change next. What turns a prediction into a design decision is knowing **which substructure produced it**.

That is one reason attention-based models are used here: the prediction arrives with a map of where the model looked. <mark>But **high attention equals cause** is a hypothesis that needs testing, not a guarantee.</mark>

## Summary

- MPP maps a structure to one number; ADMET is the largest family
- MoleculeNet is the standard, and it is small — 642 to 8,575 molecules
- **A score is comparable only under the same split** — random and scaffold splits can give very different numbers
- Activity cliffs, metric choice under imbalance, and seed variance are the other three factors
- ECFP plus random forest is the standard baseline
- Interpretation links a prediction to a design decision

## References

- Wu et al., [MoleculeNet: A Benchmark for Molecular Machine Learning](https://doi.org/10.1039/C7SC02664A), *Chem. Sci.* (2018)
- van Tilborg et al., [Exposing the Limitations of Molecular Machine Learning with Activity Cliffs](https://doi.org/10.1021/acs.jcim.2c01073), *J. Chem. Inf. Model.* (2022) — MoleculeACE
- Waring et al., [An analysis of the attrition of drug candidates from four major pharmaceutical companies](https://doi.org/10.1038/nrd4609), *Nat. Rev. Drug Discov.* (2015)
- Deng et al., [A systematic study of key elements underlying molecular property prediction](https://doi.org/10.1038/s41467-023-41948-6), *Nat. Commun.* (2023)
