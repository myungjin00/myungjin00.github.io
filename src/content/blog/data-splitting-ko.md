---
title: "분자 데이터를 나누는 다섯 가지 방법, 그리고 각각이 가정하는 것"
date: 2026-10-19
description: "random·temporal·metadata·scaffold·표현 기반 split을 train–test 유사성에 대해 각각 어떤 가정을 품고 있는지로 정리하고, 논문이 갈래마다 짚는 실패 지점을 함께 본다."
category: review
updated: 2026-12
lang: ko
topic: Cheminformatics
subtopic: Evaluation
venue: npj Drug Discovery
venueYear: 2026
group: data-splitting
tags: [review, evaluation, scaffold split, benchmark]
---

> Truong, Cao-Minh, et al. "Small-molecule data splitting for machine learning in drug design." *npj Drug Discovery*, vol. 3, 2026, article 61, [doi.org/10.1038/s44386-026-00105-x](https://doi.org/10.1038/s44386-026-00105-x).

## split이 왜 중요한가

<mark class="blue">split이 그 점수가 답하는 질문을 정한다.</mark> train / validation / test는 역할이 하나씩이다. 적합·선택·추정. 그런데 0.85가 "본 것의 유사체에서 작동한다"인지 "새 화학에서 작동한다"인지를 정하는 건 학습 분자와 테스트 분자의 관계다.

<figure>
<img src="/assets/fig/split-comparison.svg" alt="세 데이터셋에서 random split과 scaffold split의 테스트 RMSE" loading="lazy" />
<figcaption><b>선택이 겉치레가 아닌 이유.</b> ECFP4 (extended-connectivity fingerprint) + 랜덤 포레스트, 3 seed. 이 논문에서 가져온 게 아니라 <a href="../mpp-ko/">물성 예측 글</a>을 위해 돌린 결과다. random split에서 scaffold split으로 바꾸면 테스트 RMSE가 Lipophilicity 20%, ESOL 46%, FreeSolv 125% 늘어난다.</figcaption>
</figure>

## split 다섯 갈래

| 갈래 | 원리 | 쓸 곳 | 조용히 실패하는 지점 |
| --- | --- | --- | --- |
| random | 섞어서 나눈다. 필요하면 클래스 비율만 맞춤 | sanity check, 표현 비교, 튜닝 | 유사도 통제가 전혀 없다. 유사체가 양쪽에 함께 들어간다 |
| temporal | 측정 날짜순으로 정렬해 과거 데이터로 학습 | 실제 과제의 후향적 평가 | 시간 순서 ≠ 구조적 분리 |
| metadata | 과제·assay·실험실·특허·출처로 묶는다 | 실험 맥락 간 전이 평가 | 출처가 달라도 같은 분자가 들어 있다 |
| scaffold | 코어로 묶고 그 그룹을 통째로 유지 | 구조 계열별 평가, 해석 가능 | 정의가 그룹을 만든다. 다른 scaffold도 여전히 매우 비슷할 수 있다 |
| 표현 기반 | 표현 공간의 유사도·거리로 나눔 | 두 집합이 얼마나 비슷할지 직접 통제 | 표현·지표·배분 규칙에 의존 |

논문은 갈래마다 같은 항목 — 원리, 장점과 쓸 곳, 한계, 주의할 점 — 으로 다룬다. 그래서 같은 기준으로 견줄 수 있다.

## 논문이 짚은 관찰

**시간 순서로 나눠도 전향적 검증이 되지 않는다.** 과거 데이터를 떼어 두는 것으로는 미래의 표본 추출 자체가 모델과 연구팀의 선택에 이끌렸다는 사실을 담을 수 없다. 그리고 데이터베이스의 날짜는 등재일이지 실험일도 출판일도 아니다. <mark>time split은 전향적 평가를 근사하지만, 논문은 이것이 진정한 전향적 검증은 아니라고 적는다.</mark>

**출처가 다르다고 분자가 다른 게 아니다.** assay·특허·출처 데이터셋으로 나누면 분리된 것처럼 들리는데, 같은 화합물이 서로 다른 문자열로 여러 출처에 들어 있을 수 있다. 논문은 중복 제거에 정확한 SMILES (simplified molecular-input line-entry system) 일치만으로는 부족하다고 적는다. 먼저 구조를 표준화하고 동일성을 확인해야 한다.

**scaffold 그룹은 크기가 고르지 않고, 코어를 공유한다고 해서 역가까지 공유하는 것은 아니다.** 큰 scaffold 몇 개가 지배하고 나머지 대부분은 구성원이 하나뿐인 그룹 (singleton)이라, scaffold split은 불균형 split이기도 하다. 그리고 한 scaffold 안에서 [activity cliff](../activity-cliff-ko/)가 생긴다. 같은 코어인데 활성은 자릿수가 다르다. scaffold 분리는 구조에 대한 주장이지 활성에 대한 주장이 아니다.

**scaffold 라벨이 다르다고 구조적 분리가 보장되지는 않는다.** Bemis–Murcko scaffold는 곁사슬을 떼고 고리계와 그 사이를 잇는 linker만 남긴 것이다. 서로 다른 두 scaffold가 여전히 매우 비슷해도 두 그룹으로 나뉘므로, split이 실제로 이루지 못한 분리를 보고할 수 있다.

**표현 기반 split은 배분을 별도 결정으로 만든다.** 군집화가 한 선택이고 그 군집을 어떻게 배분할지가 또 한 선택인데, 두 번째가 질문을 바꾼다.

| | 하는 일 | 만들어지는 상황 |
| --- | --- | --- |
| cluster-stratified | 모든 군집에서 양쪽으로 뽑는다 | 커버리지 유지. 보간 (interpolative) |
| cluster-shuffle | 군집을 통째로 한쪽에 | 구조적 분리. 외삽 (extrapolative) |

이름 붙은 방법들: Kennard–Stone (커버리지를 위해 학습 화합물을 고르므로 남은 test set이 보간적이 되고 따라서 낙관적), OptiSim (다양성과 대표성의 균형), 그리고 AVE (asymmetric validation embedding). AVE는 활성 화합물 (actives)과 decoy (비활성으로 가정한 화합물) 사이의 분할 간 최근접 이웃 거리 차이를 명시적으로 최소화하고, LIT-PCBA 벤치마크도 이 방법으로 만들어졌다.

## 마지막 권고

마지막 절을 간추리면 다음과 같다.

- **split을 의도한 용도에 맞춘다.** 리드 최적화에는 가까운 화합물이 적절하고, scaffold hopping에는 진짜 구조적 분리가 필요하다.
- **train–test 유사도가 높다는 것만으로 데이터 누수는 아니다.** 서로 다른 문제이고, 뭉뚱그리면 과잉 교정으로 간다.
- **분할 배정은 변동한다.** 배정 절차를 통제하면 재현성이 좋아질 수 있다.
- **분할 간 유사도를 확인한다.** split이 유사도를 통제하지 않는 경우, 평가가 실제로 얼마나 어려운지 보는 sanity check가 된다.
- **여러 유사도 수준에 걸쳐 평가한다.** SPECTRA 프로토콜로, 유사도 수준을 몇 개 고정해 각각 학습·평가하고 점 하나가 아니라 곡선 전체를 보고한다. 계산 비용은 늘어날 수 있다.
- **어떤 split 하나도 모델을 온전히 특징짓지 못한다.**

## 저자가 밝힌 한계

- **분할 배정에는 여전히 무작위성이 남는다.** 군집화를 거친 뒤에도 군집을 train과 test에 배정하는 일이 부분적으로 무작위일 수 있어, 분할 구성과 그에 따른 모델 성능이 달라진다. 저자들은 greedy나 제약 최적화 방식의 배정을 앞으로의 방향으로 제시하면서, 추가로 드는 계산 시간과 비용을 따져야 한다고 덧붙인다.

## 정리

- split이 그 점수가 답하는 질문을 정하므로, 의도한 용도에 맞춰야 한다
- 다섯 갈래: random · temporal · metadata · scaffold · 표현 기반
- 시간 순서로 나눠도 전향적 검증이 되지 않고, 데이터베이스 날짜는 실험 날짜가 아니다
- 출처가 달라도 분자는 겹친다. 정확한 SMILES 일치만으로는 중복 제거가 안 된다
- scaffold 그룹은 고르지 않고 정의에 의존하며, 코어 공유가 활성 공유를 뜻하지 않는다
- 표현 기반 split은 군집화와 배분을 분리한다. cluster-stratified는 보간, cluster-shuffle은 외삽
- 유사도가 높다고 자동으로 누수는 아니며, 어떤 split 하나도 모델을 온전히 특징짓지 못한다

## 참고

- Truong et al., [Small-molecule data splitting for machine learning in drug design](https://doi.org/10.1038/s44386-026-00105-x), *npj Drug Discov.* **3**, 61 (2026) — 여기서 리뷰한 논문 ([ChemRxiv preprint](https://doi.org/10.26434/chemrxiv.15009691/v1))
- Sheridan, [Time-split cross-validation as a method for estimating the goodness of prospective prediction](https://doi.org/10.1021/ci400084k), *J. Chem. Inf. Model.* (2013)
- Wallach & Heifets, [Most ligand-based classification benchmarks reward memorization rather than generalization](https://doi.org/10.1021/acs.jcim.7b00403), *J. Chem. Inf. Model.* (2018) — AVE
