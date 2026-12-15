---
order: 3
anchor: clubes
kind: project
institution: Clubes de Ciencia México
shortName: Clubes de Ciencia México
title: Course project
dates: Aug 2024
start: "2024-08"
status: Course project · not a published study
topics:
  - Protein language models
  - Neurotransmitter transporters
  - Machine learning
methods:
  - Protein language model embeddings (ProtT5)
  - UMAP
  - Supervised classification
cvBullets:
  - Course project on protein language models for the classification of neurotransmitter transporters (1,574 UniProt entries, 1,024-dimensional embeddings, five transporter groups).
question: Can a protein language model tell neurotransmitter transporters apart from their sequence alone?
context: The transporters that clear serotonin, dopamine and GABA from the synapse belong to one protein family and share much of their structure. The project used five groups, the serotonin and dopamine transporters and three GABA transporters, collected from UniProt.
approach:
  - 1,574 UniProt identifiers in five transporter groups
  - A 1,024-dimensional embedding per sequence from a pretrained protein language model
  - A UMAP projection of 1,536 sequences and predicted categories for 1,493, compared with their annotations
contribution: In a Clubes de Ciencia course on AI for biology, I applied the course's notebooks and pretrained models to this question, assembled the transporter set, generated the embeddings and the projection, compared predicted with annotated categories, and presented the project at the end of the course.
limits: A course exercise, not a validated classifier. Agreement between predicted and annotated categories varied across groups and is not an independent measure of accuracy. The notebooks and pretrained models came from the course.
bridge: This is where my computational interest began, two years before my current project.
---

A course project on whether protein language model embeddings separate families of neurotransmitter transporters.
