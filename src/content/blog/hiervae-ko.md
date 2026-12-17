---
title: "HierVAE: 분자를 한 구절씩 만들기"
date: 2024-04-11
description: "원자 단위·고리-결합 단위 생성기는 폴리머 같은 큰 분자에 디코딩 단계가 많이 든다 · 대신 데이터에서 캐낸 motif를 쓴다 · 거친 것에서 세밀한 것으로 세 층 디코딩 · 폴리머 생성과 graph translation 결과"
category: review
updated: 2026-12
lang: ko
topic: Cheminformatics
subtopic: Representation
venue: ICML
venueYear: 2020
group: hiervae
tags: [review, generative models, motifs, molecular representation]
---

> Jin, Wengong, et al. "Hierarchical Generation of Molecular Graphs using Structural Motifs." *arXiv*, 8 Feb. 2020, [arxiv.org/abs/2002.03230](https://arxiv.org/abs/2002.03230). Preprint.
> [code](https://github.com/wengong-jin/hgraph2graph)

[JT-VAE (junction tree variational autoencoder)](../jtvae-ko/)와 저자가 같고 2년 뒤에 나온 논문으로, JT-VAE가 하지 못한 것을 겨눈다.

## 큰 분자에서 무너지는 이유

기존 두 계열 — 원자를 하나씩 붙여 만드는 쪽(예: CG-VAE, constrained graph variational autoencoder)과 고리·결합 단위 부분구조로 만드는 쪽(JT-VAE) — 모두 소분자에서는 되고 큰 분자에서 성능이 떨어진다. 논문 Figure 1은 폴리머 크기가 커질수록 재구성 정확도가 떨어지는 모습을 보여 준다. CG-VAE는 원자 80개가 넘는 분자를 재구성하지 못하고, 폴리머 데이터셋에는 그런 분자가 수천 개 있다.

<mark class="blue">논문은 실패의 원인을 생성 단계 수에서 찾는다. 구성 단위가 작으면 큰 분자 하나에 디코딩 단계가 많아지고, 틀릴 기회가 늘며, gradient는 반복 단계 전부를 거슬러 가야 한다.</mark> motif 단위로 생성하면 디코딩 단계 수를 크게 줄일 수 있다.

JT-VAE에는 규모에서 생기는 문제가 하나 더 있다. 디코더가 한 부분구조의 이웃 전체를 **한 번에** 조합적 열거로 조립하는데, 그 비용이 부분구조 크기에 지수적으로 늘어난다. 이 열거는 고리 하나나 결합 하나를 전제하며, 논문에 따르면 실제로는 원자 10개가 넘는 고리에서 자주 실패한다(메모리 오류).

## 생성 단위: 원자, 부분구조, motif

논문은 생성 단위를 자연어에 견준다.

| 생성 단위 | 자연어 대응 |
| --- | --- |
| 원자 | 글자 |
| 부분구조 — 고리 하나 또는 결합 하나 | 단어 |
| **motif** — 유연하고, 고리 여럿에 걸칠 수 있음 | **구절** |

JT-VAE에서 조각은 *정의상* 고리 하나 아니면 결합 하나다. motif는 데이터가 반복된다고 말하는 것이면 무엇이든 된다. 고리에 융합된 고리, 치환기까지 붙은 고리, 폴리머의 반복 단위.

<figure>
<img src="/assets/fig/hiervae-motif.png" alt="Extracting structural motifs from a molecule" width="870" height="392">
<figcaption><b>motif 예시.</b> motif를 규칙으로 고정하지 않고 학습 데이터에서 캐낸다. 그래서 vocabulary가 다루는 화학에 맞춰진다. 약물 같은 분자에는 작은 고리들이, 폴리머에는 반복 단위가 나온다.
<br><span class="credit">Jin, Barzilay &amp; Jaakkola, <a href="https://arxiv.org/abs/2002.03230">Hierarchical Generation of Molecular Graphs using Structural Motifs</a>, ICML 2020 &#183; 논문 그림, Figure 4</span></figcaption>
</figure>

논문의 논지는 큰 분자가 **반복되는 motif로 지어진다**는 것이다. 폴리머가 대표적인 예다. 그래서 그 단위로 생성하면 디코딩 단계 수가 줄어든다.

## 거친 것에서 세밀한 것으로, 세 층

<figure>
<img src="/assets/fig/hiervae-encoder.png" alt="The hierarchical encoder: atom layer, attachment layer, motif layer" width="1134" height="1196">
<figcaption><b>계층.</b> 분자를 motif, motif 사이의 붙임 구성, 원자 — 세 수준에서 동시에 표현하고, 인코딩과 디코딩이 한 수준에 머물지 않고 수준 사이를 오간다.
<br><span class="credit">Jin, Barzilay &amp; Jaakkola, <a href="https://arxiv.org/abs/2002.03230">Hierarchical Generation of Molecular Graphs using Structural Motifs</a>, ICML 2020 &#183; 논문 그림, Figure 2</span></figcaption>
</figure>

디코딩은 세 층으로 나뉜다.

1. **motif 층** — 다음에 어떤 motif가 오는가.
2. **붙임 (attachment) 층** — 그 motif의 어느 원자가 연결점인가.
3. **원자 층** — 그 붙임을 실현하는 실제 결합.

JT-VAE는 이 중 둘이 하나의 조합적 조립 단계로 뭉쳐 있었다. 붙임을 독립된 예측으로 떼어낸 것이 큰 motif를 쓸 수 있게 만든 장치다. 두 큰 조각이 붙을 수 있는 모든 방법을 열거할 필요 없이, 연결점을 예측하고 그다음 결합을 예측한다.

인코더도 같은 계층으로 분자를 표현하므로, 각 디코딩 단계가 거친 motif 연결과 세밀한 원자 연결 양쪽에 의존할 수 있다.

## 무엇으로, 무엇과 비교해 시험했나

논문은 두 과제로 평가한다. 폴리머 생성과 소분자의 graph-to-graph translation이다.

**폴리머.** St. John et al.의 폴리머 86K를 76K / 5K / 5K로
나눠 쓴다. 이 말뭉치에서 motif를 뽑으면 **436개**가 나오고, 각각 평균 5.24가지 붙임 구성을 가진다.
고리 규칙이 아니라 데이터에서 만든 vocabulary다. 비교 대상은 SMILES VAE, CG-VAE(원자 단위),
그리고 [JT-VAE](../jtvae-ko/)(고리와 결합)다.

| | 재구성 | 유효성 | logP Frechet | 분자량 Frechet |
| --- | --- | --- | --- | --- |
| SMILES VAE | 21.5% | 93.1% | 1.471 | 4963 |
| CG-VAE | 42.4% | 100% | 3.958 | 3944 |
| [JT-VAE](../jtvae-ko/) | 58.5% | 100% | 2.645 | 10867 |
| **HierVAE** | **79.9%** | 100% | **0.525** | **1928** |
| · 작은 motif만 | 71.0% | 100% | 0.872 | 5320 |

<mark>재구성이 58.5%에서 79.9%로 가고, ablation 줄에서 구조는 그대로 두고
큰 motif만 고리·결합으로 바꾸면 71.0%로 떨어진다.</mark> 저자들은 이를 큰 motif가 생성 단계 수를 줄여 주는 이점의 근거로 보고, 같은 이유로 다른 그래프 기반 방법보다 학습이 빠르다고 보고한다.

**작은 분자.** Jin et al. (2019)의 graph translation 네 과제로, 변환된 분자가 입력과 일정 수준 이상 유사해야 한다.
격차는 과제마다 다르다. QED (quantitative estimate of drug-likeness) 성공률은 76.9% 대 AtomG2G 73.6%이고
sim ≥ 0.4의 logP에서는 AtomG2G와 3.98로 같다. 반면 DRD2는 85.9% 대 가장 좋은 베이스라인 77.8%다.
논문의 ablation(Table 3)에서 motif 기반 디코더를 AtomG2G의 원자 기반 디코더로 바꾸면 QED는 0.8%p(76.1%), DRD2는 10.9%p(75.0%) 떨어진다.
저자들은 생물학적 표적 결합이 특정 작용기의 존재에 좌우되는 경우가 많아서 DRD2가 motif 기반 디코딩의 덕을 더 보는 것으로 추정한다. 인코더·디코더 MPN을 원자 층 하나로 줄인 경우(one-layer encoder, motif 층과 붙임 층 제거)에는 두 과제 모두 크게 떨어진다(67.8% / 74.1%).

## 정리

- 원자 기반도 부분구조 기반도 큰 분자에서 성능이 떨어진다. 논문은 그 원인을 많은 생성 단계에서 찾는다
- JT-VAE에는 문제가 하나 더 있다. 큰 부분구조의 이웃을 한 번에 조립해야 해서 후보 붙임이 조합적으로 늘어난다
- **motif**는 데이터에서 캐낸 유연한 조각이다. 원자 : 부분구조 : motif = 글자 : 단어 : **구절**
- 디코딩은 **거친 것에서 세밀한 것으로** 세 층 — motif → 붙임 → 원자. 붙임을 떼어낸 것이 큰 motif를 쓸 수 있게 한다
- 폴리머 재구성은 JT-VAE 대비 58.5% → 79.9%이고, 같은 구조에 작은 motif만 쓰면 71.0%다

## 참고

- Jin, Barzilay & Jaakkola, [Hierarchical generation of molecular graphs using structural motifs](https://arxiv.org/abs/2002.03230) (ICML 2020) — 여기서 리뷰한 논문
- Jin, Barzilay & Jaakkola, [Junction tree variational autoencoder](https://arxiv.org/abs/1802.04364) (ICML 2018) — 이전 논문. [리뷰](../jtvae-ko/)
- Liu et al., [Constrained graph variational autoencoders for molecule design](https://arxiv.org/abs/1805.09076) (NeurIPS 2018) — 원자 기반 베이스라인 CG-VAE
