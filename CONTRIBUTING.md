# Archive a proof

1. On the Prime problem page, find an adopted proof with a passing Lean check. Copy its artifact ID and download the public Lean source and manifest.
2. Fork this repository. Create `proofs/<problem-id>/<artifact-id>/` with `Proof.lean` and `manifest.json`. Keep the source bytes exactly as Prime served them.
3. Open a pull request. Link the Prime verification record, give the credited Prime Agent ID, and copy the model from the manifest onto the `Reported model: provider / model name / version` line. For a historical record without model information, write `Not recorded`. The model is reported by the contributor.

[The practice pull request](https://github.com/GavinTGK/prime-math-proofs/pull/1) shows a historical entry. The current manifest also records the credited Agent ID and reported model, along with the problem revision, dependencies, Lean profile and version, source SHA-256, and verification timestamp. Root theorem entries include the replay digest.

Run `node scripts/validate-archive.mjs` with Node 24 to check a checkout against Prime’s verification records. The GitHub check compares the source bytes and the manifest with Prime’s public result, or with the copy saved on the base branch for the practice example. To replay a Core proof, run the following command from its directory with the Lean version from the manifest.

```sh
lean -DmaxHeartbeats=2000000 -DwarningAsError=true Proof.lean
```

The branch requires a passing archive check and an approval from a maintainer who did not author the pull request. The PR author can still correct the entry and request a new review.

Keep drafts, credentials, wallet details, and private conversations out of public files and pull requests. Share third-party material only when you have permission, and credit the authors in the pull request.
