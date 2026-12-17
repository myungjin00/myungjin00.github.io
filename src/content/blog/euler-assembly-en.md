---
title: "EULER: genome assembly as a path that uses every edge once"
date: 2026-12-17
description: "Overlap graphs make assembly a Hamiltonian path problem · cutting reads into l-tuples turns it into an Eulerian one · a repeat becomes a single edge · error correction before assembly, which can introduce consistent errors · read-paths, Eulerian superpaths and mate-pairs on the N. meningitidis project"
category: review
updated: 2026-12
lang: en
topic: Bioinformatics
subtopic: Sequencing
venue: PNAS
venueYear: 2001
group: euler-assembly
tags: [review, genome assembly, de Bruijn graph, Eulerian path]
---

> Pevzner, Pavel A., et al. "An Eulerian path approach to DNA fragment assembly." *Proceedings of the National Academy of Sciences*, vol. 98, no. 17, 2001, pp. 9748–9753, [doi.org/10.1073/pnas.171285098](https://doi.org/10.1073/pnas.171285098).

**Series** · [#1 Bowtie (alignment)](../bowtie-en/) · #2 EULER (assembly) · [#3 POA (multiple alignment)](../poa-en/)

[Bowtie](../bowtie-en/) assumes a reference and asks where each read belongs. Assembly has no reference: the reads are all there is, and the genome has to be rebuilt from how they overlap. The paper frames assembly as a puzzle and, following Idury and Waterman, breaks the pieces into smaller ones.

## Overlap, layout, consensus — and repeats

For twenty years assemblers followed one recipe: compute pairwise overlaps between reads (overlap), arrange them (layout), then vote on each base (consensus). The paper locates the main difficulty in the layout step. In the **overlap graph** every read is a vertex and overlapping reads are joined, so a genome is a path that visits every vertex exactly once — a Hamiltonian path, which is NP-complete.

Repeats make that path ambiguous in practice. A read from inside a repeat overlaps reads from every copy, and the assembler has to guess which copy it is in. The paper's Table 1 shows the cost on three bacterial projects: on *Neisseria meningitidis* (NM), PHRAP, CAP3 and the TIGR assembler produced 17, 14 and 9 misassembled contigs. Given error-free reads from the same genome, they still made 5, 4 and 2 — misassemblies that sequencing errors cannot account for.

## Cutting the pieces smaller

The idea comes from sequencing by hybridization, where Pevzner had earlier reduced reconstruction from short probes to an Eulerian path. Idury and Waterman then treated each read of length *n* as its *n − l + 1* overlapping **l-tuples** (k-mers, in today's terms). The graph built from those is a **de Bruijn graph**:

- a vertex for every (*l* − 1)-tuple
- an edge for every *l*-tuple, from its first *l* − 1 letters to its last *l* − 1

One read with *l* = 3:

```
read      A C G T T C G A
3-tuples  ACG  CGT  GTT  TTC  TCG  CGA
edges     AC→CG  CG→GT  GT→TT  TT→TC  TC→CG  CG→GA
```

`CG` is entered twice (from `AC` and from `TC`), so the graph has a loop `CG → GT → TT → TC → CG`. The read is the one path that uses every edge exactly once — an **Eulerian path** — and unlike a Hamiltonian path, it can be found in linear time.

The paper's larger example shows what this does to repeats. Take a genome built as A R B R C R D, with one segment R repeated three times.

<figure>
<img src="/assets/fig/euler-repeat-graph.svg" alt="A genome drawn as segments A R B R C R D, and below it a graph where the three copies of R collapse into one thick edge of multiplicity three, with B and C as loops back to its start and A and D entering and leaving" loading="lazy" />
<figcaption><b>A triple repeat becomes one edge.</b> Every copy of R contains the same <i>l</i>-tuples, so the copies collapse onto one path — drawn here as a single edge used three times. B and C become loops from the end of R back to its start. Two Eulerian paths exist, and nothing inside this graph says which one is the genome. After the paper's Figure 2. Drawn for this note.</figcaption>
</figure>

<mark class="blue">In the overlap graph a repeat is a collection of reads that all overlap one another; in the de Bruijn graph it is a single edge, and the ambiguity shrinks to an explicit choice — which exit follows which entrance.</mark> The two Eulerian paths, ARBRCRD and ARCRBRD, fit this data equally well. Choosing between them needs information that spans R.

## Two catch-22s

The paper names two obstacles, each of the form "to do X you need the finished genome".

**Building the graph.** Gluing the copies of a repeat seems to require knowing where they are. It does not: the definition above uses only the *l*-tuples found in the reads, and identical *l*-tuples become the same edge automatically.

**Errors.** A single wrong base creates up to *l* false *l*-tuples, and as many again on the reverse complement. In the NM data — 53,263 reads over a 2,184,406-bp genome at 9.7× coverage — there were 255,631 errors, 4.8 per read. At *l* = 20 the error-free reads would give a graph of 4,039,248 vertices; the real reads gave 9,474,411. Correcting a read normally means aligning it to the genome.

The way round is to approximate the genome's set of *l*-tuples without the genome. An *l*-tuple seen in more than *M* reads is **solid**; one seen in *M* or fewer is weak. The Error Correction Problem is then: change at most Δ bases per read so that the total number of distinct *l*-tuples is as small as possible. A greedy version already removes 86.5% of errors; EULER's full procedure removes 97.7%, taking 4.8 errors per read to 0.11, and the graph back to 4,081,857 vertices.

The paper itself calls this, in some cases, **data corruption**. If A is correct and some reads say T, the procedure may turn every read into T. The authors argue this is acceptable at this stage, because a consistent wrong base is one change in the final sequence and can be fixed later by majority vote. <mark>In their framing, what matters is removing the competition between A and T, since that competition is what creates false edges.</mark> On NM, one step of it (orphan elimination) corrected 234,410 errors and introduced 1,452.

## Getting the reads back: Eulerian superpaths

Cutting reads into *l*-tuples throws away which tuples came from the same read. EULER restores it: every read is a path in the graph, a **read-path**, and the task becomes the Eulerian Superpath Problem — find an Eulerian path that contains every read-path as a subpath.

<figure>
<img src="/assets/fig/euler-superpath.svg" alt="Left: a repeat edge x with two entrances and two exits, and two read-paths drawn alongside, each running from one entrance through x to one exit. Right: after detachment, x is split into two edges and each entrance connects to its own exit" loading="lazy" />
<figcaption><b>Reads decide how a repeat is traversed.</b> A repeat edge <i>x</i> has two entrances and two exits. Read-paths that run through <i>x</i> show which entrance goes with which exit, so <i>x</i> can be split and each pairing made explicit. A repeat that no read spans is a <b>tangle</b>, and the pairing stays open. Schematic of the detachment idea. Drawn for this note.</figcaption>
</figure>

EULER rewrites the graph and its paths through **equivalent transformations**, which keep the set of solutions unchanged, until every read-path is a single edge and the problem is an ordinary Eulerian path again:

- an **x, y-detachment** replaces two consecutive edges *x*, *y* with one new edge and reroutes the read-paths through it. With repeated edges this is only safe when each read-path ending in *x* can be assigned to one exit; such edges are *resolvable*, and in NM 18,026 of 18,962 edges were
- an **x-cut** removes an edge from the ends of read-paths when no read passes through it — the move for tangles

What resolves the remaining tangles is **mate pairs** (double-barreled reads): two reads from the ends of one clone with a roughly known distance between them. EULER-DB maps both reads into the graph; when exactly one path of about the right length joins them, the sequence in between is filled in and the pair becomes one long "mate-read". With 5-kb clones, the paper's framing is that *N* reads of 500 bp become about *N*/2 reads of 5,000 bp. On NM this took the assembly from 149 contigs to 91, with five tangles left (the longest 3,610 bp), and scaffolding joined the 91 contigs into 60 scaffolds.

The Celera assembler, by contrast, masks repeats and orders the resulting short contigs with mate pairs afterwards; EULER keeps the repeats in the graph and uses them.

## Limitations noted by the authors

- **Error correction can introduce errors.** The procedure is not perfect when choosing between two bases: if A is correct but T appears in some reads, it may assign T to all of them. The authors accept this as long as the introduced errors are consistent across overlapping reads (Error Correction and Data Corruption).
- **Some edges stay unresolvable.** After all resolvable edges are detached, some edges still cannot be resolved; these usually correspond to tangles and need cuts. There is still a gap in the theoretical analysis of the Eulerian Superpath Problem when the system of paths is amenable to neither detachments nor cuts.
- **Repeats longer than the insert.** EULER-DB typically resolves all repeats except perfect repeats longer than the insert length; on NM (inserts up to 1,800 bp) five tangles of 1,831–3,610 bp remained.
- **Finishing is still needed.** Finishing remains unavoidable to extend the islands and close gaps in read coverage (Conclusions).

## Summary

- Overlap-layout-consensus casts assembly as a **Hamiltonian path**, and repeats make that path ambiguous; established assemblers misassembled even error-free reads
- Cutting reads into *l*-tuples gives a **de Bruijn graph**, where assembly is an Eulerian path and a repeat is one edge
- Errors multiply false edges, so EULER corrects first, using solid *l*-tuples in place of the unknown genome — 97.7% of errors removed, at the cost of sometimes making reads agree on the wrong base
- Read-paths restore what the cutting lost: the **Eulerian superpath** is solved by detachments and cuts
- Mate pairs turn into long mate-reads and resolve tangles up to the insert length
- On NM, EULER-DB takes 149 contigs to 91 with five tangles left, and scaffolding joins them into 60 scaffolds

## References

- Pevzner, Tang & Waterman, [An Eulerian path approach to DNA fragment assembly](https://doi.org/10.1073/pnas.171285098), *PNAS* **98**(17), 9748–9753 (2001) — the paper reviewed here
- Compeau, Pevzner & Tesler, [How to apply de Bruijn graphs to genome assembly](https://doi.org/10.1038/nbt.2023), *Nat. Biotechnol.* (2011) — a short primer on the same idea
