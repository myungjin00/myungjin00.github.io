---
title: "POA: 갈라져도 되는 다중 서열 정렬"
date: 2026-12-17
description: "progressive alignment가 묶음을 profile로 줄일 때 잃는 것 · 정렬의 내용은 두 가지, 어떤 글자가 정렬됐고 어떤 순서인가 · 그것만 그래프로 저장하기 · 선행 노드가 여럿인 Needleman-Wunsch · 편집 연산자로서의 homologous recombination · 다중 도메인 단백질 넷과 사람 EST"
category: review
updated: 2026-12
lang: ko
topic: Bioinformatics
subtopic: Sequencing
venue: Bioinformatics
venueYear: 2002
group: poa
tags: [review, multiple sequence alignment, partial order graph, dynamic programming]
---

> Lee, Christopher, et al. "Multiple sequence alignment using partial order graphs." *Bioinformatics*, vol. 18, no. 3, 2002, pp. 452–464, [doi.org/10.1093/bioinformatics/18.3.452](https://doi.org/10.1093/bioinformatics/18.3.452).

**시리즈** · [#1 Bowtie (정렬)](../bowtie-ko/) · [#2 EULER (조립)](../euler-assembly-ko/) · #3 POA (다중 정렬)

논문이 다루는 문제는 서로 관련된 서열 여럿을 한꺼번에 줄 세우는 [다중 서열 정렬](../sequence-to-protein-ko/) (MSA)이고, 정렬을 표가 아니라 그래프로 저장하자고 제안한다.

## profile이 잊는 것

두 서열을 동적 계획법으로 최적 정렬하는 데 $O(L^2)$ 시간이 들고, $N$개면 $O(L^N)$이라 현실적으로 계산할 수 없다. 그래서 실용적인 방법은 거의 다 **progressive**다. Feng과 Doolittle, 그리고 CLUSTAL을 따라 모든 쌍을 정렬하고, guide tree를 만들고, 트리를 따라 묶음을 합친다. 두 묶음을 쌍별 동적 계획법으로 합치려면 각 묶음을 먼저 1차원 **profile**로 줄인다. 열마다 잔기와 gap이 나타나는 빈도다.

논문은 이 축소가 정보를 잃는다고 주장한다. 서로 다른 여러 정렬이 같은 profile을 내고, profile은 어떤 글자가 어느 서열에서 왔는지 모른다. 논문이 가장 문제 삼는 곳은 gap이다.

- 한 서열에만 있는 삽입이 열이 되고, 나머지 모든 서열이 그 열에 대해 gap 벌점을 받는다. 다중 도메인 단백질에서는 잔기 수백 개짜리 gap이 될 수 있다.
- 두 서열의 앞 다섯 잔기가 서로 전혀 정렬되지 않아도, 표는 한 블록을 다른 블록 앞에 놓아야 한다. 두 번째 블록과 맞는 새 서열은 첫 블록 때문에 잔기 다섯 개짜리 gap 벌점을 받는다. 블록 순서를 바꾸면 벌점이 사라진다. 이 열 개의 열을 놓는 동등한 순서가 252가지이고, 점수는 저마다 다르다.

## 정렬이 실제로 담고 있는 것

논문은 MSA의 진짜 내용이 무엇이냐고 묻고 이렇게 답한다. 두 가지다. 어느 위치들이 서로 정렬되었는가, 그리고 각 서열 안에서 위치들의 순서. 정렬되지 않은 블록을 어느 쪽에 먼저 적느냐 같은 나머지는 행과 열로 그리면서 생긴 부산물이다.

<figure>
<img src="/assets/fig/poa-graph.svg" alt="단백질 서열 두 개를 먼저 gap이 있는 두 줄짜리 정렬 표로, 다음에는 글자 노드의 그래프로 보여 준다. 공유하는 글자는 합쳐지고, 한 서열에만 있는 글자는 위나 아래에 놓이며, 정렬됐지만 다른 글자는 점선으로 이어진다" loading="lazy" />
<figcaption><b>같은 정렬, 두 가지 표현.</b> (a) 평범한 표로 적은 단백질 서열 두 개. (b) 같은 정렬을 partial order graph로. 정렬된 같은 글자는 노드 하나로 합쳐지고(초록), 한 서열에만 있는 글자는 제 가지에 남으며, 정렬됐지만 다른 글자(I/L, V/I)는 따로 두되 정렬됐다고 표시한다. PQK 맞은편 seq 2의 gap은 R에서 N으로 가는 edge 하나일 뿐이다. 논문 Figure 1의 예제를 이 글을 위해 다시 그렸다.</figcaption>
</figure>

<mark class="blue">partial order MSA (PO-MSA)는 그 두 사실만 저장한다. 글자가 노드이고, 각 서열이 이웃한 글자 사이에 방향 있는 edge를 더하고, 정렬된 같은 글자는 노드 하나로 합치며, 그 밖에는 아무것도 기록하지 않는다.</mark> 각 노드는 거기 합쳐진 글자의 서열 ID와 위치를 들고 있어서, 어느 서열이든 그래프 위에서 따라갈 수 있다.

결과는 방향 비순환 그래프 (DAG)이고, 다른 가지의 노드끼리 (예를 들어 I와 L)는 서로 순서가 없으니 *부분* 순서다. 보통의 MSA와 일대일로 대응하므로 잃는 것도, 임의로 더해지는 선택도 없다. 비슷한 서열들이라면 크기도 작다. consensus 노드 한 줄에 작은 우회로 몇 개.

## 선행 노드가 여럿인 Needleman-Wunsch

새 서열을 그래프에 정렬하는 건 평범한 동적 계획법에서 한 군데만 바꾼 것이다. 두 서열 행렬에서 (글자 *n*, 글자 *m*) 칸은 바로 앞 글자를 돌아본다. 그래프에서는 노드 *n*의 선행 노드 *p*가 여럿일 수 있고, 점화식은 그 전부 중 최선을 고른다.

$$
S(n, m) = \max \begin{cases} \max_{p \to n} \; S(p, m-1) + s(n, m) & \text{align node } n \text{ with letter } m \\ \max_{p \to n} \; S(p, m) + g & \text{node } n \text{ left unaligned} \\ S(n, m-1) + g & \text{letter } m \text{ left unaligned} \end{cases}
$$

$s$는 치환 점수, $g$는 gap 벌점이다. 노드를 위상 순서로 처리하므로 선행 노드는 필요해지기 전에 모두 계산이 끝나 있다. 선행 노드가 $n_p$개면 가능한 이동이 셋이 아니라 $2n_p + 1$개이고, 길이 $M$인 서열을 노드 $N$개짜리 그래프에 정렬하는 시간은 $O((2\bar{n}_p + 1)NM)$이다. 평균 선행 노드 수 $\bar{n}_p$에 선형이다. 논문은 국소 (Smith-Waterman) 형태를 썼고, 원리상 흔히 쓰는 다른 변형 (global, overlap, repeat)도 쓸 수 있다고 적는다.

traceback 뒤에 새 서열을 합친다.

1. 정렬됐고 같은 글자: 그 노드와 합친다.
2. 정렬됐지만 다른 글자이고, 그 노드가 같은 글자의 노드와 이미 정렬되어 있다: 그 노드와 합친다.
3. 그 밖에 정렬됐지만 다른 글자: 노드를 새로 만들고 둘을 정렬됐다고 표시한다.
4. 정렬되지 않은 글자: 새 노드를 더한다.

MSA는 주어진 순서대로 서열마다 이걸 반복해 만든다.

## 합쳐진 노드를 지나는 recombination

그래프에는 어느 입력 서열도 지나지 않은 경로가 있다. seq 1과 seq 2는 K M, V R, N E T를 공유하므로, 한 서열을 따라가다 합쳐진 노드에서 건너가 다른 서열로 이어갈 수 있다.

<figure>
<img src="/assets/fig/poa-recombination.svg" alt="같은 partial order graph 위에 새 서열 PKMIVRNETIM의 경로가 강조되어 있다. seq 1을 따라 P K M I V R을 지나고, seq 2의 R에서 N으로 바로 가는 edge를 탄 뒤, seq 2의 I M으로 끝난다" loading="lazy" />
<figcaption><b>어느 입력 서열도 지나지 않은 경로.</b> 새 서열 <code>PKMIVRNETIM</code>은 R까지 seq 1을 따라가고, seq 2의 R→N edge를 쓰고, seq 2의 I M으로 끝난다. 정렬은 합쳐진 노드에서 서열을 갈아타며 이 서열을 완전 일치로 채점한다. 이 글을 위해 그렸다.</figcaption>
</figure>

<mark>논문은 이걸 기능으로 보고 새 편집 연산자 **homologous recombination**이라 이름 붙인다. 서열의 한 부분은 한 구성원에, 다음 부분은 다른 구성원에 정렬되고, 갈아타기는 둘이 정렬되어 있고 글자가 같은 곳에서만 일어난다.</mark> 조합을 하나씩 세면 가지 수 $b$에 대해 $2^b$로 늘어나지만, 그래프는 정렬 한 번의 비용으로 전부를 고려한다.

## 무엇에 돌려 봤나

**다중 도메인 단백질 넷.** ABL1과 CRKL을 먼저 정렬하고 GRB2와 MATK를 붙였다. 치환 행렬은 BLOSUM80을 썼다. 그래프가 도메인 배치를 되찾는다. 넷이 공유하는 SH2 도메인에서 모두 만나고, 그 왼쪽에서 MATK, ABL1, GRB2가 40–50 잔기쯤의 SH3를 공유하며, MATK와 ABL1은 약 235 잔기의 kinase 도메인을 함께 이어가고, GRB2와 CRKL은 60 잔기짜리 SH3를 또 하나 공유한다. GRB2는 SH2 앞에서는 MATK·ABL1 편, 뒤에서는 CRKL 편이라, SH2에서 recombination을 해야만 셋 모두와 정렬된다.

**사람 EST.** 2001년 2월 기준 UniGene의 EST (expressed sequence tag) 클러스터 전체다. 클러스터 89,341개, 서열 2,357,605개, 약 10.5억 염기. 단일 정렬로 가장 큰 것이 서열 4,704개였고, 서열 5,000개쯤에 Pentium II에서 대략 4시간이 걸렸다. HLA-DMB 유전자 하나에서는 그래프의 가장 무거운 경로들이 alternative splicing으로 생긴 mRNA 형태 넷이었다. EST는 90% 넘게 같으므로 평균 가지 수가 1을 조금 넘는 데 머물고, 비용은 서열 수에 거의 선형이다.

## 저자가 밝힌 한계

논문의 Future work는 단순한 POA 알고리즘에 "여러 결함"이 있다며 두 가지를 꼽고, Discussion은 최악의 경우 비용을 적는다.

- **순서 의존성.** 서열을 주어진 순서대로 더하며, 순서 효과에서 자유롭지 않다. 저자들은 큰 PO-MSA에서, 특히 정렬 점수가 애매한 구간에서 순서에 따른 차이를 관찰했다. 해법으로 CLUSTAL식 guide tree 버전을 제안하는데, 이는 PO-MSA 두 개를 서로 정렬해야 하며 다른 논문에서 다루겠다고 한다.
- **쌍별 치환 행렬.** POA는 profile 점수 통계가 아니라 쌍별 치환 행렬을 쓰며, 변이가 큰 서열을 많이 정렬할 때 문제가 된다. recombination 때문에 정렬이 위치마다 점수가 가장 좋은 잔기를 고르므로 무작위 서열의 점수가 0 근처에 머물지 않고, 상동이 아닌 구간까지 정렬될 수 있다. 제안한 해법은 뒤섞은 서열의 점수가 0이 되도록 통계적 유의성에 맞춰 점수를 조정하는 것이다.
- **최악의 비용.** 서열 사이에 상동성이 전혀 없으면 그래프가 전체 글자 수만큼 커지고 시간이 길이 $L$인 서열 $N$개에 대해 $O(N^2L^2)$가 되어 CLUSTAL과 같다.

## 정리

- progressive MSA는 각 묶음을 **profile**로 줄이는데, profile은 글자가 어느 서열 것인지 기록하지 않고 gap 점수 매기기를 어렵게 만든다
- 정렬은 두 사실뿐이다. 어떤 글자가 정렬됐고 순서가 어떤가. **partial order graph**는 정확히 그것만 저장한다
- 서열을 그래프에 정렬하는 건 선행 노드에 대한 max가 붙은 Needleman-Wunsch다. 칸마다 이동 $2n_p + 1$개, 가지 수에 선형
- 합쳐진 노드를 지나는 경로가 **homologous recombination**을 추가 비용 없이 편집 연산자로 준다
- SH2 도메인 단백질 넷과 사람 EST·mRNA 서열 236만 개로 시연했다
- 저자들은 순서 의존성과 쌍별 치환 점수를 결함으로 꼽고, guide tree 버전과 유의성에 맞춘 점수를 후속 과제로 둔다

## 참고

- Lee, Grasso & Sharlow, [Multiple sequence alignment using partial order graphs](https://doi.org/10.1093/bioinformatics/18.3.452), *Bioinformatics* **18**(3), 452–464 (2002) — 여기서 리뷰한 논문
- Thompson, Higgins & Gibson, [CLUSTAL W: improving the sensitivity of progressive multiple sequence alignment through sequence weighting, position-specific gap penalties and weight matrix choice](https://doi.org/10.1093/nar/22.22.4673), *Nucleic Acids Res.* (1994)
