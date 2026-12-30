---
title: "GFM #10 — 아직 풀리지 않은 문제들"
date: 2025-08-11
description: "scalability: backbone, pretraining 목적함수, 학습 단위 · 데이터 부족: 수집, 합성, 품질 · 정확도를 넘는 평가 · adaptation, 응용, 멀티모달 지식, 사람 피드백 · 전이성, pattern conflict, robustness, 일반화 · 11장의 결론"
category: review
updated: 2026-12
lang: ko
topic: Graphs
venue: arXiv
venueYear: 2025
group: gfm-10-open-questions
tags: [review, graph foundation models, evaluation, scaling, pattern conflict]
---

> Wang, Zehong, et al. "Graph Foundation Models: A Comprehensive Survey." *arXiv*, 21 May 2025, [arxiv.org/abs/2505.15116](https://arxiv.org/abs/2505.15116). Preprint.
> [논문 목록](https://github.com/Zehong-Wang/Awesome-Foundation-Models-on-Graphs)

**시리즈** · [#1 서론](../gfm-1-introduction-ko/) · [#2 기초](../gfm-2-background-ko/) · [#3 난점](../gfm-3-challenges-ko/) · [#4 프레임워크](../gfm-4-framework-ko/) · [#5 universal](../gfm-5-universal-ko/) · [#6 과제별](../gfm-6-task-specific-ko/) · [#7 도메인별](../gfm-7-domain-specific-ko/) · [#8 이론](../gfm-8-theory-ko/) · [#9 데이터셋](../gfm-9-datasets-ko/) · #10 남은 문제

10장은 이 서베이가 직접 정리한 열린 문제들이고, 다섯 절로 나뉜다. scalability, 데이터 부족, 평가, 활용, 이론이다. 이질성 문제 자체는 [3장](../gfm-3-challenges-ko/)에서 다룬다.

## scalability

10.1절은 언어 모델이 scaling law를 통해 규모를 키운 반면 기존 GFM (graph foundation model)에서는 "그런 흐름이 아직" 나타나지 않았다는 말로 시작하고, GFM이 그런 흐름을 얻기 위한 요구 조건 셋을 든다.

**backbone.** GNN (graph neural network)에는 over-smoothing, over-squashing, 약한 장거리 의존성 모델링, 제한된 substructure 표현력이 따라온다. 이 장은 그것들이 모델의 scalability와 효율적인 multi-GPU 학습을 둘 다 가로막는다고 쓴다. 후보로 드는 것은 transformer 기반 아키텍처인데, 기본형 graph transformer는 그래프를 node 서열로 쪼개 넣고 비용이 서열 길이의 이차라서 작은 그래프에 묶인다. 제안된 길은 node 대신 substructure를 graph token으로 쓰는 것이고, 인코딩 복잡도를 줄이고 scalability를 높인다.

**pretraining 목적함수.** NLP (natural language processing)와 비전의 foundation model은 주로 generative pretraining을 쓴다. graph self-supervision은 대체로 contrastive이고, 그래프 복원 목적함수가 있는 경우엔 node와 edge 같은 낮은 수준의 의미를 겨눈다. 반면 언어 모델은 단어 token을, 비전 모델은 image patch를 복원하는데 둘 다 더 높은 수준의 의미를 보존한다. 이 장의 결론은 그래서 기존 generative 그래프 방법이 contrastive를 앞서지 못하고, pretraining이 높은 수준의 의미 구조를 복원하는 쪽으로 옮겨 가야 한다는 것이다.

**학습 단위.** 무엇을 키워야 하는지가 정해져 있지 않다. 문장은 단어 token으로, 이미지는 patch로 이루어지지만 그래프는 node로도 edge로도 그래프 전체로도 키울 수 있고 과제 수준마다 다른 선택을 가리킨다. 통합 단위 후보로 subgraph와 tree가 제시되고, 그것들을 키우는 것이 과제를 넘는 지식을 얻는 데 도움이 되는지가 열린 질문으로 남는다.

## 데이터 부족

웹 수집으로 공개 출처에서 모을 수 있는 글이나 이미지와 달리, 그래프는 의미와 도메인 고유의 관계를 담기 때문에 만드는 데 사람 손이 명시적으로 들어가는 경우가 많다. 방향이 셋 제시된다.

| 방향 | 제안 내용 | 명시된 한계 |
| --- | --- | --- |
| 자동 수집 | LLM (large language model)으로 학술·생의학·knowledge graph 출처에서 구조화된 관계를 뽑아내는 pipeline | 그래프 구성은 보통 사람 손을 필요로 한다 |
| 합성 생성 | 구조 다양성을 늘리는 graph diffusion, text-attributed graph의 글 속성을 만드는 언어 모델 | 구조와 의미의 온전함을 보존하는 문제가 미해결 |
| 양보다 질 | 질 좋은 소량이 질 낮은 대량과 맞먹는다는 LLM pretraining 쪽 발견 | 그래프 데이터셋은 보통 불완전하고 품질 지표가 없다 |

이 장은 그래프 데이터의 품질이 어떤 backbone과 pretraining 전략을 고르느냐에 크게 좌우되므로 graph data valuation 연구가 더 필요하다고 덧붙인다.

## 평가: 벤치마크와 지표

10.3절은 기존 벤치마크의 문제를 셋 든다. 판을 바꿀 만한 실제 응용이 없고, 실제 사용 방식을 제대로 반영하지 않는 방식으로 만들어졌고, 그래프 공동체의 벤치마킹 문화가 일관성과 재현성 문제로 비판받아 왔다. GFM은 여러 도메인에 걸쳐 쓰이므로 작은 벤치마크로 하는 평가는 대개 충분하지 않다. 이 장은 실제 상황에 맞춘 질 좋은 대규모 벤치마크, 즉 다양한 그래프 구조와 여러 학습 과제와 여러 수준의 supervision을 아우르는 벤치마크를 요구한다. 참고로 [9장](../gfm-9-datasets-ko/)은 데이터셋을 도메인과 과제별로 모아 놓고, split·적응 예산·지표는 정하지 않는다.

10.3절은 정확도를 넘어선 평가도 요구한다. 도메인 간 일반화, 적대적·잡음 데이터에 대한 robustness, 위험이 큰 쓰임에서의 신뢰성, 그리고 도메인 적응·분포 이동 아래의 신뢰도·해석 가능성·윤리를 재는 방법에 대한 후속 연구다. 이것들은 새 지표와 벤치마크의 요구 조건으로 적혀 있다.

## 활용

10.4절은 네 부분으로 되어 있다.

**adaptation.** graph prompt learning이 언어 모델과 비슷한 adaptation 기법을 들여왔지만 여전히 prompt token을 downstream 과제에 맞춰 파인튜닝해야 한다. 다른 길은 비전-언어 모델을 따라 LLM이 그래프 위에서 추론하게 하는 것인데, 그래프 지식을 효율적으로 넣는 일이 아직 어렵다. 내놓는 방향은 대형 비전 모델 비유다. 이런 모델은 언어 인터페이스 없이 여러 시각 과제를 autoregressive하게 처리하고, 이를 그래프로 확장하면 진짜 zero-shot·in-context learning이 가능해질 수 있다는 것이다.

**응용.** GFM은 소셜 네트워크 분석, 약물 성질 예측, 추천에서 성과를 보였고, 이 장은 그 과제들이 "종종 전통적인 그래프 학습 모델로도 효과적으로 다룰 수 있어 GFM의 필요성을 줄인다"고 쓴다. 그래서 GFM만이 줄 수 있는 능력이 필요할 만큼 복잡한, 영향력 큰 응용을 찾아야 한다고 보고, 후보로 칩 설계, 조합 최적화, 관계형 데이터베이스를 든다.

**멀티모달 지식**은 질문으로 제시된다. 분자는 그래프이기도 하고 서열이기도 하고 글 서술이기도 하고 때로는 이미지이기도 한데, 모든 modality를 한 모델이 받아야 하는지 modality별 모델을 따로 두어야 하는지가 정해지지 않았다.

**human-in-the-loop**은 전문가 피드백이 반복적으로 필요한 자리로 신약 탐색, 추천, 과학 워크플로를 든다. 해석 가능성, 통제, 실제 환경에서의 신뢰도를 위한 것이다.

## 이론

10.5절에는 항목이 넷 있다.

**전이성.** 그래프는 복잡하고 종종 사람이 정의한 관계를 담고 있어서 옮겨지는 지식이 글이나 이미지만큼 직관적이지 않다. 겉보기에 무관한 도메인 사이에서도 전이가 된다는 실증 연구가 있지만 이론적·직관적 설명은 부족하다. subtree 기반 분석이 도움이 되지만, 그래프를 tree의 조합으로만 보면 구조 정보를 잃는다. 그래프 도메인 안팎의 옮겨지는 지식을 정의하고 정량화하는 포괄적인 틀이 필요하다고 쓴다.

**pattern conflict.** <mark class="blue">pattern conflict는 같은 구조 패턴이 도메인에 따라 다른 의미를 가질 때 생기고, 이 장은 그 불일치가 여러 도메인에 걸쳐 pretraining한 모델의 성능을 크게 떨어뜨릴 수 있다고 쓴다.</mark> 예로 드는 것이 삼각형이다. 소셜 네트워크에서는 "내 친구의 친구는 내 친구"라는 안정을 뜻하지만, 분자 그래프에서는 화학적 제약 아래 불안정을 뜻할 수 있다. 이 장은 기존 방법들이 그것을 "다루지 못하거나 부분적으로만 완화한다"고 쓴다.

**robustness와 신뢰성.** 실제 그래프에는 long-tail 분포, 불완전함, 클래스 불균형, 적은 label, 구조 변형이 있다. 이 장은 구조 분포 이동 아래서의 안정성 분석, 적대적 교란에 대한 회복력, 빠지거나 잡음 섞인 데이터의 처리, 공정성을 요구하고, 의료·금융·사이버보안처럼 위험이 큰 쓰임을 위한 이론적 보장을 요구한다.

**일반화.** 이 장은 이를 적합과 일반화 사이의 균형 문제로 놓는다. subtree 기반 학습 단위에 대해서는 상한이 세워졌고, tree 구조를 넘어서는 분석이 필요하다.

## 11장: 결론

GFM은 "자연어 처리와 컴퓨터 비전에서 foundation model이 이룬 성공을 재현하고자 한다"고 서술되고, 꼽는 미해결 과제는 거대 그래프로의 확장, 멀티모달 결합, 원칙 있는 평가 프로토콜, 이론적 토대다. 마지막 문단은 앞으로의 연구가 확장 가능하고 해석 가능하고 적응력 있는 아키텍처, 실제 도메인에 걸친 더 큰 pretraining 말뭉치, 더 나은 이론에 "집중해야 한다"고 쓰고, GFM이 "막대한 전망을 품고 있다"고 쓴다.

## 정리

| 절 | 서베이가 꼽는 열린 문제 |
| --- | --- |
| 10.1 scalability | 더 나은 backbone, 더 높은 수준의 generative 목적함수, 통합 학습 단위 |
| 10.2 데이터 부족 | 자동 수집, 합성 생성, 그래프 데이터 품질 지표 |
| 10.3 평가 | 실제 상황을 반영한 벤치마크, 정확도를 넘는 일반화·robustness·신뢰성 |
| 10.4 활용 | 파인튜닝 없는 adaptation, 영향력 큰 응용, 멀티모달 지식, 사람 피드백 |
| 10.5 이론 | 전이성, pattern conflict, robustness, tree를 넘는 일반화 |

- 이 장의 서술에 따르면 언어 모델에서 보인 scaling 흐름은 기존 GFM에서 아직 나타나지 않았다
- 그래프 구축에는 사람 손이 필요한 경우가 많고, 그래프 데이터의 품질 지표는 아직 없다
- 기존 그래프 벤치마크는 실제 응용이 없고 일관성과 재현성에 문제가 있다는 비판을 받는다
- 기존 방법들은 pattern conflict를 다루지 못하거나 부분적으로만 완화한다
- 11장은 열린 과제와 저자들이 제안하는 연구 방향을 다시 정리한다

## 참고

- Wang et al., [Graph Foundation Models: A Comprehensive Survey](https://arxiv.org/abs/2505.15116), *arXiv* (2025) — 여기서 리뷰한 논문. 10장과 11장이 이 편이다
- Ma et al., [Do Neural Scaling Laws Exist on Graph Self-Supervised Learning?](https://arxiv.org/abs/2408.11243), *arXiv* (2024) — 뚜렷한 scaling 경향이 없는 그래프 self-supervised learning. 8장에서 보고된다
- Wang et al., [Towards Graph Foundation Models: Learning Generalities Across Graphs via Task-Trees](https://arxiv.org/abs/2412.16441), *ICML* (2025) — task-tree. 10.5절이 pattern conflict를 부분적으로 완화하는 방법이자 subtree 기반 단위의 일반화 상한을 세운 연구로 인용한다
- Sun et al., [All in One: Multi-task Prompting for Graph Neural Networks](https://arxiv.org/abs/2307.01504), *KDD* (2023) — 10.1절이 인용하는 통합 학습 단위로서의 subgraph
