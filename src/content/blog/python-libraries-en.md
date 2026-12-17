---
title: "Python libraries by task"
date: 2026-05-15
description: "The core stack, grouped by job · RDKit, PyTorch Geometric and DeepChem for molecules · Scanpy and PyDESeq2 for omics · near-duplicates such as pandas vs Polars and pip vs uv · small utilities and what each replaces"
category: tutorial
updated: 2026-12
lang: en
group: py-libs
topic: Python
tags: [RDKit, PyTorch Geometric, Scanpy, tooling]
---

A per-library reference — what is inside each package, including the plotting ones — is on the [libraries page](../libraries/).

<mark>The tables below note **what each library replaces** or is used for.</mark> The grouping is by job rather than by popularity.

## The basics

| Library | For | Note |
| --- | --- | --- |
| NumPy | arrays, linear algebra | everything else is built on it |
| pandas | tabular data | widely used; single-threaded and eager, so large files get slow |
| Polars | tabular data | Rust, multi-threaded, lazy; faster on large files |
| SciPy | statistics, sparse matrices, optimisation | `scipy.sparse` is what single-cell data lives in |
| scikit-learn | classical machine learning, splits, metrics | the standard baseline |

`scikit-learn` deserves a note. It is not just a model collection — `train_test_split`, `Pipeline`, `cross_val_score` and the metrics module are the correctness scaffolding around whatever model you actually use.

```python
from sklearn.datasets import load_diabetes
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import cross_val_score

X, y = load_diabetes(return_X_y=True)
s = cross_val_score(RandomForestRegressor(random_state=0), X, y, cv=5, scoring="r2")
print("R2 per fold:", [round(float(v), 3) for v in s])
print("mean %.3f +/- %.3f" % (s.mean(), s.std()))
```

```
R2 per fold: [0.378, 0.511, 0.433, 0.353, 0.441]
mean 0.423 +/- 0.055
```

Five folds and one line give <mark class="blue">a standard deviation that shows whether a 0.01 improvement is larger than the fold-to-fold variation</mark> — here 0.055, more than five times larger.

## Molecules

**RDKit** is a widely used open-source cheminformatics toolkit: parsing, [descriptors and fingerprints](../descriptors-fingerprints-en/), substructure search, scaffolds, depiction, conformers.

```python
from rdkit import Chem
from rdkit.Chem import Descriptors, rdFingerprintGenerator

m = Chem.MolFromSmiles("CC(=O)Oc1ccccc1C(=O)O")      # aspirin
print("formula :", Chem.rdMolDescriptors.CalcMolFormula(m))
print("MW      :", round(Descriptors.MolWt(m), 2))
print("logP    :", round(Descriptors.MolLogP(m), 2))
print("TPSA    :", round(Descriptors.TPSA(m), 2))
print("HBD/HBA :", Descriptors.NumHDonors(m), "/", Descriptors.NumHAcceptors(m))

gen = rdFingerprintGenerator.GetMorganGenerator(radius=2, fpSize=2048)
fp = gen.GetFingerprint(m)
print("ECFP4   :", fp.GetNumBits(), "bits,", fp.GetNumOnBits(), "on")
```

```
formula : C9H8O4
MW      : 180.16
logP    : 1.31
TPSA    : 63.6
HBD/HBA : 1 / 3
ECFP4   : 2048 bits, 24 on
```

Two things to carry away from that output. `MolFromSmiles` returns `None` on an invalid SMILES (simplified molecular-input line-entry system) string rather than raising — check it, or a silent `None` propagates through the whole pipeline. And an ECFP4 (extended-connectivity fingerprint) of a small molecule sets **24 of 2048 bits**: these vectors are extremely sparse, which is why Tanimoto rather than Euclidean distance is used on them.

| Library | For |
| --- | --- |
| RDKit | general cheminformatics |
| PyTorch Geometric (PyG) | graph neural networks |
| DGL | graph neural networks, alternative API |
| DeepChem | datasets + splitters + baseline models |
| Chemprop | directed message passing on bonds, a common property-prediction baseline |
| TorchDrug | datasets and models for molecules and knowledge graphs |
| MolVS / RDKit standardiser | structure normalisation before anything else |
| datamol | a thin wrapper over RDKit with a simpler API |

**DeepChem** provides splitters, scaffold splits among them, and the MoleculeNet loaders, implemented as in the MoleculeNet benchmark. <mark>Scaffold split implementations differ in detail, so numbers from a reimplemented split may not be comparable with published ones.</mark>

## Graphs and deep learning

PyTorch for the models, PyTorch Geometric for graph layers and batching.

```python
import torch
from torch_geometric.data import Data

ei = torch.tensor([[0, 1, 1, 2], [1, 0, 2, 1]])   # 2 x num_edges
x  = torch.randn(3, 8)                             # 3 nodes, 8 features
d  = Data(x=x, edge_index=ei)
print(d)
print("nodes", d.num_nodes, "| edges", d.num_edges, "| undirected", d.is_undirected())
```

```
Data(x=[3, 8], edge_index=[2, 4])
nodes 3 | edges 4 | undirected True
```

`edge_index` is `[2, num_edges]`, and an undirected edge is stored **twice**, once in each direction. PyG's `Batch` then stacks many small graphs into one disconnected graph rather than padding them — so molecules of different sizes share one batch with no wasted padding.

| Library | For |
| --- | --- |
| PyTorch | models and training |
| PyG / DGL | [graph layers](../gnn-en/), batching, pooling |
| Lightning | removes training-loop boilerplate |
| Hugging Face Transformers | pretrained SMILES and protein language models |
| Optuna | [hyperparameter search](../hyperparameter-search-en/), with bad trials stopped early |
| Weights & Biases / TensorBoard | run tracking |
| Hydra / OmegaConf | config files instead of 40 argparse flags |

Lightning removes boilerplate on standard supervised training. When the training loop itself is under study — a custom loss schedule, multi-stage pretraining — plain PyTorch keeps every step explicit, which can make debugging easier.

## Omics

| Library | For | R counterpart |
| --- | --- | --- |
| Scanpy | single-cell analysis | Seurat |
| AnnData | the single-cell data container | `SingleCellExperiment` |
| PyDESeq2 | [differential expression](../de-tools-en/) | DESeq2 |
| scVI-tools | deep generative models, batch integration | — |
| gseapy | enrichment — GSEA (gene set enrichment analysis), Enrichr | clusterProfiler |
| muon | multi-modal — RNA, ATAC (assay for transposase-accessible chromatin), protein | Seurat v5 |
| pertpy | perturbation analysis | — |

The [R vs Python](../r-vs-python-en/) note compares the two: many statistical and annotation resources are more developed in R, while work that has to connect to a model is usually done in Python.

## The small libraries

Each replaces a piece of code that would otherwise be written by hand.

| Library | What it replaces |
| --- | --- |
| tqdm | printing a counter and guessing how long is left |
| joblib | a hand-rolled `multiprocessing.Pool`, plus disk caching |
| rich | `print` debugging, and manual table formatting |
| typer | `argparse` boilerplate for a CLI (command-line interface) |
| pathlib (stdlib) | `os.path.join` chains |
| ruff | flake8 + isort + black, in one fast tool |
| pytest | `assert` scripts you run by hand |
| pyarrow / Parquet | CSV for anything you write more than once |

Two of these change habits rather than code. **Parquet instead of CSV** for intermediate files: typed, compressed, and usually much faster to read, which matters because intermediate files get read many times. ruff replaces three tools with one and is fast enough to run on save.

## Near-duplicates compared

| Choice | Difference |
| --- | --- |
| pandas vs Polars | pandas has the larger ecosystem; Polars is faster on large files |
| PyG vs DGL | similar scope; they differ mainly in API and in which existing code builds on them |
| matplotlib vs plotnine | matplotlib (with seaborn) gives fine control over a final figure; plotnine follows the ggplot2 grammar |
| argparse vs typer vs Hydra | argparse is in the standard library; typer builds a CLI from type hints; Hydra composes config files for experiments |
| pip vs conda vs uv | depends on native dependencies; see [environments](../conda-environments-en/) |

## Summary

- NumPy / pandas / SciPy / scikit-learn are the base layer — and `cross_val_score` plus a standard deviation shows whether an improvement exceeds fold-to-fold variation
- **RDKit** covers everyday cheminformatics; check for `None` after parsing, and remember fingerprints are very sparse
- **PyG** for graphs; `edge_index` is `[2, E]` and undirected edges appear twice
- **DeepChem** for splitters and MoleculeNet loaders, so benchmark numbers stay comparable
- **Scanpy / AnnData / PyDESeq2** cover the omics side; many statistics and annotation tools are R-first
- tqdm, joblib, rich, typer, ruff, pytest, Parquet — small utilities that replace hand-written code

## References

- [RDKit documentation](https://www.rdkit.org/docs/) · [RDKit cookbook](https://www.rdkit.org/docs/Cookbook.html)
- [PyTorch Geometric](https://pytorch-geometric.readthedocs.io/) · [DeepChem](https://deepchem.readthedocs.io/)
- [Scanpy](https://scanpy.readthedocs.io/) · [AnnData](https://anndata.scverse.org/) · [PyDESeq2](https://pydeseq2.readthedocs.io/)
- [scikit-learn user guide](https://scikit-learn.org/stable/user_guide.html) · [Polars](https://docs.pola.rs/) · [ruff](https://docs.astral.sh/ruff/)
