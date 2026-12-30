---
title: "GFM #9 — 데이터셋 자료: 벤치마크 목록"
date: 2025-08-11
description: "여덟 도메인에 걸친 데이터셋 45개와 과제별 분포 · 출처가 되는 여섯 개 벤치마크 모음 · 과제 종류부터 두 가지 node 개수 표기까지, 표의 범위 · 서베이가 10.3절에서 밝힌 벤치마크의 한계"
category: review
updated: 2026-12
lang: ko
topic: Graphs
venue: arXiv
venueYear: 2025
group: gfm-9-datasets
tags: [review, graph foundation models, benchmarks, datasets, evaluation]
---

> Wang, Zehong, et al. "Graph Foundation Models: A Comprehensive Survey." *arXiv*, 21 May 2025, [arxiv.org/abs/2505.15116](https://arxiv.org/abs/2505.15116). Preprint.
> [논문 목록](https://github.com/Zehong-Wang/Awesome-Foundation-Models-on-Graphs)

**시리즈** · [#1 서론](../gfm-1-introduction-ko/) · [#2 기초](../gfm-2-background-ko/) · [#3 난점](../gfm-3-challenges-ko/) · [#4 프레임워크](../gfm-4-framework-ko/) · [#5 universal](../gfm-5-universal-ko/) · [#6 과제별](../gfm-6-task-specific-ko/) · [#7 도메인별](../gfm-7-domain-specific-ko/) · [#8 이론](../gfm-8-theory-ko/) · #9 데이터셋 · [#10 남은 문제](../gfm-10-open-questions-ko/)

9장은 목록이다. 데이터셋 45개쯤을 담은 표 하나, 과제 셋과 도메인 여덟 개에 대한 문단 하나씩, 그리고 데이터셋의 출처가 되는 벤치마크 모음이다.

## 표에 들어 있는 것

Table 14는 여덟 도메인에 걸쳐 데이터셋 45개쯤을 싣고, 칸은 도메인, 과제, node 수, edge 수, 클래스 수, 그래프 수, 글 속성 유무, 출처 모음이다.

| 도메인 | 줄 수 | 과제 수준 | 글 속성 | 대표 항목 |
| --- | --- | --- | --- | --- |
| e-commerce | 7 | node, link | 있음 | Products (node 316,513개 / edge 1,930만 개), Photo, Computer, Ratings |
| 학술 | 6 | node, link | 있음 | Arxiv, Cora, Citeseer, Pubmed, DBLP |
| knowledge base | 8 | link | 있음 | WN18RR, FB15K237, 크기별 Codex 셋, NELL995, ICEWS1819 |
| 분자 | 15 | graph | 섞임 | Chemblpre, PCBA, HIV, BBBP, BACE, Tox21, ToxCast, MUV, CYP450, ZINC, MUTAG, ENZYMES |
| 시간 그래프 | 2 | link | 있음 | Enron, Googlemap CT |
| 소셜 네트워크 | 5 | node, link, graph | 섞임 | Reddit, Flickr, MovieLens, IMDB-BINARY, IMDB-MULTI |
| 뇌 연결망 | 1 | link | 없음 | ogbl-vessel (node 350만 개) |
| 이미지 | 1 | graph | 없음 | Fingerprint |

분자 줄이 가장 많고, link만 있는 도메인 (knowledge base·시간 그래프·뇌 연결망) 중에서는 knowledge base가 가장 크다.

## 과제 셋

과제 절이 다루는 것은 **node classification**, **link prediction**, **graph classification**이고 각각 한 문단이다.

node classification은 node feature와 이웃 구조를 둘 다 제대로 encoding해야 한다. link prediction은 구조적 근접성과 feature 적합성을 함께 보고 node 유사도를 모델링해야 하며, 고차 연결 패턴을 담는 embedding이 필요한 경우가 많다. 추천과 knowledge base 보완이 이 과제를 바탕으로 한다. graph classification은 국소 substructure와 전역 topology를 한꺼번에 보존하는 graph 수준 표현이 필요하고 보통 계층적 pooling을 쓰는데, 이 장은 더 큰 구조 안에서 판별력 있는 subgraph를 집어내는 능력에 성패가 달려 있다고 적는다.

이 장이 서술하는 과제는 이 셋이다. [6장](../gfm-6-task-specific-ko/)이 과제로 다룬 question answering, 이상 탐지, 추천은 여기서 과제 문단이 없다.

## 이 장이 서술하는 여덟 도메인

도메인 문단은 node와 edge가 무엇을 나타내는지에 더해, 각 도메인의 구조적 성질을 하나씩 짚는다.

| 도메인 | 이 장이 짚는 구조적 성질 |
| --- | --- |
| e-commerce | edge 종류가 여럿인 heterogeneous 구조. 동시 구매, 동시 열람, 의미 유사도 |
| 학술 | 인용이 쌓이고 연구 흐름이 바뀌므로 시간에 따라 변한다 |
| knowledge base | ontology 제약과 계층 구조. 추론에 유용한 inductive bias가 된다 |
| 분자 | 결합의 물리적 제약에서 오는 차수와 edge 형성의 강한 규칙성 |
| 시간 그래프 | 시간을 따라가는 구조적 전이 |
| 소셜 네트워크 | 높은 clustering coefficient, small-world 성질, scale-free 차수 분포 |
| 뇌 연결망 | 신경 회로에서 백질로 이어진 영역까지, 여러 scale에 걸친 조직 |
| 이미지 | 공간 관계. 격자 데이터를 불규칙한 그래프로 바꾼다 |

## 줄들의 출처

모음 여섯 개가 표의 거의 전부를 공급한다.

- **text-space graph foundation model** — text-attributed 벤치마크 13개. node 316K개인 Products에서 Cora까지, node·link prediction용
- **knowledge base 벤치마크** — 의미 기반 link prediction을 위한 WN18RR·FB15K237의 글 보강판
- **시간 그래프 벤치마크** — ICEWS1819 같은 변화하는 데이터셋. survey의 표에서는 knowledge base 도메인으로 분류된다
- **TAGLAS** — Chemblpre, PCBA를 포함한 text-attributed 분자 데이터셋. 그래프가 수십만 개다
- **graph pattern recognition** — ENZYMES, MUTAG 같은 구조만 있는 벤치마크. 글 없이 topology 이해를 재려는 것이다
- **특수 목적 데이터셋** — 뇌 연결 (ogbl-vessel), 추천 (MovieLens), 소셜 네트워크 (Reddit, Flickr)

## 표의 범위

표를 쓰기 전에 알아 둘 성질이 몇 가지 있다.

**3D·양자 데이터셋이 없다.** JMP가 pretraining에 쓴 원자 데이터 (OC20, OC22, ANI-1x, Transition-1x)는 줄이 없고, 3D 좌표를 담은 다른 데이터셋도 없다.

**분류와 link prediction뿐이다.** 표의 모든 과제가 node classification, link prediction, graph classification이다. 분자 줄은 전부 분류 데이터셋이고, [분자 물성 예측](../mpp-ko/)에서 쓰는 용해도, lipophilicity, 자유에너지 같은 회귀 endpoint는 들어 있지 않으며 ClinTox와 SIDER도 없다.

**줄이 없는 6장 과제.** question answering과 이상 탐지는 줄이 없고, 추천은 소셜 네트워크 아래 들어간 MovieLens 하나로만 나오며, 6장이 graph 수준 절 안에서 다룬 그래프 생성도 줄이 없다. 6장이 이름을 든 GraphQA 벤치마크는 목록에 없다. 7장 도메인 중에서는 알고리즘 그래프와 인과 그래프에 줄이 없다.

**node 개수를 적는 두 방식.** TAGLAS에서 온 줄은 그래프 모음 전체의 합계를 적는다. ToxCast는 그래프 8,575개에 걸쳐 node 161,002개, edge 330,180개다. 반면 pattern recognition 벤치마크에서 온 줄은 그래프당 평균을 물결표와 함께 적는다. ZINC는 그래프 12,000개에 node 약 20개, edge 약 22개다. ToxCast는 두 번 나오는데, 각 방식으로 한 번씩 적혀 있다.

**ENZYMES는 분자 아래 올라 있다.** 실제로는 단백질 데이터셋이다.

표는 데이터셋마다 과제와 출처를 적고, split, 지표, adaptation 때 쓸 수 있는 label 수는 정하지 않는다.

## 저자가 밝힌 한계

9장 자체는 목록의 한계를 적지 않는다. 벤치마크는 10.3절에서 다룬다. <mark class="blue">10.3절은 기존 그래프 벤치마크가 실제 세계를 바꿀 만한 응용을 담지 못하는 경우가 많고, 실제 쓰임새를 의미 있게 반영하지 못하는 방식으로 만들어졌으며, 그래프 공동체의 벤치마킹 문화가 일관성과 재현성 문제로 비판받아 왔다고 쓴다.</mark> 이렇게 폭넓은 모델에는 작은 벤치마크로 하는 기존 평가가 대개 충분하지 않다고 덧붙이고, 다양한 그래프 구조·여러 과제·여러 수준의 supervision을 아우르는 대규모 벤치마크와, 정확도를 넘어 일반화·robustness·신뢰성을 재는 지표가 필요하다고 쓴다.

## 정리

- 여덟 도메인에 데이터셋 45개쯤. 분자 줄이 가장 많고 link만 있는 도메인 중에서는 knowledge base가 가장 크다
- 서술하는 과제는 셋이다. node classification, link prediction, graph classification
- 출처 모음 여섯 개가 거의 모든 줄을 공급한다. text-attributed 벤치마크부터 구조만 있는 pattern recognition 데이터셋까지다
- 표에는 3D·양자 데이터셋도 회귀 endpoint도 없고, 6장 과제 일부에는 줄이 없다
- node·edge 칸이 전체 합계와 그래프당 평균을 섞어 쓰고, ToxCast는 두 방식으로 각각 한 번씩 올라 있다
- 10.3절은 지금 그래프 벤치마크의 한계와 저자들이 필요하다고 보는 평가를 적는다. [#10](../gfm-10-open-questions-ko/)에서 다룬다

## 참고

- Wang et al., [Graph Foundation Models: A Comprehensive Survey](https://arxiv.org/abs/2505.15116), *arXiv* (2025) — 여기서 리뷰한 논문. 9장이 이 편이다
- Chen et al., [Text-space Graph Foundation Models: Comprehensive Benchmarks and New Insights](https://arxiv.org/abs/2406.10727), *arXiv* (2024) — node·link 줄 대부분을 공급하는 text-attributed 벤치마크 13개
- Feng et al., [TAGLAS: An atlas of text-attributed graph datasets in the era of large graph and language models](https://arxiv.org/abs/2406.14683), *arXiv* (2024) — 분자 줄들, 그리고 합계로 적는 방식의 출처
- Galkin et al., [Towards Foundation Models for Knowledge Graph Reasoning](https://arxiv.org/abs/2310.04562), *ICLR* (2024) — 글 보강 knowledge base 항목의 출처
