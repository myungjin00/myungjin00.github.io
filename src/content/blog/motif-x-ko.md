---
title: "MoTIF-X: 세 view를 붙들어 두는 닻, motif"
date: 2026-12-17
description: "많은 multimodal 분자 모델은 마지막에 가서야 합친다 · MoTIF-X는 motif·SMILES·비틀림각을 하나의 토큰 열로 만든다 · GEOM-Drugs 두 단계 사전학습, ADME 회귀·MoleculeNet·약물-표적 상호작용으로 평가"
category: review
updated: 2026-12
lang: ko
topic: Cheminformatics
subtopic: Representation
venue: arXiv
venueYear: 2026
group: motif-x
tags: [review, multimodal, motifs, molecular representation, interpretability]
---

> Mo, Linqing, Jiayu Zhou, and Bin Chen. "MoTIF-X: A Multimodal Tokenized Framework for Interpretable and Extensible Molecular Representation Learning." *arXiv*, 29 Sep. 2026, [arxiv.org/abs/2609.37384](https://arxiv.org/abs/2609.37384). Preprint.

## 많은 multimodal 분자 모델이 멈추는 지점

한 분자는 2D 그래프로도, SMILES 문자열로도, 부분구조의 모음으로도, 3D conformer로도 쓸 수 있고, 각 서술은 나머지가 흐리는 무언가를 담는다. 둘 이상을 쓰는 흔한 방법은 view마다 인코더를 따로 두고 나온 벡터를 정렬하는 것이다. 분자 전체 embedding 사이의 contrastive 손실이거나, 예측 head 직전의 concatenation이거나.

논문의 주장은 그러면 view들이 각자의 표현 공간에 남고 뒤늦은 단계에서야 만나므로, 세밀한 통합과 화학적으로 결합된 특징 (예컨대 어떤 부분구조와 그것을 서술하는 SMILES 구간이나 이면각)의 공동 모델링이 제한된다는 것이다.

MoTIF-X는 교환의 단위를 바꿔서 답한다. 모든 view를 토큰으로 바꾸고, 모든 토큰을 하나의 Transformer 열에 넣는다. 그리고 <mark class="blue">나머지 두 view가 motif 토큰을 중심으로 조직된다</mark>. motif 토큰은 분자 그래프에서 유도되므로 위상 정보를 갖고 들어오고, SMILES·비틀림 토큰과 같은 열에 앉으므로 attention이 그 사이를 곧바로 오갈 수 있다.

<figure>
<img src="/assets/fig/motifx-f1.jpg" alt="MoTIF-X: Stage I 계층적 contrastive 학습, Stage II multimodal masked token modelling, 그리고 두 가지 fine-tuning 설정" width="660" height="702">
<figcaption><b>Figure 1.</b> 전체 구조. <b>a</b>, Stage I은 원자를 모은 표현과 fragment 수준 표현을 맞추고 (local), 그 둘에서 나온 분자 수준 표현 둘을 맞춘다 (global). <b>b</b>, Stage II는 motif·SMILES·비틀림각을 하나의 토큰 열로 만들어 masked token modelling으로 Transformer를 학습한다. <b>c-d</b>, fine-tuning. 물성 예측은 motif+SMILES 토큰, 약물-표적 상호작용은 motif 토큰 + 단백질 토큰 하나.
<br><span class="credit">Mo, Zhou &amp; Chen, <a href="https://arxiv.org/abs/2609.37384">arXiv:2609.37384</a> (2026) &#183; 논문 그림, Figure 1</span></figcaption>
</figure>

## Stage I: motif embedding에 의미를 넣기

motif가 무언가를 붙들어 두려면 motif embedding이 vocabulary 조회 결과 이상이어야 한다. Stage I이 그 일을 한다.

각 분자는 그래프를 덮는 서로소 motif로 잘린다. vocabulary는 Principal Subgraph Mining으로 한 번 캐낸 뒤 이후 모든 데이터셋에 대해 고정된다. 잘린 조각들은 fragment 그래프의 node가 되고, 원 분자에서 인접한 motif끼리 연결된다. GIN (graph isomorphism network) 둘이 나란히 돈다. 분자 그래프에 message passing 5층, fragment 그래프에 2층, 은닉 차원은 둘 다 300이다.

contrastive 목적함수 둘이 척도를 묶는다. **local**은 각 motif 안의 원자 embedding을 모아 같은 motif의 fragment-node embedding 쪽으로 당기고, 같은 mini-batch의 다른 fragment를 negative로 쓴다. **global**은 같은 일을 분자 수준에서 한다. 원자에서 모은 분자 벡터와 fragment에서 모은 분자 벡터 사이다. 온도와 global 손실 가중치는 둘 다 0.1이다.

그 결과 motif 표현은 처음부터 배우는 기호가 아니라 자기 원자에 근거를 둔다.

## Stage II: 열 하나, 토큰 세 종류

그래프 인코더를 동결한 채 Stage II가 토큰 열을 만든다.

- **motif 토큰**은 그 motif의 원자 pooling 표현과 fragment 수준 표현의 합이다.
- **SMILES 토큰**은 canonical 문자열에 대소문자를 구분하는 greedy longest-match tokeniser를 돌려 얻는다.
- **비틀림 토큰**은 회전 가능한 결합의 이면각이다. conformer 사이에서 열을 비교할 수 있도록 깊이 우선 순회 순서로 정렬하고, $[-\pi, \pi]$를 0.01 라디안 간격으로 이산화한다.

셋을 그 순서로 이어 붙여 200 자리로 자르거나 채우고, 앞에 `[CLS]`를 붙인다. 6층 6-head Transformer를 masked token modelling으로 학습한다. 패딩이 아닌 자리의 15%를 고르되 존재하는 모든 modality에서 최소 한 자리씩 포함한다. SMILES와 비틀림 자리는 통상적인 80/10/10 방식을 따르고, motif 자리에서는 그래프에서 온 embedding을 입력으로 그대로 두고 모델이 문맥으로 그 자리의 motif가 무엇인지 맞힌다. 비틀림 예측에는 Gaussian cross-entropy를 써서, 이웃한 각도 bin을 무관한 class가 아니라 '거의 맞은 것'으로 다룬다.

사전학습 말뭉치는 GEOM-Drugs다. 약 304,000개 약물 유사 분자에 분자마다 에너지가 가장 낮은 conformer 다섯 개, 합쳐서 1,504,295개의 분자-conformer 사례다. 분자당 motif 토큰이 평균 4.58개, SMILES 토큰이 41.67개이고, conformer당 비틀림 토큰이 22.99개다.

fine-tuning에서는 비틀림 토큰을 버린다. 물성 예측은 motif와 SMILES 토큰만 쓴다. downstream 데이터셋에서는 믿을 만한 conformer를 구하기 어려운 경우가 많다는 이유이고, 그래서 기하 정보는 가중치에만 남고 입력에는 다시 들어오지 않는다.

## 평가

| | |
| --- | --- |
| 사전학습 | GEOM-Drugs, 약 304,000 분자 × conformer 5개 |
| 주 벤치마크 | OpenADMET ExpansionRx, ADME 회귀 9종 |
| 보조 | MoleculeNet — 분류 8종·회귀 2종, [scaffold](../data-splitting-ko/) split 80:10:10 |
| 프로토콜 | OpenADMET 공식 분할 사용, train의 10%를 validation으로 분리 (seed 42), 모든 방법이 동일 분할 |
| 지표 | endpoint별 MAE, 그리고 MAE를 test 라벨의 평균절대편차로 나눈 값의 macro 평균인 MA-RAE |
| seed | 사전학습 1회, downstream 5 seed. validation으로 고른 checkpoint를 test에 한 번 적용 |
| 베이스라인 | ECFP, GCN, GIN, MGSSL, GraphMVP, GraphFP, CheMeleon, MoLFormer, Uni-Mol — 전부 저자들이 직접 재실행 |

MoTIF-X가 9개 endpoint 전부에서 MAE가 가장 낮고, MA-RAE는 0.626으로 가장 강한 베이스라인 CheMeleon의 0.687보다 낮다. MoleculeNet 분류 8종에서는 평균 ROC-AUC 76.9로 Uni-Mol의 75.8을 앞서고, Tox21 (75.9 대 CheMeleon 78.7)과 BACE (82.1 대 CheMeleon 84.4)에서는 최고 베이스라인보다 낮다.

<figure>
<img src="/assets/fig/motifx-f2.jpg" alt="베이스라인 아홉 개와 비교한 MoTIF-X의 MA-RAE, 그리고 사전학습 구성 아홉 가지에 따른 MA-RAE" width="660" height="191">
<figcaption><b>Figure 2.</b> OpenADMET ExpansionRx 전체 오차, 낮을수록 좋다. <b>왼쪽</b>은 베이스라인 비교, <b>오른쪽</b>은 사전학습 구성 비교. S·M·3D는 SMILES·motif·비틀림 view이고, M (MLP)는 motif를 개별 토큰으로 두지 않고 벡터 하나로 모은 설정이다.
<br><span class="credit">Mo, Zhou &amp; Chen, <a href="https://arxiv.org/abs/2609.37384">arXiv:2609.37384</a> (2026) &#183; 논문 그림, Figure 2b,c</span></figcaption>
</figure>

논문은 사전학습 구성도 바꿔 가며 비교한다. SMILES만으로 사전학습하면 0.894, 거기에 3D를 더하면 0.867이고, motif가 들어간 설정은 전부 그보다 낫다. motif를 개별 토큰으로 유지하면 0.771, 벡터 하나로 모으면 0.824이고, 논문은 이를 토큰 수준 문맥화를 뒷받침하는 결과로 본다. **Stage I only**는 전체 모델과 같은 motif+SMILES 입력을 쓰되 Stage II를 건너뛴 설정인데 0.794로 motif만 쓴 사전학습과 비슷하다. 저자들은 이를 SMILES 입력을 더한 것만으로는 향상이 설명되지 않는다는 근거로 읽는다. 그래프 인코더를 무작위로 초기화해 동결한 채 Stage II만 돌린 **Stage II only**는 0.832로, S+3D보다는 낫고 M보다는 못하다. 논문은 이를 Stage I 없이도 motif 분해 자체가 유용한 구조 정보를 주며, 그래프에 근거한 초기화가 motif 토큰을 더 효과적으로 쓰게 돕는다는 뜻으로 해석한다.

## 같은 토큰을 약물-표적 상호작용으로

논문은 상호작용 수준의 모델링을 평가하기 위해 프레임워크를 약물-표적 상호작용 (DTI) 예측으로 확장한다. ProtBERT가 단백질을 인코딩하고, 평균 pooling한 1,024차원 벡터를 같은 300차원 공간으로 투영해, 분자의 motif 토큰 옆에 *단백질 토큰 하나*로 Transformer에 넣는다.

BindingDB IC50 회귀에서 PCC (Pearson correlation coefficient) 0.8858, BindingDB 학습 화합물을 모두 제거한 ChEMBL 집합으로 fine-tuning 없이 옮겨 가 PCC 0.6147이다. 분류에서는 BIOSNAP·BindingDB·DAVIS와 Unseen Drugs/Unseen Targets 설정을 합쳐 평균 AUPR (area under the precision–recall curve) 77.8로, 비교 대상 중 평균이 가장 높다. motif 토큰을 여럿 유지하는 쪽이 motif 토큰 하나만 쓰는 쪽 (75.8)보다 낫고, 분자 사전학습만·DTI 사전학습만인 축소 변형은 둘 다 두 사전학습을 결합한 모델에 못 미친다.

## Attribution

분자 쪽 토큰 하나하나가 이름 붙은 화학 부분구조이므로, 마지막 층에서 `[CLS]`가 motif 토큰에 주는 attention을 부분구조 attribution 점수로 읽는다. ChEMBL의 STAT3 화합물 756개에 대해 각 motif의 ΔpIC50 — 그 motif를 가진 분자와 갖지 않은 분자의 평균 pIC50 차이 — 를 계산하면, 10개 이상 분자에 나타나는 motif들에서 attribution과 |ΔpIC50|의 Spearman ρ가 0.44다. |ΔpIC50| 상위 5%를 고르면 Top-1 적중률이 무작위의 약 2.55배다.

<figure>
<img src="/assets/fig/motifx-f3.jpg" alt="motif 선택 비율에 따른 Top-k 적중률, 그리고 활성 변화에 따른 motif attribution" width="660" height="230">
<figcaption><b>Figure 3.</b> <b>a</b>, 선택 비율에 따른 Top-<i>k</i> 적중률. 전역적으로 활성과 연관된 motif가 자기가 속한 분자 안에서도 attribution 상위에 오르는 비율이고, 점선이 무작위 기댓값이다. <b>b</b>, 상위 motif들을 활성 변화와 attribution으로 찍은 것. ΔpIC<sub>50</sub>이 양수든 음수든 attribution이 붙는다.
<br><span class="credit">Mo, Zhou &amp; Chen, <a href="https://arxiv.org/abs/2609.37384">arXiv:2609.37384</a> (2026) &#183; 논문 그림, Figure 5a,b</span></figcaption>
</figure>

사례 연구는 niclosamide의 salicylamide motif를 따라간다. STAT3 상호작용 예측, 430,185개 ChEMBL 스크리닝, 그리고 예측된 접촉에 그 motif의 원자가 관여하는 −6.702 kcal/mol짜리 AutoDock Vina pose까지다.

## 저자가 밝힌 한계

Discussion (§3)은 한계 둘과 확장 방향 몇 가지를 적는다.

- **추론 시점의 3D.** 기하 정보는 사전학습에서만 들어가고 downstream에서는 명시적 3D 입력이 필요 없다. 실용성에는 도움이 되지만, 에너지·열역학 물성 예측처럼 공간 배치에 크게 좌우되는 과제는 추론 시점에 명시적 3D 정보를 쓰는 설정에서 체계적으로 평가해야 할 과제로 남는다.
- **모델에서 나온 설명.** motif 수준 attribution과 attention은 해석 가능한 신호이지만 분자 결합의 직접적인 기전 근거는 아니다. STAT3 attribution 분석, 가상 스크리닝, 도킹은 결합 친화도나 기전의 실험적 확인이 아니라 계산적 일관성 근거이며, 부각된 표적과 부분구조를 검증하려면 전향적 생화학 실험과 구조-활성 실험이 필요하다.
- **확장.** 토큰 기반 정식화는 텍스트 주석, 물리화학 디스크립터, 기타 구조화된 신호 같은 modality를 근본적인 재설계 없이 받아들일 수 있고, motif 중심 표현은 motif 수준 편집, 제어 가능한 생성, 구조 기반 최적화 같은 생성 과제도 뒷받침할 수 있다.

## 정리

- 많은 multimodal 분자 모델은 view마다 따로 인코딩하고 마지막에 embedding을 정렬한다. MoTIF-X는 대신 모든 view를 하나의 토큰 열에 넣는다
- **motif가 닻이다.** Stage I에서 분자 그래프로부터 motif 토큰을 만들고, Stage II에서 SMILES·이산화된 비틀림 토큰과 함께 문맥화한다
- Stage I은 계층적 contrastive 학습이다. local은 원자 pooling 대 fragment embedding, global은 분자 수준 벡터 둘
- GEOM-Drugs로 사전학습. OpenADMET ExpansionRx에서 MA-RAE 0.626 (최강 베이스라인 0.687), MoleculeNet 평균 ROC-AUC 76.9
- 비틀림 토큰은 fine-tuning에서 버리므로, 기하 정보는 사전학습된 가중치를 통해서만 downstream에 닿는다
- motif를 개별 토큰으로 유지하면 (0.771) 벡터 하나로 모을 때 (0.824)보다 낫다
- attribution은 활성 변화를 따라가며 (ρ = 0.44, Top-1 enrichment 2.55배), 저자들은 이를 스크리닝·도킹과 함께 실험적 확인이 아닌 계산적 일관성 근거로 제시한다

## 참고

- Mo, Zhou & Chen, [MoTIF-X: a multimodal tokenized framework for interpretable and extensible molecular representation learning](https://arxiv.org/abs/2609.37384) (arXiv, 2026) — 여기서 리뷰한 논문
- Kong et al., [Molecule generation by principal subgraph mining and assembling](https://proceedings.neurips.cc/paper_files/paper/2022/hash/10424aaf6a4e2a984fcf43bee0edf53d-Abstract-Conference.html) (NeurIPS 2022) — motif vocabulary
- Axelrod & Gómez-Bombarelli, [GEOM: energy-annotated molecular conformations](https://doi.org/10.1038/s41597-022-01288-4), *Sci. Data* **9**, 185 (2022) — 사전학습 말뭉치
- Huang et al., [MolTrans: molecular interaction transformer for drug–target interaction prediction](https://doi.org/10.1093/bioinformatics/btaa880), *Bioinformatics* **37**(6) (2021) — DTI 벤치마크 프로토콜
- Elnaggar et al., [ProtTrans](https://doi.org/10.1109/TPAMI.2021.3095381), *IEEE TPAMI* (2021) — 단백질 인코더
