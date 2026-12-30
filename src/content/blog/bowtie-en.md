---
title: "Bowtie: finding a read by walking backwards through a sorted genome"
date: 2026-12-17
description: "Why hash-based aligners did not scale to human re-sequencing · the Burrows-Wheeler transform and LF mapping on a seven-letter genome · exact search one letter at a time · quality-aware backtracking and double indexing for mismatches · benchmarks against SOAP and Maq, and the limits the authors state"
category: review
updated: 2026-12
lang: en
topic: Bioinformatics
subtopic: Sequencing
venue: Genome Biology
venueYear: 2009
group: bowtie
tags: [review, alignment, Burrows-Wheeler, FM index, short reads]
---

> Langmead, Ben, et al. "Ultrafast and memory-efficient alignment of short DNA sequences to the human genome." *Genome Biology*, vol. 10, no. 3, 2009, article R25, [doi.org/10.1186/gb-2009-10-3-r25](https://doi.org/10.1186/gb-2009-10-3-r25).
> [software](https://bowtie-bio.sourceforge.net/)

**Series** · #1 Bowtie (alignment) · [#2 EULER (assembly)](../euler-assembly-en/) · [#3 POA (multiple alignment)](../poa-en/)

The paper addresses short-read alignment: given millions of [short reads](../sequencing-en/), where in the genome did each come from?

## The problem in 2009

Reads in public databases were commonly 30–50 bp long, and one human re-sequencing study meant aligning more than 100 billion bases. The fast aligners of the time — Maq, SOAP, RMAP, ZOOM, SHRiMP — built hash tables of short oligomers from the reads or the reference. Extrapolating from its own benchmarks, the paper puts one such study at more than 5 CPU-months for Maq and more than 3 CPU-years for SOAP, which also needed about 13.6 GB of memory.

Bowtie indexes the genome once, in a form that is both searchable and compressed: 2.2 GB on disk for human, about 1.3 GB in memory.

## The Burrows-Wheeler transform, on seven letters

Append a `$` that sorts before every letter, write out every rotation of the text, sort the rotations, keep the last column. For the paper's toy genome `acaacg`:

<figure>
<img src="/assets/fig/bowtie-bwt.svg" alt="The sorted rotations of acaacg with its end marker, with the first and last columns shaded and arrows linking each a in the last column to the matching a in the first column, then three copies of the matrix showing the row range for c, ac and aac shrinking to one row" loading="lazy" />
<figcaption><b>The index and the search, on the paper's example.</b> (a) The sorted rotations of <code>acaacg$</code>; the last column <b>L</b> is the transform, <code>gc$aaac</code>. Arrows: the <i>i</i>-th <code>a</code> in L is the same text character as the <i>i</i>-th <code>a</code> in F. (b) Searching for <code>aac</code> from its last letter: the boxed rows start with <code>c</code>, then <code>ac</code>, then <code>aac</code>. One row is left, so the query occurs once. Drawn for this note.</figcaption>
</figure>

The matrix is never stored. The last column is enough because of what the paper calls **last-first (LF) mapping**: the *i*-th occurrence of a letter in L is the same character of the text as the *i*-th occurrence of that letter in F.

The reason: rows ending in `a` and rows starting with `a` are the same rotations shifted by one, and both sets are sorted by the text that follows the `a`, so their order agrees. Each row's last letter is the one that precedes its first letter in the genome, so LF mapping walks the text backwards a character at a time. Repeated from the `$` row, it rebuilds the genome from `gc$aaac` (the paper's UNPERMUTE).

## Exact search, one letter at a time

Since the rows are sorted, all rows beginning with a given string form one contiguous block. Ferragina and Manzini's exact-match algorithm, which Bowtie starts from, finds that block for longer and longer suffixes of the query:

1. `c`: the rows starting with `c`, found from letter counts alone.
2. `ac`: of those rows, the ones whose L letter is `a` are occurrences of `c` preceded by `a`. LF mapping sends them to a new block, the rows starting with `ac`.
3. `aac`: once more, and one row is left — genome position 2.

Each step needs two counts — how many `a`s sit in L above the block's top and above its bottom — and the FM (full-text minute-space) index keeps them precomputed at checkpoints. The cost grows with the read, not the genome. The block can only shrink, and an empty block means no match.

## Mismatches: backtracking, and two indexes

Reads carry sequencing errors and the sample differs from the reference, so exact search is not enough. When the block becomes empty, Bowtie goes back to a position it already matched, substitutes a different base, and resumes. It only tries substitutions the policy allows and that keep the block non-empty, and it picks the candidate position with the lowest base quality — the base the machine was least sure of.

The paper summarises the method as a <mark>quality-aware, greedy, randomized, depth-first search</mark>. Greedy means the first valid alignment is reported, and it is not guaranteed to be the best; `--best` makes the guarantee and, in the authors' experience, runs two to three times slower.

The paper traces excessive backtracking to positions near the 3′ end of the query. The read is consumed from its 3′ end, so a substitution there is made while the suffix is short and matches almost everywhere, and a wrong choice is discovered late and undone across many positions.

<figure>
<img src="/assets/fig/bowtie-double-index.svg" alt="Two bars for one read: with the forward index the search starts at the 3 prime end and the right half must match exactly, with the mirror index it starts at the 5 prime end and the left half must match exactly" loading="lazy" />
<figcaption><b>Double indexing for one mismatch.</b> The forward index reads the query right to left and forbids substitutions in the half it reads first. The mirror index, built on the reversed genome, reads it left to right and forbids them in the other half. A single mismatch sits in one half or the other, so the two runs together miss nothing. Drawn for this note.</figcaption>
</figure>

<mark class="blue">**Double indexing** keeps a second index of the genome reversed — not reverse-complemented — so a read can be searched from either end, and each run forbids substitutions in the half it matches first.</mark> Backtracking then only happens once the block is already narrow.

With two or more mismatches this cannot be avoided completely: reads with many low-quality positions can trigger more than 200 backtracks, so Bowtie gives up after 125 by default, losing a few legitimate alignments.

The default policy copies Maq's: at most two mismatches in the **seed** — the 28 bases at the high-quality end — and at most 70 for the summed Phred qualities at mismatched positions. Splitting the seed into a 14-bp hi-half and lo-half gives four cases, covered by three phases that alternate between the indexes:

| Case | Mismatches in hi-half | Mismatches in lo-half | Found in |
| --- | --- | --- | --- |
| 1 | 0 | 0 | phase 1 (mirror index) |
| 2 | 0 | 1–2 | phase 1 (mirror index) |
| 3 | 1–2 | 0 | phase 2 finds partial alignments, phase 3 extends them |
| 4 | 1 | 1 | phase 3 |

## What it was measured against

8.84 million 1,000 Genomes pilot reads, trimmed to 35 bp, aligned to human build 36.3 on a single core of a four-core server. Bowtie ran in a SOAP-like mode (`-v 2`: two mismatches anywhere, qualities ignored) against SOAP, and in its default mode against Maq:

| | CPU time | Reads per hour (millions) | Peak memory (MB) | Reads aligned |
| --- | --- | --- | --- | --- |
| Bowtie `-v 2` | 15 m 7 s | 33.8 | 1,149 | 67.4% |
| SOAP | 91 h 57 m | 0.10 | 13,619 | 67.3% |
| Bowtie | 17 m 58 s | 28.8 | 1,353 | 71.9% |
| Maq | 32 h 56 m | 0.27 | 804 | 74.7% |

Of the reads either Bowtie or SOAP aligned, 99.7% were aligned by both. Against Maq, 3.9% were Maq's alone, nearly all because Maq sometimes accepts three mismatches in the seed. Index building is excluded from these times — it is done once and downloaded — and took 4 h 36 m with a 16 GB memory target, 21 h 30 m with 2 GB.

## Limitations noted by the authors

- **Best alignment not guaranteed.** If an exact match exists, Bowtie reports one; if the best match is inexact, the default mode is not guaranteed to find the highest-quality alignment. `--best` restores the guarantee at extra cost.
- **Backtrack ceiling.** Reads with many low-quality positions can exceed 200 backtracks; the default ceiling of 125 prevents some legitimate, low-quality alignments from being found.
- **Sensitivity slightly below Maq.** In reads aligned, Bowtie lags Maq by 2.8%, almost entirely because Maq sometimes allows three mismatches in the seed; the rest is due to the backtrack ceiling.
- **Longer reads.** Maq scales better overall to longer reads; the default mode is substantially slower at 76 bp (18 m 58 s vs 7 m 11 s at 50 bp), though still more than an order of magnitude faster than Maq.
- **No paired-end or gapped alignment yet.** Both are planned. The authors describe paired-end alignment as not difficult to implement in Bowtie's framework, with a performance advantage expected to be comparable to or somewhat less than that of unpaired mode, and indels as a conceptually straightforward addition.

## Summary

- Hash-based aligners needed CPU-months per genome, and SOAP more memory than a desktop had
- The **Burrows-Wheeler transform** keeps the last column of the sorted rotations, and LF mapping lets it stand in for the whole matrix
- Exact search adds one query letter per step, at a cost independent of genome size
- Mismatches come from greedy, quality-aware backtracking; the first hit is reported, not necessarily the best
- **Double indexing** holds the first-matched half exact, so backtracking only happens in a narrow range
- More than 25 million 35-bp reads per CPU hour in about 1.3 GB — by the paper’s own summary more than 35× Maq and 300× SOAP (107× and 351× on the server in its Table 1), at similar sensitivity
- Paired-end and gapped alignment are not yet supported; the authors plan both

## References

- Langmead et al., [Ultrafast and memory-efficient alignment of short DNA sequences to the human genome](https://doi.org/10.1186/gb-2009-10-3-r25), *Genome Biol.* **10**, R25 (2009) — the paper reviewed here
