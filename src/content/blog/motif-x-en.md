---
title: "MoTIF-X: motifs as the anchor that holds three views together"
date: 2026-12-17
description: "Many multimodal molecular models fuse late · MoTIF-X turns motifs, SMILES and torsion angles into one token sequence · two-stage pre-training on GEOM-Drugs, evaluated on ADME regression, MoleculeNet and drug–target interaction"
category: review
updated: 2026-12
lang: en
topic: Cheminformatics
subtopic: Representation
venue: arXiv
venueYear: 2026
group: motif-x
tags: [review, multimodal, motifs, molecular representation, interpretability]
---

> Mo, Linqing, Jiayu Zhou, and Bin Chen. "MoTIF-X: A Multimodal Tokenized Framework for Interpretable and Extensible Molecular Representation Learning." *arXiv*, 29 Sep. 2026, [arxiv.org/abs/2609.37384](https://arxiv.org/abs/2609.37384). Preprint.

## Where many multimodal molecular models stop

A molecule can be written as a 2D graph, as a SMILES string, as a set of substructures, or as a 3D conformer, and each description carries something the others blur. A common way to use more than one is to encode each view with its own network and then align the resulting vectors — a contrastive loss between whole-molecule embeddings, or a concatenation before the prediction head.

The paper's argument is that this keeps the views in separate representation spaces and only lets them meet at a later stage, which limits fine-grained integration and the joint modelling of chemically coupled features — a substructure, say, and the stretch of SMILES or the dihedral angles that describe it.

MoTIF-X answers with a different unit of exchange. Every view is converted into tokens, all tokens go into one Transformer sequence, and <mark class="blue">motifs are the tokens that the other two views are organised around</mark> — a motif token is derived from the molecular graph, so it carries the topology, and it sits in the same sequence as the SMILES and torsion tokens, so attention can route between them directly.

<figure>
<img src="/assets/fig/motifx-f1.jpg" alt="MoTIF-X: Stage I hierarchical contrastive learning, Stage II multimodal masked token modelling, and the two fine-tuning settings" width="660" height="702">
<figcaption><b>Figure 1.</b> The framework. <b>a</b>, Stage I aligns atom-pooled and fragment-level representations (local) and the two molecule-level representations derived from them (global). <b>b</b>, Stage II turns motifs, SMILES and torsion angles into one token sequence and trains a Transformer with masked token modelling. <b>c-d</b>, Fine-tuning for property prediction (motif + SMILES tokens) and for drug–target interaction (motif tokens + a protein token).
<br><span class="credit">Mo, Zhou &amp; Chen, <a href="https://arxiv.org/abs/2609.37384">arXiv:2609.37384</a> (2026) &#183; paper figure, Figure 1</span></figcaption>
</figure>

## Stage I: making a motif embedding mean something

Before motifs can anchor anything, a motif embedding has to be more than a vocabulary lookup. Stage I is where that happens.

Each molecule is cut into disjoint motifs that cover the graph, using a vocabulary mined once with Principal Subgraph Mining and then frozen for every later dataset. The pieces become nodes of a fragment graph, connected where the corresponding motifs are adjacent in the molecule. Two GINs (graph isomorphism networks) run in parallel — five message-passing layers on the molecular graph, two on the fragment graph, hidden dimension 300 throughout.

Two contrastive objectives tie the scales together. The **local** one pools atom embeddings inside each motif and pulls that pooled vector towards the fragment-node embedding of the same motif, with other fragments in the mini-batch as negatives. The **global** one does the same at molecule level, between the atom-pooled and fragment-pooled molecule vectors. Temperature and the global-loss weight are both set to 0.1.

The result is a motif representation grounded in its own atoms, not a symbol learned from scratch.

## Stage II: one sequence, three kinds of token

With the graph encoders frozen, Stage II builds the token sequence.

- **Motif tokens** are the sum of a motif's atom-pooled representation and its fragment-level representation.
- **SMILES tokens** come from a case-sensitive greedy longest-match tokeniser over the canonical string.
- **Torsion tokens** come from the dihedral angles of rotatable bonds, ordered by a depth-first traversal so the sequence is comparable across conformers, and discretised into 0.01-radian bins over $[-\pi, \pi]$.

The three are concatenated in that order, truncated or padded to 200 positions, and prefixed with a `[CLS]` token. A six-layer, six-head Transformer is then trained with masked token modelling: 15% of non-padding positions, with at least one from each modality present. SMILES and torsion positions follow the usual 80/10/10 corruption; at motif positions the graph-derived embedding stays in place as input and the model predicts the motif identity from context. Torsion prediction uses a Gaussian cross-entropy, which treats neighbouring angle bins as near-misses rather than as unrelated classes.

Pre-training runs on GEOM-Drugs — roughly 304,000 drug-like molecules, five lowest-energy conformers each, 1,504,295 molecule–conformer instances. A molecule contributes 4.58 motif tokens and 41.67 SMILES tokens on average, against 22.99 torsion tokens per conformer.

At fine-tuning the torsion tokens are dropped. Property prediction uses motif and SMILES tokens only, on the argument that reliable conformers are often unavailable in downstream datasets, so geometry is present in the weights but never in the input.

## Evaluation

| | |
| --- | --- |
| pre-training | GEOM-Drugs, ~304K molecules × 5 conformers |
| primary benchmark | OpenADMET ExpansionRx, nine ADME regression endpoints |
| supplementary | MoleculeNet — 8 classification, 2 regression, [scaffold](../data-splitting-en/) split 80:10:10 |
| protocol | official OpenADMET partitions, 10% of train held out for validation (seed 42), identical splits for every method |
| metrics | MAE per endpoint; MA-RAE, the macro-average of MAE divided by the test labels' mean absolute deviation |
| seeds | one pre-training run, five downstream seeds; test evaluated once at the validation-selected checkpoint |
| baselines | ECFP, GCN, GIN, MGSSL, GraphMVP, GraphFP, CheMeleon, MoLFormer, Uni-Mol — all re-run by the authors |

MoTIF-X has the lowest MAE on all nine endpoints and an MA-RAE of 0.626 against 0.687 for CheMeleon, the strongest baseline. On the eight MoleculeNet classification sets it averages 76.9 ROC-AUC against 75.8 for Uni-Mol, below the best baseline on Tox21 (75.9 against CheMeleon's 78.7) and BACE (82.1 against CheMeleon's 84.4).

<figure>
<img src="/assets/fig/motifx-f2.jpg" alt="MA-RAE of MoTIF-X against nine baselines, and across nine pre-training configurations" width="660" height="191">
<figcaption><b>Figure 2.</b> Overall error on OpenADMET ExpansionRx, lower is better. <b>Left</b>, against the baselines. <b>Right</b>, across pre-training configurations: S, M and 3D are the SMILES, motif and torsion views; M (MLP) pools motifs into one vector instead of keeping them as separate tokens.
<br><span class="credit">Mo, Zhou &amp; Chen, <a href="https://arxiv.org/abs/2609.37384">arXiv:2609.37384</a> (2026) &#183; paper figure, Figure 2b,c</span></figcaption>
</figure>

The paper also sweeps pre-training configurations. SMILES-only pre-training lands at 0.894 and adding 3D to it reaches 0.867; the motif settings all do better. Keeping motifs as separate tokens (0.771) beats pooling them into one vector (0.824), which the paper takes as support for token-level contextualisation. **Stage I only**, which uses the full motif-plus-SMILES input but skips Stage II, sits at 0.794, close to motif-only pre-training; the authors read this as evidence that adding SMILES inputs alone does not account for the gain. **Stage II only**, with randomly initialised frozen graph encoders, reaches 0.832 — better than S+3D but worse than M, which the paper reads as motif decomposition helping even without Stage I, with graph-grounded initialisation making better use of the motif tokens.

## Carrying the same tokens into drug–target interaction

The paper extends the framework to drug–target interaction (DTI) prediction to assess interaction-level modelling. ProtBERT encodes the protein, the mean-pooled 1,024-dimensional vector is projected into the same 300-dimensional space, and it enters the Transformer as a *single* protein token beside the molecule's motif tokens.

On a BindingDB IC50 regression set the model reaches PCC (Pearson correlation coefficient) 0.8858, and transferred without fine-tuning to a ChEMBL set with every BindingDB training compound removed, PCC 0.6147. For classification across BIOSNAP, BindingDB, DAVIS and the Unseen Drugs / Unseen Targets settings, the full model averages 77.8 AUPR (area under the precision–recall curve), the best average among the compared methods. Multiple motif tokens beat a single motif token (75.8), and the two reduced variants — molecular pre-training only, DTI pre-training only — both fall short of the combination.

## Attribution

Because each molecular token is a chemically named substructure, final-layer attention from `[CLS]` to motif tokens is read as a substructure attribution score. On 756 STAT3 compounds from ChEMBL, each motif gets a ΔpIC50 — the difference in mean pIC50 between molecules that contain it and molecules that do not — and attribution correlates with |ΔpIC50| at Spearman ρ = 0.44 over motifs appearing in at least 10 molecules. Selecting the top 5% of motifs by |ΔpIC50|, the Top-1 hit rate is about 2.55× random.

<figure>
<img src="/assets/fig/motifx-f3.jpg" alt="Top-k hit rate against motif selection ratio, and motif attribution against activity change" width="660" height="230">
<figcaption><b>Figure 3.</b> <b>a</b>, Top-<i>k</i> hit rate — how often a globally activity-relevant motif is among the highest-attributed motifs of the molecule it sits in — against the fraction of motifs selected, with the random expectation as the dashed line. <b>b</b>, Top-ranked motifs plotted by activity change and attribution; both signs of ΔpIC<sub>50</sub> attract attribution.
<br><span class="credit">Mo, Zhou &amp; Chen, <a href="https://arxiv.org/abs/2609.37384">arXiv:2609.37384</a> (2026) &#183; paper figure, Figure 5a,b</span></figcaption>
</figure>

A case study follows the salicylamide motif of niclosamide through a predicted STAT3 interaction, a 430,185-molecule ChEMBL screen, and an AutoDock Vina pose at −6.702 kcal/mol whose predicted contacts involve atoms of that motif.

## Limitations noted by the authors

The Discussion (§3) names two limitations and some directions for extension:

- **3D at inference.** Geometry enters only during pre-training and explicit 3D input is not required downstream. This helps practical use, but tasks that depend strongly on spatial configuration, such as energetic and thermodynamic property prediction, remain to be evaluated in settings that use explicit 3D information at inference.
- **Model-derived explanations.** Motif-level attribution and attention are interpretable signals but not direct mechanistic evidence of binding. The STAT3 attribution analysis, the virtual screen and the docking provide computational consistency evidence rather than experimental confirmation of binding affinity or mechanism; prospective biochemical and structure–activity experiments are needed to validate the highlighted targets and substructures.
- **Extensions.** The token formulation could take further modalities (textual annotations, physicochemical descriptors, other structured signals) without redesign, and the motif-centred representation may support generative tasks such as motif-level editing, controllable generation and structure-guided optimisation.

## Summary

- Many multimodal molecular models encode each view separately and align the embeddings at the end; MoTIF-X puts every view into one token sequence instead
- **Motifs are the anchor**: motif tokens are built from the molecular graph in Stage I, then contextualised with SMILES and discretised torsion tokens in Stage II
- Stage I is hierarchical contrastive learning — atom-pooled against fragment embeddings locally, and the two molecule-level vectors globally
- Pre-training on GEOM-Drugs; MA-RAE 0.626 on OpenADMET ExpansionRx against 0.687 for the strongest baseline, and 76.9 average ROC-AUC on MoleculeNet
- Torsion tokens are dropped at fine-tuning, so geometry only ever reaches downstream tasks through the pre-trained weights
- Keeping motifs as separate tokens (0.771) outperforms pooling them into one vector (0.824)
- Attribution tracks activity variation (ρ = 0.44, Top-1 enrichment 2.55×); the authors present it, with the screen and docking, as computational consistency evidence rather than experimental confirmation

## References

- Mo, Zhou & Chen, [MoTIF-X: a multimodal tokenized framework for interpretable and extensible molecular representation learning](https://arxiv.org/abs/2609.37384) (arXiv, 2026) — the paper reviewed here
- Kong et al., [Molecule generation by principal subgraph mining and assembling](https://proceedings.neurips.cc/paper_files/paper/2022/hash/10424aaf6a4e2a984fcf43bee0edf53d-Abstract-Conference.html) (NeurIPS 2022) — the motif vocabulary
- Axelrod & Gómez-Bombarelli, [GEOM: energy-annotated molecular conformations](https://doi.org/10.1038/s41597-022-01288-4), *Sci. Data* **9**, 185 (2022) — the pre-training corpus
- Huang et al., [MolTrans: molecular interaction transformer for drug–target interaction prediction](https://doi.org/10.1093/bioinformatics/btaa880), *Bioinformatics* **37**(6) (2021) — the DTI benchmark protocol
- Elnaggar et al., [ProtTrans](https://doi.org/10.1109/TPAMI.2021.3095381), *IEEE TPAMI* (2021) — the protein encoder
