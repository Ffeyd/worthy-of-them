# Validation notes

**Not re-run in this repo yet.** The figures below were reported by the pipeline's author from runs on the official file. The notebook regenerates them. Update this page from the notebook's own output before quoting anything.

Reported on the official training file (14,993 animals):
- Overlooked (waited 31+ days): 49.7%. Never adopted: 28.0%. Animals with no photo: 72.4% overlooked, 62.5% never adopted.
- Calibrated random forest, two heads, 5-fold cross-validation: overlooked AUC 0.726, never-adopted AUC 0.792, calibration error about 0.009.
- Settings: 400 trees, min_samples_leaf 2, isotonic calibration, seed 42.
- Tuning (one change at a time, noise about plus or minus 0.002): adding TF-IDF text features gave 0.719 and 0.783. A combined run with leaf size 2 is still to be done.

Known open issues:
- The "medical" need is assigned to 70.1% of animals because a vaccination/sterilization rule fires for about 72%. Planned fix: move those to the templated vet card and narrow "medical" to poor health or description keywords.
- About 7% of descriptions contain Malay words and about 1% contain Chinese. English keyword rules cover most, but not all.
