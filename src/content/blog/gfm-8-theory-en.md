---
title: "GFM #8 — Theory: scaling, emergence and transferability"
date: 2025-08-11
description: "Emergence and scaling laws on molecular, atomic and temporal graphs · what two studies on general graphs found · single-task transferability at node, link and graph level · graphons, substructures and subtrees as candidate transferable patterns, and the limitation the chapter names for each"
category: review
updated: 2026-12
lang: en
topic: Graphs
venue: arXiv
venueYear: 2025
group: gfm-8-theory
tags: [review, graph foundation models, scaling, transfer learning, expressiveness]
---

> Wang, Zehong, et al. "Graph Foundation Models: A Comprehensive Survey." *arXiv*, 21 May 2025, [arxiv.org/abs/2505.15116](https://arxiv.org/abs/2505.15116). Preprint.
> [paper list](https://github.com/Zehong-Wang/Awesome-Foundation-Models-on-Graphs)

**Series** · [#1 Introduction](../gfm-1-introduction-en/) · [#2 Background](../gfm-2-background-en/) · [#3 Challenges](../gfm-3-challenges-en/) · [#4 Framework](../gfm-4-framework-en/) · [#5 Universal](../gfm-5-universal-en/) · [#6 Task-specific](../gfm-6-task-specific-en/) · [#7 Domain-specific](../gfm-7-domain-specific-en/) · #8 Theory · [#9 Datasets](../gfm-9-datasets-en/) · [#10 Unsolved](../gfm-10-open-questions-en/)

Chapter 8 covers two theoretical topics: emergence and scaling laws, and transferability. It opens by noting that scaling laws have been studied extensively in language models, while replicating them in graph models "remains an ongoing challenge".

## Scaling on well-structured graphs

The chapter places current graph scaling studies mainly in well-structured domains such as molecular and atomic systems. Its explanation is that these graphs have "naturally predefined structures where individual components carry intrinsic semantics, akin to the structured nature of language with its grammatical rules", and that this structural consistency facilitates scaling.

The evidence cited: JMP pretrains on about 120 million atomic systems and needs little labelled data for downstream adaptation; DPA-2 uses multi-task pretraining over 10 million atomic structures. Among the studies the chapter describes as attempts "to further quantify emergence", Frey et al. report scaling exponents of **0.17** for the largest dataset and **0.26** for equivariant GNN-based interatomic potentials, measured as gains in pretraining loss. A second analysis finds that molecular scaling depends on modality, data regime, split strategy and model capacity (the four findings are summarised in [part #7](../gfm-7-domain-specific-en/)).

Beyond molecules, the chapter reports scaling on temporal graphs: MiNT pretrains on 64 of 84 dynamic transaction networks, beats per-dataset models zero-shot on the remaining 20, and improves consistently as the number of training networks grows.

## Scaling on general graphs

For general-purpose GFMs (graph foundation models), the chapter describes scaling as largely unexplored and reports two studies. Under supervised learning, with up to 100 million parameters and 50 million samples, model depth plays a pivotal role, and the number of graph instances is an ineffective measure of data volume because graphs differ in size; the number of **nodes or edges** is proposed instead. Under self-supervised learning, the pretraining loss keeps improving with data and model size while downstream performance remains highly sensitive to architecture and pretext task, with no clear scaling trend, so the authors of that study argue that existing graph self-supervised frameworks may not yet suit scalable GFMs.

## Single-task transferability

The chapter first asks what makes transfer hard within one task type.

| Level | What has to generalise | Why it is hard | What has been proposed |
| --- | --- | --- | --- |
| Node | homophily and heterophily — neighbours alike, or neighbours unalike | standard GNNs (graph neural networks) generalise poorly when asked to serve both jointly | textual descriptions for context; learnable prediction aggregation |
| Link | local and global proximity | message passing lacks the expressiveness to capture link isomorphism | labelling tricks, positional embeddings |
| Graph | motif distributions | motif sets differ across graphs, and 1-WL (one-dimensional Weisfeiler-Leman) bounds what a GNN can encode | disentangled representation learning, invariance learning, expressive GNNs |

The graph-level row notes that even if shared motif sets can be identified, standard GNN architectures may fail to encode them.

## Cross-task transferability

Section 8.2 opens with a comparison to other modalities: on text the transferable patterns can be taken as tokens, words and phrases, on images as contours, colours, textures and edges. For graphs it reviews three candidates.

**Graphon.** A graphon is the continuous generative pattern a family of graphs can be read as samples from. If two graphs are drawn from the same one they share topological properties, and bounds on their embeddings follow; one line of work maps pretrained graphs into a graphon space and guarantees transfer when the target can be generated inside it.

**Substructures.** Triangles, stars and k-cliques recur across domains, and subgraph-based frameworks encode sampled subgraphs with a GNN. The theoretical support comes through stability — effective transfer should be insensitive to small perturbations — and through the result that transfer is feasible when two graphs discretise the same underlying space, with the similarity of their ego-graph (a node with its neighbourhood) distributions correlating with transferability.

**Subtrees.** Message-passing GNNs are bounded by the 1-WL test and struggle to distinguish stars, conjoint cycles or k-cliques. Subtrees are proposed because message passing captures them fully, and theoretical guarantees on stability, transferability and generalisation have been established for them.

<mark class="blue">The chapter presents graphons, substructures and subtrees as three candidate definitions of the transferable pattern on graphs, and names a limitation for each.</mark>

## Limitations noted by the authors

- **Scaling** — whether scaling laws inherently exist in graph learning is left as an open question, along with what would be needed to achieve them; existing scaling analyses of new models are often limited to small graph datasets or to model scaling without data scaling
- **Graphons** — the strong underlying assumptions limit applicability to real-world graphs, and even when they hold, identifying a shared graphon across a large set of cross-domain graphs remains a significant challenge
- **Substructures** — the same motif can carry different meanings in different domains, and motifs are not always learnable by message-passing GNNs
- **Subtrees** — tree-based representations inherently discard certain structural dependencies, which can lead to information loss

Chapter 10.5 returns to the topic: graphs "encode complex, often manually defined relationships", which makes their transferable knowledge less intuitive than in text or images, and a comprehensive theoretical framework to define and quantify transferable knowledge within and across graph domains is still needed.

## Summary

- Graph scaling evidence comes mainly from molecular and atomic systems, which the chapter explains by their language-like predefined structure, plus temporal transaction networks (MiNT)
- Exponents of 0.17 and 0.26 are reported in chemistry, and molecular scaling depends on modality, data regime, split strategy and capacity
- On general graphs, supervised scaling is better measured in nodes or edges than in graph counts, and self-supervised scaling improves the pretraining loss without a clear downstream trend
- Within a single task, node, link and graph levels each face a different difficulty, and the graph-level one includes the 1-WL expressiveness bound
- Across tasks, the candidate transferable patterns are graphons, substructures and subtrees, each with a limitation the chapter names

## References

- Wang et al., [Graph Foundation Models: A Comprehensive Survey](https://arxiv.org/abs/2505.15116), *arXiv* (2025) — the paper reviewed here; chapter 8 is this part
- Frey et al., [Neural scaling of deep chemical models](https://doi.org/10.1038/s42256-023-00740-3), *Nat. Mach. Intell.* (2023) — the fitted scaling exponents quoted above
- Chen et al., [Uncovering Neural Scaling Laws in Molecular Representation Learning](https://arxiv.org/abs/2309.15123), *NeurIPS* (2023) — the modality, regime, split and capacity findings
- Ma et al., [Do Neural Scaling Laws Exist on Graph Self-Supervised Learning?](https://arxiv.org/abs/2408.11243), *arXiv* (2024) — the self-supervised loss improves with scale, downstream performance shows no clear trend
- Wang et al., [GFT: Graph Foundation Model with Transferable Tree Vocabulary](https://arxiv.org/abs/2411.06070), *NeurIPS* (2024) — subtrees as the transferable pattern
