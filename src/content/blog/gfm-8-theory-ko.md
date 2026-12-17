---
title: "GFM #8 — 이론: scaling, emergence, 전이성"
date: 2025-08-11
description: "분자·원자 계와 시간 그래프에서의 emergence와 scaling law · 일반 그래프를 다룬 두 연구의 결과 · node·link·graph 수준의 단일 과제 전이성 · 옮겨지는 패턴의 후보인 graphon·substructure·subtree와 이 장이 각각에 붙인 한계"
category: review
updated: 2026-12
lang: ko
topic: Graphs
venue: arXiv
venueYear: 2025
group: gfm-8-theory
tags: [review, graph foundation models, scaling, transfer learning, expressiveness]
---

> Wang, Zehong, et al. "Graph Foundation Models: A Comprehensive Survey." *arXiv*, 21 May 2025, [arxiv.org/abs/2505.15116](https://arxiv.org/abs/2505.15116). Preprint.
> [논문 목록](https://github.com/Zehong-Wang/Awesome-Foundation-Models-on-Graphs)

**시리즈** · [#1 서론](../gfm-1-introduction-ko/) · [#2 기초](../gfm-2-background-ko/) · [#3 난점](../gfm-3-challenges-ko/) · [#4 프레임워크](../gfm-4-framework-ko/) · [#5 universal](../gfm-5-universal-ko/) · [#6 과제별](../gfm-6-task-specific-ko/) · [#7 도메인별](../gfm-7-domain-specific-ko/) · #8 이론 · [#9 데이터셋](../gfm-9-datasets-ko/) · [#10 남은 문제](../gfm-10-open-questions-ko/)

8장은 이론 주제 두 가지를 다룬다. emergence와 scaling law, 그리고 전이성이다. 첫머리에서 scaling law는 언어 모델에서 폭넓게 연구됐지만 그래프 모델에서 이를 재현하는 일은 "여전히 진행 중인 과제"라고 쓴다.

## 잘 구조화된 그래프에서의 scaling

이 장은 지금의 그래프 scaling 연구가 주로 분자·원자 계 같은 잘 구조화된 도메인에 있다고 쓴다. 그 이유로 이런 그래프가 "구성 요소 하나하나가 고유한 의미를 지닌, 자연스럽게 미리 정해진 구조를 갖고 있어서 문법 규칙을 가진 언어의 구조적 성격과 비슷하다"는 점을 들고, 이런 구조적 일관성이 scaling을 돕는다고 본다.

인용된 근거는 이렇다. JMP는 원자 구조 약 1억 2천만 개로 pretraining하고 downstream adaptation에 label이 적게 든다. DPA-2는 원자 구조 1000만 개로 multi-task pretraining을 한다. 이 장이 "emergence를 더 정량화하려는" 시도로 소개하는 연구 가운데 Frey et al.은 가장 큰 데이터셋에서 **0.17**, equivariant GNN 기반 원자 간 potential에서 **0.26**이라는 scaling 지수를 보고했고, 이는 pretraining loss의 개선으로 측정한 값이다. 또 다른 분석은 분자 scaling이 modality, 데이터 구간, split 전략, 모델 capacity에 따라 달라진다고 본다 (네 가지 결과는 [#7](../gfm-7-domain-specific-ko/)에 정리했다).

분자 밖에서는 시간 그래프의 scaling을 보고한다. MiNT는 동적 거래 네트워크 84개 중 64개로 pretraining하고, 나머지 20개에서 zero-shot으로 데이터셋별 모델을 이기며, 학습 네트워크 수가 늘수록 성능이 일관되게 좋아진다.

## 일반 그래프에서의 scaling

범용 GFM (graph foundation model)에 대해서는 scaling이 거의 연구되지 않았다고 쓰고 연구 두 개를 소개한다. supervised learning에서는 파라미터 최대 1억 개, 표본 5000만 개 규모로 보았을 때 모델 깊이가 핵심 역할을 하고, 그래프마다 크기가 달라서 그래프 개수는 데이터 양의 척도로 쓸모가 없으며, 대신 **node나 edge의 개수**를 쓰자고 제안한다. self-supervised learning에서는 데이터와 모델을 키우면 pretraining loss는 계속 좋아지지만 downstream 성능은 아키텍처와 pretext task에 크게 좌우되고 뚜렷한 scaling 경향이 없다. 그래서 해당 연구의 저자들은 지금의 그래프 self-supervised learning 틀이 확장 가능한 GFM에 아직 맞지 않을 수 있다고 본다.

## 단일 과제 안에서의 전이성

이 장은 먼저 한 과제 종류 안에서 전이를 어렵게 하는 것이 무엇인지 묻는다.

| 수준 | 일반화되어야 하는 것 | 어려운 이유 | 제안된 것 |
| --- | --- | --- | --- |
| node | homophily와 heterophily — 이웃이 닮는 경우와 닮지 않는 경우 | 표준 GNN (graph neural network)은 둘을 한꺼번에 처리하게 하면 일반화가 나빠진다 | 문맥용 서술문, 학습 가능한 예측 aggregation |
| link | 국소 proximity와 전역 proximity | message passing에 link isomorphism을 담을 표현력이 없다 | labeling trick, positional embedding |
| graph | motif 분포 | graph마다 motif 집합이 다르고, 1-WL (one-dimensional Weisfeiler-Leman)이 GNN이 담을 수 있는 범위를 제한한다 | disentangled representation learning, invariance learning, 표현력 높은 GNN |

graph 수준 줄에 대해 이 장은 공유 motif 집합을 찾아내더라도 표준 GNN 아키텍처가 그것을 인코딩하지 못할 수 있다고 쓴다.

## 과제를 넘는 전이성

8.2절은 다른 modality와의 비교로 시작한다. 글에서 옮겨지는 패턴은 token·단어·구로, 이미지에서는 윤곽·색·질감·경계로 볼 수 있다. 그래프에 대해서는 후보 셋을 검토한다.

**graphon.** graphon은 그래프 한 묶음을 그 표본으로 볼 수 있는 연속적인 생성 패턴이다. 두 그래프가 같은 graphon에서 나왔다면 topology 성질을 공유하고, 그 embedding에 대한 bound가 따라 나온다. pretraining한 그래프를 graphon 공간에 보내고 target이 그 안에서 생성될 수 있으면 전이를 보장하는 계열도 있다.

**substructure.** 삼각형·별·k-clique는 도메인을 넘어 반복되고, subgraph 기반 틀은 표집한 subgraph를 GNN으로 encoding한다. 이론적 뒷받침은 안정성 쪽에서 온다. 제대로 된 전이라면 작은 교란에 민감하지 않아야 한다는 것, 그리고 두 그래프가 같은 바탕 공간을 이산화할 때 전이가 가능하며 ego-graph (node와 그 이웃) 분포가 비슷할수록 전이가 잘된다는 결과다.

**subtree.** message passing GNN은 1-WL test에 제한되어 별·맞붙은 고리·k-clique를 구별하기 어렵다. subtree는 message passing이 온전히 담아낼 수 있다는 이유로 제안되었고, 안정성·전이성·일반화에 대한 이론적 보장도 세워져 있다.

<mark class="blue">이 장은 graphon, substructure, subtree를 그래프에서 옮겨지는 패턴의 후보 정의 셋으로 제시하고, 각각에 한계를 하나씩 적는다.</mark>

## 저자가 밝힌 한계

- **scaling** — 그래프 학습에 scaling law가 본래 존재하는지, 존재하려면 무엇이 필요한지는 열린 질문으로 남긴다. 새 모델의 scaling 분석은 작은 그래프 데이터셋에 머물거나 데이터 scaling 없이 모델 scaling만 보는 경우가 많다
- **graphon** — 강한 기본 가정 때문에 실제 그래프에 적용하기 어렵고, 가정이 성립해도 도메인이 다른 그래프 여럿에서 공유 graphon을 찾는 일은 여전히 큰 과제다
- **substructure** — 같은 motif라도 도메인마다 뜻이 다를 수 있고, message passing GNN이 motif를 늘 배울 수 있는 것도 아니다
- **subtree** — tree 기반 표현은 일부 구조적 의존성을 본래 버리므로 정보 손실로 이어질 수 있다

10.5절은 이 주제로 돌아와, 그래프가 "복잡하고 종종 사람이 정의한 관계를 담고" 있어서 옮겨지는 지식이 글이나 이미지보다 덜 직관적이며, 그래프 도메인 안팎의 옮겨지는 지식을 정의하고 정량화하는 포괄적인 이론 틀이 아직 필요하다고 쓴다.

## 정리

- 그래프 scaling 근거는 주로 분자·원자 계에서 나오고, 이 장은 이를 언어를 닮은 미리 정해진 구조로 설명한다. 여기에 시간 거래 네트워크 (MiNT)가 더해진다
- 화학에서는 지수 0.17과 0.26이 보고되고, 분자 scaling은 modality·데이터 구간·split 전략·capacity에 따라 달라진다
- 일반 그래프에서는 supervised scaling을 그래프 개수보다 node·edge 수로 재는 편이 낫고, self-supervised scaling은 pretraining loss만 좋아지고 downstream에는 뚜렷한 경향이 없다
- 단일 과제 안에서 node·link·graph 수준은 각각 다른 어려움을 겪고, graph 수준의 어려움에는 1-WL 표현력 상한이 들어 있다
- 과제를 넘어서는 옮겨지는 패턴의 후보로 graphon, substructure, subtree가 있고, 이 장은 각각의 한계를 적는다

## 참고

- Wang et al., [Graph Foundation Models: A Comprehensive Survey](https://arxiv.org/abs/2505.15116), *arXiv* (2025) — 여기서 리뷰한 논문. 8장이 이 편이다
- Frey et al., [Neural scaling of deep chemical models](https://doi.org/10.1038/s42256-023-00740-3), *Nat. Mach. Intell.* (2023) — 위에 옮긴 scaling 지수
- Chen et al., [Uncovering Neural Scaling Laws in Molecular Representation Learning](https://arxiv.org/abs/2309.15123), *NeurIPS* (2023) — modality·구간·split·capacity 결과
- Ma et al., [Do Neural Scaling Laws Exist on Graph Self-Supervised Learning?](https://arxiv.org/abs/2408.11243), *arXiv* (2024) — self-supervised loss는 규모와 함께 좋아지지만 downstream에는 뚜렷한 경향이 없다
- Wang et al., [GFT: Graph Foundation Model with Transferable Tree Vocabulary](https://arxiv.org/abs/2411.06070), *NeurIPS* (2024) — subtree를 옮겨지는 패턴으로 쓰는 답
