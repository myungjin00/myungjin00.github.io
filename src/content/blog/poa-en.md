---
title: "POA: a multiple sequence alignment that is allowed to branch"
date: 2026-12-17
description: "What progressive alignment loses by reducing a group to a profile · an alignment is two facts, which letters are aligned and in what order · storing exactly that as a graph · Needleman-Wunsch with several predecessors · homologous recombination as an edit operator · four multidomain proteins and human ESTs"
category: review
updated: 2026-12
lang: en
topic: Bioinformatics
subtopic: Sequencing
venue: Bioinformatics
venueYear: 2002
group: poa
tags: [review, multiple sequence alignment, partial order graph, dynamic programming]
---

> Lee, Christopher, et al. "Multiple sequence alignment using partial order graphs." *Bioinformatics*, vol. 18, no. 3, 2002, pp. 452–464, [doi.org/10.1093/bioinformatics/18.3.452](https://doi.org/10.1093/bioinformatics/18.3.452).

**Series** · [#1 Bowtie (alignment)](../bowtie-en/) · [#2 EULER (assembly)](../euler-assembly-en/) · #3 POA (multiple alignment)

The paper addresses lining up many related sequences at once — a [multiple sequence alignment](../sequence-to-protein-en/), or MSA — and proposes storing the alignment as a graph rather than a table.

## What a profile forgets

Aligning two sequences optimally by dynamic programming takes $O(L^2)$ time; $N$ sequences take $O(L^N)$, which is out of reach. Nearly every practical method is therefore **progressive**, following Feng and Doolittle and then CLUSTAL: align all pairs, build a guide tree, and merge groups along the tree. To merge two groups with pairwise dynamic programming, each group is first reduced to a one-dimensional **profile** — per-column residue and gap frequencies.

The paper argues that this reduction loses information. Many different alignments give the same profile, and the profile no longer knows which letter came from which sequence. Gaps are where the paper finds it most problematic:

- An insertion present in one sequence becomes a column every other sequence is charged a gap for. In multidomain proteins that can be a gap of hundreds of residues.
- If two sequences do not align at all over their first five residues, a table still has to put one block before the other. A new sequence that matches the second block is charged a five-residue gap for the first. Swap the blocks and the penalty disappears. There are 252 equivalent orderings of those ten columns, each scoring differently.

## What an alignment actually contains

The paper asks what the real content of an MSA is, and answers: two things — which positions are aligned to each other, and the order of positions within each sequence. Anything more, such as which unaligned block is written first, is an artefact of rows and columns.

<figure>
<img src="/assets/fig/poa-graph.svg" alt="Two protein sequences shown first as a two-row alignment table with gaps, then as a graph of letter nodes where shared letters are fused, sequence-specific letters sit above or below, and a dashed line joins aligned but different letters" loading="lazy" />
<figcaption><b>One alignment, two representations.</b> (a) Two protein sequences in a conventional table. (b) The same alignment as a partial-order graph: identical aligned letters are fused into one node (green), letters in only one sequence stay on their own branch, and aligned letters that differ (I/L, V/I) stay separate but are marked as aligned. Seq 2's gap opposite PQK is just the edge from R to N. The paper's Figure 1 example, redrawn for this note.</figcaption>
</figure>

<mark class="blue">The partial-order MSA (PO-MSA) stores exactly those two facts: letters are nodes, each sequence adds directed edges between its consecutive letters, aligned identical letters are fused into one node, and nothing else is recorded.</mark> Each node keeps the IDs and positions of the letters fused into it, so every sequence can be traced through the graph.

The result is a directed acyclic graph, and a *partial* order because nodes on different branches (I and L, say) have no order relative to each other. The mapping to ordinary MSAs is one-to-one, so nothing is lost and no arbitrary choice is added. For similar sequences it is also compact: a consensus run of nodes plus small detours.

## Needleman-Wunsch with more than one predecessor

Aligning a new sequence to the graph is ordinary dynamic programming with one change. In a two-sequence matrix, the cell for (letter *n*, letter *m*) looks back at the previous letter. In the graph, node *n* may have several predecessors *p*, and the recurrence takes the best over all of them:

$$
S(n, m) = \max \begin{cases} \max_{p \to n} \; S(p, m-1) + s(n, m) & \text{align node } n \text{ with letter } m \\ \max_{p \to n} \; S(p, m) + g & \text{node } n \text{ left unaligned} \\ S(n, m-1) + g & \text{letter } m \text{ left unaligned} \end{cases}
$$

Here $s$ is a substitution score and $g$ a gap penalty. Nodes are processed in topological order, so every predecessor is finished before it is needed. With $n_p$ predecessors there are $2n_p + 1$ moves instead of three, so aligning a sequence of length $M$ to a graph of $N$ nodes takes $O((2\bar{n}_p + 1)NM)$ time — linear in the average number of predecessors $\bar{n}_p$. The paper uses the local (Smith-Waterman) form and notes that, in principle, any of the common variants (global, overlap, repeat) could be used.

After traceback the new sequence is merged in:

1. Aligned and identical: fuse with that node.
2. Aligned but different, where that node is already aligned to a node with the same letter: fuse with that one.
3. Aligned but different otherwise: add a node and mark the two as aligned.
4. Unaligned: add new nodes.

An MSA is built by repeating this for each sequence in the order given.

## Recombination through fused nodes

The graph contains paths that no input sequence took. Seq 1 and seq 2 share K M, V R and N E T, so a path can follow one sequence, cross at a fused node, and continue along the other.

<figure>
<img src="/assets/fig/poa-recombination.svg" alt="The same partial-order graph with a highlighted path for a new sequence PKMIVRNETIM, which follows seq 1 through P K M I V R, takes seq 2's direct edge from R to N, and ends with seq 2's I M" loading="lazy" />
<figcaption><b>A path no input sequence took.</b> A new sequence <code>PKMIVRNETIM</code> follows seq 1 up to R, uses seq 2's edge from R to N, and ends on seq 2's I M. The alignment scores it as a perfect match, switching sequences at fused nodes. Drawn for this note.</figcaption>
</figure>

<mark>The paper treats this as a feature and names it a new edit operator, **homologous recombination**: part of a sequence aligns to one member, the next part to another, switching only where the two are aligned and identical.</mark> Enumerating the combinations would grow as $2^b$ in the number of branches $b$; the graph considers them all at the cost of one alignment.

## What it was run on

**Four multidomain proteins.** ABL1 and CRKL were aligned first, then GRB2 and MATK, with BLOSUM80. The graph recovers the domain layout: all four meet at the shared SH2 domain; MATK, ABL1 and GRB2 share an SH3 of about 40–50 residues to its left; MATK and ABL1 continue together through about 235 residues of kinase domain; GRB2 and CRKL share another SH3 of 60 residues. GRB2 sides with MATK and ABL1 before the SH2 and with CRKL after it, so it can only be aligned to all three by recombining at the SH2.

**Human ESTs.** All UniGene clusters of expressed sequence tags (ESTs) as of February 2001 — 89,341 clusters, 2,357,605 sequences, about 1.05 billion nucleotides. The largest single alignment had 4,704 sequences, and about 5,000 sequences took roughly 4 hours on a Pentium II. In one gene, HLA-DMB, the graph's heaviest paths were four alternatively spliced mRNA forms. ESTs are over 90% identical, so the average branching stays just above one and the cost stays close to linear in the number of sequences.

## Limitations noted by the authors

The paper's Future work section says the simple POA algorithm has "a number of flaws" and names two; the Discussion gives its worst-case cost:

- **Order dependence.** Sequences are added in the order given, and the method is not immune to order effects: the authors observed differences in large PO-MSAs, particularly in regions of marginal alignment score. They propose a CLUSTAL-like guide-tree version, which requires aligning two PO-MSAs to each other, to be described elsewhere.
- **Pairwise scoring matrix.** POA uses a pairwise substitution matrix rather than profile scoring statistics, which becomes a problem with large numbers of highly variable sequences. Because recombination lets the alignment pick the best-scoring residue at each position, a random sequence no longer scores near zero, and non-homologous regions can be aligned. The proposed fix is to adjust scoring for statistical significance so that shuffled sequences score zero.
- **Worst-case cost.** When the sequences share no homology, the graph grows to the total number of letters and the time becomes $O(N^2L^2)$ for $N$ sequences of length $L$, equivalent to CLUSTAL.

## Summary

- Progressive MSA reduces each group to a **profile**, which no longer records which letter belongs to which sequence and makes gap scoring problematic
- An alignment is only two facts — which letters are aligned, and their order — and the **partial-order graph** stores exactly those
- Aligning a sequence to the graph is Needleman-Wunsch with a max over predecessors: $2n_p + 1$ moves per cell, linear in the branching
- Paths through fused nodes give **homologous recombination** as an edit operator at no extra cost
- Demonstrated on four SH2-domain proteins and 2.36 million human EST and mRNA sequences
- The authors list order dependence and pairwise substitution scoring as flaws, with a guide-tree version and significance-adjusted scoring as future work

## References

- Lee, Grasso & Sharlow, [Multiple sequence alignment using partial order graphs](https://doi.org/10.1093/bioinformatics/18.3.452), *Bioinformatics* **18**(3), 452–464 (2002) — the paper reviewed here
- Thompson, Higgins & Gibson, [CLUSTAL W: improving the sensitivity of progressive multiple sequence alignment through sequence weighting, position-specific gap penalties and weight matrix choice](https://doi.org/10.1093/nar/22.22.4673), *Nucleic Acids Res.* (1994)
