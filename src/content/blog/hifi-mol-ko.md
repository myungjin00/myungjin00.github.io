---
title: "HiFi-Mol: 따로 사전학습하고 예측 head에서 합치는 두 view"
date: 2026-12-17
description: "원자가 아니라 단편 단위로 가리는 계층 그래프 분기 · 핑거프린트를 토큰으로 바꿔 마스크 언어 모델링으로 사전학습한 분기 · 두 view는 fine-tuning 전까지 만나지 않는다 · scaffold split 기준 MoleculeNet 벤치마크 11개"
category: review
updated: 2026-12
lang: ko
topic: Cheminformatics
subtopic: Representation
venue: CIKM
venueYear: 2026
group: hifi-mol
tags: [review, multi-view, molecular representation, self-supervised, fingerprints]
---

> Yun, Gwang-Hyeon, Jong-Hoon Park, Bing Hu, Helen Chen, Anita Layton, and Young-Rae Cho. "Multi-View Molecular Representation Learning with Hierarchical Graphs and Contextualized Fingerprints." *Proceedings of the 35th ACM International Conference on Information and Knowledge Management (CIKM '26)*, Rome, Italy, 2026, [doi.org/10.1145/3799682.3840948](https://doi.org/10.1145/3799682.3840948).
> [arXiv:2609.15611](https://arxiv.org/abs/2609.15611)

## 대등하게 다뤄지지 않는 두 view

분자 특성 예측의 입력은 오래전부터 둘이다. 하나는 end-to-end로 학습되는 원자–결합 [그래프](../gnn-ko/)이고, 다른 하나는 미리 정의된 부분구조 패턴에 대한 고정된 이진 또는 개수 벡터, 즉 [핑거프린트](../descriptors-fingerprints-ko/)다.

논문의 프레이밍은 이 둘이 같은 분자를 서로 다른 귀납적 편향으로 보는 두 *view*인데, 기존 사전학습 방법은 둘을 하나의 프레임워크 안에서 학습 가능한 view로 함께 다루는 경우가 드물다는 것이다. 그래프 사전학습(AttrMask, ContextPred, GraphCL, MolCLR)은 원자 수준이나 그래프 수준 목적함수에 기대므로, 작용기·고리계·약리단에 대한 명시적 지도는 상대적으로 덜 탐구되어 있다. 핑거프린트는 보통 정적인 보조 벡터로 붙어 그래프 embedding과 얕게 연결되므로, 디스크립터끼리의 관계를 모델링하는 능력이 제한된다.

HiFi-Mol은 양쪽을 각자의 목적함수로 사전학습하고, <mark>두 view를 공유 사전학습 공간에 넣지 않는다.</mark> 둘은 downstream 적응 단계에서, 각자 투영된 벡터 둘을 연결해 MLP head에 넣는 형태로만 만난다.

## 그래프 분기: 계층, 그리고 단편 인지 마스킹

<figure>
<img src="/assets/fig/hifimol-f1.jpg" alt="Hierarchical molecular graph with atom, fragment and global levels, and fragment-aware masking propagating down to atoms" width="660" height="360">
<figcaption><b>Figure 1.</b> 계층 그래프와 마스킹. (a) BRICS 절단 뒤 SSSR 고리 정제로 단편 node를 만들고, 이들이 원자 node와 분자 전체를 나타내는 가상 전역 node 사이에 놓인다. (b) 단편 인지 마스킹은 <b>단편</b> node를 고른 뒤 그 구성 원자와 연결된 결합까지 마스크를 전파한다.
<br><span class="credit">Yun et al., <a href="https://doi.org/10.1145/3799682.3840948">CIKM '26</a> &#183; 논문 그림, Figure 1</span></figcaption>
</figure>

그래프의 node는 세 층이다. 원자, 단편, 그리고 분자 하나를 대표하는 전역 node. 간선은 화학 결합에 더해 원자↔단편, 단편↔단편, 단편↔전역의 방향성 계층 간선을 포함한다.

단편은 두 단계 [분해](../fragmentation-ko/)로 얻는다. BRICS가 역합성적으로 의미 있는 결합을 끊고, SSSR 기반 정제가 고리를 품은 큰 단편을 더 작은 환형 단위로 나눈다. 각 단편은 canonical SMILES로 정규화해 사전 ID에 대응시키며, 출현 10회 미만은 `<UNK>`로 묶는다.

그래프 분기의 마스킹 방식은 단편 인지 마스킹(FAM)이다. 저자들은 가려진 원자가 국소 이웃으로부터 추론되는 경우가 많다고 보고, 그래서 FAM은 **단편** node를 비율 0.15로 뽑아 거기 속한 원자 전부와 마스킹된 원자에 연결된 결합 전부를 가린다. 그 결과 원자 마스킹 비율이 25%에 못 미치면 무작위 원자를 추가로 뽑아 채운다. 0.15는 선택되는 *단편*의 비율이지 가려지는 원자의 비율이 아니다.

분자마다 독립적으로 마스킹한 view 두 개를 만들고, 둘 다 같은 5층 GINE 인코더(은닉 차원 300)를 지난다.

## 네 resolution, 다섯 목적함수

<figure>
<img src="/assets/fig/hifimol-f2.jpg" alt="HiFi-Mol framework: graph pretraining with five heads, fingerprint pretraining with ChemFLM, and downstream concatenation" width="660" height="386">
<figcaption><b>Figure 2.</b> 전체 구조. (a) FAM view 둘이 공유 GINE 인코더를 지나 예측 head 다섯 개로 간다. (b) SMILES 토큰과 활성 핑거프린트 토큰을 한 시퀀스로 이어 붙여 마스크 언어 모델링을 한다. (c) downstream에서는 pooling한 그래프 요약 셋과 핑거프린트 요약 하나를 투영해 연결한 뒤 예측한다.
<br><span class="credit">Yun et al., <a href="https://doi.org/10.1145/3799682.3840948">CIKM '26</a> &#183; 논문 그림, Figure 2</span></figcaption>
</figure>

그래프 인코더는 다섯 손실을 동시에 받는다.

| 수준 | 목적함수 |
| --- | --- |
| 분자 | 두 FAM view의 전역 node embedding 사이 InfoNCE, τ = 0.1, 배치 내 음성 |
| 단편 | 가려진 단편의 사전 ID 분류 |
| 원자 | 가려진 원자의 유형 분류 |
| 결합 | 양 끝 표현으로부터 결합 유형 분류 |
| 기하 | 샘플링한 원자 쌍의 유클리드 거리 회귀 |

거리 손실의 3D 좌표는 사전학습 말뭉치에서 오고 **거기서만** 쓰인다. downstream 입력에 3D는 들어가지 않는다. 다섯 손실의 가중치는 손으로 고르지 않고 Kendall의 불확실성 가중(목적함수마다 학습 가능한 분산 하나)으로 자동 조절한다.

<mark class="blue">여기서의 contrastive 손실은 그래프 view 안에서, 같은 분자를 두 번 마스킹한 것 사이에 걸린다. 그래프–핑거프린트 정렬이 아니다.</mark>

사전학습 말뭉치는 PCQM4M-v2 330만 분자이고, 100 epoch, 배치 1,024, AdamW 1e-4, 10% warmup의 OneCycle로 학습한다. RTX A6000 한 장으로 약 50시간.

## 핑거프린트 분기: 디스크립터를 토큰으로

핑거프린트는 일곱 계열을 쓴다. ECFP4·ECFP6(국소 원형 환경), FCFP4·FCFP6(약리단 특징), ATOMPAIR(장거리 위상 관계), TOPTOR(비틀림 단편), MACCS(해석 가능한 구조 키).

이 중 *활성* 항목만 남기고, 각각을 계열·비트 인덱스·개수를 담은 `<fp_name_index_value>` 형태의 이산 토큰으로 바꾼다. 이 토큰들을 그 분자의 SMILES 토큰 뒤에 이어 붙여 한 시퀀스로 만들고, 각 토큰이 어느 쪽에서 왔는지 segment embedding으로 표시한 다음, 15% 마스크 언어 모델링으로 학습한다. 인코더는 ChemFLM으로, DNA 암호화 라이브러리 스크리닝 쪽 선행연구에서 온 ModernBERT 기반 핑거프린트 언어모델(12층, 은닉 차원 1024)이고 AIRCHECK·ChEMBL·MOSES의 440만 분자로 사전학습되어 있다. RTX 4090 한 장으로 약 500시간.

따라서 핑거프린트 분기는 SMILES도 함께 읽는다. 논문은 이 목적함수가 SMILES에서 온 분자 문맥을 활용하면서 핑거프린트 디스크립터 사이의 문맥적 의존성을 포착한다고 설명한다.

downstream에서 그래프는 요약 셋을 낸다. 원자의 mean pooling, 단편의 max pooling, 전역 node. 이를 연결해 128차원으로 투영한다. 핑거프린트 분기는 mean pooling한 요약 하나를 128차원으로 투영한다. 둘을 연결한 256차원 벡터가 과제별 head로 들어간다.

## 결과

MoleculeNet 11개를 [scaffold split](../data-splitting-ko/)으로 평가한다. 분류 8개와 회귀 3개, ROC-AUC와 RMSE, 3 seed의 평균 ± 표준편차이며, 사전학습된 기준선 12개와 비교한다.

표제 숫자는 평균 ROC-AUC **76.15** 대 최강 기준선 MolCLR의 **74.10**이다. 차이는 2.05포인트이고, 논문은 이를 상대 향상 2.77%로 보고한다. 단일 view 변형은 그래프 단독 74.23, 핑거프린트 단독 74.90으로 둘 다 최강 기준선의 평균보다 높다.

데이터셋별로 두 단일 view 변형끼리 비교하면 그래프 단독은 BBBP·Tox21·ToxCast·BACE에서, 핑거프린트 단독은 HIV·MUV·ClinTox·SIDER에서 앞선다. 논문은 이 갈림을 상호보완성의 근거로 읽는다. 세 변형을 묶어서 보면 분류 8개 중 7개에서 셋 중 하나가 전체 최고값을 낸다. 예외는 Tox21이고, 거기서는 HiMol의 76.82가 가장 높다.

회귀에서 논문은 통합 모델이 경쟁력을 유지한다고 적는다. 통합 모델은 ESOL에서 0.869로 2위(1위는 자기 그래프 단독 변형 0.861), FreeSolv에서 2.358로 2위(1위는 HiMol 2.042)이며, Lipophilicity에서는 그래프 단독(0.718)이 통합 모델(0.743)을 앞선다. 저자들은 그래프 기반 계층 모델(HiMol과 그래프 단독 변형)이 ESOL·FreeSolv에서 강하다는 점을 짚고, multi-view 통합의 이득이 상대적으로 작은 것을 일부 회귀 목표가 이미 계층 그래프 표현만으로 충분히 모델링될 수 있다는 신호로 해석한다.

ablation은 구성요소를 하나씩 빼고 평균 AUC 변화를 본다. 전역 contrastive −1.23, FAM을 무작위 마스킹으로 교체 −0.91, 단편 ID −0.81, 거리 −0.70, 원자·결합 −0.29. 논문은 이를 서로 보완적인 지도 신호로 읽고, 원자·결합 제거의 작은 감소는 국소 결합 패턴이 나머지 목적함수를 통해 간접적으로 일부 복원되기 때문이라고 본다. BBBP·BACE·HIV·MUV에서 GIN 백본을 GCN·GAT·GraphSAGE로 바꿔도 결과는 경쟁력을 유지한다. 논문은 GIN이 가장 강하다고 보고하며, BACE에서는 GraphSAGE가 더 높다(82.73 대 81.84).

<figure>
<img src="/assets/fig/hifimol-f3.jpg" alt="Bar chart of Mean Tanimoto@5 and Scaffold Match@5 on Tox21 and ToxCast, with and without fragment-aware masking" width="660" height="278">
<figcaption><b>Figure 3.</b> 핑거프린트 통합 이전, 사전학습된 그래프 인코더의 검색 품질. embedding 공간의 코사인 유사도로 이웃 5개를 고른 뒤 ECFP4 Tanimoto와 Bemis–Murcko scaffold 일치로 점수를 매긴다. FAM은 두 데이터셋 모두에서 Tanimoto@5를 +0.023, Scaffold Match@5를 각각 +0.034·+0.030 올린다.
<br><span class="credit">Yun et al., <a href="https://doi.org/10.1145/3799682.3840948">CIKM '26</a> &#183; 논문 그림, Figure 4</span></figcaption>
</figure>

## 저자가 밝힌 한계

결론(§6)은 한계 둘과 향후 과제 둘을 적는다.

- 3D 기하는 사전학습의 지도 신호(원자간 거리 목표)로만 쓰이고 downstream 입력으로는 쓰이지 않는다
- 회귀 과제에서 dual-view 통합이 단일 view 변형보다 항상 낫지는 않다. 위의 ESOL·Lipophilicity가 그 예다
- 향후 과제: 계층 위상과 디스크립터 의미 사이의 확장 가능한 교차 view 상호작용 메커니즘, 그리고 등변(equivariant) 3D 분자 모델링으로의 확장

## 정리

- 각자 따로 사전학습한 두 view. 원자–단편–전역의 계층 그래프, 그리고 SMILES와 이어 붙인 일곱 계열 핑거프린트 토큰 시퀀스
- 단편 인지 마스킹은 고립된 원자가 아니라 BRICS/SSSR 단편 하나를 구성 원자·결합과 함께 가린다
- 그래프 목적함수 다섯 개(전역 contrastive, 단편 ID, 원자 유형, 결합 유형, 원자간 거리)를 불확실성 가중으로 균형 잡고, 3D는 사전학습의 정답으로만 쓴다
- 교차 view contrast는 어디에도 없다. InfoNCE 쌍은 같은 그래프의 두 마스킹이고, 두 view는 fine-tuning에서 연결된 벡터로만 만난다
- MoleculeNet 분류 8개 평균 ROC-AUC 76.15로 MolCLR보다 2.05포인트 위. 회귀에서는 ESOL·Lipophilicity에서 통합이 그래프 단독을 넘지 못한다

## 참고

- Yun et al., [Multi-view molecular representation learning with hierarchical graphs and contextualized fingerprints](https://doi.org/10.1145/3799682.3840948), CIKM '26 — 여기서 리뷰한 논문
- Zang et al., [Hierarchical molecular graph self-supervised learning for property prediction](https://doi.org/10.1038/s42004-023-00825-5), *Commun. Chem.* **6**, 34 (2023) — 계층 그래프 기준선 HiMol
- Wang et al., [MolCLR: molecular contrastive learning of representations via graph neural networks](https://doi.org/10.1038/s42256-022-00447-x), *Nat. Mach. Intell.* (2022) — 논문의 분류 최강 기준선
- Kendall et al., [Multi-task learning using uncertainty to weigh losses](https://arxiv.org/abs/1705.07115) (CVPR 2018) — 다섯 그래프 목적함수의 가중 방식
