---
title: "GFM #3 — Challenges: the three heterogeneities"
date: 2025-07-01
description: "Feature, structure and task heterogeneity, and why each one is hard · SVD projection, text encoders and projection layers · over-smoothing and over-squashing as the price of depth · explicit versus implicit task alignment · and the assessment that closes each section"
category: review
updated: 2026-12
lang: en
topic: Graphs
venue: arXiv
venueYear: 2025
group: gfm-3-challenges
tags: [review, graph foundation models, heterogeneity, over-smoothing, transfer learning]
---

> Wang, Zehong, et al. "Graph Foundation Models: A Comprehensive Survey." *arXiv*, 21 May 2025, [arxiv.org/abs/2505.15116](https://arxiv.org/abs/2505.15116). Preprint.
> [paper list](https://github.com/Zehong-Wang/Awesome-Foundation-Models-on-Graphs)

**Series** · [#1 Introduction](../gfm-1-introduction-en/) · [#2 Background](../gfm-2-background-en/) · #3 Challenges · [#4 Framework](../gfm-4-framework-en/) · [#5 Universal](../gfm-5-universal-en/) · [#6 Task-specific](../gfm-6-task-specific-en/) · [#7 Domain-specific](../gfm-7-domain-specific-en/) · [#8 Theory](../gfm-8-theory-en/) · [#9 Datasets](../gfm-9-datasets-en/) · [#10 Unsolved](../gfm-10-open-questions-en/)

Chapter 3 is about a thousand words: it names three problems and the remedies in use, and leaves the methods themselves to chapters 5, 6 and 7. The questions those three method censuses answer are set here.

<figure>
<img src="/assets/fig/gfm-challenges.png" alt="Feature, structure and task heterogeneity across graph domains" width="1880" height="1471" loading="lazy">
<figcaption><b>Three ways graphs refuse to be one thing.</b> <b>(a)</b> Node features are not even the same length across datasets &mdash; and the two citation networks disagree with each other, not just with the molecule. <b>(b)</b> A benzene ring and a triadic closure are both recurring motifs that mean completely different things. <b>(c)</b> Node, link and graph tasks each need knowledge the others do not.
<br><span class="credit">Wang et al., <a href="https://arxiv.org/abs/2505.15116">Graph Foundation Models: A Comprehensive Survey</a>, arXiv:2505.15116 &#183; paper figure, Fig. 3</span></figcaption>
</figure>

<mark>Graph data is heterogeneous across domains in three separate ways, and a single unified model has to survive all three.</mark> The chapter takes them one section at a time and ends each section with an assessment of the remedies in use.

## Feature heterogeneity

Differences in node, edge or graph-level features across datasets, from two sources.

**Domain-specific differences** are the first source: graphs from different fields encode different semantics. A citation network describes academic relationships through titles, authors and abstracts; a molecular graph describes a compound through atom types, bond orders and spatial configuration. Those are not the same kind of object and they do not have the same dimension.

**Preprocessing inconsistency** is the second. Different feature-extraction pipelines produce incompatible features *even within the same domain*. The chapter's example is two citation networks: Cora encodes each node as a 1,433-dimensional one-hot vector of keywords, Pubmed as a 500-dimensional TF-IDF vector, so their input feature spaces differ.

Remedies in use: singular value decomposition (SVD) to project features into a shared latent space; large language models as **text encoders**, so that a node is described in words and the words are encoded; graph-specific **feature projection layers**. The chapter's verdict is that a general and adaptive solution for heterogeneous feature alignment **remains an open research direction**.

## Structure heterogeneity

Differences in topological patterns across datasets. The chapter notes that graph structure plays a crucial role in downstream reasoning, and that structural patterns vary widely enough across domains that a GNN (graph neural network) which generalises across graph types is hard to design. Molecules contain recurring chemical motifs such as benzene rings; social networks emphasise relational structures such as triadic closures; the model has to be structurally adaptive rather than tuned to either.

The chapter states that adding depth or capacity is not a sufficient solution, because it introduces **over-smoothing and over-squashing**. Over-smoothing is the older result — a graph convolution is a form of Laplacian smoothing, so stacking enough of them drives node representations towards each other until they stop being distinguishable. Over-squashing is the complementary failure: the receptive field grows exponentially with depth while the vector carrying it stays the same size, so long-range information is compressed past recovery. The chapter adds that the locality bias of message-passing GNNs limits their ability to capture global structure.

Remedies in use: structure-aware data augmentation, graph prompt tuning, discrete structural codebooks. The verdict: current approaches **still struggle to adapt to the full spectrum** of real-world graph structures.

## Task heterogeneity

Different learning objectives need different modelling strategies and different inductive biases.

| Level | What is predicted | What the model needs |
| --- | --- | --- |
| Node | a label per node | local neighbourhood information |
| Link | presence or type of an edge between a pair | pairwise and relational structure |
| Graph | a property of the whole graph | subgraph motifs and global dependencies |

A node classifier relies on locality; a graph classifier needs a global summary. The chapter contrasts this with natural language processing, where many tasks can be reformulated as question answering, whereas graph tasks differ substantially in formulation and underlying assumptions. Two families of remedy: **explicit alignment**, which reformulates diverse tasks into one unified objective such as link prediction, subgraph classification or tree classification, and **implicit alignment**, which leaves task definitions alone and aims to learn representations that generalise across tasks. [Part #5](../gfm-5-universal-en/) shows what each looks like in practice. The verdict here: a universal GFM (graph foundation model) that adapts seamlessly across task types **remains challenging and largely unsolved**.

## Limitations noted by the authors

<mark class="blue">Each section ends by stating that the existing remedies mitigate the problem without solving it.</mark> The chapter's own assessments:

- Feature heterogeneity — the remedies often depend on domain knowledge or handcrafted mappings, or introduce scalability bottlenecks; GraphAny, which builds inductive features from relative rather than absolute information, is named as a promising direction, and a general, adaptive solution remains open
- Structure heterogeneity — structure-aware augmentation, graph prompt tuning and structural codebooks still struggle to adapt to the full spectrum of real-world graph structures
- Task heterogeneity — despite explicit and implicit alignment, a universal GFM that adapts seamlessly across task types remains a challenging and largely unsolved goal

## Summary

- Three sources of heterogeneity, all open: **feature**, **structure**, **task**
- Feature heterogeneity has two halves — domain semantics, and preprocessing differences inside one domain; remedies are SVD projection, text encoders, feature projection layers
- For structure heterogeneity, adding depth is not a sufficient fix: over-smoothing collapses node representations, over-squashing crushes long-range information
- Task heterogeneity means node, link and graph levels want different inductive biases; explicit alignment reformulates the task, implicit alignment learns task-general representations without reformulation
- Every remedy named here is a mitigation, and the chapter says so in each case
- The fixes themselves are deferred to the three method chapters, which is what makes this the setup for the rest of the paper

## References

- Wang et al., [Graph Foundation Models: A Comprehensive Survey](https://arxiv.org/abs/2505.15116), *arXiv* (2025) — the paper reviewed here; chapter 3 is this part
- Li et al., [Deeper Insights into Graph Convolutional Networks for Semi-Supervised Learning](https://arxiv.org/abs/1801.07606), *AAAI* (2018) — graph convolution as Laplacian smoothing, the over-smoothing result
- Alon & Yahav, [On the Bottleneck of Graph Neural Networks and its Practical Implications](https://arxiv.org/abs/2006.05205), *ICLR* (2021) — over-squashing
- Liu et al., [One for All: Towards Training One Graph Model for All Classification Tasks](https://arxiv.org/abs/2310.00149), *ICLR* (2024) — text descriptions as the shared feature space, one of the remedies for feature heterogeneity
