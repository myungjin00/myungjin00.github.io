---
title: "GFM #5 — universal GFM: 도메인과 과제를 넘는 모델 하나"
date: 2025-08-11
description: "모든 그래프를 하나의 latent space로 · explicit과 implicit unification, 그리고 link·subgraph·tree 단위 · 언어 모델 하나로 그래프를 다루기 · graph-language co-training · 그리고 이 장이 각 갈래에 매기는 장단점"
category: review
updated: 2026-12
lang: ko
topic: Graphs
venue: arXiv
venueYear: 2025
group: gfm-5-universal
tags: [review, graph foundation models, pretraining, transfer learning, universal GFM, large language models]
---

> Wang, Zehong, et al. "Graph Foundation Models: A Comprehensive Survey." *arXiv*, 21 May 2025, [arxiv.org/abs/2505.15116](https://arxiv.org/abs/2505.15116). Preprint.
> [논문 목록](https://github.com/Zehong-Wang/Awesome-Foundation-Models-on-Graphs)

**시리즈** · [#1 서론](../gfm-1-introduction-ko/) · [#2 기초](../gfm-2-background-ko/) · [#3 난점](../gfm-3-challenges-ko/) · [#4 프레임워크](../gfm-4-framework-ko/) · #5 universal · [#6 과제별](../gfm-6-task-specific-ko/) · [#7 도메인별](../gfm-7-domain-specific-ko/) · [#8 이론](../gfm-8-theory-ko/) · [#9 데이터셋](../gfm-9-datasets-ko/) · [#10 남은 문제](../gfm-10-open-questions-ko/)

5장은 **일반화 범위**로 나눈 세 장 중 첫 번째다. universal, 그다음 task-specific, 그다음 domain-specific으로 간다. universal은 셋 중 범위가 가장 넓다. 모든 도메인, 모든 task를 모델 하나로 받겠다는 쪽이다.

## 여기서 universal이 뜻하는 것

universal GFM (graph foundation model)은 분자·소셜 네트워크·거래 네트워크 같은 도메인과 node classification·graph classification 같은 task를 넘어 일반화하는 것을 목표로 한다. 논문이 드는 비유는 분명하다. 대형 언어 모델이 자연어 task를 통합했고 vision-language 모델이 비전 task를 통합했으니, GFM이 그래프 데이터 학습을 통합해야 한다는 것이다. 원칙을 한 줄로 적으면 **서로 다른 그래프 구조를 하나의 통합된 latent space에 넣는 것**이다. 도메인이 다른 그래프를 정렬하면서 task마다 고유한 부분은 남겨 둔다.

설계 난점이 셋이고, 각각에 저자들이 내놓는 답이 붙어 있다.

| 난점 | 왜 어려운지 | 제시된 답 |
| --- | --- | --- |
| **이질적인 그래프** | 도메인마다 크기·연결성·속성·밀도가 다르다 | 대규모 self-supervised pretraining으로 통합 latent representation 학습 |
| **task 충돌** | node classification은 국소 bias를, graph classification은 전역 bias를 원한다 | 공유 inductive bias와 multi-task learning |
| **positive transfer** | topology 패턴이 겹쳐도 도메인 변화가 전이를 막는다 | task를 고려한 목표 함수와 도메인 불변 전략 |

[3장](../gfm-3-challenges-ko/)의 세 가지 이질성과 겹친다. 구현 전략은 세 수준으로 제시된다. **model 수준** (task와 도메인을 넘어 일반화하는 아키텍처), **pretrain 수준** (서로 다른 그래프 분포를 정렬하는 목표 함수), **adaptation 수준** (downstream task용 파인튜닝)이다. [4장](../gfm-4-framework-ko/)의 세 칸과 같은 틀이다.

세 갈래는 backbone이 무엇인지로 갈린다.

## 그래프 모델 기반 universal GFM

**pretrain-then-adapt**를 따른다. 여러 도메인이 섞인 큰 말뭉치로 graph encoder를 pretraining하고, 본 적 없는 downstream task에 adaptation한다. 배워야 하는 패턴은 task (node·edge·graph), 도메인 (화학·소셜·금융), topology (희소 대 조밀)를 모두 넘어 일반화해야 한다.

### model 수준: 통합의 두 방식

- **explicit unification**은 task와 입력을 *공통 예측 형식*으로 다시 쓴다. 하나의 기제가 모든 task를 받는다.
- **implicit unification**은 task 정의를 그대로 두고 아키텍처 설계와 inductive 불변성에 일반화를 맡긴다. 논문이 드는 예는 HoloGNN이다. holographic node representation에 expansion·reduction 연산을 걸어, 순열 대칭이 서로 다른 task들을 task를 고쳐 쓰지 않고 한 아키텍처로 덮는다.

explicit unification은 세 단위로 나온다.

| 단위 | 통합 형식 | 대표 | 단점 |
| --- | --- | --- | --- |
| **link 수준** | 그래프에 클래스 node를 더해 모든 task를 link prediction으로 | GPPT (KDD 2022) | 단순하고 범용적이지만 세밀한 구조를 놓친다 |
| **subgraph 수준** | 예측 대상마다 ego-graph (node 하나와 그 이웃)나 prompt 붙은 subgraph를 분류 | OFA | subgraph 추출에 시간과 메모리가 많이 들고, message passing이 핵심 부분 구조를 놓칠 수 있다 |
| **tree 수준** | virtual node를 task별 aggregator로, task-tree를 공통 단위로 | GFT, GIT | subgraph 추출이 필요 없지만, [8장](../gfm-8-theory-ko/)은 tree가 일부 구조 의존성을 버린다고 적는다 |

OFA가 가장 또렷한 예다. 모든 task가 "prompt가 붙은 subgraph 하나를 분류하는 문제"가 되고, 클래스별 support set에서 graph prompting으로 prototype 벡터를 만들고, 새 node는 가장 가까운 prototype에 배정된다. task head가 사라지고 task가 입력 쪽으로 옮겨 간다.

### pretrain 수준: 도메인 정렬

논문이 출발점으로 드는 예는 GFT다. node·link·graph task에 공통되는 단위로 computation tree를 구성하고, 그 위에서 pretraining하고, tree 패턴의 공유 codebook으로 도메인을 정렬한다. GIT (*Graph Generality Identifier on Task-Trees*)는 이어서 task-tree가 왜 전이되는지를 이론으로 정리한다. 통합을 예측 head가 아니라 pretraining 단위 수준에 두는 수가 핵심이다.

### adaptation 수준: downstream 적응

모델 쪽 전략은 조정하는 양이 많은 순으로 네 가지다. 전체 파인튜닝 또는 linear probing, pretext 목적과 downstream 목적의 간극을 보조 task로 메우는 transfer learning, backbone은 그대로 두고 prompt 벡터만 조정하는 graph prompt learning, 그리고 아무것도 조정하지 않고 가장 가까운 클래스 prototype으로 예측하는 prototype learning이다. 다섯 번째인 structural augmentation (UniAug, 1,000개가 넘는 데이터셋의 구조로 pretraining한 discrete diffusion 모델)은 모델 대신 downstream 그래프를 바꾼다.

## 언어 모델 기반 universal GFM

여기서는 LLM (large language model)이 모델 전부이고, 절차가 세 단계다.

1. **graph tokenization** — 모델이 읽을 수 있는 텍스트 시퀀스로 그래프를 펼친다
2. **그래프 데이터로 post-training** — pretraining된 언어 모델을 그래프 형태의 입력에 맞춘다
3. **downstream adaptation** — 해당 task에 맞춰 prompt를 주거나 파인튜닝한다

LangGFM이 이 입장을 끝까지 밀어붙인 쪽이다. 그래프 전용 모듈 없이 graph textualization 원칙만으로 언어 모델에 전적으로 의지하는 graph foundation model이고, 데이터셋 26개로 이루어진 벤치마크 GFMBench를 함께 냈다. QueryRAG는 대신 adaptation 단계를 건드린다. query node, 그래프 이웃에서 온 문맥, 그에 대응하는 label을 구조화된 prompt에 명시적으로 적어 넣어 in-context learning을 강화한다. 이 장이 적는 목적은 그래프 구조를 내재적인 문맥 feature로 삼아 LLM이 관계 의존성을 잡게 하는 것이다. 그래프 표본이 독립이 아니고 동일한 분포에서 나오지도 않는다는 [4장](../gfm-4-framework-ko/)의 non-i.i.d. 문제에 대한 대응이다.

## graph-language co-training universal GFM

혼합 모델은 GNN (graph neural network)의 구조 추론과 언어 모델의 범용 추론을 합치고, 단계는 셋이다. graph encoding, cross-modality projection, 언어 기반 추론이다.

- **GOFA**는 *동결된* pretraining 언어 모델 안에 무작위 초기화된 GNN layer를 끼워 넣는다. 구조 모델링과 의미 모델링을 출력단에서 꿰매는 대신 한 스택 안에서 결합한다. graph 수준의 다음 단어 예측, 질의응답, 구조 task로 pretraining하고 본 적 없는 task에서의 zero-shot 결과를 보고한다.
- **GraphCLIP**은 그래프와 그 그래프의 텍스트 요약 사이를 self-supervised contrastive로 pretraining하고, 도메인을 넘는 zero-shot·few-shot 전이를 겨눈다. 논문은 이를 CLIP에서 영감을 받은 방식으로 소개하고, 캡션이 하던 역할을 요약문이 한다.

## 저자가 밝힌 한계

<mark class="blue">이 장의 discussion은 장단점을 한 문장으로 요약한다. 그래프 모델 기반 GFM은 효율적이고 구조를 알지만 의미 표현이 제한되고, 언어 모델 기반 GFM은 유연하고 언어로 움직이지만 그래프 topology에 약하며, 혼합 모델은 둘 다 노리지만 시스템 복잡도가 상당하다.</mark> 이어서 갈래별 한계를 나열한다.

- **그래프 모델 기반** — 텍스트나 멀티모달 node 속성 같은 풍부한 의미 정보를 담는 능력이 제한된다. 아키텍처나 prompt를 크게 다시 설계하지 않고는 도메인 밖 task로 넓히기 어렵다. 국소 message passing 때문에 먼 거리 의존성에 약하다
- **언어 모델 기반** — topology를 token 시퀀스로 펼치는 과정에서 구조 충실도가 떨어진다. 모델 크기와 직렬화 부담 때문에 계산 비용이 크다. 그래프 inductive bias가 내장되어 있지 않아 구조 task에는 템플릿 설계 작업이 많이 든다
- **co-training** — 아키텍처가 복잡해 계산과 메모리 요구가 크다. graph embedding과 token 표현 사이의 alignment를 세심하게 맞춰야 한다. 두 modality의 supervision 신호를 합치는 일은 아직 어려운 연구 문제다

## 정리

- universal GFM은 **서로 다른 그래프 구조를 하나의 latent space에 넣는 것**을 목표로 한다. 도메인을 정렬하면서 task별 세부는 남긴다
- 설계 난점 셋 (이질적인 그래프, task 충돌, positive transfer)을 model·pretrain·adaptation 세 수준에서 다루고, 4장의 세 칸과 같은 틀이다
- 그래프 모델 기반: **explicit** 통합은 task를 공통 형식으로 다시 쓰고, **implicit** 통합은 아무것도 고쳐 쓰지 않고 아키텍처에 맡긴다
- explicit 통합의 세 단위: link 수준 (GPPT, 클래스 node를 더해 link 예측), subgraph 수준 (OFA, prompt 붙은 subgraph 분류 후 최근접 prototype), tree 수준 (GFT, 이어서 GIT; task-tree를 공통 pretraining 단위로)
- 언어 모델 기반: 그래프를 텍스트 시퀀스로 펼치고, post-training하고, adaptation한다 — LangGFM은 언어 모델만 쓰고, QueryRAG는 이웃과 label을 prompt에 적어 넣는다
- co-training: GOFA는 동결된 언어 모델 안에 GNN layer를 끼워 넣고, GraphCLIP은 그래프와 그 텍스트 요약을 contrastive로 정렬한다
- 그래프 backbone은 구조를 알지만 의미가 얇고, 언어 backbone은 유연하지만 topology에 약하고, 혼합은 둘 다 되지만 복잡하다

## 참고

- Wang et al., [Graph Foundation Models: A Comprehensive Survey](https://arxiv.org/abs/2505.15116), *arXiv* (2025) — 여기서 리뷰한 논문
- Liu et al., [One for All: Towards Training One Graph Model for All Classification Tasks](https://arxiv.org/abs/2310.00149), *ICLR* (2024) — prompt 붙은 subgraph와 클래스 prototype을 쓰는 subgraph 수준 explicit 통합
- Wang et al., [Towards Graph Foundation Models: Learning Generalities Across Graphs via Task-Trees](https://arxiv.org/abs/2412.16441), *ICML* (2025) — GIT, 도메인 정렬의 단위로서의 task-tree
- Lin et al., [LangGFM: A Large Language Model Alone Can be a Powerful Graph Foundation Model](https://arxiv.org/abs/2410.14961), *arXiv* (2024) — 언어 모델만 쓰는 입장과 데이터셋 26개로 구성한 GFMBench
- Kong et al., [GOFA: A Generative One-For-All Model for Joint Graph Language Modeling](https://arxiv.org/abs/2407.09709), *ICLR* (2025) — 동결된 언어 모델 안에 끼워 넣은 GNN layer
