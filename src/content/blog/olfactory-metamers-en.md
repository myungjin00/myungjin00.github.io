---
title: "A distance for smell, and the metamers it predicts"
date: 2024-07-19
description: "Twenty-one physicochemical descriptors collapsed into a single angle, refined on 49,788 pairwise similarity estimates — close enough that two mixtures with no molecules in common can be built to smell the same."
category: review
updated: 2026-12
lang: en
topic: Cheminformatics
subtopic: Representation
venue: Nature
venueYear: 2020
group: olfactory-metamers
tags: [review, molecular representation, similarity, perception]
---

> Ravia, Aharon, et al. "A measure of smell enables the creation of olfactory metamers." *Nature*, vol. 588, no. 7836, 2020, pp. 118–123, [doi.org/10.1038/s41586-020-2891-7](https://doi.org/10.1038/s41586-020-2891-7).

## What the paper is after

Vision and hearing are **digitised**. A colour can be stated as three numbers and reproduced on any screen, because perception was mapped onto physical structure well enough to define a distance. Smell has lacked such a measure, and the paper identifies the obstacle as the absence of a defined distance between two odours.

The specific target is a **metamer**: two stimuli that are physically different and perceptually identical. In vision they are routine — every colour on a screen is a metamer of a spectrum. <mark>The claim here is that two odour mixtures with no molecules in common can be built to smell the same.</mark> Constructing such pairs requires a working measure of distance.

## The measure

Each odorant is a vector in a space of **21 physicochemical [descriptors](../descriptors-fingerprints-en/)**, and the distance between two is the **angle** between their vectors, in radians. A single number, from structure alone. Every correlation here is negative by construction: the model returns a distance and people report a similarity, so a wider angle should mean less alike.

The paper's step forward is about **intensity**. The earlier version of this model worked on laboratory mixtures where all components were at matched perceived intensity, and degraded on real-world mixtures where they are not:

| | Correlation with human similarity |
| --- | --- |
| matched-intensity components | r = −0.57 |
| real-world, varying intensity | r = −0.48 |
| excluding identical-mixture comparisons | r = −0.50 matched, −0.30 real-world |

The last row removes comparisons of a mixture with itself. Those sit at zero distance and perfect similarity, so they prop up the correlation; without them the real-world model falls to r = −0.30.

The fix is to weight each component's contribution by its **perceived intensity**, through a sigmoidal function, with two universal parameters (α = −1.3, β = 0.07) fitted once on experiment 1 to maximise the correlation between the weighted angle distance and the actual similarity ratings. Intensity is measured, not predicted — they tried predicting it from structure, succeeded for some molecules and not others, and dropped it.

## Generalisation to unseen molecules

Experiment 2 repeated the design on **44 molecules never used before**, forming 14 new mixtures. Nothing was refitted.

| | old model | new model | change |
| --- | --- | --- | --- |
| all comparisons | r = −0.58 | r = −0.76 | correlation ×1.3, variance explained ×1.7 |
| excluding identical pairs | r = −0.38 | r = −0.69 | correlation ×1.8, variance explained ×3.3 |

<figure>
<img src="/assets/fig/olfactory-fig2.jpg" alt="Scatter plots of perceived similarity against angle distance for the old and the intensity-weighted model" width="1062" height="956" loading="lazy">
<figcaption><b>The four numbers in the table above, as they look.</b> Perceived similarity against angle distance, on the 44 molecules the model had never seen. <b>(b)</b> is the old model and <b>(c)</b> the intensity-weighted one; in each, red is all comparisons and black is the same analysis with identical-mixture pairs removed. The black line goes from <i>r</i> = &minus;0.38 to &minus;0.69 without anything being refitted. <b>(d)</b> is experiment 3: predicted against rated similarity for the three perfumer mixtures.
<br><span class="credit">Ravia et al., <a href="https://doi.org/10.1038/s41586-020-2891-7"><i>Nature</i> <b>588</b>, 118&ndash;123 (2020)</a> &#183; paper figure, Figure 2</span></figcaption>
</figure>

<mark>On the unseen molecule set the intensity-weighted model correlated more strongly with human similarity than on the data its parameters were fitted on.</mark> Parameters found on experiment 1 transferred unchanged to a disjoint molecule set.

Experiment 3 is the demonstration. A master perfumer supplied formulas for **rose, violet and asafoetida**; participants rated component intensities; the model predicted pairwise similarity from structure and intensity alone; then 31 people smelled the mixtures.

| Pair | Predicted | Observed | |
| --- | --- | --- | --- |
| violet–rose | 0.75 ± 0.05 | 0.79 ± 0.18 | P = 0.81 |
| rose–asafoetida | 0.26 ± 0.05 | 0.21 ± 0.17 | P = 0.79 |
| violet–asafoetida | 0.32 ± 0.05 | 0.24 ± 0.20 | P = 0.69 |

The predictions were made before the mixtures were smelled, and the observed similarities did not differ significantly from them.

## Making the metamers

Experiments 1 to 3 build and validate the distance. The remaining four use it, and this is the
part the title refers to. Across all seven experiments the study involved **199 participants over about four years**.

First the distance has to be calibrated in perceptual units, which means finding the **just-noticeable
difference** (JND): how far apart in radians two mixtures must be before anyone can tell them apart.
Experiment 4 built 100 new mixtures and ran 50 pairwise comparisons, ten at each of 0.0125,
0.025, 0.05, 0.2 and 0.4 radians. Combined with earlier data the JND lands between **0.0125 and
0.05 radians, averaging 0.026**.

Experiment 5 widens that window. In a same–different task (30 participants, 12,000 trials, 50 pairs at 0.0125 to 0.2 radians, each odorant at two concentrations) the JND varied across participants from 0.0125 to 0.15 radians, and within that range several pairs had <i>d</i>′ &lt; 1 — they could not be distinguished. Combined with the triangle results, the quality JND for odours spans 0.0125 to 0.15 radians. These indistinguishable pairs still shared components.

Experiment 6 tests the metamers directly. It put 25 participants through **8,000 trials** of a same–different
task on 40 pairs separated by 0.0125 to 0.2 radians, with intensity cues equalised so nothing but
quality could be used. <mark class="blue">No angle distance as a whole averaged <i>d</i>′ &lt; 1, but at 0.05 radians and
below three pairs built to share no molecules at all could not be told apart.</mark> Those are metamers in the strict sense: two
physically disjoint stimuli that are perceptually the same, the olfactory counterpart of colour metamers.

Experiment 7 then asks whether the group result hides individual variation, since a group failing
to discriminate does not mean every person failed. For a metamer pair 0.05 radians apart, 3 of 24
participants could tell the two mixtures apart, and only barely.

## Limitations noted by the authors

- **Unexplained variance.** A correlation of r = −0.76 captures 58% of the variance and leaves 42% unexplained. The authors note that variance in human colour perception at a given wavelength can reach 100%, and that predictions of auditory similarity from physical attributes show comparable variance.
- **The JND estimate.** In the triangle tests behind the estimate each mixture was presented at one concentration, so intensity cues may have helped discrimination, and triangle tests carry a memory component. Experiment 5 used a same–different task with two concentrations per odorant to address both.
- **Differences from colour vision.** Odours can only be smelled one after another, so the inter-stimulus interval affects the JND, and olfactory receptor repertoires differ by about 30% between individuals. The authors report that variability in olfactory metamerism (around 15%) was nonetheless not greater than in colour metamer matching.
- **Behaviour at the smallest distances.** Between 0.025 and 0.0125 radians discriminability did not fall as the model predicts; the trend went the other way, and the authors have no explanation for it. They state that the framework does not yet explain all of the variance and needs further refinement.

## Summary

- Vision and hearing are digitised because perception was mapped to structure; smell had no working distance
- Each odorant is a vector of 21 physicochemical descriptors; distance is the angle between them
- The advance is weighting each component by perceived intensity through a sigmoid, with two universal parameters
- Removing self-comparisons lowers the old model's correlation on real-world mixtures to r = −0.30
- On 44 unseen molecules the new model reached r = −0.76, better than on the data it was fitted on
- A perfumer's rose, violet and asafoetida were predicted before anyone smelled them, matching within noise
- Below about 0.05 radians two mixtures are very hard to tell apart; three such pairs with no molecules in common were metamers
- The authors note 42% unexplained variance and unexplained behaviour at the smallest angle distances

## References

- Ravia et al., [A measure of smell enables the creation of olfactory metamers](https://doi.org/10.1038/s41586-020-2891-7), *Nature* **588** (2020) — the paper reviewed here
- Snitz et al., [Predicting odor perceptual similarity from odor structure](https://doi.org/10.1371/journal.pcbi.1003184), *PLoS Comput. Biol.* (2013) — the earlier model this improves
- Lee et al., [A principal odor map unifies diverse tasks in olfactory perception](https://doi.org/10.1126/science.ade4401), *Science* (2023) — a learned representation of odour perception
