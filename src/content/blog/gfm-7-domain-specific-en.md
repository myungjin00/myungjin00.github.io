---
title: "GFM #7 — Domain-specific models: molecules and seven other domains"
date: 2025-08-11
description: "Three design principles for domain-specific GFMs · what counts as a molecular foundation model · pretrained on 120M atomic systems or 100M molecules · scaling findings on molecular graphs · algorithmic, document, heterogeneous, knowledge, temporal, academic and causal graphs · future directions per domain"
category: review
updated: 2026-12
lang: en
group: gfm-7-domain-specific
topic: Graphs
venue: arXiv
venueYear: 2025
tags: [review, graph foundation models, molecular ML, pretraining]
---

> Wang, Zehong, et al. "Graph Foundation Models: A Comprehensive Survey." *arXiv*, 21 May 2025, [arxiv.org/abs/2505.15116](https://arxiv.org/abs/2505.15116). Preprint.
> [paper list](https://github.com/Zehong-Wang/Awesome-Foundation-Models-on-Graphs)

**Series** · [#1 Introduction](../gfm-1-introduction-en/) · [#2 Background](../gfm-2-background-en/) · [#3 Challenges](../gfm-3-challenges-en/) · [#4 Framework](../gfm-4-framework-en/) · [#5 Universal](../gfm-5-universal-en/) · [#6 Task-specific](../gfm-6-task-specific-en/) · #7 Domain-specific · [#8 Theory](../gfm-8-theory-en/) · [#9 Datasets](../gfm-9-datasets-en/) · [#10 Unsolved](../gfm-10-open-questions-en/)

## Three design principles

Chapter 7 covers models that learn shared representations across related tasks within one domain, and opens with three design principles.

**Domain-specific expertise.** <mark class="blue">The chapter states that no universal inductive bias captures the characteristics of every domain, so domain-specific GFMs (graph foundation models) need customised architectures, pretraining paradigms and adaptation strategies.</mark> Its example: in molecular graphs subgraph-level augmentation is crucial, because aromatic rings and functional groups are preserved at the subgraph level, whereas knowledge graphs often need node- or edge-level augmentation to generate additional triplets.

**Task-agnostic representations.** Tasks within one domain are strongly correlated, so a common representation can serve several of them through multi-task learning, adversarial learning, augmentation or domain regularisation. Task interference and negative transfer are named as the cost, with task-aware output heads and task alignment strategies as the mitigation.

**Interpretability and trustworthiness.** The stated ambition is that a molecular GFM might help discover novel functional groups, reaction mechanisms or physicochemical properties, and the chapter names explainable AI techniques, uncertainty quantification and domain-specific validation as what that would require.

## Molecules: what makes the domain different

The paper lists the properties it says call for specialised models integrating symmetry-aware, self-supervised and physics-informed approaches.

- **Symmetry.** Molecular representations have to be invariant to rotation, translation and atom permutation.
- **Multiple scales.** Properties come from interactions spanning local functional groups up to global topology.
- **Quantum effects and conformers.** Flexible 3D geometry is not recoverable from 2D connectivity.
- **Scale of the space.** Models have to scale to an astronomically large molecular space.
- **Label cost.** Labelled data is limited because labels come from costly experiments.

## What counts as a molecular foundation model

Table 9 of the paper has 28 entries, in three backbone families: 9 graph-model rows, 6 language-model rows and 13 hybrid rows. In the table's task-alignment column, most graph-model rows are marked "N/A" and most language-model and hybrid rows "Explicit - QA", meaning tasks cast as question answering.

### Graph-model approaches

**3D and equivariant.** [MACE](../mace-en/) is listed as an equivariant foundation model for atomistic materials chemistry, preserving rotational and translational symmetry. JMP (Joint Multi-domain Pre-training) uses a GemNet-OC backbone and pretrains on roughly **120 million atomic systems** drawn from four sources — OC20 (100M), OC22 (8M), ANI-1x (2M) and Transition-1x (10M) — with energies and forces as the supervision, then fine-tunes on downstream atomistic tasks. DPA-2 does multi-task pretraining over 10 million atomic structures with symmetry-preserving GNN (graph neural network) layers plus transformer attention.

**2D and multi-task.** Mole-BERT puts masked-atom modelling and contrastive objectives on a GIN (graph isomorphism network). Graphium runs multi-task learning across quantum-mechanical and bioassay datasets. GROVER, which Table 9 lists with a GNN backbone, merges message passing with global self-attention, pretrained with 100 million parameters on 10 million unlabelled molecules, and reports gains on 11 property-prediction benchmarks.

**Efficiency.** MiniMol keeps a compact GNN with multi-task pretraining over quantum and biological assays, using fewer parameters while retaining predictive power; the chapter presents it as a trend toward more deployable, foundation-like GNNs.

### Language-model approaches

Because a molecule can be linearised, for instance as SMILES (simplified molecular-input line-entry system), transformer architectures can be applied to it directly. The chapter's text discusses GROVER in this section too, as a transformer applied directly to molecular graphs. DiG, built on a Graphormer-style design, models whole equilibrium conformer distributions rather than a single endpoint. GraphsGPT treats each node and edge as a unit and trains on 100 million molecules. GTFM specialises in ADMET (absorption, distribution, metabolism, excretion and toxicity). Then the pure-text branch: MolecularGPT enriches SMILES prompts with structural neighbour demonstrations, ESMFold runs a protein language model to atomic-resolution structure, GP-GPT maps genomic sequence to phenotype through a Llama-based model, and one entry investigates whether an LLM (large language model) alone can do zero- and few-shot property prediction. Text2Mol embeds textual queries and chemical representations such as [fingerprints](../descriptors-fingerprints-en/) into a shared space.

### Hybrid approaches

This is the largest group in the table. MolCA and UniMoT push GNN embeddings through a Q-Former into a frozen LLM, producing discrete molecule units that sit alongside text. GIT-Mol goes three-way with graph, text and image. GIMLET handles graph plus instruction in one model. InstructMol and MoleculeSTM use molecule–text contrastive pretraining; MoleculeSTM was trained on a corpus of over 280,000 structure–text pairs and evaluated on zero-shot structure–text retrieval and text-guided molecule editing. CLAMP aligns molecular encoders with bioassay descriptions for zero-shot discovery. ReLM generates candidate products with a GNN and ranks them with an LLM. MolGPS merges an MPNN (message-passing neural network) with transformer modules for scale. GALLON distils a GNN and an LLM into a single MLP (multilayer perceptron) for property prediction. Hybrid-LLM-GNN does crystals. These models overlap with [multimodal representation](../multimodal-en/) work more generally.

## Scaling findings on molecular graphs

The scaling evidence for molecules is reported in section 8.1.1 of the paper. It places current graph scaling studies mainly in "well-structured" domains such as molecular and atomic systems, which it describes as having "naturally predefined structures where individual components carry intrinsic semantics, akin to the structured nature of language with its grammatical rules."

JMP is the first example the survey gives; the JMP paper reports an average 59% improvement over training from scratch and matches or sets state of the art on 34 of 40 downstream tasks. The survey then summarises a data-centric scaling analysis of molecular representation learning in four findings:

- **Modality.** Graph-based and fingerprint-based encodings are the most data-efficient; SMILES-based representations improve least as the dataset grows.
- **Pretraining.** Pretraining helps substantially in low-data regimes and shows diminishing returns in high-data ones, where negative transfer can appear.
- **Data split.** Random splits yield the highest data efficiency; scaffold-based and imbalanced splits introduce distribution shift and lower it.
- **Capacity.** There is no straightforward relationship between dataset size and optimal model capacity — in some cases smaller datasets needed larger models.

## The other seven domains, briefly

| Domain | What is pretrained | As reported in the chapter |
| --- | --- | --- |
| Algorithmic graphs | mostly LLMs; one GNN solver (Triplet-GMPNN) | task-oriented solvers, instruction tuning, structure-aware encoding; GraphArena tracks correctness and hallucination |
| Document networks | text encoder + structure (PATTON, ConGraT, GLEM, TAPE, METAG) | prompt-based, multi-objective and hybrid graph–text co-modelling |
| Heterogeneous graphs | SELAR, PT-HGNN, HetGPT; language-model GaLM, HiGPT; hybrid Heterformer, THLM | self-supervised and prompting methods, then language-model and hybrid methods |
| Knowledge graphs | ULTRA, UltraQuery, KG-ICL, higher-order MOTIF | vocabulary-independent relation representations; zero-shot generalisation to unseen graphs |
| Temporal graphs | MiNT over 84 networks | pretrain on 64, test on 20 unseen; zero-shot beats per-dataset training |
| Academic networks | LitFM: citation retriever + instruction tuning | one model; targets citation hallucination |
| Causal graphs | Causal-LLM zero-shot pairwise queries | struggles on indirect chains; CLEAR shows sensitivity to phrasing and to node degree |

**Algorithmic graphs** are where the LLM-as-graph-reasoner literature lives: GraphWiz produces step-by-step traces, GCoder synthesises executable programs with compiler feedback as reward, PIE stages understand–design–execute, and a theoretical result shows logarithmic-depth transformers capture long-range graph dependencies better than fixed-depth transformers or GNNs on certain problems. **Temporal graphs**: MiNT outperforms temporal GNNs trained on individual datasets, and chapter 8 cites it as scaling evidence outside molecules, reporting that performance improves consistently with the number of training networks. **Causal graphs**: the CLEAR benchmark shows performance dropping on high-degree nodes and long paths, and results shifting with phrasing and context order.

## Limitations noted by the authors

Each domain section closes with future directions. For molecular graphs (section 7.2.4):

- equivariant GNN architectures that explicitly encode rotation and translation symmetries
- large-scale self-supervised pretraining on unlabelled molecules to improve generalisation and robustness, particularly on novel molecular scaffolds
- physics-informed networks that integrate quantum-chemical principles and physical laws
- multimodal retrieval-augmented strategies for interpretability and reliability in drug discovery and materials design

For the other domains, the stated limitations and directions are:

- **Algorithmic graphs** — retrieval-augmented reasoning over subgraphs, decomposition into subproblems, tool use, and more realistic benchmarks across scientific, social and biological domains
- **Document networks** — hierarchical prompting over section- and document-level context, contrastive augmentation over node text, edge descriptions and metadata, and multilingual pretraining
- **Heterogeneous graphs** — multimodal integration, interpretability through aligned embeddings, models that adapt to evolving structure, computational scalability and standardised evaluation
- **Knowledge graphs** — relations beyond binary ones, such as temporal or n-ary relations, multimodal knowledge, and interpretability, controllability and scalability for sensitive domains
- **Temporal graphs** — LLM performance declines as graph size and temporal density grow; proposed directions are hierarchical temporal abstraction, adaptive serialisation and hybrid GNN–LLM architectures
- **Academic networks** — temporal citation patterns, multimodal signals such as figures, tables and equations, and instruction tuning over task compositions
- **Causal graphs** — Causal-LLM struggles with indirect causal chains; proposed directions are causal prompting with domain priors, uncertainty-aware embeddings from noisy sources, and multimodal causal inference

## Summary

- Three design principles: domain-specific expertise, task-agnostic representations, interpretability and trustworthiness; for molecules the chapter states that semantic units such as rings and functional groups are preserved at the subgraph level
- Pretraining corpora in the molecular section range from ~120M atomic systems with energy/force labels (JMP) and 10M atomic structures (DPA-2) to 10M (GROVER) and 100M (GraphsGPT) unlabelled molecules
- Hybrid GNN–LLM models are the largest group in the molecular table, and most of them cast tasks as question answering
- The survey's summary of molecular scaling findings: results depend on modality, data regime, data split and model capacity
- Reported zero-shot or cross-dataset transfer results in the chapter include molecules (CLAMP), knowledge graphs (ULTRA, UltraQuery) and temporal graphs (MiNT)

## References

- Wang et al., [Graph Foundation Models: A Comprehensive Survey](https://arxiv.org/abs/2505.15116), *arXiv* (2025) — the paper reviewed here; chapter 7 is this part
- Shoghi et al., [From Molecules to Materials: Pre-training Large Generalizable Models for Atomic Property Prediction](https://arxiv.org/abs/2310.16802), *ICLR* (2024) — JMP; ~120M systems, 59% average improvement over scratch, 34/40 tasks
- Liu et al., [Multi-modal Molecule Structure-text Model for Text-based Retrieval and Editing](https://arxiv.org/abs/2212.10789), *Nat. Mach. Intell.* (2023) — MoleculeSTM; 280k structure–text pairs, zero-shot retrieval and editing
- Rong et al., [Self-Supervised Graph Transformer on Large-Scale Molecular Data](https://arxiv.org/abs/2007.02835), *NeurIPS* (2020) — GROVER; 100M parameters on 10M unlabelled molecules
- Chen et al., [Uncovering Neural Scaling Laws in Molecular Representation Learning](https://arxiv.org/abs/2309.15123), *NeurIPS* (2023) — the modality, regime, split and capacity findings summarised above
