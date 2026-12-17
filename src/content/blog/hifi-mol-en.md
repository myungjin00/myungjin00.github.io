---
title: "HiFi-Mol: two views pretrained apart, joined at the prediction head"
date: 2026-12-17
description: "A hierarchical graph branch masked by fragment rather than by atom · fingerprints tokenized and pretrained with masked language modelling · the two views never meet until fine-tuning · eleven MoleculeNet benchmarks under the scaffold split"
category: review
updated: 2026-12
lang: en
topic: Cheminformatics
subtopic: Representation
venue: CIKM
venueYear: 2026
group: hifi-mol
tags: [review, multi-view, molecular representation, self-supervised, fingerprints]
---

> Yun, Gwang-Hyeon, Jong-Hoon Park, Bing Hu, Helen Chen, Anita Layton, and Young-Rae Cho. "Multi-View Molecular Representation Learning with Hierarchical Graphs and Contextualized Fingerprints." *Proceedings of the 35th ACM International Conference on Information and Knowledge Management (CIKM '26)*, Rome, Italy, 2026, [doi.org/10.1145/3799682.3840948](https://doi.org/10.1145/3799682.3840948).
> [arXiv:2609.15611](https://arxiv.org/abs/2609.15611)

## Two views that are usually not treated as equals

Molecular property prediction has two long-standing inputs. One is the atom–bond [graph](../gnn-en/), learned end to end. The other is a [fingerprint](../descriptors-fingerprints-en/) — a fixed binary or count vector over predefined substructural patterns.

The paper's framing is that these are two *views* of the same molecule with different inductive biases, and that existing pretraining methods rarely treat both as learnable views within one framework. Graph pretraining methods (AttrMask, ContextPred, GraphCL, MolCLR) rely on atom-level or graph-level objectives, which leaves explicit supervision of functional groups, ring systems and pharmacophores relatively underexplored. Fingerprints, meanwhile, are typically appended as static auxiliary vectors and concatenated shallowly with a graph embedding, which limits their ability to model how descriptors relate to each other.

HiFi-Mol pretrains both sides, each with its own objective, and <mark>never puts the two views in a shared pretraining space</mark>. The views meet only during downstream adaptation, as two projected vectors concatenated before an MLP head.

## The graph branch: hierarchy, then fragment-aware masking

<figure>
<img src="/assets/fig/hifimol-f1.jpg" alt="Hierarchical molecular graph with atom, fragment and global levels, and fragment-aware masking propagating down to atoms" width="660" height="360">
<figcaption><b>Figure 1.</b> The hierarchical graph and the masking. (a) BRICS cleavage followed by SSSR ring refinement gives fragment nodes, which sit between the atom nodes and a single virtual global node. (b) Fragment-aware masking picks <b>fragment</b> nodes and propagates the mask down to their constituent atoms and incident bonds.
<br><span class="credit">Yun et al., <a href="https://doi.org/10.1145/3799682.3840948">CIKM '26</a> &#183; paper figure, Figure 1</span></figcaption>
</figure>

The graph has three levels of node — atoms, fragments, and one global node for the molecule — connected by chemical bonds plus directed hierarchical edges (atom↔fragment, fragment↔fragment, fragment↔global).

Fragments come from a two-stage [decomposition](../fragmentation-en/): BRICS cuts retrosynthetically meaningful bonds, then SSSR-based refinement splits coarse ring-containing fragments into smaller cyclic units. Each fragment is canonicalized to a SMILES string and mapped to a dictionary ID; anything appearing fewer than 10 times becomes `<UNK>`.

Fragment-aware masking (FAM) is the paper's masking scheme for the graph branch. The authors note that a masked atom can often be inferred from its local neighbourhood; FAM therefore samples **fragment** nodes at ratio 0.15 and masks every atom belonging to them, plus every bond incident to a masked atom. If that lands below a 25% atom-masking ratio, extra atoms are sampled at random to top it up. The 0.15 is the fraction of *fragments* selected, not of atoms hidden.

Two independently masked views are generated per molecule, and both go through the same 5-layer GINE encoder (hidden dimension 300).

## Five objectives at four resolutions

<figure>
<img src="/assets/fig/hifimol-f2.jpg" alt="HiFi-Mol framework: graph pretraining with five heads, fingerprint pretraining with ChemFLM, and downstream concatenation" width="660" height="386">
<figcaption><b>Figure 2.</b> The framework. (a) Two FAM views through a shared GINE encoder, with five prediction heads. (b) SMILES tokens and active fingerprint tokens concatenated into one sequence for masked language modelling. (c) Downstream: three pooled graph summaries and one pooled fingerprint summary, projected, concatenated, predicted.
<br><span class="credit">Yun et al., <a href="https://doi.org/10.1145/3799682.3840948">CIKM '26</a> &#183; paper figure, Figure 2</span></figcaption>
</figure>

The graph encoder is trained against five losses at once:

| level | objective |
| --- | --- |
| molecule | InfoNCE between the global-node embeddings of the two FAM views, τ = 0.1, in-batch negatives |
| fragment | classify the masked fragment's dictionary ID |
| atom | classify the masked atom's type |
| bond | classify the bond type from the two endpoint representations |
| geometry | regress the Euclidean distance between sampled atom pairs |

The 3D coordinates behind the distance loss come from the pretraining corpus and are used **only** there; nothing downstream takes 3D input. The five losses are balanced automatically with Kendall's uncertainty weighting, one learnable variance per objective, with no hand-tuned coefficients.

<mark class="blue">The contrastive loss here is within the graph view, between two maskings of the same molecule — it is not a graph-to-fingerprint alignment.</mark>

Pretraining corpus: PCQM4M-v2, 3.3M molecules, 100 epochs, batch 1,024, AdamW at 1e-4, OneCycle with 10% warmup. About 50 hours on one RTX A6000.

## The fingerprint branch: descriptors as tokens

Seven fingerprint families are computed: ECFP4 and ECFP6 (local circular environments), FCFP4 and FCFP6 (pharmacophoric features), ATOMPAIR (long-range topological relations), TOPTOR (torsional fragments), and MACCS (interpretable structural keys).

Only the *active* entries are kept, and each becomes a discrete token of the form `<fp_name_index_value>` carrying family, bit index and count. These tokens are concatenated behind the molecule's SMILES tokens into one joint sequence, with a segment embedding marking which part each token came from, and the whole thing is trained with masked language modelling at 15%. The encoder is ChemFLM, a ModernBERT-based fingerprint language model (12 layers, hidden size 1024) that comes from prior work on DNA-encoded library screening and was pretrained on 4.4M molecules from AIRCHECK, ChEMBL and MOSES. About 500 hours on one RTX 4090.

The fingerprint branch therefore reads SMILES as well; the paper describes the objective as capturing dependencies among fingerprint descriptors while drawing on SMILES-derived molecular context.

Downstream, the graph gives three summaries — mean-pooled atoms, max-pooled fragments, the global node — concatenated and projected to 128 dimensions; the fingerprint branch gives one mean-pooled summary projected to 128; the 256-dimensional concatenation goes to a task head.

## Results

Eleven MoleculeNet benchmarks under the [scaffold split](../data-splitting-en/), 8 classification and 3 regression, ROC-AUC and RMSE, mean ± std over 3 seeds, against 12 pretrained baselines.

The headline: average ROC-AUC **76.15** against **74.10** for MolCLR, the strongest baseline — 2.05 points, which the paper reports as a 2.77% relative improvement. The single-view variants land at 74.23 (graph-only) and 74.90 (fingerprint-only), both above the best baseline average.

Per dataset, head to head, graph-only beats fingerprint-only on BBBP, Tox21, ToxCast and BACE; fingerprint-only wins on HIV, MUV, ClinTox and SIDER. The paper reads this split as evidence of complementarity. Taking the three variants together, one of them is best overall on 7 of 8 classification datasets (Tox21 is the exception, where HiMol's 76.82 leads).

On regression the paper describes the full model as competitive: it is second-best on ESOL (0.869, behind its own graph-only variant at 0.861) and on FreeSolv (2.358, behind HiMol's 2.042), while on Lipophilicity graph-only's 0.718 beats the full model's 0.743. The authors note that the graph-based hierarchical models (HiMol and the graph-only variant) are strong on ESOL and FreeSolv, and read the smaller gains from multi-view integration as a sign that some regression targets may already be modelled well by hierarchical graph representations.

Ablations remove one component at a time, by change in average AUC: global contrastive −1.23, FAM replaced by random masking −0.91, fragment ID −0.81, distance −0.70, atom-and-bond −0.29. The paper reads these as complementary supervision signals, and the small atom-and-bond drop as local bonding patterns being partly recoverable from the other objectives. Swapping the GIN backbone for GCN, GAT or GraphSAGE on BBBP, BACE, HIV and MUV keeps results competitive; the paper reports GIN as the strongest, though GraphSAGE is higher on BACE (82.73 against 81.84).

<figure>
<img src="/assets/fig/hifimol-f3.jpg" alt="Bar chart of Mean Tanimoto@5 and Scaffold Match@5 on Tox21 and ToxCast, with and without fragment-aware masking" width="660" height="278">
<figcaption><b>Figure 3.</b> Retrieval quality of the pretrained graph encoder, before any fingerprint integration. Top-5 neighbours are retrieved by cosine similarity in embedding space, then scored by ECFP4 Tanimoto and by Bemis–Murcko scaffold match. FAM gains +0.023 Tanimoto@5 on both datasets, +0.034 and +0.030 Scaffold Match@5.
<br><span class="credit">Yun et al., <a href="https://doi.org/10.1145/3799682.3840948">CIKM '26</a> &#183; paper figure, Figure 4</span></figcaption>
</figure>

## Limitations noted by the authors

The conclusion (§6) names two limitations and two directions for future work:

- 3D geometry is used only as pretraining supervision (the interatomic-distance target), not as a downstream input
- Dual-view integration does not always improve on the single-view variants for regression tasks, as on ESOL and Lipophilicity above
- Future work: scalable cross-view interaction mechanisms between hierarchical topology and descriptor semantics, and extension to equivariant 3D molecular modelling

## Summary

- Two views, each pretrained alone: a hierarchical atom–fragment–global graph, and seven fingerprint families tokenized into a joint SMILES–fingerprint sequence
- Fragment-aware masking hides whole BRICS/SSSR fragments with their atoms and bonds, not isolated atoms
- Five graph objectives — global contrastive, fragment ID, atom type, bond type, interatomic distance — balanced by uncertainty weighting; 3D is a pretraining target only
- No cross-view contrast anywhere: the InfoNCE pairs are two maskings of the same graph, and the views meet only as concatenated vectors at fine-tuning
- 76.15 average ROC-AUC over 8 MoleculeNet classification sets, 2.05 points above MolCLR; on regression, fusion does not beat the graph-only variant on ESOL or Lipophilicity

## References

- Yun et al., [Multi-view molecular representation learning with hierarchical graphs and contextualized fingerprints](https://doi.org/10.1145/3799682.3840948), CIKM '26 — the paper reviewed here
- Zang et al., [Hierarchical molecular graph self-supervised learning for property prediction](https://doi.org/10.1038/s42004-023-00825-5), *Commun. Chem.* **6**, 34 (2023) — HiMol, the hierarchical-graph baseline
- Wang et al., [MolCLR: molecular contrastive learning of representations via graph neural networks](https://doi.org/10.1038/s42256-022-00447-x), *Nat. Mach. Intell.* (2022) — the strongest classification baseline in the paper
- Kendall et al., [Multi-task learning using uncertainty to weigh losses](https://arxiv.org/abs/1705.07115) (CVPR 2018) — the loss-weighting scheme used for the five graph objectives
