---
title: "의료에서의 Graph AI: 그래프가 임상에서 주는 것"
date: 2024-02-14
description: "임상 데이터가 격자를 거부하고 그래프에 맞는 이유 · 모델 계열과 각각이 맞는 데이터 모양 · 생물학을 귀납 편향으로 넣는 법 · 모달리티를 합칠 세 지점 · 그리고 저자들이 꼽은 미해결 과제"
category: review
updated: 2026-12
lang: ko
topic: Graphs
venue: Annual Review of Biomedical Data Science
venueYear: 2024
group: graph-ai-medicine
tags: [review, graph neural networks, knowledge graph, multimodal, clinical]
---

> Johnson, Ruth, et al. "Graph Artificial Intelligence in Medicine." *Annual Review of Biomedical Data Science*, vol. 7, no. 1, 2024, pp. 345–368, [doi.org/10.1146/annurev-biodatasci-110723-024625](https://doi.org/10.1146/annurev-biodatasci-110723-024625).
> [PMC11344018](https://pmc.ncbi.nlm.nih.gov/articles/PMC11344018/)

이 논문은 아키텍처를 고르기 한 단계 앞에서 시작한다. 임상 데이터를 *왜* 그래프로 두는가에 대한 논거다.

## 임상 데이터가 격자를 거부하는 이유

전자건강기록 (electronic health record, EHR)은 구조화된 필드, 반구조화된 기록, 구조화되지 않은 자유 텍스트가 섞인 것이고, 결측률 자체가 정보를 담고 있다. 이미지·텍스트·동영상·검사 수치가 서로 다른 시간 축과 서로 다른 세분성 (granularity)으로 들어온다.

격자는 모든 표본이 같은 모양이라고 가정한다. 임상 데이터는 그렇지 않고, 억지로 맞추면 정보가 버려진다. 그래프는 그런 가정을 하지 않는다. node도 edge도 종류가 여럿일 수 있고, 방문 세 번인 환자와 마흔 번인 환자를 padding 없이 둘 다 표현한다.

두 번째 논거는 지식에 관한 것이다. 생의학의 관계는 **이미 알려져 있다.** 유전자는 pathway 안에 있고, 약은 표적에 작용하고, 질병에는 계층이 있다. 격자는 그걸 적을 수 없다. <mark class="blue">그래프는 prior 지식을 적어 넣을 수 있는 구조다.</mark>

## 모델 계열

데이터를 그래프로 두기로 했으면 다음 질문은 어느 그래프 모델을 올릴 것인가다. 논문은 그 답을 모델의 최신성이 아니라 데이터 모양에서 찾는다.

<figure>
<img src="/assets/fig/graphai-f1.jpg" alt="message passing, graph transformer, 시간 그래프, hypergraph, subgraph GNN" width="1050" height="558">
<figcaption><b>Figure 1.</b> 그래프 신경망의 변형들과 각각이 맞는 데이터 모양. <b>(a)</b> message passing, <b>(b)</b> graph transformer, <b>(c)</b> 시간 그래프, <b>(d, e)</b> hypergraph와 subgraph 모델.
<br><span class="credit">Johnson et al., <a href="https://doi.org/10.1146/annurev-biodatasci-110723-024625"><i>Annu. Rev. Biomed. Data Sci.</i> <b>7</b>, 345&ndash;368 (2024)</a> &#183; 논문 그림, Figure 1</span></figcaption>
</figure>

| 계열 | 무엇을 더하나 | 맞는 임상 데이터 모양 |
| --- | --- | --- |
| MPNN (message passing neural network) | 이웃을 층층이 모은다 | 기본 graph neural network (GNN) — [GNN](../gnn-ko/) 참고 |
| GAT (graph attention network) | [attention](../attention-ko/)이 어느 edge로 정보를 보낼지 정한다 | edge마다 중요도가 다를 때 |
| Graph transformer | message passing 없이 전역 attention | 표현력이 크다. 대신 구조를 따로 넣어 줘야 한다 |
| Temporal GNN | 시간 단계마다 node·edge 표현 | 환자 상태의 변화 — ICU 입원 기간 동안 |
| Hypergraph | edge 하나가 node *n*개를 동시에 잇는다 | EHR 데이터, 약–질병 관계 |
| Subgraph GNN | node가 아니라 영역을 학습 | 질병 분류 — 질병을 여러 표현형 node로 이뤄진 subgraph로 본다 |

hypergraph 줄은 단순한 관찰에서 나온다. 보통의 edge는 쌍인데, 임상 구조의 상당 부분은 쌍이 아니다. 한 번의 방문에 환자·의료진·진단·처방이 동시에 얽히는데, 이걸 쌍들로 쪼개면 "함께 일어났다"는 사실이 사라진다.

**얕은 (shallow) embedding과 깊은 (deep) embedding**의 구분도 짚는다. 얕은 쪽은 고정된 거리 개념에 맞춰 lookup table을 최적화하므로 학습 때 보지 못한 node는 embedding을 받지 못한다. GNN은 특징과 이웃에서 embedding을 계산하므로 내일 입원할 환자에게도 embedding이 나온다.

## 생물학을 구조 안에 넣기

그래프가 prior 지식을 담을 수 *있다*는 것과 실제로 담았다는 것은 다르다. 논문은 담는 경로를 셋으로 나눈다. 그렇게 하면 모델 내부의 요소가 생물학자가 이름을 댈 수 있는 대상을 가리키게 된다.

<figure>
<img src="/assets/fig/graphai-f2.jpg" alt="생물학 지식을 반영한 구조, 지식 그래프 위의 환자 그래프, 사전학습 모델의 파인튜닝" width="965" height="1050">
<figcaption><b>Figure 2.</b> prior 지식이 들어오는 세 경로. 층 자체가 생물학인 구조 (P-NET, BINN), 생의학 지식 그래프에 환자 데이터를 붙이는 방식, 그리고 큰 사전학습 모델을 임상 과제로 파인튜닝하는 방식.
<br><span class="credit">Johnson et al., <a href="https://doi.org/10.1146/annurev-biodatasci-110723-024625"><i>Annu. Rev. Biomed. Data Sci.</i> <b>7</b>, 345&ndash;368 (2024)</a> &#183; 논문 그림, Figure 2</span></figcaption>
</figure>

**P-NET**에서는 은닉층이 임의의 것이 아니다. 유전자, pathway, 생물학적 과정 순서이고 층 사이 연결은 그것들 사이에 이미 알려진 부모–자식 관계로 정해진다. **BINN**은 같은 생각을 입력층은 단백질, 출력층은 생물학적 과정 하나로 구성한 것이다. 그러면 가중치를 읽을 수 있다. pathway node에 큰 가중치가 걸렸다는 것은 그 pathway에 대한 진술이지 412번 뉴런에 대한 진술이 아니다.

두 번째 경로는 기존 지식 그래프에 환자를 붙이는 것이고, 논문에는 그 방식이 세 가지 나온다.

1. **기본 그래프를 수정** — 환자마다 node를 추가하고 연결한다.
2. **환자 subgraph를 추출** — 기본 그래프에서 해당 영역을 떼어낸다.
3. **환자별 개인화 그래프** — 기본 그래프와 독립적으로 처리한다.

무엇이 공유되느냐가 다르다. (1)에서는 환자들이 서로의 표현에 영향을 주고, (3)에서는 줄 수 없다. 어느 쪽을 원하는지는 비슷한 환자가 서로에게 정보를 줘야 하는가에 달려 있고, 프라이버시 제약이 무엇을 허용하는가에도 달려 있다.

세 번째 경로는 사전학습 뒤의 파인튜닝이다. 라벨 없는 큰 데이터로 사전학습한 모델을 특정 과제의 작은 라벨 데이터로 파인튜닝한다. 그래프에서는 TxGNN이 지식 그래프에서 link prediction으로 사전학습한 뒤 적응증과 금기 예측으로 파인튜닝하고, SHEPHERD는 희귀질환 지식 그래프에서 사전학습한 뒤 모의 희귀질환 환자 데이터로 파인튜닝한다.

## 모달리티를 어디서 합칠 것인가

환자는 이미지·기록·검사 수치로 한꺼번에 들어오니 모달리티를 어디선가는 합쳐야 하고, 어디서 합치느냐가 모델이 무엇을 배울 수 있는지를 결정한다. 논문은 세 선택지를 든다.

| | 어디서 | 대가 |
| --- | --- | --- |
| Early | 모델 이전에 입력을 합친다 | 공통 특징 공간 위에 모델 하나를 쓴다. 모달리티마다 맞춘 encoder가 없다는 것이 한계다 |
| Intermediate | 모달리티별 encoder를 모델 안에서 합친다 | 모달리티를 출력 뒤가 아니라 graph convolution 도중에 합친다. 모달리티끼리 어떻게 의존하는지에 대한 prior 지식을 설계에 넣을 여지가 가장 크다 |
| Late | 모달리티별 모델의 출력을 합친다 | 출력 수준에서 합친다. 단계적으로 진행해서 합치기 전에 모달리티별 학습을 충분히 할 수 있다 |

논문은 어느 하나를 최선으로 꼽지 않는다. <mark>통합 방법은 데이터의 특성과 임상 사용 사례에 맞춰 개발해야 한다는 것이 결론이다.</mark>

## 설명 가능성: 논문이 갈라놓은 두 가지 설명

아무도 근거를 댈 수 없는 임상 예측은 실제로 쓰이지 않으니, 설명은 덧붙이는 게 아니라 결과물의 일부다. 이 논문은 그 한 단어가 서로 다른 두 일을 가리킨다고 짚는다.

<figure>
<img src="/assets/fig/graphai-f4.jpg" alt="수학적 설명 가능성과 사용자 중심 설명 가능성, 그리고 각각이 향하는 이해관계자" width="1050" height="459">
<figcaption><b>Figure 4.</b> 둘 다 "설명"이라 불리지만 서로 다른 것. 모델이 무엇을 했는지에 대한 <b>수학적</b> 설명과, 그 결과로 행동해야 하는 사람을 향한 <b>사용자 중심</b> 설명. 이해관계자가 다르고, 무엇이 좋은 답인지도 다르다.
<br><span class="credit">Johnson et al., <a href="https://doi.org/10.1146/annurev-biodatasci-110723-024625"><i>Annu. Rev. Biomed. Data Sci.</i> <b>7</b>, 345&ndash;368 (2024)</a> &#183; 논문 그림, Figure 4</span></figcaption>
</figure>

어떤 기여도 (attribution) 점수를 최대화하는 subgraph는 수학적 질문에 답한 것이다. 임상의가 그것으로 행동할 수 있는가는 다른 질문이고 성공 기준도 다르다. 이 논문은 설명을 한 가지로 뭉뚱그리지 않고 둘을 따로 적는다. 두 번째의 기준도 분명히 적는다. 설명이 임상의의 신뢰를 얻으려면 임상 맥락과 기존 의학 문헌에 들어맞아야 한다.

## 저자가 밝힌 한계

review 논문이라 자체 실험은 없다. 마지막 절 "Challenges and Future Directions"는 이 분야의 미해결 문제 다섯 개를 꼽는다.

- **데이터 조화와 빠진 모달리티** — 측정이 환자마다 고르게 이뤄지지 않고, 임상 데이터의 결측은 상당 부분 무작위가 아니며 그 자체로 정보일 수 있다. 그래서 결측을 없는 셈 치지 말고 모델링해야 한다.
- **모달리티 붕괴** — 학습 과정에서 모델이 모달리티 일부에만 집중하고 나머지를 무시하는 것. 저자들은 이를 현재 활발히 연구되는 문제로 본다.
- **규모** — 생의학 그래프는 크고 고차원이다. GNN은 대부분 몇 층에 그치고, 층을 늘리면 over-smoothing이 생긴다.
- **공정성** — 데이터의 편향이 특징과 함께 네트워크를 따라 전파될 수 있다.
- **데이터셋 이동 (dataset shift)** — 의료 데이터는 정상성이 없는 환경에서 기록되므로, 배포한 모델은 감사와 시판 후 감시가 필요하다.

## 정리

- 임상 데이터는 표본마다 모양이 달라 격자를 거부한다. 그래프는 그 가정을 하지 않고, prior 지식을 적어 넣을 수 있다
- 모델 계열이 데이터 모양에 대응한다. MPNN · GAT · graph transformer · 시간 · hypergraph · subgraph
- **hypergraph**가 존재하는 이유는 임상 구조의 상당 부분이 쌍이 아니라 *n*항이기 때문이다
- 얕은 embedding은 내일 입원할 환자를 다루지 못하고, GNN은 다룬다
- 생물학은 구조 (P-NET, BINN)로 들어오거나, 환자를 지식 그래프에 붙이는 세 방식으로 들어온다. 셋은 환자끼리 무엇을 공유하는가가 다르다
- 융합은 early / intermediate / late이고, 논문은 선택을 데이터 특성과 임상 사용 사례에 맡긴다
- **수학적 설명과 사용자 중심 설명은 다른 것**이고, 이해관계자도 다르고 무엇이 좋은 답인지도 다르다
- 저자들은 미해결 과제 다섯 가지를 꼽는다. 빠진 모달리티, 모달리티 붕괴, 규모, 공정성, 데이터셋 이동

## 참고

- Johnson, Li, Noori, Queen & Zitnik, [Graph artificial intelligence in medicine](https://doi.org/10.1146/annurev-biodatasci-110723-024625), *Annu. Rev. Biomed. Data Sci.* **7** (2024) — 여기서 리뷰한 논문
- Elmarakeby et al., [Biologically informed deep neural network for prostate cancer discovery](https://doi.org/10.1038/s41586-021-03922-4), *Nature* (2021) — P-NET
- Chandak, Huang & Zitnik, [Building a knowledge graph to enable precision medicine](https://doi.org/10.1038/s41597-023-01960-3), *Sci. Data* (2023) — PrimeKG
