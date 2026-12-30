---
title: "GFM #9 — Dataset resources: the benchmark catalogue"
date: 2025-08-11
description: "Forty-five datasets across eight domains, sorted by task · the six benchmark collections they come from · what the table covers, from task types to two node-count conventions · the benchmark limitations the survey states in section 10.3"
category: review
updated: 2026-12
lang: en
topic: Graphs
venue: arXiv
venueYear: 2025
group: gfm-9-datasets
tags: [review, graph foundation models, benchmarks, datasets, evaluation]
---

> Wang, Zehong, et al. "Graph Foundation Models: A Comprehensive Survey." *arXiv*, 21 May 2025, [arxiv.org/abs/2505.15116](https://arxiv.org/abs/2505.15116). Preprint.
> [paper list](https://github.com/Zehong-Wang/Awesome-Foundation-Models-on-Graphs)

**Series** · [#1 Introduction](../gfm-1-introduction-en/) · [#2 Background](../gfm-2-background-en/) · [#3 Challenges](../gfm-3-challenges-en/) · [#4 Framework](../gfm-4-framework-en/) · [#5 Universal](../gfm-5-universal-en/) · [#6 Task-specific](../gfm-6-task-specific-en/) · [#7 Domain-specific](../gfm-7-domain-specific-en/) · [#8 Theory](../gfm-8-theory-en/) · #9 Datasets · [#10 Unsolved](../gfm-10-open-questions-en/)

Chapter 9 is a catalogue: one table of about 45 benchmark datasets, a paragraph for each of three tasks and eight domains, and the benchmark collections the datasets come from.

## What is in the table

Table 14 lists roughly forty-five datasets across eight domains, with columns for domain, task, node count, edge count, class count, graph count, whether text attributes are present, and the source collection.

| Domain | Rows | Task levels | Text attributes | Representative entries |
| --- | --- | --- | --- | --- |
| E-commerce | 7 | node, link | yes | Products (316,513 nodes / 19.3M edges), Photo, Computer, Ratings |
| Academia | 6 | node, link | yes | Arxiv, Cora, Citeseer, Pubmed, DBLP |
| Knowledge base | 8 | link | yes | WN18RR, FB15K237, Codex at three sizes, NELL995, ICEWS1819 |
| Molecule | 15 | graph | mixed | Chemblpre, PCBA, HIV, BBBP, BACE, Tox21, ToxCast, MUV, CYP450, ZINC, MUTAG, ENZYMES |
| Temporal | 2 | link | yes | Enron, Googlemap CT |
| Social network | 5 | node, link, graph | mixed | Reddit, Flickr, MovieLens, IMDB-BINARY, IMDB-MULTI |
| Brain graph | 1 | link | no | ogbl-vessel (3.5M nodes) |
| Images | 1 | graph | no | Fingerprint |

Molecules are the largest block, and knowledge bases are the largest of the link-only domains (the others being temporal and brain graphs).

## Three tasks

The chapter's task section covers **node classification**, **link prediction** and **graph classification**, with one paragraph each.

Node classification needs effective encoding of both node features and neighbourhood structure. Link prediction has to model node similarity from structural proximity and feature compatibility together, often through embeddings that capture higher-order connectivity, and is the task behind recommendation and knowledge-base completion. Graph classification needs graph-level representations that preserve local substructure and global topology at once, usually through hierarchical pooling, and the chapter notes that how well it works depends on identifying the discriminative subgraphs inside a larger structure.

These three are the tasks the chapter describes; question answering, anomaly detection and recommendation, which [chapter 6](../gfm-6-task-specific-en/) reviews as tasks, have no task paragraph here.

## The eight domains, as the chapter characterises them

Each domain paragraph names a structural property of the domain, in addition to what the nodes and edges represent.

| Domain | The structural property the chapter names |
| --- | --- |
| E-commerce | heterogeneous, with multiple edge types: co-purchase, co-view, semantic similarity |
| Academia | temporal evolution, since citations accumulate and research trajectories shift |
| Knowledge bases | ontological constraints and hierarchy, which are useful inductive biases for reasoning |
| Molecular science | strong regularity in degree and edge formation, from the physical constraints of bonding |
| Temporal graphs | longitudinal structural transitions |
| Social networks | high clustering coefficients, small-world behaviour, scale-free degree distributions |
| Brain graphs | multi-scale organisation, from neuronal circuits to regions linked by white-matter tracts |
| Images | spatial relationships, turning grid-structured data into irregular graphs |

## The source collections

Six collections supply almost everything in the table.

- **Text-space graph foundation models** — 13 text-attributed benchmarks, from Products at 316K nodes down to Cora, for node and link prediction
- **Knowledge base benchmarks** — text-enhanced versions of WN18RR and FB15K237 for semantic link prediction
- **Temporal graph benchmarks** — evolving datasets such as ICEWS1819, which the survey’s table files under the knowledge base domain
- **TAGLAS** — text-attributed molecular datasets, Chemblpre and PCBA among them, with hundreds of thousands of graphs
- **Graph pattern recognition** — structure-only benchmarks such as ENZYMES and MUTAG, for topology comprehension without text
- **Special-purpose sets** — brain connectivity (ogbl-vessel), recommendation (MovieLens), social networks (Reddit, Flickr)

## Coverage notes

A few properties of the table are worth knowing before using it.

**No 3D or quantum datasets.** The atomic corpora JMP pretrains on — OC20, OC22, ANI-1x and Transition-1x — have no row, and neither does any other dataset carrying 3D coordinates.

**Classification and link prediction only.** Every task in the table is node classification, link prediction or graph classification. The molecular rows are classification sets; regression endpoints used in [molecular property prediction](../mpp-en/), such as solubility, lipophilicity and free energy, are not included, and neither are ClinTox and SIDER.

**Tasks from chapter 6 without rows.** Question answering and anomaly detection have no rows, recommendation appears only as MovieLens under social networks, and graph generation, which chapter 6 covers within its graph-level section, has none. The GraphQA benchmark named in chapter 6 is not listed. Among chapter 7's domains, algorithmic and causal graphs have no rows.

**Two node-count conventions.** Rows from TAGLAS report aggregate totals across a whole collection of graphs — ToxCast at 161,002 nodes and 330,180 edges over 8,575 graphs — while rows from the pattern-recognition benchmark report per-graph averages, marked with a tilde: ZINC at about 20 nodes and 22 edges over 12,000 graphs. ToxCast appears twice, once in each convention.

**ENZYMES is listed under Molecule**, although it is a protein dataset.

The table records task and source for each dataset; it does not specify splits, metrics or the number of labelled examples available at adaptation time.

## Limitations noted by the authors

Chapter 9 itself states no limitations of the catalogue. The survey discusses benchmarks in section 10.3. <mark class="blue">It states that existing graph benchmarks often lack transformative real-world applications, are constructed in ways that do not meaningfully reflect practical use cases, and that the benchmarking culture in the graph community has been criticised for inconsistency and reproducibility issues.</mark> It adds that traditional evaluation on small-scale benchmarks is often insufficient for models this broad, and calls for large-scale benchmarks spanning diverse graph structures, multiple tasks and varying levels of supervision, with metrics for generalisation, robustness and trustworthiness beyond accuracy.

## Summary

- About 45 datasets across 8 domains; molecules are the largest block and knowledge bases the largest link-only domain
- Three tasks are described — node classification, link prediction, graph classification
- Six source collections supply almost all rows, from text-attributed benchmarks to structure-only pattern-recognition sets
- The table has no 3D or quantum datasets and no regression targets, and some chapter-6 tasks have no rows
- The node and edge columns mix aggregate totals with per-graph averages, and ToxCast appears once in each convention
- Section 10.3 names the limitations of current graph benchmarks and the evaluation the authors consider necessary, discussed in [part #10](../gfm-10-open-questions-en/)

## References

- Wang et al., [Graph Foundation Models: A Comprehensive Survey](https://arxiv.org/abs/2505.15116), *arXiv* (2025) — the paper reviewed here; chapter 9 is this part
- Chen et al., [Text-space Graph Foundation Models: Comprehensive Benchmarks and New Insights](https://arxiv.org/abs/2406.10727), *arXiv* (2024) — the 13 text-attributed benchmarks that supply most of the node and link rows
- Feng et al., [TAGLAS: An atlas of text-attributed graph datasets in the era of large graph and language models](https://arxiv.org/abs/2406.14683), *arXiv* (2024) — the molecular rows, and the aggregate-count convention
- Galkin et al., [Towards Foundation Models for Knowledge Graph Reasoning](https://arxiv.org/abs/2310.04562), *ICLR* (2024) — the source of the text-enhanced knowledge-base entries
