---
title: "HierVAE: generating molecules a phrase at a time"
date: 2024-04-11
description: "Atom- and ring-and-bond-based generators need many decoding steps for large molecules such as polymers · motifs mined from the data instead · coarse-to-fine decoding in three layers · polymer generation and graph translation results"
category: review
updated: 2026-12
lang: en
topic: Cheminformatics
subtopic: Representation
venue: ICML
venueYear: 2020
group: hiervae
tags: [review, generative models, motifs, molecular representation]
---

> Jin, Wengong, et al. "Hierarchical Generation of Molecular Graphs using Structural Motifs." *arXiv*, 8 Feb. 2020, [arxiv.org/abs/2002.03230](https://arxiv.org/abs/2002.03230). Preprint.
> [code](https://github.com/wengong-jin/hgraph2graph)

Same authors as [JT-VAE (junction tree variational autoencoder)](../jtvae-en/), two years later, aimed at what JT-VAE could not do.

## Why the earlier models break on large molecules

The two existing families — build the molecule atom by atom (e.g. CG-VAE, the constrained graph variational autoencoder), or build it out of ring-and-bond substructures (JT-VAE) — both work on small molecules and degrade on large ones. The paper's Figure 1 shows reconstruction accuracy falling with polymer size; CG-VAE fails to reconstruct molecules over 80 atoms, and the polymer dataset has thousands of them.

<mark class="blue">The paper attributes the failure to the number of generation steps: small building blocks mean many decoding steps for a large molecule, more chances to make an error, and gradients that have to pass through all of the iterative steps.</mark> Generating motif by motif can reduce the number of decoding steps significantly.

JT-VAE has a second, specific problem at scale. Its decoder assembles a substructure's whole neighbourhood **in one go** by combinatorial enumeration, whose cost is exponential in substructure size. The enumeration assumes single cycles or bonds, and the paper notes that in practice it often fails on rings with more than ten atoms (memory errors).

## The generation unit: atoms, substructures, motifs

The paper frames the generation unit by analogy with language:

| Generation unit | Language analogue |
| --- | --- |
| atom | character |
| substructure — a ring or a bond | word |
| **motif** — flexible, can span several rings | **phrase** |

In JT-VAE a piece is *by definition* a single ring or a single bond. A motif is whatever the data says recurs: a ring fused to another ring, a ring with its substituent, a repeating polymer unit.

<figure>
<img src="/assets/fig/hiervae-motif.png" alt="Extracting structural motifs from a molecule" width="870" height="392">
<figcaption><b>Example motifs.</b> Motifs are mined from the training set rather than fixed by a rule, so the vocabulary adapts to the chemistry at hand — small rings for drug-like molecules, repeating units for polymers.
<br><span class="credit">Jin, Barzilay &amp; Jaakkola, <a href="https://arxiv.org/abs/2002.03230">Hierarchical Generation of Molecular Graphs using Structural Motifs</a>, ICML 2020 &#183; paper figure, Figure 4</span></figcaption>
</figure>

The paper's claim is that large molecules are **built from repeated motifs** — polymers being the clearest case — so generating with that unit reduces the number of decoding steps.

## Coarse to fine, in three layers

<figure>
<img src="/assets/fig/hiervae-encoder.png" alt="The hierarchical encoder: atom layer, attachment layer, motif layer" width="1134" height="1196">
<figcaption><b>The hierarchy.</b> A molecule is represented at three levels at once — motifs, the attachment configurations between them, and the atoms — and both encoding and decoding move between the levels rather than working at one.
<br><span class="credit">Jin, Barzilay &amp; Jaakkola, <a href="https://arxiv.org/abs/2002.03230">Hierarchical Generation of Molecular Graphs using Structural Motifs</a>, ICML 2020 &#183; paper figure, Figure 2</span></figcaption>
</figure>

Decoding splits into three layers:

1. **Motif layer** — which motif comes next.
2. **Attachment layer** — which atoms of that motif are the connection points.
3. **Atom layer** — the actual bonds that realise the attachment.

JT-VAE had two of these collapsed into one combinatorial assembly step. Splitting attachment out as its own prediction is what makes large motifs usable: the model no longer has to enumerate every way two big fragments could join, it predicts the attachment points and then the bonds.

The encoder mirrors this hierarchy, so each decoding step can depend on both the coarse-grained motif connectivity and the fine-grained atom connectivity.

## What it was tested on, and against what

The paper evaluates two tasks: polymer generation and graph-to-graph translation of small molecules.

**Polymers**: 86K polymers from St. John et al.,
split 76K / 5K / 5K. Motif extraction on that corpus yields **436 motifs**, each with 5.24
attachment configurations on average — a vocabulary, built from data rather than from a ring rule.
Baselines are SMILES VAE, CG-VAE (atom by atom) and [JT-VAE](../jtvae-en/) (rings and bonds).

| | reconstruction | validity | logP Frechet | MW Frechet |
| --- | --- | --- | --- | --- |
| SMILES VAE | 21.5% | 93.1% | 1.471 | 4963 |
| CG-VAE | 42.4% | 100% | 3.958 | 3944 |
| [JT-VAE](../jtvae-en/) | 58.5% | 100% | 2.645 | 10867 |
| **HierVAE** | **79.9%** | 100% | **0.525** | **1928** |
| · small motifs only | 71.0% | 100% | 0.872 | 5320 |

<mark>Reconstruction goes 58.5% → 79.9%, and in the ablation row the same architecture with large motifs
replaced by rings and bonds drops to 71.0%.</mark>
The authors read this as support for large motifs, which reduce the number of generation steps, and report faster training than the other graph-based methods for the same reason.

**Small molecules**: the four graph-translation tasks of Jin et al. (2019), with the translated molecule required to stay similar to the input.
The margin depends on the task. QED (quantitative estimate of drug-likeness) success is 76.9% against
AtomG2G's 73.6%, and on logP at sim ≥ 0.4 it ties AtomG2G at 3.98 — while DRD2 is 85.9% against the best baseline's 77.8%.
In the paper's ablation (Table 3), replacing the motif-based decoder with AtomG2G's atom-based decoder costs 0.8 points on QED (76.1%) and 10.9 on DRD2 (75.0%);
the authors suspect DRD2 benefits more because binding to a biological target often depends on specific functional groups. Reducing the encoder and decoder MPN to the atom layer alone (one-layer encoder: motif and attachment layers removed) lowers both tasks markedly (67.8% / 74.1%).

## Summary

- Atom-based and substructure-based generation both degrade on large molecules; the paper attributes this to the many generation steps
- JT-VAE additionally cannot assemble a large substructure's neighbourhood: the candidate attachments grow combinatorially
- **Motifs** are flexible, data-mined pieces — atom : substructure : motif reads as character : word : **phrase**
- Decoding is **coarse to fine** in three layers: motif → attachment → atom, and splitting attachment out is what makes large motifs usable
- Polymer reconstruction 58.5% → 79.9% over JT-VAE; a small-motif variant of the same architecture reaches 71.0%

## References

- Jin, Barzilay & Jaakkola, [Hierarchical generation of molecular graphs using structural motifs](https://arxiv.org/abs/2002.03230) (ICML 2020) — the paper reviewed here
- Jin, Barzilay & Jaakkola, [Junction tree variational autoencoder](https://arxiv.org/abs/1802.04364) (ICML 2018) — the predecessor, [reviewed in its own note](../jtvae-en/)
- Liu et al., [Constrained graph variational autoencoders for molecule design](https://arxiv.org/abs/1805.09076) (NeurIPS 2018) — CG-VAE, the atom-based baseline
