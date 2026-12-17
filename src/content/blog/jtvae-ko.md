---
title: "JT-VAE: 만들어지는 순간 이미 유효한 분자"
date: 2024-02-22
description: "SMILES를 한 글자씩 만들면 깨지는 이유 · 원자 단위 그래프 생성이 유효하지 않은 중간 상태를 지나는 이유 · 트리 분해와 junction tree · 잠재 벡터 둘과 디코더 둘 · 클러스터 vocabulary와 그 한계"
category: review
updated: 2026-12
lang: ko
topic: Cheminformatics
subtopic: Representation
venue: ICML
venueYear: 2018
group: jtvae
tags: [review, generative models, junction tree, molecular representation]
---

> Jin, Wengong, et al. "Junction Tree Variational Autoencoder for Molecular Graph Generation." *arXiv*, 12 Feb. 2018, [arxiv.org/abs/1802.04364](https://arxiv.org/abs/1802.04364). Preprint.
> [code](https://github.com/wengong-jin/icml18-jtnn)

## 분자를 생성한다는 것의 문제

신약 개발은 원하는 성질을 가진 분자를 찾는 일이고, 그 탐색을 대부분 사람이 한다. 자동화하면 둘로 나뉜다. 성질을 최적화할 수 있는 연속 벡터로 분자를 인코딩하고, 그 벡터를 다시 분자로 디코딩하는 것.

논문은 어려움이 디코딩 쪽에 있다고 본다. 2018년 당시 주류는 **SMILES (simplified molecular-input line-entry system) 문자열을 한 글자씩** 생성하는 것이었고, 논문이 짚는 문제가 두 가지다.

- **대부분의 문자열은 분자가 아니다.** 괄호와 고리 닫힘 숫자가 맞아떨어져야 하는데 글자 단위 모델은 자주 틀린다. 초기 SMILES VAE (variational autoencoder)들의 유효율은 100%에 한참 못 미쳤다.
- **문자열이 비슷하다고 분자가 비슷한 게 아니다.** 원자 하나 다른 두 분자의 SMILES가 크게 다를 수 있어서, 문자열 공간의 거리가 화학적 거리와 대응하지 않는다. 논문은 이 때문에 VAE가 매끄러운 분자 embedding을 배우지 못한다고 본다.

그래프를 원자 단위로 직접 생성하면 두 번째는 해결되지만 첫 번째가 형태를 바꿔 남는다. 짓다 만 분자는 화학적으로 성립하지 않는 상태를 지나므로 유효성은 끝에 가서야 확인할 수 있다.

## 분자를 트리로 다시 쓰기

<figure>
<img src="/assets/fig/jtvae-treedecomp.png" alt="A molecule decomposed into clusters and the junction tree over them" width="2362" height="700">
<figcaption><b>트리 분해.</b> 고리와 결합이 클러스터가 되고, 원자를 공유하는 클러스터끼리 잇고, 그 클러스터 그래프의 spanning tree가 junction tree다. 분자는 바뀌지 않았다. 고리가 없는 형태로 다시 쓰였을 뿐이다.
<br><span class="credit">Jin, Barzilay &amp; Jaakkola, <a href="https://arxiv.org/abs/1802.04364">Junction Tree Variational Autoencoder for Molecular Graph Generation</a>, ICML 2018 &#183; 논문 그림, Figure 2</span></figcaption>
</figure>

논문이 적은 구성 절차는 이렇다.

1. **클러스터를 찾는다.** 모든 단순 고리, 그리고 고리에 속하지 않는 모든 결합.
2. **가교 고리 (bridged ring)를 병합한다.** 원자를 둘 넘게 공유하는 두 고리는 한 클러스터로 묶는다. 안 그러면 bridged bicyclic이 다시 조립할 수 없는 방식으로 쪼개진다.
3. **클러스터 그래프를 만든다.** 원자를 공유하는 클러스터끼리 잇는다.
4. **spanning tree를 고른다.** 그게 junction tree다.

형식 조건이 둘 있다. 클러스터들의 합집합이 분자 전체를 덮어야 하고, **running intersection property** — $C_i$에서 $C_j$로 가는 경로에 $C_k$가 있으면 $V_i \cap V_j \subseteq V_k$ — 가 성립해야 한다. 두 번째 조건은 두 클러스터가 공유하는 원자가 그 사이의 모든 클러스터에도 들어 있다는 뜻이고, 그래서 트리에서 이웃만 보고 조각을 붙여도 안전하다.

<mark class="blue">트리는 한 node씩 생성할 수 있고 고리 있는 그래프는 그럴 수 없다.</mark> 고리가 삭제된 게 아니라 node 라벨 안으로 들어갔고, 거기서는 더 쪼개지지 않으며 항상 유효하다.

## 잠재 벡터 둘, 디코더 둘

<figure>
<img src="/assets/fig/jtvae-paradigm.png" alt="The JT-VAE pipeline: decompose, encode tree and graph, decode tree, assemble" width="1146" height="1300">
<figcaption><b>전체 흐름.</b> 분자를 junction tree로 분해하고, 트리와 그래프를 각각 잠재 벡터 <i>z</i><sub>T</sub>·<i>z</i><sub>G</sub>로 인코딩한다. 디코딩은 <i>z</i><sub>T</sub>에서 트리를 복원한 뒤 <i>z</i><sub>G</sub>를 써서 node들을 다시 분자로 조립한다.
<br><span class="credit">Jin, Barzilay &amp; Jaakkola, <a href="https://arxiv.org/abs/1802.04364">Junction Tree Variational Autoencoder for Molecular Graph Generation</a>, ICML 2018 &#183; 논문 그림, Figure 1</span></figcaption>
</figure>

**$z_T$는** *어떤 조각들이 어떻게 배치되는지*를 말하고, **$z_G$는** *실제로 어떻게 융합되는지* — 치환기가 고리의 어느 원자에 붙는지 — 를 말한다. 성격이 다른 정보이고, 둘을 분리해 둔 덕분에 디코더가 두 단계로 작동할 수 있다.

**1단계, 트리 디코딩.** junction tree를 node 하나씩 생성한다. 각 node의 라벨은 학습 데이터에서 추출한 화학적으로 유효한 구성 요소(고리·결합·원자)의 고정된 vocabulary에서 고른다.

**2단계, 조립.** 인접한 두 트리 node에 대해 실제로 붙는 방법이 여럿이다. 점수 네트워크가 후보 붙임을 순위 매기고 가장 좋은 것을 고른다.

유효성 보장은 1단계에서 나온다. vocabulary의 모든 항목이 실재하는 화학 부분구조이므로 모델이 유효하지 않은 것을 조립할 일이 없다. 보고된 유효율은 **100%이고**, SMILES 기반 베이스라인들은 한참 아래다.

## 무엇에 쓰나

생성 외에, 벌점 logP에 대한 잠재 공간 Bayesian 최적화와 제약 최적화를 한다. 벌점 logP는 이 분야에서 흔히 쓰는 벤치마크 목표값으로, 친유성에서 합성 난이도만큼을 깎은 값이다. 제약 최적화는 분자를 받아 Tanimoto 유사도(두 분자의 지문이 겹치는 정도) 한계 안에 머물면서 잠재 공간에서 움직인 뒤 디코딩하는 것이다. 두 번째는 약화학에서 흔한 작업 형태와 같다. *알아볼 수 없을 만큼 바꾸지는 말고 이 분자를 개선하라.*

## 무엇으로, 무엇과 비교해 시험했나

**ZINC**, 약물 유사 분자 약 25만 개다. 이 과제의 표준 말뭉치라서 기존 연구와 수치를 비교할 수 있다. 주요 비교 대상은
SMILES 문자열 기반 VAE들이다. CVAE는 문자를 생성하고, GVAE는 문법을 더하고, SD-VAE는
구문 지향 제약을 더한다.

| | 재구성 | prior 유효성 |
| --- | --- | --- |
| CVAE | 44.6% | 0.7% |
| GVAE | 53.7% | 7.2% |
| SD-VAE | 76.2% | 43.5% |
| GraphVAE | — | 13.5% |
| 원자 단위 LSTM | — | 89.2% |
| **JT-VAE** | 76.7% | **100.0%** |

<mark>재구성에서는 JT-VAE가 SD-VAE와 76% 언저리로 비슷하다. 유효성에서는
혼자 100%인데, 여기서 유효성은 학습한 것이 아니라 구성으로 보장된 것이다.</mark> 트리의 모든 node가
화학적으로 유효한 조각이고 조립 단계가 유효한 조합만 받으므로, 유효하지 않은 분자는 나올 수가 없다.
문법 기반 모델들은 구문 제약을 배워서 유효성에 다가가고, 트리 구성은 그 성질을 구조에 넣어 둔다.

논문은 최적화 결과도 보고한다. 잠재 공간에서 Bayesian 최적화를 돌리면 벌점 logP 기준 5.30 /
4.93 / 4.49짜리 분자를 찾는다. SD-VAE는 4.04다. Gaussian process도 JT-VAE 잠재 공간에 더 잘 맞는다
(RMSE, root-mean-square error: 1.290 대 1.366). 유사도 제약을 걸면 맞바꿈이 눈에 보인다. sim ≥ 0.4에서
성공률 83.6%에 평균 개선 0.84이고, sim ≥ 0.6에서는 성공률이 46.4%로 떨어진다.

## 저자가 밝힌 한계

- **모든 분자에 junction tree가 보장되지는 않는다.** 클러스터 vocabulary는 미리 정해진다. ZINC 분자 24만 개에서 모은 라벨 780개다. 그래서 논문은 임의의 분자에 대해 이 클러스터들로 된 junction tree가 존재한다고 보장할 수 없다고 적는다. 클러스터를 학습셋에서 만들기 때문에 학습셋 분자는 분해되고, 경험적으로는 테스트셋 분자 대부분을 덮는다.
- **node 순서.** 트리에서 형제 node 사이의 순서가 하나로 정해지지 않는다. 모델은 한 가지 순서로만 학습했고, 저자들은 이 문제를 향후 과제로 남긴다.
- **적용 범위.** 저자들은 향후 과제로 이 방법을 treewidth가 낮은 일반 그래프로 넓히는 것을 든다.

## 정리

- SMILES 생성은 유효하지 않은 문자열과 거리가 의미 없는 잠재 공간을 만들고, 원자 단위 그래프 생성은 유효하지 않은 중간 상태를 지난다
- **junction tree**는 분자를 고리 없는 형태로 다시 쓴다. 고리는 node 라벨 안으로 들어가 항상 유효하다
- 구성: 고리와 결합을 클러스터로, 가교 고리는 병합, 원자를 공유하면 연결, spanning tree를 선택
- 잠재 둘: **$z_T$는** 어떤 조각이 어떻게 배치되는지, **$z_G$는** 어떻게 융합되는지
- 트리를 먼저 디코딩하고 조립한다. vocabulary의 모든 항목이 실재 부분구조라 **유효율 100%**
- 저자가 밝힌 한계: 임의의 분자에 junction tree가 보장되지 않고, 형제 node의 순서가 모호하다

## 참고

- Jin, Barzilay & Jaakkola, [Junction tree variational autoencoder for molecular graph generation](https://arxiv.org/abs/1802.04364) (ICML 2018) — 여기서 리뷰한 논문
- Gómez-Bombarelli et al., [Automatic chemical design using a data-driven continuous representation of molecules](https://doi.org/10.1021/acscentsci.7b00572), *ACS Cent. Sci.* (2018) — 비교 대상이 된 SMILES VAE
- Jin, Barzilay & Jaakkola, [Hierarchical generation of molecular graphs using structural motifs](https://arxiv.org/abs/2002.03230) (ICML 2020) — 후속 논문. [리뷰](../hiervae-ko/)
