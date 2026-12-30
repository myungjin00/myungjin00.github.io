---
title: "GFM #10 — What is still unsolved"
date: 2025-08-11
description: "Scalability: backbones, pretraining objectives, learning instances · data scarcity: collection, synthesis, quality · evaluation beyond accuracy · adaptation, applications, multimodal knowledge and human feedback · transferability, pattern conflict, robustness and generalisation · the conclusion in chapter 11"
category: review
updated: 2026-12
lang: en
topic: Graphs
venue: arXiv
venueYear: 2025
group: gfm-10-open-questions
tags: [review, graph foundation models, evaluation, scaling, pattern conflict]
---

> Wang, Zehong, et al. "Graph Foundation Models: A Comprehensive Survey." *arXiv*, 21 May 2025, [arxiv.org/abs/2505.15116](https://arxiv.org/abs/2505.15116). Preprint.
> [paper list](https://github.com/Zehong-Wang/Awesome-Foundation-Models-on-Graphs)

**Series** · [#1 Introduction](../gfm-1-introduction-en/) · [#2 Background](../gfm-2-background-en/) · [#3 Challenges](../gfm-3-challenges-en/) · [#4 Framework](../gfm-4-framework-en/) · [#5 Universal](../gfm-5-universal-en/) · [#6 Task-specific](../gfm-6-task-specific-en/) · [#7 Domain-specific](../gfm-7-domain-specific-en/) · [#8 Theory](../gfm-8-theory-en/) · [#9 Datasets](../gfm-9-datasets-en/) · #10 Unsolved

Chapter 10 is the survey's own account of open problems, in five sections: scalability, data scarcity, evaluation, utilisation and theory. The heterogeneity problems themselves are set out in [chapter 3](../gfm-3-challenges-en/).

## Scalability

Chapter 10.1 opens by noting that language models scale through the scaling law, and that "such a trend has not yet" emerged in existing GFMs (graph foundation models). It names three requirements for one.

**Backbones.** GNNs (graph neural networks) bring over-smoothing, over-squashing, inadequate long-range dependency modelling and limited substructure expressiveness, and the chapter says these hinder both model scalability and efficient multi-GPU training. Transformer-based architectures are named as candidates: basic graph transformers tokenise a graph into node sequences, which is quadratic and therefore confined to small graphs. The proposed route is to use substructures as graph tokens instead of nodes, which reduces encoding complexity and improves scalability.

**Pretraining objectives.** NLP (natural language processing) and vision foundation models mostly use generative pretraining. Graph self-supervision is mostly contrastive, and where graph reconstruction objectives exist they target low-level semantics — individual nodes and edges — whereas a language model reconstructs word tokens and a vision model reconstructs image patches, both of which preserve higher-level semantics. The chapter's conclusion is that existing generative graph methods therefore fail to outperform contrastive ones, and that pretraining should shift towards reconstructing high-level semantic structures.

**Learning instances.** It is not settled what should be scaled. Sentences are made of word tokens and images of patches; graphs could be scaled by nodes, edges or whole graphs, and different task levels point at different choices. Subgraphs and trees are proposed as unified instances, with the question left open of whether scaling them helps the model acquire cross-task knowledge.

## Data scarcity

Unlike text and images, which can be collected from public sources by web scraping, graph construction often requires explicit human curation, because graphs encode semantic and domain-specific relationships. Three directions are offered.

| Direction | What it proposes | The stated limitation |
| --- | --- | --- |
| Automated collection | pipelines driven by an LLM (large language model), extracting structured relations from academic, biomedical and knowledge-graph sources | graph construction normally needs human curation |
| Synthetic generation | graph diffusion for structural diversity, language models for text attributes on text-attributed graphs | preserving structural and semantic integrity is unsolved |
| Quality over volume | the LLM-pretraining finding that a small high-quality set can match a large low-quality one | graph datasets are typically incomplete, and no quality metric for graph data exists |

The chapter adds that the quality of graph data depends heavily on the chosen backbone and pretraining strategy, so graph data valuation needs further research.

## Evaluation: benchmarks and metrics

Chapter 10.3 lists three problems with existing benchmarks: they lack transformative real-world applications, they are built in ways that do not meaningfully reflect practical use, and the graph community's benchmarking culture has been criticised for inconsistency and reproducibility. Because GFMs apply across diverse domains, evaluation on small-scale benchmarks is often insufficient. The chapter calls for high-quality, large-scale benchmarks aligned with real-world scenarios, spanning diverse graph structures, multiple learning tasks and varying levels of supervision. For comparison, [chapter 9](../gfm-9-datasets-en/) catalogues datasets by domain and task and does not specify splits, adaptation budgets or metrics.

Chapter 10.3 also asks for evaluation beyond accuracy: generalisation across domains, robustness to adversarial and noisy data, trustworthiness in high-stakes use, and future work on domain adaptation, reliability under distribution shift, interpretability and ethics. These are stated as requirements for new metrics and benchmarks.

## Utilisation

Chapter 10.4 has four parts.

**Adaptation.** Graph prompt learning has brought adaptation techniques similar to those of language models, but still requires fine-tuning the prompt tokens to the downstream task. An alternative follows vision-language models and uses LLMs to reason over graphs, where incorporating graph knowledge efficiently remains a challenge. The direction offered is the large-vision-model analogy — such models handle diverse visual tasks autoregressively with no language interface — extended to graphs, which could enable true zero-shot and in-context learning.

**Applications.** GFMs have shown success in social network analysis, drug property prediction and recommendation, and the chapter notes that those tasks "can often be addressed effectively using traditional graph learning models, reducing the necessity for a GFM." It therefore calls for high-impact applications complex enough to need capabilities only GFMs provide, and names chip design, combinatorial optimisation and relational databases as candidates.

**Multimodal knowledge** is posed as a question: a molecule is a graph, a sequence, a text description and sometimes an image, and it is not settled whether one unified model should handle all modalities or whether modality-specific models should be kept.

**Human-in-the-loop** names drug discovery, recommendation and scientific workflows as the places where iterative expert feedback is needed for interpretability, control and real-world reliability.

## Theory

Chapter 10.5 has four items.

**Transferability.** Graphs encode complex, often manually defined relationships, so transferable knowledge is less intuitive than in text or images. Some empirical studies suggest transfer even across seemingly unrelated domains, but theoretical and intuitive explanations are lacking; subtree-based analyses help, but treating graphs purely as compositions of trees loses structural information. A comprehensive framework to define and quantify transferable knowledge within and across graph domains is called for.

**Pattern conflict.** <mark class="blue">Pattern conflict arises when the same structural pattern carries different semantics in different domains, and the chapter states that this discrepancy can severely degrade the performance of a model pretrained across them.</mark> The worked example is the triangle — stability in a social network, "the friend of my friend is my friend", against instability under chemical constraints in a molecular graph. The chapter states that existing methods "either fail to address or only partially mitigate" it.

**Robustness and trustworthiness.** Real graphs show long-tail distributions, incompleteness, class imbalance, few labels and structural alterations. The chapter asks for stability analysis under structural distribution shift, resilience to adversarial perturbation, handling of missing or noisy data and fairness, with theoretical guarantees for high-stakes use in healthcare, finance and cybersecurity.

**Generalisation.** The chapter frames this as the balance between fitting and generalisation; bounds have been established for subtree-based learning units, and an analysis beyond tree structures is needed.

## Chapter 11: the conclusion

GFMs are described as "aspiring to replicate the success of foundation models in natural language processing and computer vision"; the open challenges named are scalability to massive graphs, multimodal integration, principled evaluation protocols and theoretical foundations; and the closing paragraph says future research "should focus on" scalable, interpretable and adaptable architectures, larger pretraining corpora across real-world domains and better theory, and that GFMs "hold immense promise".

## Summary

| Section | Open problems the survey names |
| --- | --- |
| 10.1 Scalability | better backbones, higher-level generative objectives, unified learning instances |
| 10.2 Data scarcity | automated collection, synthetic generation, quality metrics for graph data |
| 10.3 Evaluation | real-world benchmarks; generalisation, robustness and trustworthiness beyond accuracy |
| 10.4 Utilisation | adaptation without fine-tuning, high-impact applications, multimodal knowledge, human feedback |
| 10.5 Theory | transferability, pattern conflict, robustness, generalisation beyond trees |

- The scaling trend seen in language models has not yet emerged in existing GFMs, by the chapter's own account
- Graph construction often needs human curation, and no quality metric for graph data exists yet
- Existing graph benchmarks are criticised for lacking real-world applications and for inconsistency and reproducibility issues
- Existing methods either fail to address or only partially mitigate pattern conflict
- Chapter 11 restates the open challenges and the research directions the authors propose

## References

- Wang et al., [Graph Foundation Models: A Comprehensive Survey](https://arxiv.org/abs/2505.15116), *arXiv* (2025) — the paper reviewed here; chapters 10 and 11 are this part
- Ma et al., [Do Neural Scaling Laws Exist on Graph Self-Supervised Learning?](https://arxiv.org/abs/2408.11243), *arXiv* (2024) — graph self-supervised learning without a clear scaling trend, reported in chapter 8
- Wang et al., [Towards Graph Foundation Models: Learning Generalities Across Graphs via Task-Trees](https://arxiv.org/abs/2412.16441), *ICML* (2025) — task-trees, cited in 10.5 as partially mitigating pattern conflict and for generalisation bounds on subtree-based units
- Sun et al., [All in One: Multi-task Prompting for Graph Neural Networks](https://arxiv.org/abs/2307.01504), *KDD* (2023) — subgraphs as a unified learning instance, cited in 10.1
