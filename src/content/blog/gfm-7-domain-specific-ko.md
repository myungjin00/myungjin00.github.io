---
title: "GFM #7 — 도메인별 모델: 분자와 나머지 일곱 도메인"
date: 2025-08-11
description: "도메인별 GFM의 설계 원칙 셋 · 무엇이 분자 foundation model인가 · 원자 구조 1억 2천만 개 또는 분자 1억 개로 pretraining · 분자 그래프의 scaling 결과 · 알고리즘·문서·heterogeneous·knowledge·시간·학술·인과 그래프 · 도메인별 향후 방향"
category: review
updated: 2026-12
lang: ko
group: gfm-7-domain-specific
topic: Graphs
venue: arXiv
venueYear: 2025
tags: [review, graph foundation models, molecular ML, pretraining]
---

> Wang, Zehong, et al. "Graph Foundation Models: A Comprehensive Survey." *arXiv*, 21 May 2025, [arxiv.org/abs/2505.15116](https://arxiv.org/abs/2505.15116). Preprint.
> [논문 목록](https://github.com/Zehong-Wang/Awesome-Foundation-Models-on-Graphs)

**시리즈** · [#1 서론](../gfm-1-introduction-ko/) · [#2 기초](../gfm-2-background-ko/) · [#3 난점](../gfm-3-challenges-ko/) · [#4 프레임워크](../gfm-4-framework-ko/) · [#5 universal](../gfm-5-universal-ko/) · [#6 과제별](../gfm-6-task-specific-ko/) · #7 도메인별 · [#8 이론](../gfm-8-theory-ko/) · [#9 데이터셋](../gfm-9-datasets-ko/) · [#10 남은 문제](../gfm-10-open-questions-ko/)

## 설계 원칙 셋

7장은 한 도메인 안의 연관된 과제들에 걸쳐 공유 표현을 배우는 모델을 다루고, 설계 원칙 세 개로 시작한다.

**도메인 전문성.** <mark class="blue">이 장은 모든 도메인의 특성을 한꺼번에 담는 보편적 inductive bias는 없으므로, 도메인별 GFM (graph foundation model)에는 그 도메인에 맞춘 아키텍처, pretraining 방식, adaptation 전략이 필요하다고 쓴다.</mark> 예로 드는 것이 분자 그래프다. 방향족 고리와 작용기 같은 의미 단위는 subgraph 수준에서 보존되므로 subgraph 수준 augmentation이 중요하고, 반면 knowledge graph는 triplet을 더 만들어 내기 위해 node나 edge 수준 augmentation이 필요한 경우가 많다.

**과제에 중립적인 표현.** 한 도메인 안의 과제들은 서로 강하게 연관되어 있어서, multi-task learning, adversarial learning, augmentation, domain regularization으로 여러 과제에 쓰이는 공통 표현을 배울 수 있다. 비용으로는 과제 간 간섭과 negative transfer를, 완화 수단으로는 과제별 출력 head와 과제 정렬 전략을 든다.

**해석 가능성과 신뢰성.** 내건 목표는 분자 GFM이 새로운 작용기나 반응 기제, 물리화학적 성질을 발견하는 데 도움이 될 수 있다는 것이고, 그러려면 설명 가능한 AI 기법, 불확실성 정량화, 도메인별 검증 장치가 필요하다고 쓴다.

## 분자: 이 도메인이 다른 이유

논문은 다음 성질들 때문에 대칭을 고려하고 self-supervised이며 물리 지식을 반영한 전용 모델이 필요하다고 본다.

- **대칭.** 분자 표현은 회전·평행이동·원자 치환에 대해 불변이어야 한다.
- **여러 scale.** 성질은 국소 작용기에서 전역 topology까지 걸친 상호작용에서 나온다.
- **양자 효과와 conformer.** 유연한 3D 기하는 2D 연결 정보만으로 복원되지 않는다.
- **공간의 크기.** 모델이 천문학적으로 큰 분자 공간으로 확장되어야 한다.
- **label 비용.** label은 비싼 실험에서 나오므로 label 붙은 데이터가 적다.

## 분자 foundation model로 분류된 것들

논문의 Table 9에는 항목이 28개 있고 backbone 계열 셋으로 나뉜다. 그래프 모델 9개, 언어 모델 6개, hybrid 13개다. 표의 task align 칸에서 그래프 모델 줄은 대부분 "N/A"이고, 언어 모델과 hybrid 줄은 대부분 "Explicit - QA", 즉 과제를 question answering으로 바꿔 푼다.

### 그래프 모델 계열

**3D·equivariant.** [MACE](../mace-ko/)는 원자 단위 재료화학용 equivariant foundation model로 올라 있고 회전·평행이동 대칭을 보존한다. JMP (Joint Multi-domain Pre-training)는 GemNet-OC backbone을 쓰고 네 출처 (OC20 1억, OC22 800만, ANI-1x 200만, Transition-1x 1000만)에서 모은 **원자 구조 약 1억 2천만 개**에 에너지와 힘을 supervision으로 pretraining한 뒤 downstream 원자 단위 과제로 파인튜닝한다. DPA-2는 대칭 보존 GNN (graph neural network) 층에 transformer attention을 얹어 원자 구조 1000만 개로 multi-task pretraining을 한다.

**2D·multi-task.** Mole-BERT는 GIN (graph isomorphism network) 위에 masked atom modeling과 contrastive 목적함수를 올린다. Graphium은 양자역학 데이터셋과 bioassay 데이터셋에 걸쳐 multi-task learning을 한다. Table 9에서 GNN backbone으로 분류된 GROVER는 message passing과 전역 self-attention을 합쳐 파라미터 1억 개로 label 없는 분자 1000만 개에 pretraining하고 성질 예측 벤치마크 11개에서 개선을 보고한다.

**효율.** MiniMol은 작은 GNN을 유지한 채 양자·생물 assay에 multi-task pretraining을 하고, 파라미터를 줄이면서 예측력을 유지한다. 이 장은 이를 더 배포하기 쉬운 foundation model에 가까운 GNN으로 가는 흐름으로 소개한다.

### 언어 모델 계열

분자는 SMILES (simplified molecular-input line-entry system) 같은 방식으로 선형화할 수 있으므로 transformer 구조를 바로 적용할 수 있다. 이 장의 본문은 분자 그래프에 transformer를 바로 적용한 예로 GROVER를 이 절에서도 다룬다. Graphormer식 설계 위에 올린 DiG는 한 지점이 아니라 평형 conformer 분포 전체를 모델링한다. GraphsGPT는 node와 edge 하나하나를 단위로 보고 분자 1억 개에 학습한다. GTFM은 ADMET (absorption, distribution, metabolism, excretion, toxicity)에 특화한다. 그다음은 순수 글 쪽이다. MolecularGPT는 SMILES prompt에 구조적 이웃 예시를 붙이고, ESMFold는 단백질 언어 모델로 원자 수준 구조를 내며, GP-GPT는 Llama 기반 모델로 유전체 서열을 표현형에 대응시킨다. LLM (large language model) 혼자서 zero-shot·few-shot 성질 예측이 되는지 조사한 항목도 있다. Text2Mol은 글 질의와 [fingerprint](../descriptors-fingerprints-ko/) 같은 화학 표현을 공유 공간에 embedding한다.

### hybrid 계열

표에서 가장 큰 계열이다. MolCA와 UniMoT는 GNN embedding을 Q-Former로 통과시켜 고정된 LLM에 넣고, 글과 나란히 놓이는 이산적인 분자 단위를 만든다. GIT-Mol은 그래프·글·이미지 셋으로 늘린다. GIMLET은 그래프와 지시문을 한 모델에서 처리한다. InstructMol과 MoleculeSTM은 분자–글 contrastive pretraining을 쓰는데, MoleculeSTM은 구조–글 쌍 28만 개 이상으로 학습하고 zero-shot 구조–글 검색과 글 지시 기반 분자 편집으로 평가했다. CLAMP는 분자 encoder를 bioassay 서술과 정렬해 zero-shot 탐색에 쓴다. ReLM은 GNN으로 후보 생성물을 만들고 LLM으로 순위를 매긴다. MolGPS는 규모를 위해 MPNN (message-passing neural network)과 transformer module을 합친다. GALLON은 GNN과 LLM을 MLP (multilayer perceptron) 하나로 distillation해 성질 예측에 쓴다. Hybrid-LLM-GNN은 결정 (crystal) 구조를 다룬다. 이 모델들은 더 넓은 [multimodal 표현](../multimodal-ko/) 연구와 겹친다.

## 분자 그래프의 scaling 결과

분자 쪽 scaling 근거는 논문 8.1.1절에 나온다. 이 절은 지금의 그래프 scaling 연구가 주로 분자·원자 계 같은 "잘 구조화된" 도메인에 있다고 쓰고, 이런 그래프가 "구성 요소 하나하나가 고유한 의미를 지닌, 자연스럽게 미리 정해진 구조를 갖고 있어서 문법 규칙을 가진 언어의 구조적 성격과 비슷하다"고 설명한다.

서베이가 처음 드는 예는 JMP다. JMP 논문은 처음부터 학습하는 것보다 평균 59% 개선, downstream 과제 40개 중 34개에서 state of the art와 같거나 그보다 나은 결과를 보고한다. 이어서 서베이는 분자 표현 학습의 데이터 중심 scaling 분석을 네 가지 결과로 정리한다.

- **modality.** 그래프 기반과 fingerprint 기반 인코딩이 데이터 효율이 가장 높고, SMILES 기반 표현은 데이터가 늘어날 때 개선 폭이 가장 작다.
- **pretraining.** pretraining은 데이터가 적은 구간에서는 크게 돕지만 많은 구간에서는 효과가 줄어들고 negative transfer가 나타날 수 있다.
- **데이터 split.** random split이 데이터 효율이 가장 높고, scaffold 기반과 불균형 split은 분포 이동을 만들어 효율을 떨어뜨린다.
- **capacity.** 데이터셋 크기와 최적 모델 capacity 사이에 단순한 관계가 없다. 어떤 경우엔 데이터셋이 작을수록 더 큰 모델이 필요했다.

## 나머지 일곱 도메인, 짧게

| 도메인 | 무엇을 pretraining하는가 | 이 장의 서술 |
| --- | --- | --- |
| 알고리즘 그래프 | 대부분 LLM, GNN solver 하나 (Triplet-GMPNN) | 과제 중심 solver, instruction tuning, 구조 인식 인코딩. GraphArena는 정답률과 hallucination을 집계한다 |
| 문서 네트워크 | 글 encoder + 구조 (PATTON, ConGraT, GLEM, TAPE, METAG) | prompt 기반, 다중 목적함수, hybrid 방식의 그래프–글 공동 모델링 |
| heterogeneous graph | SELAR, PT-HGNN, HetGPT, 언어 모델 GaLM·HiGPT, hybrid Heterformer·THLM | self-supervised·prompting 방법에서 언어 모델·hybrid 방법으로 |
| knowledge graph | ULTRA, UltraQuery, KG-ICL, 고차 MOTIF | vocabulary에 독립적인 relation 표현. 처음 보는 그래프로의 zero-shot 일반화 |
| 시간 그래프 | 네트워크 84개에 학습한 MiNT | 64개로 pretraining, 처음 보는 20개로 평가. zero-shot이 데이터셋별 학습을 이긴다 |
| 학술 네트워크 | LitFM. 인용 retriever + instruction tuning | 모델 하나. 인용 hallucination을 겨냥한다 |
| 인과 그래프 | Causal-LLM의 zero-shot 쌍별 질의 | 간접 연쇄에 약하다. CLEAR는 표현 방식과 node 차수에 민감함을 보인다 |

**알고리즘 그래프**는 LLM을 그래프 추론기로 쓰는 문헌이 모여 있는 곳이다. GraphWiz는 단계별 추론 흔적을 내고, GCoder는 컴파일러 피드백을 보상으로 실행 가능한 프로그램을 합성하며, PIE는 이해–설계–실행으로 단계를 나눈다. 이론 결과 하나는 로그 깊이 transformer가 특정 문제에서 고정 깊이 transformer나 GNN보다 장거리 그래프 의존성을 더 잘 잡는다는 것을 보인다. **시간 그래프**에서는 MiNT가 개별 데이터셋으로 학습한 temporal GNN을 앞서고, 8장은 학습 네트워크 개수가 늘수록 성능이 일관되게 좋아진다며 이를 분자 밖의 scaling 근거로 인용한다. **인과 그래프**에서는 CLEAR 벤치마크가 차수 높은 node와 긴 경로에서 성능이 떨어지고, 표현 방식과 맥락 순서에 따라 결과가 흔들리는 것을 보인다.

## 저자가 밝힌 한계

도메인별 절은 향후 방향으로 끝난다. 분자 그래프의 경우 (7.2.4절):

- 회전·평행이동 대칭을 명시적으로 인코딩하는 equivariant GNN 아키텍처
- label 없는 대규모 분자 데이터로 self-supervised pretraining을 해서 일반화와 robustness를 높이기, 특히 새로운 분자 scaffold에서
- 양자화학 원리와 물리 법칙을 반영하는 physics-informed 네트워크
- 신약 개발과 재료 설계에서 해석 가능성과 신뢰성을 높이는 멀티모달 retrieval-augmented 전략

나머지 도메인에서 밝힌 한계와 방향은 다음과 같다.

- **알고리즘 그래프** — subgraph 단위 retrieval-augmented 추론, 하위 문제로의 분해, 도구 사용, 그리고 과학·사회·생물 도메인에 걸친 더 현실적인 벤치마크
- **문서 네트워크** — 절·문서 수준 맥락을 함께 쓰는 계층적 prompting, node 글·edge 서술·메타데이터에 걸친 contrastive augmentation, 다국어 pretraining
- **heterogeneous graph** — 멀티모달 통합, 정렬된 embedding을 통한 해석 가능성, 변하는 구조에 적응하는 모델, 계산 확장성, 표준화된 평가
- **knowledge graph** — 시간 relation이나 n항 relation처럼 이항을 넘는 relation, 멀티모달 지식, 그리고 민감한 도메인을 위한 해석 가능성·제어 가능성·확장성
- **시간 그래프** — 그래프 크기와 시간 밀도가 커질수록 LLM 성능이 떨어진다. 계층적 시간 추상화, 적응적 직렬화, GNN–LLM hybrid 아키텍처를 방향으로 든다
- **학술 네트워크** — 시간에 따른 인용 패턴, 그림·표·수식 같은 멀티모달 신호, 과제 조합으로 넓힌 instruction tuning
- **인과 그래프** — Causal-LLM은 간접 인과 연쇄에 약하다. 도메인 prior 지식을 넣은 인과 prompting, 노이즈 섞인 출처에서 얻은 불확실성 반영 embedding, 멀티모달 인과 추론을 방향으로 든다

## 정리

- 설계 원칙은 셋이다. 도메인 전문성, 과제에 중립적인 표현, 해석 가능성과 신뢰성. 분자에 대해서는 고리와 작용기 같은 의미 단위가 subgraph 수준에서 보존된다고 쓴다
- 분자 절의 pretraining 말뭉치는 에너지·힘 label이 붙은 원자 구조 약 1억 2천만 개 (JMP)와 원자 구조 1000만 개 (DPA-2)부터 label 없는 분자 1000만 개 (GROVER)와 1억 개 (GraphsGPT)까지다
- 분자 표에서 가장 큰 계열은 GNN–LLM hybrid이고, 대부분 과제를 question answering으로 바꿔 푼다
- 서베이가 정리한 분자 scaling 결과는 modality, 데이터 구간, 데이터 split, 모델 capacity에 따라 달라진다
- 이 장에서 보고된 zero-shot 또는 데이터셋 간 전이 결과에는 분자 (CLAMP), knowledge graph (ULTRA, UltraQuery), 시간 그래프 (MiNT)가 있다

## 참고

- Wang et al., [Graph Foundation Models: A Comprehensive Survey](https://arxiv.org/abs/2505.15116), *arXiv* (2025) — 여기서 리뷰한 논문. 7장이 이 편이다
- Shoghi et al., [From Molecules to Materials: Pre-training Large Generalizable Models for Atomic Property Prediction](https://arxiv.org/abs/2310.16802), *ICLR* (2024) — JMP. 약 1억 2천만 구조, 처음부터 학습 대비 평균 59% 개선, 40개 중 34개
- Liu et al., [Multi-modal Molecule Structure-text Model for Text-based Retrieval and Editing](https://arxiv.org/abs/2212.10789), *Nat. Mach. Intell.* (2023) — MoleculeSTM. 구조–글 쌍 28만 개, zero-shot 검색과 편집
- Rong et al., [Self-Supervised Graph Transformer on Large-Scale Molecular Data](https://arxiv.org/abs/2007.02835), *NeurIPS* (2020) — GROVER. 파라미터 1억 개, label 없는 분자 1000만 개
- Chen et al., [Uncovering Neural Scaling Laws in Molecular Representation Learning](https://arxiv.org/abs/2309.15123), *NeurIPS* (2023) — 위에서 정리한 modality·구간·split·capacity 결과
