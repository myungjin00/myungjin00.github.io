---
title: "GFM #2 — Background: four eras of graph learning, and the definitions"
date: 2025-06-25
description: "From graph kernels to graph embeddings to GNNs to pretrained graph models · what a foundation model is and what emerges at scale · the five properties a GFM is supposed to have · the formal definitions, from graphs to text-attributed graphs to GFMs"
category: review
updated: 2026-12
lang: en
topic: Graphs
venue: arXiv
venueYear: 2025
group: gfm-2-background
tags: [review, graph foundation models, graph embeddings, pretraining]
---

> Wang, Zehong, et al. "Graph Foundation Models: A Comprehensive Survey." *arXiv*, 21 May 2025, [arxiv.org/abs/2505.15116](https://arxiv.org/abs/2505.15116). Preprint.
> [paper list](https://github.com/Zehong-Wang/Awesome-Foundation-Models-on-Graphs)

**Series** · [#1 Introduction](../gfm-1-introduction-en/) · #2 Background · [#3 Challenges](../gfm-3-challenges-en/) · [#4 Framework](../gfm-4-framework-en/) · [#5 Universal](../gfm-5-universal-en/) · [#6 Task-specific](../gfm-6-task-specific-en/) · [#7 Domain-specific](../gfm-7-domain-specific-en/) · [#8 Theory](../gfm-8-theory-en/) · [#9 Datasets](../gfm-9-datasets-en/) · [#10 Unsolved](../gfm-10-open-questions-en/)

Chapter 2 tells the history of graph learning as a sequence of four paradigms, recaps what a foundation model is, and sets the notation.

## Four eras of graph learning

<figure>
<img src="/assets/fig/gfm-development.png" alt="The evolution of graph learning paradigms, from graph kernels to graph foundation models" width="2400" height="1011" loading="lazy">
<figcaption><b>How graph learning got here.</b> Hand-designed kernels gave way to learned node embeddings, then to end-to-end GNNs, then to models pretrained on large graph corpora and adapted downstream. The paper reads the timeline as a shift from handcrafted, task-bound solutions to scalable, generalisable ones; only the last step aims at transfer across <i>domains</i>.
<br><span class="credit">Wang et al., <a href="https://arxiv.org/abs/2505.15116">Graph Foundation Models: A Comprehensive Survey</a>, arXiv:2505.15116 &#183; paper figure, Fig. 2</span></figcaption>
</figure>

**Statistical methods** (pre-2010s) came out of classical graph theory and combinatorial optimisation: shortest-path computation, spectral clustering, graph kernels. They supported network analysis, community detection and graph matching, and their limits were handcrafted features, poor scalability, and no capacity to learn a representation that could be reused.

**Graph embeddings** (around 2010) brought representation learning in. DeepWalk, node2vec and LINE map nodes into a low-dimensional continuous space through random walks or neighbourhood sampling, and the resulting vectors worked for node classification, clustering and link prediction. Two limits matter for the rest of the paper: these methods are largely transductive, so a node unseen at training time has no embedding, and they capture structure without accommodating node or edge attributes.

**Graph neural networks** (GNNs, 2016 onward) applied deep learning to non-Euclidean structure through [message passing](../gnn-en/), with GCN (graph convolutional network), GAT (graph attention network) and GraphSAGE as the reference points. They fixed both of the embedding-era limits — inductive inference, and attributes as first-class input — and introduced their own: over-smoothing, limited receptive fields, and the need for extensive task-specific architecture tuning.

**Graph foundation models** (post-2023) pretrain on large-scale graphs with self-supervised objectives, aiming at universal representations that transfer across tasks and domains. The stated payoff is that decoupling model training from any specific task reduces reliance on labelled data and on domain-specific heuristics.

In the chapter's account, each era addresses limits of the one before it, and the fourth aims at universal, general-purpose solvers adapted to downstream tasks across domains.

## What a foundation model is, as this chapter defines it

The term was popularised by Stanford's Institute for Human-Centered Artificial Intelligence, and the usual architecture is the transformer: self-attention to capture long-range dependencies, scaled to billions of parameters. GPT, BERT, PaLM and LLaMA on the language side; CLIP and DALL·E for vision-language.

The capability claim has three parts. Pretraining on large, diverse data yields semantic, syntactic and structural knowledge that transfers through fine-tuning, prompting or instruction tuning. In-context learning lets a model take on a new task from the input prompt alone, with no gradient update. And as models scale in size and data, they begin to show **emergent behaviours** — capabilities neither programmed nor visible in smaller models, with logical reasoning, chain-of-thought generation and tool use given as the examples.

## The five properties a GFM (graph foundation model) is supposed to have

The chapter summarises the key properties of GFMs in five items.

- **Pretraining on large-scale graph data** — diverse graph datasets across biology, social networks, knowledge graphs
- **General-purpose representations** — universal node, edge and graph-level embeddings, usable with minimal fine-tuning or prompting
- **Structural awareness** — connectivity, neighbourhood structure, global graph properties
- **Transferability** — knowledge that moves across tasks *and* domains, so limited task-specific data still suffices
- **Few-shot and zero-shot capability** — new tasks from few or no labelled examples

[Chapter 3](../gfm-3-challenges-en/) describes the heterogeneity across graph datasets that makes it difficult for one model to achieve these properties across domains.

## The definitions

Six definitions are given: a graph as node and edge sets with an adjacency matrix; an attributed graph as that plus a node-feature matrix; a GNN as an architecture that recursively aggregates over local neighbourhoods; an LLM (large language model) as a transformer pretrained on text corpora, able to run over graphs by way of their textual information; and two more.

A **text-attributed graph** (TAG) is defined as a graph carrying textual descriptions attached to nodes, to edges, or to the whole graph. Many of the methods reviewed in chapters 5 to 7 operate on graphs of this kind.

The last definition is the GFM itself. A graph foundation model is defined as a model pretrained on extensive cross-domain and cross-task graph datasets that, through pretraining, acquires transferable knowledge and general-purpose capabilities, "demonstrating emergent properties and adaptability across diverse graph-based applications."

<mark class="blue">The definition includes emergent properties; [chapter 8](../gfm-8-theory-en/) reports scaling evidence for molecular, atomic and temporal graphs and describes scaling in general-purpose GFMs as largely unexplored.</mark> Chapter 10 states that the scaling trend seen in language models has not yet emerged in existing GFMs.

## Limitations noted by the authors

Chapter 2 is background and states no limitations specific to GFMs. For foundation models in general, it names data and societal bias, interpretability, safety and environmental cost as issues that become increasingly relevant as these models are integrated into real-world applications. The GFM-specific challenges are set out in [chapter 3](../gfm-3-challenges-en/), and the open problems in [chapter 10](../gfm-10-open-questions-en/).

## Summary

- Four paradigms: statistical methods, shallow graph embeddings, end-to-end GNNs, pretrained graph foundation models
- Graph embeddings were transductive and attribute-blind; GNNs fixed both and brought over-smoothing and architecture tuning instead
- A foundation model is scale plus general-purpose pretraining plus adaptation, built on the transformer, with in-context learning as a flexible interface
- Foundation models show emergent behaviour as they scale, and the chapter pairs it with new challenges: bias, interpretability, safety and environmental cost
- Five target properties for a GFM: large-scale pretraining, general-purpose representations, structural awareness, transferability, few-/zero-shot capability
- Text-attributed graphs get a formal definition, and many of the later methods operate on them
- The definition of a GFM includes emergent properties; chapter 8 reports scaling evidence for molecular, atomic and temporal graphs and calls scaling in general-purpose GFMs largely unexplored

## References

- Wang et al., [Graph Foundation Models: A Comprehensive Survey](https://arxiv.org/abs/2505.15116), *arXiv* (2025) — the paper reviewed here; chapter 2 is this part
- Perozzi et al., [DeepWalk: Online Learning of Social Representations](https://arxiv.org/abs/1403.6652), *KDD* (2014) — the graph-embedding era, random walks into a shared vector space
- Kipf & Welling, [Semi-Supervised Classification with Graph Convolutional Networks](https://arxiv.org/abs/1609.02907), *ICLR* (2017) — GCN, the reference point for the message-passing era
- Vaswani et al., [Attention Is All You Need](https://arxiv.org/abs/1706.03762), *NeurIPS* (2017) — the architecture every foundation model in this chapter is built on
- Wei et al., [Emergent Abilities of Large Language Models](https://arxiv.org/abs/2206.07682), *TMLR* (2022) — the emergence result that the GFM definition borrows
