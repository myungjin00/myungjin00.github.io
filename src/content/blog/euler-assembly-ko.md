---
title: "EULER: 모든 edge를 한 번씩 지나는 경로로 바꾼 유전체 조립"
date: 2026-12-17
description: "overlap graph는 조립을 Hamiltonian path 문제로 만든다 · read를 l-tuple로 자르면 Eulerian path 문제가 된다 · repeat가 edge 하나가 된다 · 조립 전에 오류부터 고치며, 이 과정이 일관된 오류를 만들 수 있다 · N. meningitidis 프로젝트에서 본 read-path, Eulerian superpath, mate-pair"
category: review
updated: 2026-12
lang: ko
topic: Bioinformatics
subtopic: Sequencing
venue: PNAS
venueYear: 2001
group: euler-assembly
tags: [review, genome assembly, de Bruijn graph, Eulerian path]
---

> Pevzner, Pavel A., et al. "An Eulerian path approach to DNA fragment assembly." *Proceedings of the National Academy of Sciences*, vol. 98, no. 17, 2001, pp. 9748–9753, [doi.org/10.1073/pnas.171285098](https://doi.org/10.1073/pnas.171285098).

**시리즈** · [#1 Bowtie (정렬)](../bowtie-ko/) · #2 EULER (조립) · [#3 POA (다중 정렬)](../poa-ko/)

[Bowtie](../bowtie-ko/)는 reference가 있다고 보고 각 read가 어디에 속하는지 묻는다. 조립에는 reference가 없다. 가진 건 read뿐이고, read끼리 어떻게 겹치는지를 보고 유전체를 재구성해야 한다. 논문은 조립을 퍼즐에 비유하고, Idury와 Waterman을 따라 조각을 더 잘게 자른다.

## overlap, layout, consensus — 그리고 repeat

20년 동안 조립기는 한 가지 방법을 따랐다. read 사이의 겹침을 계산하고 (overlap), 배치하고 (layout), 각 염기를 투표로 정한다 (consensus). 논문은 주된 어려움을 layout 단계에서 찾는다. **overlap graph**에서는 read 하나가 vertex 하나이고 겹치는 read끼리 잇는다. 그러면 유전체는 모든 vertex를 정확히 한 번씩 지나는 경로, 즉 Hamiltonian path이고, 이 문제는 NP-complete다.

현실에서 그 경로를 모호하게 만드는 건 repeat다. repeat 안쪽에서 나온 read는 모든 사본의 read와 겹치고, 조립기는 그게 어느 사본인지 추측해야 한다. 논문의 Table 1이 세 세균 프로젝트에서 그 대가를 보여 준다. *Neisseria meningitidis* (NM)에서 PHRAP, CAP3, TIGR assembler가 잘못 조립된 contig를 각각 17, 14, 9개 만들었다. 같은 유전체의 오류 없는 read를 줘도 5, 4, 2개였다. 시퀀싱 오류로는 설명되지 않는 잘못된 조립이다.

## 조각을 더 잘게 자르기

아이디어는 hybridization 시퀀싱에서 왔다. Pevzner는 앞서 이 분야에서 짧은 probe로 서열을 재구성하는 문제를 Eulerian path 문제로 바꿔 놓았다. 이어서 Idury와 Waterman은 길이 *n*인 read를 겹치는 *n − l + 1*개의 **l-tuple**로 다뤘다 (지금 말로는 k-mer). 이것으로 만드는 그래프가 **de Bruijn graph**다.

- 모든 (*l* − 1)-tuple마다 vertex 하나
- 모든 *l*-tuple마다 edge 하나. 앞 *l* − 1 글자에서 뒤 *l* − 1 글자로

*l* = 3인 read 하나:

```
read      A C G T T C G A
3-tuples  ACG  CGT  GTT  TTC  TCG  CGA
edges     AC→CG  CG→GT  GT→TT  TT→TC  TC→CG  CG→GA
```

`CG`로 들어오는 edge가 둘 (`AC`와 `TC`)이라 그래프에 `CG → GT → TT → TC → CG` 고리가 생긴다. read는 모든 edge를 정확히 한 번씩 쓰는 유일한 경로, 곧 **Eulerian path**이고, Hamiltonian path와 달리 선형 시간에 찾을 수 있다.

논문의 더 큰 예제가 이게 repeat에 어떤 일을 하는지 보여 준다. 유전체가 A R B R C R D이고 R이 세 번 반복된다고 하자.

<figure>
<img src="/assets/fig/euler-repeat-graph.svg" alt="A R B R C R D 구간으로 그린 유전체. 그 아래 그래프에서 R의 세 사본이 중복도 3인 굵은 edge 하나로 합쳐지고, B와 C는 그 시작점으로 돌아가는 고리, A와 D는 들어오고 나가는 edge다" loading="lazy" />
<figcaption><b>세 번 반복된 repeat가 edge 하나가 된다.</b> R의 사본은 모두 같은 <i>l</i>-tuple을 담고 있어서 하나의 경로로 합쳐진다. 여기서는 세 번 쓰이는 edge 하나로 그렸다. B와 C는 R의 끝에서 시작으로 돌아가는 고리가 된다. Eulerian path가 둘 있고, 이 그래프 안에는 어느 쪽이 유전체인지 말해 주는 정보가 없다. 논문 Figure 2를 따라 이 글을 위해 그렸다.</figcaption>
</figure>

<mark class="blue">overlap graph에서 repeat는 서로 다 겹치는 read들의 묶음이지만, de Bruijn graph에서는 edge 하나이고 모호함은 어느 입구 뒤에 어느 출구가 오느냐는 명시적 선택으로 줄어든다.</mark> 두 Eulerian path, ARBRCRD와 ARCRBRD는 이 데이터에 똑같이 잘 맞는다. 둘 중 하나를 고르려면 R을 가로지르는 정보가 필요하다.

## 두 개의 catch-22

논문은 장애물 둘을 짚는데, 둘 다 "X를 하려면 완성된 유전체가 있어야 한다"는 꼴이다.

**그래프 만들기.** repeat 사본들을 하나로 합치려면 그것들이 어디 있는지 알아야 할 것 같다. 그렇지 않다. 위의 정의는 read에 있는 *l*-tuple만 쓰고, 같은 *l*-tuple은 저절로 같은 edge가 된다.

**오류.** 염기 하나가 틀리면 가짜 *l*-tuple이 최대 *l*개 생기고, reverse complement 쪽에도 그만큼 생긴다. NM 데이터 — 2,184,406 bp 유전체를 9.7× coverage로 덮은 read 53,263개 — 에는 오류가 255,631개, read당 4.8개 있었다. *l* = 20에서 오류 없는 read라면 vertex 4,039,248개짜리 그래프가 되는데, 실제 read로는 9,474,411개였다. read의 오류를 고치려면 보통 유전체에 정렬해야 한다.

돌아가는 길은 유전체 없이 유전체의 *l*-tuple 집합을 근사하는 것이다. *M*개보다 많은 read에서 보이는 *l*-tuple은 **solid**, *M*개 이하면 weak다. 그러면 Error Correction Problem은 이렇게 된다. read마다 염기를 최대 Δ개 바꿔서 서로 다른 *l*-tuple의 총수를 최소로 만들 것. 탐욕적 버전만으로도 오류의 86.5%가 사라지고, EULER의 전체 절차는 97.7%를 없애 read당 오류를 4.8개에서 0.11개로, 그래프를 vertex 4,081,857개로 되돌린다.

논문은 이게 때로는 **data corruption**이라고 직접 말한다. A가 맞는데 일부 read가 T라고 하면, 절차가 모든 read를 T로 바꿔 버릴 수 있다. 저자들은 이 단계에서는 그래도 괜찮다고 본다. 일관되게 틀린 염기는 최종 서열에서 한 자리의 차이이고 나중에 다수결로 고칠 수 있다. <mark>저자들의 설명으로는 중요한 건 A와 T의 경쟁을 없애는 것이다. 그 경쟁이 가짜 edge를 만들기 때문이다.</mark> NM에서는 그중 한 단계 (orphan elimination)가 오류 234,410개를 고치고 1,452개를 새로 만들었다.

## read를 되찾기: Eulerian superpath

read를 *l*-tuple로 자르면 어떤 tuple들이 같은 read에서 왔는지가 사라진다. EULER는 그걸 되살린다. 모든 read는 그래프 위의 경로, 곧 **read-path**이고, 과제는 Eulerian Superpath Problem이 된다. 모든 read-path를 부분 경로로 포함하는 Eulerian path를 찾을 것.

<figure>
<img src="/assets/fig/euler-superpath.svg" alt="왼쪽: 입구 둘과 출구 둘을 가진 repeat edge x와, 그 옆을 따라 각각 한 입구에서 x를 지나 한 출구로 가는 read-path 두 개. 오른쪽: detachment 뒤에 x가 edge 둘로 갈라지고 각 입구가 자기 출구로 이어진다" loading="lazy" />
<figcaption><b>repeat를 어떻게 지나갈지는 read가 정한다.</b> repeat edge <i>x</i>에 입구 둘, 출구 둘이 있다. <i>x</i>를 관통하는 read-path가 어느 입구가 어느 출구와 짝인지 보여 주므로, <i>x</i>를 쪼개 각 짝을 명시할 수 있다. 어떤 read도 가로지르지 않는 repeat는 <b>tangle</b>이고 짝은 열린 채 남는다. detachment 아이디어의 모식도. 이 글을 위해 그렸다.</figcaption>
</figure>

EULER는 해의 집합을 바꾸지 않는 **equivalent transformation**으로 그래프와 경로를 고쳐 써서 모든 read-path를 edge 하나로 만든다. 그러면 문제는 다시 평범한 Eulerian path가 된다.

- **x, y-detachment**는 연속한 edge *x*, *y*를 새 edge 하나로 바꾸고 read-path를 그쪽으로 돌린다. edge가 중복될 때는 *x*로 끝나는 read-path를 저마다 출구 하나에 배정할 수 있어야만 안전하다. 그런 edge가 *resolvable*이고, NM에서는 18,962개 중 18,026개가 그랬다
- **x-cut**은 어떤 read도 관통하지 않는 edge를 read-path 끝에서 떼어 낸다. tangle에 쓰는 수다

남은 tangle을 푸는 건 **mate pair** (double-barreled read)다. 한 클론의 양 끝에서 나온 read 두 개로, 둘 사이 거리를 대략 안다. EULER-DB는 두 read를 그래프에 매핑하고, 길이가 대략 맞는 경로가 정확히 하나 이어 주면 그 사이 서열을 채워 넣어 긴 "mate-read" 하나로 만든다. 5 kb 클론이면 500 bp read *N*개가 5,000 bp read 약 *N*/2개가 되는 셈이라는 게 논문의 설명이다. NM에서는 이걸로 contig가 149개에서 91개가 됐고, tangle 다섯 개가 남았으며 (가장 긴 것이 3,610 bp), scaffolding이 contig 91개를 scaffold 60개로 묶었다.

반면 Celera assembler는 repeat를 가리고 그 결과로 생긴 짧은 contig들을 나중에 mate pair로 순서 짓는다. EULER는 repeat를 그래프에 남겨 두고 쓴다.

## 저자가 밝힌 한계

- **오류 수정이 오류를 만들 수 있다.** 두 염기 중 하나를 고를 때 절차가 완벽하지 않다. A가 맞는데 일부 read에 T가 있으면 모든 read에 T를 배정할 수 있다. 저자들은 겹치는 read 사이에서 그 오류가 일관되기만 하면 이를 받아들인다 (Error Correction and Data Corruption).
- **풀리지 않는 edge가 남는다.** resolvable edge를 모두 detach한 뒤에도 풀리지 않는 edge가 있고, 이는 대개 tangle에 해당해 cut으로 다뤄야 한다. 경로 체계가 detachment로도 cut으로도 다룰 수 없는 경우에 대해서는 Eulerian Superpath Problem의 이론적 분석에 아직 빈틈이 있다.
- **insert보다 긴 repeat.** EULER-DB는 insert 길이보다 긴 완전 repeat를 빼면 대개 모든 repeat를 푼다. NM (insert 최대 1,800 bp)에서는 1,831–3,610 bp 길이의 tangle 다섯 개가 남았다.
- **finishing은 여전히 필요하다.** island를 늘리고 read coverage의 빈틈을 메우는 finishing은 피할 수 없는 단계로 남는다 (Conclusions).

## 정리

- overlap-layout-consensus는 조립을 **Hamiltonian path**로 만들고, repeat가 그 경로를 모호하게 한다. 기존 조립기는 오류 없는 read로도 잘못 조립했다
- read를 *l*-tuple로 자르면 **de Bruijn graph**가 되고, 조립은 Eulerian path, repeat는 edge 하나다
- 오류가 가짜 edge를 불리므로 EULER는 먼저 고친다. 모르는 유전체 대신 solid *l*-tuple을 쓰고, 오류의 97.7%를 없애는 대가로 때로 read들이 틀린 염기에 합의하게 만든다
- read-path가 자르면서 잃은 것을 되살린다. **Eulerian superpath**는 detachment와 cut으로 푼다
- mate pair는 긴 mate-read가 되어 insert 길이까지의 tangle을 푼다
- NM에서 EULER-DB는 contig를 149개에서 91개로 줄이고 tangle 다섯 개를 남기며, scaffolding이 이를 scaffold 60개로 묶는다

## 참고

- Pevzner, Tang & Waterman, [An Eulerian path approach to DNA fragment assembly](https://doi.org/10.1073/pnas.171285098), *PNAS* **98**(17), 9748–9753 (2001) — 여기서 리뷰한 논문
- Compeau, Pevzner & Tesler, [How to apply de Bruijn graphs to genome assembly](https://doi.org/10.1038/nbt.2023), *Nat. Biotechnol.* (2011) — 같은 아이디어의 짧은 입문
