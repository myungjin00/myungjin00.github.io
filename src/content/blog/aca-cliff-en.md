---
title: "Activity-cliff awareness: putting the cliff into the loss function"
date: 2026-11-07
description: "An activity-cliff awareness (ACA) loss: cliff triplets are mined during training and a contrastive term is added to the regression loss, so the latent space is reshaped where the structure–activity relationship is discontinuous. Evaluated on 52 datasets across four task types."
category: review
updated: 2026-12
lang: en
topic: Cheminformatics
subtopic: Prediction
venue: Nature Communications
venueYear: 2026
group: aca-cliff
tags: [review, activity cliff, contrastive learning, graph neural networks]
draft: true
---

> Cui, Chao, et al. "Activity-cliff awareness enables robust graph learning for molecular property prediction." *Nature Communications*, vol. 17, no. 1, 2026, article 9376, [doi.org/10.1038/s41467-026-75713-2](https://doi.org/10.1038/s41467-026-75713-2).
> [PMC13534492](https://pmc.ncbi.nlm.nih.gov/articles/PMC13534492/)

## How cliffs are usually handled

[Activity cliffs](../activity-cliff-en/) are usually handled at evaluation time: train normally, then split the test error into cliff and non-cliff compounds. The benchmark that established this practice, [MoleculeACE](../activity-cliff-en/), found that fingerprints plus an SVM (support vector machine) beat graph neural networks (GNNs) on exactly those compounds.

<mark>This paper does something different: it puts the cliff into the loss.</mark>

## The idea

A model trained on regression loss alone learns a latent space where **structurally similar molecules end up close together**, because that is what the message-passing inductive bias does. The paper's starting point is that at a cliff this arrangement is wrong, and its fix is an activity-cliff awareness (ACA) term added to the objective.

<figure>
<img src="/assets/fig/aca-fig3.png" alt="Latent space of a GNN trained without and with activity-cliff awareness" width="1980" height="2258">
<figcaption><b>Figure 3.</b> The inversion a cliff causes, and the correction. Take an anchor <b>A</b>, a positive <b>P</b> (close in activity) and a negative <b>N</b> (close in structure, far in activity). <b>(a)</b> Without awareness the model places <b>A</b> near <b>N</b>, because they look alike. <b>(b)</b> With the ACA term the optimisation pulls <b>A</b> towards <b>P</b> and pushes it away from <b>N</b>, so distance in the latent space tracks activity rather than structure.
<br><span class="credit">Cui et al., <a href="https://doi.org/10.1038/s41467-026-75713-2"><i>Nat. Commun.</i> <b>17</b> (2026)</a> &#183; paper figure, Figure 3</span></figcaption>
</figure>

The mechanism is a **soft-margin triplet contrastive term added to the regression loss**, with the triplets mined from the batch during training rather than fixed in advance:

$$
\mathcal{L} = \mathcal{L}_{\text{reg}} + \alpha \,\mathcal{L}_{\text{triplet}}
$$

Each training step looks for *high-value* activity-cliff triplets — anchor, a molecule close in activity, and a molecule close in structure but far in activity — and penalises the arrangement where the structural neighbour is also the latent neighbour. Two cut-offs on the activity difference decide what counts as close and far, and the factor $\alpha$ sets how hard the latent space is bent.

<figure>
<img src="/assets/fig/aca-fig1.png" alt="The ACA loss and the ACANET architecture" width="2003" height="1637">
<figcaption><b>Figure 1.</b> The loss and the model. <b>(a)</b> Per batch, cliff triplets are mined online and the ACA loss is computed alongside the regression term. <b>(b)</b> ACANET itself is a standard GNN (PNA by default); the contribution is the objective, and the paper tests it on four backbones — GCN, GIN, GAT and PNA.
<br><span class="credit">Cui et al., <a href="https://doi.org/10.1038/s41467-026-75713-2"><i>Nat. Commun.</i> <b>17</b> (2026)</a> &#183; paper figure, Figure 1</span></figcaption>
</figure>

**The mining is online.** Triplets are selected in each batch from the model's current state, which the paper describes as more efficient and scalable than mining offline; only triplets whose loss is still above zero count as high-value.

## What it does to the latent space

<figure>
<img src="/assets/fig/aca-fig6.png" alt="Chemical space and the latent spaces learned with and without ACA on the BRAF dataset" width="2000" height="2516">
<figcaption><b>Figure 6.</b> BRAF inhibitors, in three spaces: the original chemical space, the latent space without awareness, and the latent space with it. The paper reports that after training with ACA, molecules that sit together have similar activity, not just similar structure.
<br><span class="credit">Cui et al., <a href="https://doi.org/10.1038/s41467-026-75713-2"><i>Nat. Commun.</i> <b>17</b> (2026)</a> &#183; paper figure, Figure 6</span></figcaption>
</figure>

The paper backs the picture with two quantities. With ACA the number of high-value cliff-triplet violations falls steadily during training, whereas regression training alone leaves it essentially unchanged; and a **label-incoherence index** — how much a molecule's activity disagrees with its latent neighbours — is lower in the ACA latent space.

## Evaluation

The paper evaluates on **52 datasets across four task types**:

| Task | What it tests |
| --- | --- |
| low-sample, narrow-scaffold series (9) | congeneric series from a single laboratory, as in fragment-to-lead work |
| large mixed-scaffold benchmarks (30) | the 30 MoleculeACE targets |
| matched-pair cliff classification (3) | is this pair a cliff — a different question from predicting potency |
| ADMET (absorption, distribution, metabolism, excretion, toxicity) (10) | property differences between paired compounds, outside bioactivity |

On the MoleculeACE 30, ACANET beats fingerprint-based models on **70–76%** of datasets, on both the overall and the cliff-restricted RMSE (root-mean-square error). Cliff cut-offs and $\alpha$ are chosen per dataset by linear search under nested five-fold CV (cross-validation). The paper attributes the result to the ACA term, citing how performance changes with $\alpha$, and also reports that under a single shared configuration for all 30 datasets the ACA models outperform their non-ACA variants on most targets.

For cliff classification the model is ACGCN, a graph network built for matched-pair cliff prediction, trained with and without the ACA term (here a pairwise contrastive loss) and scored by MCC (Matthews correlation coefficient):

| MMP (matched molecular pair) dataset | cliff-agnostic | cliff-aware |
| --- | --- | --- |
| Melanocortin receptor 4 | 0.373 | 0.462 |
| Mu opioid receptor | 0.451 | 0.550 |
| Thrombin | 0.487 | 0.510 |

<mark class="blue">Both arms share the backbone, the data splits and the metrics; only the loss differs.</mark> The paper also reports higher AUC and F1 for the ACA variant on all three datasets.

## Limitations noted by the authors

- **The cliff cut-offs depend on the dataset.** The cut-offs that yield the most mined triplets differ across datasets, reflecting different activity distributions, so the authors advise tuning them for each task and dataset.
- **Open directions.** The authors name cliff awareness in multitask settings, generative models and protein–ligand affinity prediction, and property-specific cliff definitions for endpoints such as toxicity, drug-likeness and selectivity, as future work.

## Summary

- Activity cliffs are usually measured after training; this paper puts them in the **loss**, as a soft-margin triplet term mined online
- The architecture is a standard GNN — the contribution is the objective, tested on four backbones
- Cliff-triplet violations fall during training and label incoherence is lower with ACA
- **52 datasets, four task types**, including cliff classification and ADMET, not only potency regression
- ACGCN with and without the ACA term: MCC 0.373 → 0.462, 0.451 → 0.550, 0.487 → 0.510

## References

- Cui et al., [Activity-cliff awareness enables robust graph learning for molecular property prediction](https://doi.org/10.1038/s41467-026-75713-2), *Nat. Commun.* **17** (2026) — the paper reviewed here
- van Tilborg, Alenicheva & Grisoni, [Exposing the limitations of molecular machine learning with activity cliffs](https://doi.org/10.1021/acs.jcim.2c01073), *J. Chem. Inf. Model.* (2022) — the benchmark it is measured on
- Schroff, Kalenichenko & Philbin, [FaceNet](https://arxiv.org/abs/1503.03832) (CVPR 2015) — triplet loss and online mining, where the mechanism comes from
