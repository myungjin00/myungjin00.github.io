---
title: "MACE: 원자 쌍을 넘어선 메시지"
date: 2024-08-16
description: "대부분의 message passing potential은 메시지 하나가 원자 쌍만 보므로 도달 범위를 깊이로 사야 한다. MACE는 곱 기저로 원자 여러 개를 한 번에 보는 메시지를 만들고, 그래서 두 층이면 충분하다. 논문은 이것이 학습 곡선의 절편이 아니라 지수를 바꾼다고 보고한다."
category: review
updated: 2026-12
lang: ko
topic: Graphs
venue: NeurIPS
venueYear: 2022
group: mace
tags: [review, equivariance, message passing, force fields]
---

> Batatia, Ilyes, et al. "MACE: Higher Order Equivariant Message Passing Neural Networks for Fast and Accurate Force Fields." *Advances in Neural Information Processing Systems (NeurIPS 2022)*, vol. 35, 2022, pp. 11423–11436, [doi.org/10.52202/068431-0830](https://doi.org/10.52202/068431-0830).
> [arXiv:2206.07697](https://arxiv.org/abs/2206.07697) &#183; [code](https://github.com/ACEsuit/mace)

MACE는 message passing 기반 interatomic potential이고, 논문의 논지는 메시지 하나가 무엇에 의존할 수 있어야 하는가다.

## 메시지가 원자 쌍만 볼 때

머신러닝 interatomic potential은 원자 위치에서 에너지와 힘을 양자 계산을 대신할 만큼 빠르게 예측한다. [message passing](../gnn-ko/)이 그대로 들어맞는다. 원자가 node, 가까운 원자가 이웃, 사이트 에너지가 readout.

초기 그래프 신경망 potential은 손으로 만든 원자 디스크립터 기반 방법에 근접했을 뿐 넘어서지는 못했다. 논문의 진단은 구체적이다.

<mark class="blue">대부분의 **MPNN (message-passing neural network)** potential이 **쌍 메시지** (two-body message)를 보낸다. 메시지 하나가 이웃 하나에만 의존한다는 뜻이고, 원자 쌍 단위의 불변 항은 아무리 많이 더해도 보편 근사기가 되지 못한다.</mark>

물리적으로 한 원자의 에너지는 이웃들의 *배치*에 의존하지 이웃 각각에 따로 의존하지 않는다. 중심 원자의 두 이웃이 120°로 벌어진 경우와 셋이 일직선으로 늘어선 경우는 서로 다른 상태인데, 중심 원자에서 각 이웃까지의 거리는 똑같다.

흔히 쓰는 우회로는 깊이다. 층을 충분히 쌓으면 원자 셋이 어떻게 놓였는지가 중간 node들을 거쳐 간접적으로 도달한다. 대신 그 대가를 층으로 치러야 하고, GNN에서 깊이는 [over-smoothing](../gnn-ko/)을 끌고 온다.

## 아이디어

<figure>
<svg viewBox="0 0 560 230" role="img" aria-label="Three panels. A pairwise message adds one term per neighbour. MACE first pools the neighbours into one atomic basis A for the centre atom, then multiplies A with itself, so one message depends on three neighbours jointly, a four-body term.">
  <defs><marker id="mc1" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6 z" fill="#46524D"/></marker></defs>
  <g font-family="IBM Plex Mono, monospace" font-size="11" fill="#1E4A39" text-anchor="middle">
    <text x="95" y="22">pairwise message</text><text x="280" y="22">1. pool: atomic basis</text><text x="465" y="22">2. product: many-body</text>
  </g>
  <g stroke="#D3D8CE"><line x1="187" y1="34" x2="187" y2="210"/><line x1="373" y1="34" x2="373" y2="210"/></g>
  <g stroke="#46524D" stroke-width="1.3" marker-end="url(#mc1)">
    <line x1="52" y1="66" x2="82" y2="92"/><line x1="140" y1="66" x2="110" y2="92"/><line x1="95" y1="152" x2="95" y2="122"/>
  </g>
  <circle cx="280" cy="102" r="62" fill="#DCE7DF" fill-opacity=".55" stroke="#1E4A39" stroke-dasharray="4 4"/>
  <polygon points="422,58 510,58 465,152" fill="#F6E3D3" stroke="#9A4310" stroke-width="1.3"/>
  <g stroke="#9A4310" stroke-width="1.3"><line x1="422" y1="58" x2="465" y2="104"/><line x1="510" y1="58" x2="465" y2="104"/><line x1="465" y1="152" x2="465" y2="104"/></g>
  <g fill="#E8A277" stroke="#9A4310" stroke-width="1.3">
    <circle cx="95" cy="104" r="13"/><circle cx="280" cy="104" r="13"/><circle cx="465" cy="104" r="13"/>
  </g>
  <g fill="#FBEFE5" stroke="#9A4310" stroke-width="1.2">
    <circle cx="44" cy="58" r="9"/><circle cx="146" cy="58" r="9"/><circle cx="95" cy="160" r="9"/>
    <circle cx="237" cy="58" r="9"/><circle cx="323" cy="58" r="9"/><circle cx="280" cy="152" r="9"/>
    <circle cx="422" cy="58" r="9"/><circle cx="510" cy="58" r="9"/><circle cx="465" cy="152" r="9"/>
  </g>
  <g font-family="IBM Plex Mono, monospace" font-size="10" fill="#5A2A0A" text-anchor="middle">
    <text x="95" y="108">i</text><text x="280" y="108">i</text><text x="465" y="108">i</text>
    <text x="44" y="62">j</text><text x="146" y="62">k</text><text x="95" y="164">l</text>
    <text x="237" y="62">j</text><text x="323" y="62">k</text><text x="280" y="156">l</text>
    <text x="422" y="62">j</text><text x="510" y="62">k</text><text x="465" y="156">l</text>
  </g>
  <g font-family="IBM Plex Mono, monospace" font-size="10.5" fill="#1E4A39" text-anchor="middle">
    <text x="95" y="188">m_i = Σ_j φ(r_ij)</text><text x="280" y="188">A_i = Σ_j φ(r_ij)</text><text x="465" y="188">B_i = A_i × A_i × A_i</text>
  </g>
  <g font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#46524D" text-anchor="middle">
    <text x="95" y="206">each term sees one neighbour</text><text x="280" y="206">one basis per atom</text><text x="465" y="206">ν = 3: one 4-body term</text>
  </g>
</svg>

<figcaption><b>원자 여러 개를 한 번에 보는 메시지.</b> 쌍 단위 메시지는 이웃마다 항을 하나씩 더한다. MACE는 먼저 이웃을 원자마다 기저 하나로 모으고, 그 기저를 자기 자신과 곱한다. 그래서 메시지 하나가 여러 이웃에 함께 의존한다. atomic cluster expansion에서 빌려 온 구성이다.
<br><span class="credit">Batatia et al., <a href="https://arxiv.org/abs/2206.07697">MACE</a>, NeurIPS 2022의 구성을 그린 모식도</span></figcaption>
</figure>

MACE는 메시지를 atomic cluster expansion (ACE) 방식의 **곱 기저** (product basis)로 만든다. 먼저 이웃 하나하나를 정해진 기저 함수들로 펼쳐 쓰고, 그중 $\nu$개를 곱하면 메시지 하나가 원자 $\nu+1$개를 한꺼번에 보게 된다. 원자 넷을 보는 메시지는 이웃 셋을 따로따로가 아니라 한꺼번에 본다.

전부 **등변** (equivariant)으로 유지된다. 분자를 회전시키면 내부 특징이 같이 회전한다. 뒤섞이거나 버려지지 않는다. 에너지 같은 scalar뿐이라면 불변 (invariant)으로도 되겠지만 힘은 벡터이고, 등변 특징은 불변 특징이 버리는 방향 정보를 실어 나른다.

<figure>
<img src="/assets/fig/mace-layers.png" alt="Energy and force errors on 3BPA against the number of layers for MACE, NequIP and BOTNet" width="1098" height="558">
<figcaption><b>깊이 없이 얻는 도달 범위.</b> 3BPA에서 층 수에 따른 오차. 원자 넷을 보는 메시지를 쓰는 MACE는 <b>두 층</b>에서 수렴하고, 쌍 메시지 모델인 NequIP와 BOTNet은 다섯 층까지 쌓아야 수렴하는데도 그보다 위에 머문다. 논문은 이것을 이 모델이 빠르고 병렬화가 잘 되는 이유로 든다.
<br><span class="credit">Batatia et al., <a href="https://arxiv.org/abs/2206.07697">MACE</a>, NeurIPS 2022 &#183; 논문 그림, Figure 1</span></figcaption>
</figure>

## 학습 곡선을 바꾸는 것

논문은 벤치마크 표와 별도로 학습 곡선에 대한 주장을 내놓는다. 학습 곡선은 학습 데이터 양에 따라 시험 오차를 그린 것으로, 이 모델들에서는 거듭제곱 법칙을 따라 떨어진다.

| 바꾼 것 | 학습 곡선에 대한 효과 |
| --- | --- |
| **고차 (다체) 메시지** | 거듭제곱 법칙의 **지수**가 바뀐다 |
| **등변성** | 다체 메시지가 있는 상태에서는 곡선이 **평행이동**할 뿐 지수는 그대로 |

<mark>둘은 서로 다른 종류의 개선이다.</mark> 앞선 NequIP 연구는 등변성을 더하면 지수가 바뀐다고 보고했고, MACE는 다체 메시지가 있으면 등변성이 곡선을 평행이동시킬 뿐이라고 보고한다. 평행이동은 상수배다. 필요한 표본이 어떤 비율만큼 줄고, 그 비율은 데이터가 늘어도 변하지 않는다. 지수가 바뀐다는 건 데이터가 늘수록 격차가 *벌어진다*는 뜻이다.

논문은 rMD17의 아스피린에서 상관 차수 $\nu$와 대칭 차수 $L$을 따로 바꿔 가며 두 효과를 실험으로 분리한다. 벤치마크는 작은 분자동역학 데이터셋인 rMD17·3BPA·AcAc이고, 그중 일부 시험 세트는 학습 분포 밖에 있어서 보간이 아니라 외삽을 해야 한다.

## 주장을 받치는 수치

논문은 벤치마크 세 개의 결과를 보고한다.

**rMD17**은 분자동역학 궤적에서 뽑은 작은 유기분자 열 개이고, 벤치마크는 분자마다 구조 950개로 학습하고 50개로 검증한다. MACE가 모든
분자에서 최고이거나 그 언저리인데, 오차가 큰 쪽에서 격차가 벌어진다. 아스피린 힘 오차가
6.6 meV/Å이고 Allegro 7.3, BOTNet 8.5, NequIP 8.2다. 논문은 MACE와 NequIP를 **구조 50개**로 다시 학습시켜
난이도를 올리기도 하는데, 이때 MACE가 대부분의 분자에서 NequIP보다 낫다.

**3BPA**는 외삽을 시험한다. 300 K에서 뽑은 구조 500개로 학습한 뒤 300 K·600 K·1200 K에서
시험한다. 뒤의 둘은 학습 분포 밖이다. 거기에 더해 모델이 본 적 없는 에너지면 영역을
가로지르는 이면각 절단면 (dihedral slice)까지 시험한다.

| RMSE (meV / meV·Å⁻¹) | NequIP | BOTNet | **MACE (L=2)** |
| --- | --- | --- | --- |
| 300 K — 에너지 / 힘 | 3.1 / 11.3 | 3.1 / 11.0 | **3.0 / 8.8** |
| 1200 K — 에너지 / 힘 | 40.8 / 86.4 | 39.1 / 81.1 | **29.8 / 62.0** |
| 이면각 절단면 | 23.2 / 23.1 | 16.3 / 20.0 | **7.8 / 16.5** |
| 평가 시간 | 103.5 ms | 101.2 ms | **24.3 ms** |

<mark>시험이 학습 데이터에서 멀어질수록 에너지 격차가 벌어진다. 300 K에서는 비슷하고, 1200 K에서 4분의 1쯤
낮고, 이면각 절단면에서는 에너지 오차가 절반 아래다.</mark> 저자들은 이를 MACE가 외삽 벤치마크에서
더 잘 일반화한다는 근거로 제시한다.

속도에서는 불변 MACE(L=0)가 비슷한 정확도에서 BOTNet·NequIP보다 열 배 가까이 빠르고,
L=2도 네 배쯤 빠르다고 보고한다. 논문은 그 이유를 층이 두 개면 충분하고 비싼 등변 텐서곱을 한 번만 계산한다는 데서 찾는다.

## 저자가 밝힌 한계

- **속도 비교.** 코드 사이의 속도를 정확히 비교하기는 어렵고 추가 검토가 필요하다. 비교를 공정하게 하려고 논문의 모든 시간 측정은 NequIP와 BOTNet을 다시 구현한 MACE 코드에서 했다.
- **층 수 실험.** 3BPA에서 MACE가 두 층 이후로 나아지지 않는 것은 분자 지름이 약 9 Å이고 층마다 cutoff가 5 Å이기 때문이다.
- **적용 범위.** 앞으로는 응집상과 고체를 포함한 더 큰 계에서 MACE를 시험해야 한다.
- **학습 데이터 비용.** 머신러닝 force field는 ab initio 학습 데이터에 의존하고, 그 데이터를 만드는 데 계산과 에너지가 많이 든다.

## 정리

- 대부분의 MPNN potential은 쌍 메시지를 보내고, 원자 쌍 불변 항의 합은 보편 근사기가 되지 못한다
- 물리는 원자 여러 개가 함께 결정한다. 두 이웃이 120°로 벌어져 있든 일직선이든 중심 원자에서의 거리는 같다
- MACE는 곱 기저 (ACE 방식)로 메시지를 만들어 하나의 메시지가 여러 이웃에 동시에 의존하게 한다
- 원자 넷을 보는 메시지면 **두 층으로 충분하다.** 깊이 없이 도달 범위를 얻고, 그래서 빠르다
- 전부 등변으로 유지된다. 힘이 벡터라서 중요하다
- **원자를 여러 개 보는 메시지는 학습 곡선의 지수를 바꾸고, 등변성은 그 메시지가 있는 상태에서 평행이동만 시킨다**
- 3BPA에서 쌍 메시지 모델과의 격차는 300 K보다 1200 K와 이면각 절단면에서 크다

## 참고

- Batatia et al., [MACE: higher order equivariant message passing neural networks for fast and accurate force fields](https://arxiv.org/abs/2206.07697) (NeurIPS 2022) — 여기서 리뷰한 논문
- Drautz, [Atomic cluster expansion for accurate and transferable interatomic potentials](https://doi.org/10.1103/PhysRevB.99.014104), *Phys. Rev. B* (2019) — 곱 기저
- Batzner et al., [E(3)-equivariant graph neural networks for data-efficient and accurate interatomic potentials](https://doi.org/10.1038/s41467-022-29939-5), *Nat. Commun.* (2022) — 등변 baseline NequIP
