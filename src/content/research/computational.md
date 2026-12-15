---
order: 4
anchor: computational
kind: project
institution: Exploratory computational biology project
shortName: Exploratory computational biology project
title: Exploratory project
dates: "2026"
start: "2026"
status: Preliminary · scientific review pending
topics:
  - Protein language models
  - Machine learning
  - Protein sequence analysis
  - Retinal transcriptomics
methods:
  - Protein language model embeddings (ESM-2)
  - Supervised classification (logistic regression)
  - Homology-aware data partitioning and held-out evaluation
  - Curation of biological datasets
  - Analysis of public retinal and retinal organoid RNA-seq datasets
  - PCA and UMAP
notDisclosed: Preliminary work under scientific review. Results, candidate proteins and code are not public.
cvBullets:
  - Proposed and directed a protein prioritization workflow combining ESM-2 embeddings, logistic regression with homology-aware partitioning and held-out evaluation, and public retinal RNA-seq data, built through AI-assisted development.
question: Can a model that reads only protein sequences help decide which proteins deserve experimental follow-up?
context: Protein language models such as ESM-2 are trained on millions of protein sequences. The representations they learn, called embeddings, can serve as input features for much simpler classifiers.
significance: Experiments are slow and costly. A ranking that combines sequence-based predictions with independent expression evidence can narrow the list of candidates before any bench work starts.
contribution: The question arose in a conversation with a researcher. I proposed approaching it with machine learning and designed and directed the workflow, from dataset curation and the modeling and evaluation choices to an AI-assisted implementation, verification of the outputs and a first interpretation of the results. Public RNA-seq data was added later as independent evidence, not as training data.
limits: Sequence-based predictions are hypotheses that rank proteins for testing; they do not establish function. The work is preliminary and has not been peer reviewed.
---

An exploratory project to learn how sequence-based machine learning and transcriptomic evidence can be combined to prioritize proteins for experimental follow-up.
