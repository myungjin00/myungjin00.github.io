---
title: "Bowtie: 사전순으로 정렬한 유전체를 거꾸로 걸으며 read 찾기"
date: 2026-12-17
description: "해시 기반 aligner가 사람 재시퀀싱 규모를 감당하지 못한 이유 · 일곱 글자 유전체로 보는 Burrows-Wheeler 변환과 LF mapping · 한 글자씩 하는 정확 검색 · mismatch를 위한 품질 고려 백트래킹과 double indexing · SOAP, Maq와의 벤치마크, 그리고 저자가 밝힌 한계"
category: review
updated: 2026-12
lang: ko
topic: Bioinformatics
subtopic: Sequencing
venue: Genome Biology
venueYear: 2009
group: bowtie
tags: [review, alignment, Burrows-Wheeler, FM index, short reads]
---

> Langmead, Ben, et al. "Ultrafast and memory-efficient alignment of short DNA sequences to the human genome." *Genome Biology*, vol. 10, no. 3, 2009, article R25, [doi.org/10.1186/gb-2009-10-3-r25](https://doi.org/10.1186/gb-2009-10-3-r25).
> [소프트웨어](https://bowtie-bio.sourceforge.net/)

**시리즈** · #1 Bowtie (정렬) · [#2 EULER (조립)](../euler-assembly-ko/) · [#3 POA (다중 정렬)](../poa-ko/)

논문이 다루는 문제는 짧은 read 정렬이다. [짧은 read](../sequencing-ko/) 수백만 개가 각각 유전체 어디에서 왔는가.

## 2009년의 문제

공개 데이터베이스의 read는 흔히 30–50 bp였고, 사람 재시퀀싱 연구 하나가 1,000억 염기 넘게 정렬해야 했다. 당시 빠른 aligner들 — Maq, SOAP, RMAP, ZOOM, SHRiMP — 은 read나 reference에서 짧은 올리고머의 해시 테이블을 만들었다. 논문이 자기 벤치마크로 외삽한 값으로는, 그런 연구 하나에 Maq는 5 CPU-개월 넘게, SOAP는 3 CPU-년 넘게 걸리고, SOAP는 메모리도 13.6 GB 정도가 필요했다.

Bowtie는 유전체를 한 번만, 검색할 수 있으면서 압축된 형태로 인덱싱한다. 사람 유전체 인덱스가 디스크에서 2.2 GB, 메모리에서 약 1.3 GB다.

## 일곱 글자로 보는 Burrows-Wheeler 변환

모든 글자보다 앞에 정렬되는 `$`를 끝에 붙이고, 텍스트의 모든 회전을 적고, 회전들을 정렬하고, 마지막 열만 남긴다. 논문의 작은 예제 유전체 `acaacg`로 하면 이렇다.

<figure>
<img src="/assets/fig/bowtie-bwt.svg" alt="끝 표시를 붙인 acaacg의 정렬된 회전 행렬. 첫 열과 마지막 열이 칠해져 있고 마지막 열의 a가 첫 열의 대응하는 a로 화살표로 이어진다. 옆에는 행렬 세 장이 c, ac, aac로 시작하는 행 범위가 한 행으로 줄어드는 과정을 보여 준다" loading="lazy" />
<figcaption><b>논문의 예제로 본 인덱스와 검색.</b> (a) <code>acaacg$</code>의 정렬된 회전. 마지막 열 <b>L</b>이 변환 결과 <code>gc$aaac</code>다. 화살표: L의 <i>i</i>번째 <code>a</code>는 F의 <i>i</i>번째 <code>a</code>와 텍스트의 같은 글자다. (b) <code>aac</code>를 마지막 글자부터 검색한다. 상자 친 행이 <code>c</code>, <code>ac</code>, <code>aac</code>로 시작하는 행이고, 한 행이 남았으니 질의는 한 번 나타난다. 이 글을 위해 그렸다.</figcaption>
</figure>

행렬은 저장하지 않는다. 마지막 열 하나로 충분한 건 논문이 **last-first (LF) mapping**이라 부르는 성질 때문이다. L에서 어떤 글자의 *i*번째 출현은 F에서 그 글자의 *i*번째 출현과 텍스트의 같은 글자다.

이유는 이렇다. `a`로 끝나는 행들과 `a`로 시작하는 행들은 한 칸씩 밀린 같은 회전이고, 두 묶음 모두 그 `a` 뒤에 오는 텍스트로 정렬되어 있으니 순서가 같다. 각 행의 마지막 글자는 유전체에서 그 행의 첫 글자 바로 앞 글자이므로, LF mapping을 따라가면 텍스트를 한 글자씩 거꾸로 걷게 된다. `$` 행에서 시작해 반복하면 `gc$aaac`에서 유전체 전체가 복원된다 (논문의 UNPERMUTE).

## 한 글자씩 하는 정확 검색

행이 정렬되어 있으니 어떤 문자열로 시작하는 행들은 하나의 연속된 블록을 이룬다. Bowtie가 출발점으로 삼은 Ferragina와 Manzini의 정확 일치 알고리즘은 질의의 접미사를 한 글자씩 늘려 가며 그 블록을 찾는다.

1. `c`: `c`로 시작하는 행들. 글자 수만 세면 나온다.
2. `ac`: 그중 L 글자가 `a`인 행이 `a` 뒤에 오는 `c`의 출현이다. LF mapping이 이들을 `ac`로 시작하는 새 블록으로 보낸다.
3. `aac`: 한 번 더 하면 한 행이 남는다. 유전체 위치 2다.

한 단계에 필요한 건 두 개의 개수다. L에서 블록 위쪽 경계 위에 `a`가 몇 개, 아래쪽 경계 위에 몇 개 있는가. FM (full-text minute-space) index는 이 개수를 checkpoint마다 미리 계산해 둔다. 비용은 유전체가 아니라 read 길이에 따라 늘어난다. 블록은 줄어들기만 하고, 블록이 비면 일치가 없다는 뜻이다.

## mismatch: 백트래킹, 그리고 인덱스 두 개

read에는 시퀀싱 오류가 있고 샘플은 reference와 다르니 정확 검색만으로는 모자라다. 블록이 비면 Bowtie는 이미 맞춘 위치로 돌아가 다른 염기로 바꿔 넣고 거기서 다시 이어간다. 정책이 허용하고 블록을 비우지 않는 치환만 시도하며, 후보 위치 중에서는 염기 품질이 가장 낮은 곳 — 기계가 가장 자신 없었던 염기 — 을 고른다.

논문은 이 방법을 <mark>품질을 고려하는 탐욕적·무작위 깊이 우선 탐색</mark>으로 요약한다. 탐욕적이라는 건 처음 찾은 유효한 정렬을 보고한다는 뜻이고, 그게 최선이라는 보장은 없다. `--best`가 그 보장을 해 주며, 저자들의 경험으로는 두세 배 느리다.

논문은 과도한 백트래킹의 원인을 질의의 3′ 끝 근처 위치로 짚는다. read를 3′ 끝부터 소비하므로, 그쪽의 치환은 접미사가 짧아 거의 어디에나 맞는 시점에 이뤄진다. 잘못된 선택은 늦게 드러나고 많은 위치에 걸쳐 되돌려야 한다.

<figure>
<img src="/assets/fig/bowtie-double-index.svg" alt="read 하나를 나타내는 막대 두 개. forward 인덱스에서는 검색이 3′ 끝에서 시작하고 오른쪽 절반이 정확히 맞아야 하며, mirror 인덱스에서는 5′ 끝에서 시작하고 왼쪽 절반이 정확히 맞아야 한다" loading="lazy" />
<figcaption><b>mismatch 하나에 대한 double indexing.</b> forward 인덱스는 질의를 오른쪽에서 왼쪽으로 읽으며 먼저 읽는 절반에서 치환을 금지한다. 뒤집은 유전체로 만든 mirror 인덱스는 왼쪽에서 오른쪽으로 읽으며 반대쪽 절반에서 금지한다. mismatch 하나는 둘 중 한쪽 절반에 있으니 두 번의 실행을 합치면 빠뜨리는 게 없다. 이 글을 위해 그렸다.</figcaption>
</figure>

<mark class="blue">**Double indexing**은 유전체를 뒤집은 — reverse complement가 아니라 순서만 뒤집은 — 두 번째 인덱스를 두어 read를 양쪽 끝에서 검색할 수 있게 하고, 각 실행에서는 먼저 맞추는 절반에서 치환을 금지한다.</mark> 그러면 백트래킹은 블록이 이미 좁아진 뒤에만 일어난다.

mismatch가 둘 이상이면 이걸 완전히 피할 수는 없다. 저품질 위치가 많은 read는 백트래킹을 200번 넘게 일으킬 수 있어서, Bowtie는 기본값 125번에서 포기하고 정당한 정렬 몇 개를 잃는다.

기본 정책은 Maq를 따른다. **seed**에서 mismatch 최대 두 개, 그리고 mismatch 위치의 Phred 품질 합 최대 70. seed는 read의 고품질 쪽 끝 28 염기다. seed를 14 bp씩 hi-half와 lo-half로 나누면 경우가 넷 나오고, 두 인덱스를 번갈아 쓰는 세 단계가 이를 나눠 맡는다.

| 경우 | hi-half의 mismatch | lo-half의 mismatch | 찾는 단계 |
| --- | --- | --- | --- |
| 1 | 0 | 0 | 1단계 (mirror 인덱스) |
| 2 | 0 | 1–2 | 1단계 (mirror 인덱스) |
| 3 | 1–2 | 0 | 2단계가 부분 정렬을 찾고 3단계가 확장 |
| 4 | 1 | 1 | 3단계 |

## 무엇과 비교했나

1,000 Genomes 파일럿 read 884만 개를 35 bp로 자르고, 4코어 서버의 코어 하나로 사람 build 36.3에 정렬했다. SOAP와는 SOAP식 모드(`-v 2`: 어디서든 mismatch 둘, 품질 무시)로, Maq와는 기본 모드로 비교했다.

| | CPU 시간 | 시간당 read (백만) | 최대 메모리 (MB) | 정렬된 read |
| --- | --- | --- | --- | --- |
| Bowtie `-v 2` | 15 m 7 s | 33.8 | 1,149 | 67.4% |
| SOAP | 91 h 57 m | 0.10 | 13,619 | 67.3% |
| Bowtie | 17 m 58 s | 28.8 | 1,353 | 71.9% |
| Maq | 32 h 56 m | 0.27 | 804 | 74.7% |

Bowtie와 SOAP 중 어느 쪽이든 정렬한 read의 99.7%를 둘 다 정렬했다. Maq와 비교하면 3.9%가 Maq만 정렬한 read인데, 거의 전부 Maq가 seed에서 mismatch 세 개를 가끔 받아들이기 때문이다. 인덱스 구축 시간은 이 수치에서 빠져 있다. 인덱스는 한 번 만들어 내려받아 쓰기 때문이다. 구축에는 메모리 목표 16 GB에서 4 h 36 m, 2 GB에서 21 h 30 m이 걸렸다.

## 저자가 밝힌 한계

- **최선의 정렬은 보장하지 않는다.** 정확 일치가 있으면 Bowtie는 하나를 반드시 보고하지만, 최선의 일치가 부정확 일치라면 기본 모드가 가장 품질 좋은 정렬을 찾는다는 보장은 없다. `--best`가 추가 비용을 들여 그 보장을 되살린다.
- **백트래킹 상한.** 저품질 위치가 많은 read는 백트래킹이 200번을 넘을 수 있고, 기본 상한 125번 때문에 정당한 저품질 정렬 일부를 찾지 못한다.
- **민감도는 Maq보다 조금 낮다.** 정렬된 read 기준으로 Bowtie가 Maq보다 2.8% 뒤지는데, 거의 전부 Maq가 seed에서 mismatch 세 개를 가끔 허용하기 때문이고 나머지는 백트래킹 상한 때문이다.
- **긴 read.** 전반적으로 Maq가 긴 read에 더 잘 확장된다. 기본 모드는 76 bp에서 상당히 느려지지만(50 bp의 7 m 11 s 대비 18 m 58 s) 여전히 Maq보다 10배 넘게 빠르다.
- **paired-end와 gap 정렬은 아직 없다.** 둘 다 계획되어 있다. 저자들은 paired-end 정렬이 Bowtie 틀 안에서 구현하기 어렵지 않고 성능 이점이 unpaired 모드와 비슷하거나 조금 작을 것으로 보며, indel 지원은 개념적으로 간단한 추가라고 적었다.

## 정리

- 해시 기반 aligner는 유전체 하나에 CPU-개월이 들었고, SOAP는 데스크톱보다 큰 메모리가 필요했다
- **Burrows-Wheeler 변환**은 정렬된 회전의 마지막 열만 남기고, LF mapping 덕분에 그 열이 행렬 전체를 대신한다
- 정확 검색은 한 단계에 질의 한 글자를 더하며, 비용이 유전체 크기와 무관하다
- mismatch는 품질을 고려한 탐욕적 백트래킹으로 처리한다. 처음 찾은 hit을 보고하며 최선이라는 보장은 없다
- **Double indexing**은 먼저 맞추는 절반을 정확 일치로 묶어, 백트래킹이 좁은 범위에서만 일어나게 한다
- 약 1.3 GB로 CPU 시간당 35 bp read 2,500만 개 이상 — 논문의 요약으로는 Maq의 35배 이상, SOAP의 300배이고 (Table 1의 server 측정으로는 107배, 351배) 민감도는 비슷하다
- paired-end와 gap 정렬은 아직 지원하지 않으며, 저자들은 둘 다 계획하고 있다

## 참고

- Langmead et al., [Ultrafast and memory-efficient alignment of short DNA sequences to the human genome](https://doi.org/10.1186/gb-2009-10-3-r25), *Genome Biol.* **10**, R25 (2009) — 여기서 리뷰한 논문
