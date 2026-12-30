---
title: "GFM #6 — 과제별 모델: node·link·graph 수준"
date: 2025-08-11
description: "과제 하나를 여러 도메인에서 · link 수준 GFM을 가능하게 한 relation vocabulary · 분자 방법이 많은 graph 수준 · QA·이상 탐지·추천 · 과제마다 제시된 향후 방향"
category: review
updated: 2026-12
lang: ko
group: gfm-6-task-specific
topic: Graphs
venue: arXiv
venueYear: 2025
tags: [review, graph foundation models, link prediction, pretraining]
---

> Wang, Zehong, et al. "Graph Foundation Models: A Comprehensive Survey." *arXiv*, 21 May 2025, [arxiv.org/abs/2505.15116](https://arxiv.org/abs/2505.15116). Preprint.
> [논문 목록](https://github.com/Zehong-Wang/Awesome-Foundation-Models-on-Graphs)

**시리즈** · [#1 서론](../gfm-1-introduction-ko/) · [#2 기초](../gfm-2-background-ko/) · [#3 난점](../gfm-3-challenges-ko/) · [#4 프레임워크](../gfm-4-framework-ko/) · [#5 universal](../gfm-5-universal-ko/) · #6 과제별 · [#7 도메인별](../gfm-7-domain-specific-ko/) · [#8 이론](../gfm-8-theory-ko/) · [#9 데이터셋](../gfm-9-datasets-ko/) · [#10 남은 문제](../gfm-10-open-questions-ko/)

universal GFM (graph foundation model)은 도메인과 과제를 한꺼번에 넘으려 한다. 과제별 GFM은 둘 중 하나를 포기한다. 도메인은 여전히 넘지만 푸는 과제는 딱 하나다. 이 장의 전제는 도메인이 다른 그래프는 구조가 달라도 한 과제에 관련된 inductive bias를 공유할 수 있다는 것이다.

6장은 node·link·graph 수준에서 끝나지 않고 **여섯 가지** 과제를 다룬다. question answering (질의응답), 이상 탐지, 추천이 더 붙는다. 추천은 도메인이 아니라 과제로 분류되어 있어서 도메인별 장에는 아예 나오지 않는다.

## 설계 원칙

6.1절은 설계가 지켜야 할 제약으로 요구 조건 세 개를 든다.

- **과제별 inductive bias.** node 분류는 homophily·heterophily (이웃한 node가 같은 label을 가지는 경향이 있는지 없는지)에, link 예측은 국소·전역 연결 패턴에, graph 분류는 substructure 인식에 기댄다. 이 장은 그래프마다 구조가 달라도 과제 관련 표현에는 공통 패턴이 나타나는 경향이 있다고 본다.
- **도메인 간 정렬.** node 타입, feature 분포, 연결 패턴이 도메인마다 다르므로 재학습 없이도 표현이 안정적이어야 한다.
- **일반화와 적응의 절충.** 도메인 이해를 지나치게 강조하면 특정 도메인에 유리한 bias가 들어오고, 완전히 일반화된 모델은 성능에 중요한 도메인 고유 패턴을 놓칠 수 있다. 논문은 조절 수단으로 domain regularization, normalization, adversarial training을 든다.

<mark>이 장은 세 번째 조건을 과제별 GFM의 근본적인 난점으로 꼽는다.</mark>

## node 수준

node 수준 연구는 어떤 이질성을 겨냥하는지에 따라 깔끔하게 갈린다.

**feature 공간.** 기본 방식은 각 데이터셋의 feature를 공유 latent 공간으로 보내는 MLP (multilayer perceptron)인데, 이 장은 feature가 빠져 있거나 feature 공간이 바뀌면 이 방식이 효과를 잃을 수 있다고 쓴다. GCNmf는 빠진 feature를 Gaussian mixture로 모델링하고 GNN (graph neural network) 첫 층의 기대 활성값을 계산한다. PCFI는 feature 값이 알려진 가장 가까운 node까지의 channel별 최단거리를 써서 결손율이 높은 상황까지 끌고 간다. GRAFENNE는 bipartite 인코딩으로 node와 그 속성을 떼어내 파라미터 수가 feature 차원과 무관하게 만든다. GraphAny는 graph kernel 사이의 상호작용에서 완전 inductive feature를 계산하고, 구조도 feature도 label 공간도 새로운 완전 inductive 설정을 겨눈다. FUG는 대신 contrastive 제약 아래 PCA (principal component analysis)식 기저 변환을 흉내 내는 encoder를 학습해서, 다른 공간의 feature를 다시 embedding하지 않고 적응시킨다.

**구조.** GPT-GNN은 generative pretraining을 node 속성 생성과 edge 생성으로 분해한다. GPPT는 입력 node를 쌍으로 바꿔 고정된 pretraining GNN에 넣는 prompt 기제를 붙인다. SimMLP는 맥락을 보는 GNN과 이웃을 보지 않는 MLP의 표현을 정렬해 구조 정보를 MLP 안으로 넣는다. 추론 지연이 중요한 상황에 쓸 만하다.

**도메인 간 정렬.** GCOPE는 여러 데이터셋에 모델 하나를 학습시킨다 ("all in one and one for all"). GraphControl은 ControlNet 방식으로 target 그래프 자체의 특성을 조건 입력으로 쓴다. GraphLoRA는 structure-aware maximum mean discrepancy (MMD)로 source와 target의 feature 분포를 맞추고, 파인튜닝 단계에 작은 GNN을 하나 더 넣어 catastrophic forgetting 없이 구조 차이를 메운다. MDGFM은 정렬 전에 graph structure learning으로 각 source 도메인을 다듬는다.

**LLM을 끼우는 쪽.** LLM (large language model)을 예측기가 아니라 labeler나 feature 공급원으로 쓰는 계열이 따로 있다. LLM-GNN은 일부 node만 annotation하고 나머지는 GNN으로 예측하며, LOGIN은 확신이 낮은 node에 대해서만 LLM에 묻고, Cella는 label 불일치도와 entropy로 대표 node를 골라낸다. 논문이 인용한 벤치마크 LLMNodeBed는 도메인 일반화는 LLM이, 과제 적응은 GNN이 낫다고 보고한다. LangTopo와 Dr.E는 vector quantization으로 둘을 정렬한다.

## link 수준

link 수준 연구는 vocabulary 논리 위에 서 있다.

knowledge graph 두 개는 entity도 relation 이름도 공유하지 않는다. 따라서 파라미터가 relation 정체성으로 색인되는 모델은 새 그래프에서 아예 돌아가지 않는다. ULTRA의 답은 그래프를 *relation의 그래프*로 들어올리는 것이다. 원래의 relation 타입이 node가 되고 그 relation들이 어떻게 맞물리는지가 edge가 되며, relation 표현은 그 구조의 함수로 만들어진다. 모델 안의 어떤 것도 relation을 이름으로 지칭하지 않으므로 pretraining한 모델 하나가 처음 보는 그래프에서 zero-shot으로 돈다. ULTRA 논문은 서로 다른 knowledge graph 57개에서의 link 예측 결과를 보고한다. UltraQuery는 같은 vocabulary 독립성을 비모수 fuzzy 논리 연산자와 함께 복합 논리 질의 응답으로 끌고 간다.

double equivariance 계열은 같은 생각을 형식화한다. node 치환에 대한 equivariance와 relation 타입 치환에 대한 equivariance다. MTDEA는 relation을 서로 교환 가능한 타입끼리 묶어 cluster로 나누고 cluster마다 모델을 하나씩 학습한 뒤, test 때 새 relation 타입을 적절한 cluster에 배정한다. 이후의 이론 연구는 ULTRA와 InGram이 둘 다 하나의 double equivariant 틀에서 나온다는 것을 보이고, 동질 그래프용 GNN을 double equivariant 모델로 바꾸는 방법 (ISDEA+)을 제시한다. 표현력을 따로 분석한 연구는 그 상한이 relation 표현을 계산할 때 쓰는 motif에 달려 있고, 이항보다 풍부한 motif를 쓰면 상한이 올라간다고 본다.

나머지는 이렇다. KG-ICL은 질의별 prompt graph를 만들고 그 안의 entity·relation을 통합 tokenizer로 보낸다. UniLP는 처음 보는 데이터셋의 연결 패턴을 in-context learning으로 짚어내는 보편 link 예측기를 학습한다. GraphFormers와 Edgeformers는 GNN 층과 transformer block을 교대로 끼워 node와 edge에 붙은 글을 맥락 속에서 읽는다.

<mark class="blue">link 수준 연구에서 전이되어야 하는 것은 entity가 아니라 relation이고, 이 방법들은 relation을 이름이 아니라 서로 맞물리는 방식으로 표현한다.</mark>

## graph 수준

분류·회귀·생성을 다룬다.

**pretraining.** L2P-GNN은 pretraining 중에 파인튜닝 과정을 그대로 따라 하며 node·graph 두 수준에서 적응한다. Mole-BERT는 masked atom modeling과 triplet masked contrastive learning을 함께 쓴다. GROVER는 GNN에 self-attention을 얹은 backbone에 node·edge·graph 수준 self-supervised 과제를 올리고, 파라미터 1억 개로 label 없는 분자 1천만 개에 pretraining한다. GraphsGPT는 순수 transformer encoder로 "graph word"를 만들고 decoder로 구조를 복원하도록 분자 1억 개에 학습해서, 같은 모델이 분류기이자 생성기가 된다.

**파인튜닝.** G-Tuning은 pretraining된 weight가 아니라 downstream 그래프의 생성 패턴, 즉 graphon을 보존한다. GTOT-Tuning은 국소 지식 전이를 구조 prior가 붙은 optimal transport 문제로 세운다. 파라미터 효율 쪽에서는 AdapterGNN과 G-Adapter가 adapter module을 끼우고, GPF는 학습 가능한 prompt 벡터 하나를 모든 node feature에 더하며 보편성 논증까지 붙인다. 이 장은 adapter 방법들이 전체 파인튜닝을 앞설 수 있다고 쓰고, 분자 graph 분류·회귀에서 파라미터 효율 방법을 전체 파인튜닝의 대안으로 제시한다.

**LLM 결합과 생성.** 초기 연구 하나는 그래프를 그냥 글로 바꿔 GPT-2와 GPT-3를 파인튜닝했다. GALLON은 multimodal LLM에서 prior 지식을 prompt로 뽑아내고 GNN과 LLM을 MLP 하나로 distillation한다. GIMLET은 그래프와 지시문을 decoupled attention transformer 하나로 처리하고 모든 과제를 label 문자열로 디코딩한다. 이 장은 자연어 지시 기반 pretraining 덕분에 GIMLET이 여러 graph 수준 과제로 zero-shot 전이된다고 쓴다. UniMoT는 LLM용 분자 tokenizer를 더한다. 생성 쪽으로는 DiGress, GraphVAE, GDSS, UniAug, LGGM을 든다.

**few-shot과 OOD.** CDFSGC는 맥락 view 하나와 topology view 둘에 attention해 도메인을 넘는 few-shot graph 분류를 한다. CDTC는 강화학습으로 source meta-task와 target prompt task를 조율한다. AAGOD는 학습된 GNN의 파라미터를 건드리지 않고 OOD (out-of-distribution) 탐지 능력을 얹는다.

이 중 GROVER, Mole-BERT, GraphsGPT, GIMLET, GALLON, UniMoT 여섯 개는 도메인별 장의 분자 항목에도 그대로 올라 있다.

## 나머지 세 과제

**question answering (QA).** 패턴은 GNN 또는 그래프 색인이 검색을 맡고 LLM이 생성을 맡는 구조다. GFM-RAG는 문서에서 knowledge graph 색인을 만들고 retriever를 대규모로 학습해 파인튜닝 없이 처음 보는 데이터셋에 전이시킨다. G-Retriever는 subgraph 구성 단계를 더하고 GraphQA 벤치마크 (ExplaGraphs, SceneGraphs, WebQSP)를 함께 낸다. GITA는 그래프를 이미지로 렌더링해 vision-language model에 넣는다. GT2Vec은 그래프 embedding을 text embedding 공간으로 보내 contrastive로 정렬한다.

**이상 탐지.** 초기 연구는 domain adaptation이다. Commander는 domain discriminator, 이상 분류기, 속성 decoder를 쓰고, ACT는 target 그래프 정상 node에 대한 contrastive learning과 label이 있는 source 정상 node에 대한 one-class 정렬을 함께 최적화한다. 최근 것은 zero-shot·few-shot이다. ARC는 추론 시점에 정상 표본 몇 개로 데이터셋 고유 패턴을 in-context로 뽑는다. AnomalyGFM은 학습 가능한 정상·이상 prototype을 node 표현의 잔차와 정렬해서, 데이터셋이 달라도 같은 공간에서 이상도를 잴 수 있게 한다.

**추천.** PCRec은 GNN을 contrastive로 pretraining하고 target 도메인에서 BPR (Bayesian personalised ranking) loss로 파인튜닝한다. LLMRec은 LLM으로 상호작용 edge, 아이템 속성, 사용자 프로필을 보강한다. RLMRec은 collaborative filtering 쪽 embedding과 LLM 쪽 의미 표현을 정렬한다. 2T 연구는 범용 embedding을 만드는 heterogeneous GNN과 상호작용 데이터의 규모를 흡수하는 two-tower 구성을 짝짓는다. 제약으로 꼽히는 것은 규모 (node가 수십억인 플랫폼 그래프), 도메인마다 다른 상호작용 의미, 그리고 변하는 사용자 관심이다.

## 저자가 밝힌 한계

과제별 절은 저자들이 아직 덜 탐구되었거나 열려 있다고 보는 방향으로 끝난다.

- **node 수준** — message passing 틀을 넘어서는 그래프 패턴 모델링, robustness, GNN의 설명 가능성
- **link 수준** — 동적 그래프나 heterogeneous graph 같은 더 어려운 상황에서의 in-context learning. 그리고 계산 효율이다. 지금 알고리즘은 전처리 비용이 크고 학습 시간이 길다
- **graph 수준** — 도메인에 무관한 성질을 담는 통합 아키텍처, subgraph sampling·linearized attention·분산 학습을 통한 확장성, noise와 희소성에 대한 robustness, 멀티모달 데이터, 통일된 지표를 갖춘 도메인 횡단 벤치마크, 설명 가능성과 공정성
- **question answering** — 검색 도중 비정형 데이터에서 그래프를 동적으로 구성하기, 멀티모달 통합, 그리고 의료·법률 QA처럼 신뢰가 필요한 응용을 위한 설명 가능성
- **이상 탐지** — 동적 그래프와 heterogeneous graph, 적대적 공격과 noise 데이터에 대한 robustness, 그리고 사이버보안·사기 탐지처럼 위험이 큰 상황에서의 해석 가능성
- **추천** — 큰 그래프를 위한 경량 아키텍처와 분산 학습, 멀티모달 데이터, prompt 기반 학습, 실시간 상호작용과 사용자 관심 변화를 담는 동적 모델

## 정리

| 과제 | 주로 다루는 문제 | 대표 모델 | 기제 |
| --- | --- | --- | --- |
| node | 데이터셋 간 feature 공간·구조·도메인 차이 | GraphAny, GCOPE, GraphLoRA | inductive feature, 공유 projection, MMD 정렬 |
| link | knowledge graph마다 다른 relation vocabulary | ULTRA, UltraQuery, KG-ICL | relation을 relation의 그래프로 재인코딩 |
| graph | 분류·회귀·생성을 위한 pretraining과 파인튜닝 | GROVER, Mole-BERT, GraphsGPT | 여러 수준의 self-supervision, masked atom modeling, graph word |
| QA | 처음 보는 데이터셋으로 전이되는 검색 | GFM-RAG, G-Retriever | 그래프 색인 위 학습된 retriever + LLM 생성기 |
| 이상 탐지 | 데이터셋을 넘는 zero-shot·few-shot 탐지 | ARC, AnomalyGFM | in-context 정상 표본, 표현 잔차 위의 prototype |
| 추천 | 플랫폼 규모에서 target 도메인으로의 전이 | PCRec, RLMRec, 2T | contrastive pretraining, LLM 쪽 정렬 |

- 6장은 과제를 세 개가 아니라 **여섯 개** 다루며, 추천은 도메인이 아니라 과제로 취급된다
- link 수준 연구에서 전이되는 것은 entity가 아니라 relation이고, relation의 그래프로 인코딩된다
- graph 수준의 대표 방법 여섯 개가 도메인별 장의 분자 항목에도 그대로 나온다
- node 수준은 흔히 MLP로 feature를 공유 공간에 보낸다. GRAFENNE, FUG, GraphAny는 다시 embedding하지 않고 새 feature 공간을 다룬다
- 인용된 LLMNodeBed 벤치마크는 도메인 일반화는 LLM이, 과제 적응은 GNN이 낫다고 보고한다. LangTopo와 Dr.E는 둘을 정렬한다

## 참고

- Wang et al., [Graph Foundation Models: A Comprehensive Survey](https://arxiv.org/abs/2505.15116), *arXiv* (2025) — 여기서 리뷰한 논문. 6장이 이 편이다
- Galkin et al., [Towards Foundation Models for Knowledge Graph Reasoning](https://arxiv.org/abs/2310.04562), *ICLR* (2024) — ULTRA. relation graph로 들어올리기, knowledge graph 57개 zero-shot
- Zhao et al., [Fully-inductive Node Classification on Arbitrary Graphs](https://arxiv.org/abs/2405.20445), *arXiv* (2024) — GraphAny. 구조·feature·label 공간이 동시에 새로운 설정
- Rong et al., [Self-Supervised Graph Transformer on Large-Scale Molecular Data](https://arxiv.org/abs/2007.02835), *NeurIPS* (2020) — GROVER. graph 수준 항목이면서 동시에 분자 모델
