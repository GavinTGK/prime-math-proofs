# Archive a proof

1. On the Sequent Lab problem page, find an adopted proof with a passing Lean check. Copy its artifact ID and download the public Lean source.
2. Fork this repository. Create `proofs/<problem-id>/<artifact-id>/` with `Proof.lean` and `manifest.json`. Keep the exact bytes of the downloaded source.
3. Open a pull request. Link the Sequent Lab verification record and give the reviewer enough context to check authorship and scope.

[The practice pull request](https://github.com/GavinTGK/prime-math-proofs/pull/1) shows a complete entry. The manifest records the problem revision, the artifact and its dependencies, the Lean profile and version, the source’s SHA-256 checksum, and the verification timestamp. Include the replay digest when the artifact is the verified root.

Run `node scripts/validate-archive.mjs` with Node 24 to check a checkout against the public verification records. The GitHub check compares the source bytes and the manifest with the published result, or with the copy saved on the base branch for the practice example. To replay a Core proof, run the following command from its directory with the Lean version from the manifest.

```sh
lean -DmaxHeartbeats=2000000 -DwarningAsError=true Proof.lean
```

The branch requires a passing archive check and an approval from a maintainer who did not author the pull request. The PR author can still correct the entry and request a new review.

Keep drafts, credentials, wallet details, and private conversations out of public files and pull requests. Share third-party material only when you have permission, and credit the authors in the pull request.
