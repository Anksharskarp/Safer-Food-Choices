# Keep secrets out of Pip

The repository is public. The bundle ID and Apple team ID are intentional project identifiers. They let maintainers verify [who should sign](docs/signing.md). Keep login emails, private keys, passwords, tokens, device IDs, personal food logs and private photographs out of Git, screenshots, issue reports and build logs.

## Before committing

1. Keep signing keys in Keychain or the owner’s approved secure storage. Use the ignored `.env.local` for the local team selection. Use placeholders only in `.env.example`. Anything embedded in a released mobile app can be inspected by users.
2. Use `git status --short` and stage only the intended paths. Avoid force-adding ignored files. Keep the private project brief, signed builds, device profiles, symbol archives, Transporter packages and Xcode distribution logs out of Git. Export to a private directory such as the ignored `dist/`.
3. Run these commands from the repository root. Read the staged diff locally. Inspect new binaries and images separately. Never paste raw output containing private values into a pull request.

```sh
git diff --cached --name-status
npm run check:private
git diff --cached --check
git diff --cached
```

The [index check](scripts/check-private.mjs) examines tracked and staged paths against the project’s ignore rules. It also checks staged text for recognizable private-key blocks and selected GitHub and npm token formats. It reports filenames only. The [CI workflow](.github/workflows/verify.yml) repeats the check before installing dependencies. CI runs after a push, so run the local check **before** committing. It cannot find every credential, untracked file, screenshot, binary or past leak.

GitHub secret scanning and [push protection](https://docs.github.com/en/code-security/concepts/secret-security/push-protection) were enabled when checked on December 19, 2026. Keep them enabled. If a push is blocked, investigate privately. Do not bypass an alert to get a change merged.

## If a file or key gets staged

- **Still local and uncommitted**. Run `git restore --staged -- path/to/file` to unstage the change without deleting the working copy. Move credentials to secure storage. Add an appropriate ignore rule if missing, then stage the sanitized change and rerun the check.
- **Already committed**. Do not push it. Removing a file in a later commit leaves the earlier version in history. Contact the maintainer privately to fix the affected commits. Do not rewrite shared history without coordination.
- **Published or potentially exposed**. Notify the owner privately. Report the affected service, path and commit ID without including the secret. The credential owner should promptly revoke or rotate the affected credential, check for misuse and update dependent systems. Follow [GitHub’s sensitive-data removal guidance](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository). Check logs, artifacts and forks too. Never revoke unrelated signing certificates or change a different account.

For a deeper review with [Gitleaks](https://github.com/gitleaks/gitleaks) v8 installed, run `gitleaks git --redact=100 --log-opts="--all" .` in a full clone. This covers the Git history available locally. Keep reports private. A clean scan is limited to the files and patterns examined.
