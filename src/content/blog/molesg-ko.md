---
title: "MoleSG: 분자의 두 view에 겹치지 않는 마스크 씌우기"
date: 2025-05-21
description: "SMILES+graph 사전학습은 보통 두 view를 전역에서만 정렬한다 · MoleSG는 두 view의 마스크를 서로소로 만든다 · 그러면 한쪽에서 가려진 원자를 복원할 때 다른 쪽을 참조하도록 유도된다 · MoleculeNet 14개 과제 결과"
category: review
updated: 2026-12
lang: ko
topic: Cheminformatics
subtopic: Representation
venue: Briefings in Bioinformatics
venueYear: 2024
group: molesg
tags: [review, self-supervised, multimodal, molecular representation]
---

> Shen, Ao, et al. "Complementary multi-modality molecular self-supervised learning via non-overlapping masking for property prediction." *Briefings in Bioinformatics*, vol. 25, no. 4, 2024, article bbae256, [doi.org/10.1093/bib/bbae256](https://doi.org/10.1093/bib/bbae256).
> [PMC11129775](https://pmc.ncbi.nlm.nih.gov/articles/PMC11129775/)

## 기존 multimodal 사전학습의 한계

분자 라벨은 비싸다. 그래서 라벨이 몇천 개뿐인 상황을 [자기지도 사전학습](../transfer-learning-ko/)으로 메우는 경우가 많다. 문제는 무엇으로 사전학습하느냐다.

<figure>
<img src="/assets/fig/molesg-f1.jpg" alt="SMILES as an implicit linear string versus a molecular graph, and their different receptive fields" width="660" height="196">
<figcaption><b>Figure 1.</b> 두 view와 각각이 잘하는 것. SMILES (simplified molecular-input line-entry system) 문자열은 짧고 순차적이라 그 위의 Transformer가 <b>전역</b> 맥락을 싸게 본다. 대신 고리 닫힘과 입체화학이 암묵적이다. 그래프는 위상을 명시하므로 그 위의 GNN (graph neural network)이 <b>국소</b> 이웃에는 정확하지만, 깊어질수록 전역 맥락을 잃는다.
<br><span class="credit">Shen et al., <a href="https://doi.org/10.1093/bib/bbae256"><i>Brief. Bioinform.</i> <b>25</b>(4), bbae256 (2024)</a> &#183; 논문 그림, Figure 1</span></figcaption>
</figure>

이 상보성이 둘을 합치자는 통상적인 논거이고, 이미 여러 모델이 그렇게 한다. GraphMVP(2D+3D), MoleculeSTM(그래프+텍스트), MOCO와 DVMP(SMILES+그래프)가 그 예다.

<mark>논문이 SMILES+그래프 모델들에 대해 지적하는 점은 같다. 두 view를 **전역에서만** 정렬한다는 것이다.</mark> 정렬 수단은 분자 전체 embedding 사이의 contrastive 손실(같은 분자의 두 view는 당기고 다른 분자는 밀어낸다)뿐이고, 원자 수준에서 정보를 주고받게 하는 장치가 없다. 저자들은 이런 세밀한 교차 모달 상호작용의 부재가 성능을 떨어뜨린다고 보고, 원자 같은 세밀한 단위에서 정보를 주고받게 하는 것을 과제로 삼는다.

## 아이디어

<figure>
<img src="/assets/fig/molesg-f2.jpg" alt="MoleSG: masked SMILES and graph encoders, a shared Transformer backbone, and two decoders" width="666" height="256">
<figcaption><b>Figure 2.</b> 전체 구조. 각 view를 따로 마스킹하고 인코딩한 뒤, 두 토큰 열이 <b>공유 Transformer backbone</b>에서 만나고, 모달리티별 디코더 둘이 원래 입력을 복원한다. 목적함수는 contrast가 아니라 복원이다.
<br><span class="credit">Shen et al., <a href="https://doi.org/10.1093/bib/bbae256"><i>Brief. Bioinform.</i> <b>25</b>(4), bbae256 (2024)</a> &#183; 논문 그림, Figure 2</span></figcaption>
</figure>

통상적인 방식에서 바뀐 것이 두 가지다. 목적이 contrastive 정렬이 아니라 **마스크 복원**이고, 두 view가 **공유** backbone을 지나며 거기서 [self-attention](../attention-ko/)이 둘을 섞을 수 있다.

논문은 복원만으로는 협력이 강제되지 않는다고 적는다. 가려진 토큰을 채우는 정보는 다른 view의 대응 토큰뿐 아니라 같은 view 안의 맥락에서도 올 수 있기 때문이다. 두 view가 서로를 필요로 하게 만드는 장치는 **마스킹**이다.

## 겹치지 않는 마스킹

<figure>
<img src="/assets/fig/molesg-f3.jpg" alt="Atom-index alignment between SMILES tokens and graph nodes, then disjoint masks" width="666" height="217">
<figcaption><b>Figure 3.</b> 마스킹은 두 단계다. 먼저 SMILES 토큰을 원자·결합·문법 기호로 나누고, <b>원자</b> 토큰에만 색인을 붙여 그래프 node와 맞춘다. 그다음 두 마스크를 <b>서로소</b>로 고른다. SMILES에서 가려진 원자는 그래프에서는 보이고, 그 반대도 마찬가지다.
<br><span class="credit">Shen et al., <a href="https://doi.org/10.1093/bib/bbae256"><i>Brief. Bioinform.</i> <b>25</b>(4), bbae256 (2024)</a> &#183; 논문 그림, Figure 3</span></figcaption>
</figure>

정렬 단계는 말처럼 간단하지 않다. SMILES에는 토큰이 세 종류다. 원자(`C`, `N`, `[Cl-]`), 결합(`=`, `#`), 문법 기호(괄호, 고리 닫힘 숫자). 그리고 단일 결합은 대개 아예 생략되므로 문자열과 그래프가 위치별로 대응하지 않는다. 그래프 node와 색인을 맞출 수 있는 건 **원자 토큰뿐**이고, 정렬이 뽑아내는 게 그것이다.

맞추고 나면 두 마스크를 서로소로 만든다. <mark class="blue">마스크가 서로소이면 한쪽에서 가려진 원자는 모두 다른 쪽에서 보이므로, 모델은 같은 view의 맥락만이 아니라 다른 view의 대응 원자를 보고 복원하도록 유도된다.</mark>

마스크 비율은 SMILES 15%, 그래프 25%. 둘 다 튜닝한 값이고, 그 sweep은 ablation에 보고되어 있다.

## 평가

| | |
| --- | --- |
| 사전학습 | ZINC15에서 라벨 없는 분자 25만 개 |
| downstream | MoleculeNet 14종 — 분류 과제 678개, 회귀 19개 |
| split | [scaffold](../data-splitting-ko/), 8:1:1 (QM9만 random), 3 seed |
| 지표 | 분류는 ROC-AUC (area under the receiver operating characteristic curve), 회귀는 RMSE (root mean squared error) 또는 MAE (mean absolute error) |
| 비교군 | 지도학습 (MPNN, DMPNN, CMPNN, CoMPT)과 사전학습 (GROVER, GraphMVP, MolCLR, GEM, DVMP, SMICLR) |

논문은 14개 과제 전부에서 state-of-the-art 성능을 보고하고, ablation으로 기전을 직접 시험한다. SMILES 마스크 비율, 그래프 마스크 비율, 그리고 **두 마스크의 겹침 비율**(0%, 25%, 50%, 75%, 100%, 전 벤치마크)에 따른 성능이다. downstream 성능은 겹침 0%, 곧 겹치지 않는 마스크에서 가장 좋다.

공정한 비교를 위해 MolCLR과 DVMP도 MoleSG와 같은 인코더 네트워크로 다시 구현해 비교한다.

fine-tuning하는 건 사전학습된 그래프 인코더뿐이다. 저자들이 드는 이유는 둘이다. 비교 방법들이 downstream에서 모달리티 하나만 쓴다는 것, 그리고 두 모달리티로 사전학습된 공유 backbone은 단일 모달리티 입력에 맞지 않는다는 것이다. fine-tuning에서 두 인코더를 함께 쓰는 경우는 부록에서 분석한다.

## 저자가 밝힌 한계

논문은 한계를 따로 적지 않는다. 앞으로의 방향으로 두 가지를 든다. 단백질도 서열과 그래프 표현을 함께 가지므로 이 multimodal 사전학습을 단백질 표현 학습에 쓰는 것, 그리고 겹치지 않는 마스킹을 다른 multimodal 공동 사전학습으로 넓히는 것이다.

## 정리

- SMILES는 전역 맥락을, 그래프는 국소 구조를 나르는데, 기존 multimodal 연구는 둘을 분자 전체 수준에서만 정렬했다
- MoleSG는 contrastive 정렬을 **마스크 복원**으로 바꾸고 공유 Transformer를 둔다
- 기전은 **겹치지 않는 마스킹**이다. 원자 토큰을 그래프 node와 색인한 뒤 두 마스크를 서로소로 만든다
- 그래서 한 view에서 가려진 원자는 모두 다른 view에서 보이고, 원자 수준의 교차 모달 상호작용이 유도된다
- 사전학습 ZINC15 25만 개, downstream MoleculeNet 14종 scaffold split, 3 seed
- 겹침 ablation에서 downstream 성능은 겹침 0%일 때 가장 좋다
- **fine-tuning에는 사전학습된 그래프 인코더만 쓴다.** SMILES 가지와 공유 backbone은 downstream에서 쓰지 않는다

## 참고

- Shen et al., [Complementary multi-modality molecular self-supervised learning via non-overlapping masking](https://doi.org/10.1093/bib/bbae256), *Brief. Bioinform.* **25**(4) (2024) — 여기서 리뷰한 논문
- Liu et al., [Pre-training molecular graph representation with 3D geometry](https://arxiv.org/abs/2110.07728) (ICLR 2022) — GraphMVP
- Wang et al., [MolCLR: molecular contrastive learning of representations via graph neural networks](https://doi.org/10.1038/s42256-022-00447-x), *Nat. Mach. Intell.* (2022)
