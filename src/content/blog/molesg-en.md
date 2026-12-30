---
title: "MoleSG: non-overlapping masks across two views of a molecule"
date: 2025-05-21
description: "SMILES-plus-graph pre-training usually aligns the two views only globally · MoleSG makes the two views' masks disjoint · reconstructing a masked atom in one view is then encouraged to draw on the other · results on 14 MoleculeNet datasets"
category: review
updated: 2026-12
lang: en
topic: Cheminformatics
subtopic: Representation
venue: Briefings in Bioinformatics
venueYear: 2024
group: molesg
tags: [review, self-supervised, multimodal, molecular representation]
---

> Shen, Ao, et al. "Complementary multi-modality molecular self-supervised learning via non-overlapping masking for property prediction." *Briefings in Bioinformatics*, vol. 25, no. 4, 2024, article bbae256, [doi.org/10.1093/bib/bbae256](https://doi.org/10.1093/bib/bbae256).
> [PMC11129775](https://pmc.ncbi.nlm.nih.gov/articles/PMC11129775/)

## The limits of existing multimodal pre-training

Molecular labels are expensive, so [self-supervised pre-training](../transfer-learning-en/) is often used to get around having only a few thousand labelled molecules. The question is what to pre-train on.

<figure>
<img src="/assets/fig/molesg-f1.jpg" alt="SMILES as an implicit linear string versus a molecular graph, and their different receptive fields" width="660" height="196">
<figcaption><b>Figure 1.</b> The two views and what each one is good at. A SMILES (simplified molecular-input line-entry system) string is compact and sequential, so a Transformer over it sees <b>global</b> context cheaply — but ring closures and stereochemistry are implicit. A graph states the topology explicitly, and a GNN (graph neural network) over it is precise about the <b>local</b> neighbourhood but loses global context as depth grows.
<br><span class="credit">Shen et al., <a href="https://doi.org/10.1093/bib/bbae256"><i>Brief. Bioinform.</i> <b>25</b>(4), bbae256 (2024)</a> &#183; paper figure, Figure 1</span></figcaption>
</figure>

That complementarity is the usual argument for combining them, and several models already do: GraphMVP (2D + 3D), MoleculeSTM (graph + text), MOCO and DVMP (SMILES + graph).

<mark>The paper's criticism of the SMILES-plus-graph models is the same for each: they align the two views **globally**, with a contrastive loss between whole-molecule embeddings — pull the two views of the same molecule together, push different molecules apart — and nothing makes the views exchange information at the atom level.</mark> The authors argue that this lack of fine-grained cross-modal interaction leads to suboptimal performance, and frame the challenge as exchanging information at a finer grain, such as individual atoms.

## The idea

<figure>
<img src="/assets/fig/molesg-f2.jpg" alt="MoleSG: masked SMILES and graph encoders, a shared Transformer backbone, and two decoders" width="666" height="256">
<figcaption><b>Figure 2.</b> The framework. Each view is masked and encoded separately, the two token sequences meet in a <b>shared Transformer backbone</b>, and two modality-specific decoders reconstruct the original inputs. The objective is reconstruction, not contrast.
<br><span class="credit">Shen et al., <a href="https://doi.org/10.1093/bib/bbae256"><i>Brief. Bioinform.</i> <b>25</b>(4), bbae256 (2024)</a> &#183; paper figure, Figure 2</span></figcaption>
</figure>

Two changes from the usual recipe. The objective is **masked reconstruction** rather than contrastive alignment, and the two views pass through a **shared** backbone where [self-attention](../attention-en/) can mix them.

The paper notes that reconstruction alone would not force cooperation either: the information for filling in a masked token can come from context within the same view as well as from the corresponding tokens in the other view. The mechanism that makes the two views need each other is the **masking**.

## Non-overlapping masking

<figure>
<img src="/assets/fig/molesg-f3.jpg" alt="Atom-index alignment between SMILES tokens and graph nodes, then disjoint masks" width="666" height="217">
<figcaption><b>Figure 3.</b> The masking, in two steps. First SMILES tokens are sorted into atoms, bonds and syntax, and only the <b>atom</b> tokens are indexed so they line up with graph nodes. Then the two masks are chosen to be <b>disjoint</b>: an atom hidden in the SMILES is visible in the graph, and vice versa.
<br><span class="credit">Shen et al., <a href="https://doi.org/10.1093/bib/bbae256"><i>Brief. Bioinform.</i> <b>25</b>(4), bbae256 (2024)</a> &#183; paper figure, Figure 3</span></figcaption>
</figure>

The alignment step is less trivial than it sounds. SMILES has three kinds of token — atoms (`C`, `N`, `[Cl-]`), bonds (`=`, `#`) and syntax (parentheses, ring-closure digits) — and single bonds are usually omitted entirely, so the string and the graph do not correspond position by position. Only the **atom** tokens can be indexed against graph nodes, and that is what the alignment extracts.

Once aligned, the masks are made disjoint. <mark class="blue">With disjoint masks, every atom hidden in one view is visible in the other, so the model is encouraged to reconstruct it from the corresponding atom there and not from same-view context alone.</mark>

Mask ratios: 15% on SMILES, 25% on the graph. Both were tuned, and the sweep is reported in the ablations.

## Evaluation

| | |
| --- | --- |
| pre-training | 250K unlabelled molecules from ZINC15 |
| downstream | 14 MoleculeNet datasets — 678 classification tasks, 19 regression |
| split | [scaffold](../data-splitting-en/), 8:1:1 (QM9 random), 3 seeds |
| metrics | ROC-AUC (area under the receiver operating characteristic curve) for classification; RMSE (root mean squared error) or MAE (mean absolute error) for regression |
| baselines | supervised (MPNN, DMPNN, CMPNN, CoMPT) and pre-trained (GROVER, GraphMVP, MolCLR, GEM, DVMP, SMICLR) |

The paper reports state-of-the-art results on all 14 datasets, and the ablations test the mechanism directly: performance against SMILES mask ratio, against graph mask ratio, and **against the overlap ratio between the two masks** (0%, 25%, 50%, 75%, 100%, on all benchmarks). Downstream performance is best at 0% overlap, i.e. with non-overlapping masks.

For a fair comparison the authors also re-implement MolCLR and DVMP with the same encoder networks MoleSG uses.

Only the pre-trained graph encoder is fine-tuned. The authors give two reasons: the compared methods use a single modality downstream, and the shared backbone, pre-trained on both modalities, is not suited to single-modality input. Combining both encoders during fine-tuning is analysed in the supplement.

## Limitations noted by the authors

The paper states no limitations. It names two directions for future work: applying the multi-modality pre-training to protein representation learning, since proteins also have sequence and graph representations, and extending non-overlapping masking to other joint pre-training on multi-modal data.

## Summary

- SMILES carries global context, graphs carry local structure, and prior multimodal work aligns them only at the whole-molecule level
- MoleSG swaps contrastive alignment for **masked reconstruction** through a shared Transformer
- The mechanism is **non-overlapping masking**: atom tokens are indexed against graph nodes, then the masks are made disjoint
- So every atom masked in one view is visible in the other, which encourages atom-level cross-modal interaction
- 250K ZINC15 for pre-training, 14 MoleculeNet datasets with scaffold splits, 3 seeds
- Overlap ablation: downstream performance is best at 0% overlap
- **Fine-tuning uses only the pre-trained graph encoder**; the SMILES branch and the shared backbone are not used downstream

## References

- Shen et al., [Complementary multi-modality molecular self-supervised learning via non-overlapping masking](https://doi.org/10.1093/bib/bbae256), *Brief. Bioinform.* **25**(4) (2024) — the paper reviewed here
- Liu et al., [Pre-training molecular graph representation with 3D geometry](https://arxiv.org/abs/2110.07728) (ICLR 2022) — GraphMVP
- Wang et al., [MolCLR: molecular contrastive learning of representations via graph neural networks](https://doi.org/10.1038/s42256-022-00447-x), *Nat. Mach. Intell.* (2022)
