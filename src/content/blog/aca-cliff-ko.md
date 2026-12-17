---
title: "activity cliff를 손실 함수 안으로: AC awareness"
date: 2026-11-07
description: "activity-cliff awareness (ACA) 손실. 학습 중에 cliff triplet을 캐내 회귀 손실에 contrastive 항을 더해서, 구조–활성 관계가 끊기는 곳에서 잠재 공간을 다시 짠다. 네 종류의 과제, 52개 데이터셋으로 평가한다."
category: review
updated: 2026-12
lang: ko
topic: Cheminformatics
subtopic: Prediction
venue: Nature Communications
venueYear: 2026
group: aca-cliff
tags: [review, activity cliff, contrastive learning, graph neural networks]
draft: true
---

> Cui, Chao, et al. "Activity-cliff awareness enables robust graph learning for molecular property prediction." *Nature Communications*, vol. 17, no. 1, 2026, article 9376, [doi.org/10.1038/s41467-026-75713-2](https://doi.org/10.1038/s41467-026-75713-2).
> [PMC13534492](https://pmc.ncbi.nlm.nih.gov/articles/PMC13534492/)

## activity cliff를 다루는 통상적인 방식

[activity cliff](../activity-cliff-ko/)는 보통 평가 단계에서 다뤄진다. 평범하게 학습한 뒤 test 오차를 cliff 화합물과 non-cliff 화합물로 나눠 본다. 이 방식을 정착시킨 벤치마크인 [MoleculeACE](../activity-cliff-ko/)는 fingerprint + SVM (support vector machine)이 바로 그 화합물들에서 그래프 신경망(GNN)을 이긴다는 결과를 보고했다.

<mark>이 논문은 다른 걸 한다. cliff를 손실 함수 안에 넣는다.</mark>

## 아이디어

회귀 손실만으로 학습한 모델은 **구조가 비슷한 분자를 가깝게** 두는 잠재 공간을 배운다. message passing의 귀납 편향이 그렇게 생겼기 때문이다. 논문의 출발점은 cliff에서 그 배치가 틀렸다는 것이고, 해법은 목적 함수에 activity-cliff awareness (ACA) 항을 더하는 것이다.

<figure>
<img src="/assets/fig/aca-fig3.png" alt="Latent space of a GNN trained without and with activity-cliff awareness" width="1980" height="2258">
<figcaption><b>Figure 3.</b> cliff가 만드는 뒤집힘과 그 교정. 기준 분자 <b>A</b>, 활성이 가까운 <b>P</b>, 구조는 가깝지만 활성이 먼 <b>N</b>을 생각한다. <b>(a)</b> awareness가 없으면 모델은 생김새가 닮았다는 이유로 <b>A</b>를 <b>N</b> 옆에 둔다. <b>(b)</b> ACA 항이 있으면 최적화가 <b>A</b>를 <b>P</b> 쪽으로 당기고 <b>N</b>에서 밀어내서, 잠재 공간의 거리가 구조가 아니라 활성을 따라간다.
<br><span class="credit">Cui et al., <a href="https://doi.org/10.1038/s41467-026-75713-2"><i>Nat. Commun.</i> <b>17</b> (2026)</a> &#183; 논문 그림, Figure 3</span></figcaption>
</figure>

장치는 **회귀 손실에 더하는 soft-margin triplet contrastive 항**이고, triplet은 미리 정해 두는 게 아니라 학습 중 배치에서 캐낸다.

$$
\mathcal{L} = \mathcal{L}_{\text{reg}} + \alpha \,\mathcal{L}_{\text{triplet}}
$$

학습 단계마다 *가치 높은* cliff triplet — 기준 분자, 활성이 가까운 분자, 구조는 가깝지만 활성이 먼 분자 — 을 찾아, 구조적 이웃이 곧 잠재 공간의 이웃이 되는 배치에 벌점을 준다. 활성 차이에 대한 두 임계값이 무엇을 가깝고 멀다고 볼지 정하고, $\alpha$가 잠재 공간을 얼마나 세게 휠지를 정한다.

<figure>
<img src="/assets/fig/aca-fig1.png" alt="The ACA loss and the ACANET architecture" width="2003" height="1637">
<figcaption><b>Figure 1.</b> 손실과 모델. <b>(a)</b> 배치마다 cliff triplet을 온라인으로 캐내 회귀 항과 함께 ACA 손실을 계산한다. <b>(b)</b> ACANET 자체는 표준 GNN(기본값 PNA)이다. 기여는 목적 함수에 있고, 논문은 이를 GCN·GIN·GAT·PNA 네 backbone에서 시험한다.
<br><span class="credit">Cui et al., <a href="https://doi.org/10.1038/s41467-026-75713-2"><i>Nat. Commun.</i> <b>17</b> (2026)</a> &#183; 논문 그림, Figure 1</span></figcaption>
</figure>

**mining은 온라인으로 한다.** 배치마다 모델의 현재 상태를 기준으로 triplet을 고르며, 논문은 이것이 오프라인 mining보다 효율적이고 확장성이 좋다고 설명한다. triplet 손실이 아직 0보다 큰 것만 가치 높은 triplet으로 센다.

## 잠재 공간에서 무슨 일이 일어나나

<figure>
<img src="/assets/fig/aca-fig6.png" alt="Chemical space and the latent spaces learned with and without ACA on the BRAF dataset" width="2000" height="2516">
<figcaption><b>Figure 6.</b> BRAF 저해제를 세 공간에서 본 것 — 원래 화학 공간, awareness 없이 배운 잠재 공간, awareness로 배운 잠재 공간. 논문에 따르면 ACA로 학습한 뒤에는 함께 모여 있는 분자가 구조만이 아니라 활성도 비슷하다.
<br><span class="credit">Cui et al., <a href="https://doi.org/10.1038/s41467-026-75713-2"><i>Nat. Commun.</i> <b>17</b> (2026)</a> &#183; 논문 그림, Figure 6</span></figcaption>
</figure>

논문은 이 그림을 두 수치로 뒷받침한다. ACA를 쓰면 가치 높은 cliff triplet 위반 개수가 학습 중에 꾸준히 줄지만, 회귀 학습만으로는 거의 그대로다. 그리고 **label-incoherence index** — 한 분자의 활성이 잠재 공간 이웃들과 얼마나 어긋나는가 — 가 ACA 잠재 공간에서 더 낮다.

## 평가

논문은 **52개 데이터셋, 네 종류의 과제**로 평가한다.

| 과제 | 무엇을 시험하나 |
| --- | --- |
| 표본 적고 scaffold 좁은 계열 (9) | fragment-to-lead 작업처럼 한 연구실이 만든 congeneric series |
| 큰 혼합 scaffold 벤치마크 (30) | MoleculeACE 30개 타깃 |
| matched-pair cliff 분류 (3) | 이 쌍이 cliff인가 — 역가 예측과는 다른 질문 |
| ADMET (absorption, distribution, metabolism, excretion, toxicity) (10) | 짝지은 화합물 사이의 성질 차이, 생리활성 바깥 |

MoleculeACE 30개에서 ACANET은 전체 RMSE (root-mean-square error)와 cliff 한정 RMSE 양쪽에서 fingerprint 기반 모델을 **70~76%의 데이터셋에서** 이긴다. cliff 임계값과 $\alpha$는 데이터셋마다 nested 5-fold CV (cross-validation) 안에서 선형 탐색으로 정한다. 논문은 $\alpha$에 따른 성능 변화를 근거로 이 결과를 ACA 항의 몫으로 보며, 30개 데이터셋 전체에 설정 하나를 공유해도 ACA 모델이 대부분의 타깃에서 ACA 없는 변형보다 낫다고 보고한다.

cliff 분류에서는 matched-pair cliff 예측용 그래프 네트워크인 ACGCN을 ACA 항(여기서는 쌍 단위 contrastive 손실)이 있을 때와 없을 때로 학습해 비교하고, 지표는 MCC (Matthews correlation coefficient)다.

| MMP (matched molecular pair) 데이터셋 | cliff 비인지 | cliff 인지 |
| --- | --- | --- |
| Melanocortin receptor 4 | 0.373 | 0.462 |
| Mu opioid receptor | 0.451 | 0.550 |
| Thrombin | 0.487 | 0.510 |

<mark class="blue">두 모델은 backbone, 데이터 분할, 지표가 같고 손실만 다르다.</mark> 논문은 세 데이터셋 모두에서 ACA 쪽의 AUC와 F1도 더 높다고 보고한다.

## 저자가 밝힌 한계

- **cliff 임계값은 데이터셋에 따라 다르다.** 캐내는 triplet 수가 최대가 되는 임계값이 활성 분포에 따라 데이터셋마다 달라서, 저자들은 과제와 데이터셋마다 튜닝할 것을 권한다.
- **남은 방향.** 저자들은 멀티태스크 학습, 생성 모델, 단백질–리간드 결합력 예측에서의 cliff awareness, 그리고 독성·약물유사성·선택성 같은 endpoint별 cliff 정의를 앞으로의 과제로 꼽는다.

## 정리

- activity cliff는 보통 학습 뒤에 재는데, 이 논문은 **손실 함수 안에** 온라인으로 캐낸 soft-margin triplet 항으로 넣는다
- 구조는 표준 GNN이다. 기여는 목적 함수이고, 네 backbone에서 시험했다
- cliff triplet 위반 개수가 학습 중에 줄고, ACA를 쓰면 label incoherence가 더 낮다
- **52개 데이터셋, 네 종류의 과제** — 역가 회귀만이 아니라 cliff 분류와 ADMET까지
- ACGCN에 ACA 항을 넣기 전과 후: MCC 0.373 → 0.462, 0.451 → 0.550, 0.487 → 0.510

## 참고

- Cui et al., [Activity-cliff awareness enables robust graph learning for molecular property prediction](https://doi.org/10.1038/s41467-026-75713-2), *Nat. Commun.* **17** (2026) — 여기서 리뷰한 논문
- van Tilborg, Alenicheva & Grisoni, [Exposing the limitations of molecular machine learning with activity cliffs](https://doi.org/10.1021/acs.jcim.2c01073), *J. Chem. Inf. Model.* (2022) — 성능을 재는 기준이 된 벤치마크
- Schroff, Kalenichenko & Philbin, [FaceNet](https://arxiv.org/abs/1503.03832) (CVPR 2015) — triplet loss와 온라인 mining의 출처
