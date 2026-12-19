# Keep a checkout usable

Start in the repository root. Review the branch and any work already in progress. Stop Metro, Xcode and Gradle builds before cleaning. Keep signing files, local configuration, unreleased work and device backups outside generated folders.

```sh
git status --short --branch
git diff --stat
git diff --cached --stat
npm run clean
```

The last command previews the exact directories on this machine. Read the list before applying it. Any manually placed files **inside** a listed directory go away too.

```sh
npm run clean -- --apply
npm run clean
npm run verify
```

The second preview should report no matching build products. The script runs with Node 24 and Git, even before npm installation. It checks for indexed files and rejects symlinks in candidate paths before removing anything. A build may recreate outputs during cleanup. Stop that process and preview again.

| What needs attention | What to do |
| --- | --- |
| Stale Metro results | Stop the old server and run `npm start -- --clear`. |
| Large native builds | The preview covers Gradle project caches, Android compilation and C++ outputs for Pip and installed Expo and React Native modules, Xcode build products and logs in ios/build, and the Expo web cache. The next build will take longer. |
| Inconsistent dependencies | Save any local package changes first. `npm ci` replaces node_modules from the lockfile and installs the pinned iOS runtime on macOS. |
| App config or native dependencies changed | Review and back up edits in the ignored ios and android directories. Keep permanent native changes in modules or an Expo config plugin. Run `npx expo prebuild --clean --platform ios` or the Android equivalent only after checking that the generated project can be replaced. Rebuild the app. |
| Xcode Derived Data or simulator storage | In Xcode settings, inspect the Derived Data location and remove only the identified Pip build after closing it. Remove only disposable test simulators through Devices and Simulators. Erasing a simulator also erases its diary. |
| Test data on a phone | Use Pip’s Settings → Delete local data only on an authorized test profile. This permanently removes personal records on that installation. Library originals stay in Photos. |

## Preserve signing across rebuilds

The authorized maintainer’s `.env.local` holds `PIP_APPLE_TEAM_ID`. The cleanup command leaves it in place. A fresh clone or worktree will not have that file. Simulator contributors can leave the variable unset. For signed Pip builds, follow [the individual membership instructions](signing.md#configure-a-maintainer-checkout) before prebuild and verify both Xcode configurations afterward. Restore the setting from the guide if missing. Never copy another checkout’s credentials or accept a company team as a fallback.

## Files to retain

The script keeps installed dependencies, Pods, generated React Native headers and podspecs in ios/build, native source, the ONNX framework, Git metadata, local editor settings, `dist/` and `store/`. Move release archives you need before replacing a local build. Keep raw captures, model downloads, import archives and test logs in a dedicated temporary directory created with `mktemp -d`. Review its contents and discard that directory after verifying the deliverables. Never sweep an entire shared temporary directory, global cache, or ignored tree. A blanket `git clean -fdx` can erase untracked work and credentials.

Keep the [release archive and its crash symbols](release.md#crash-symbols) with the matching build. If you passed a download directory to the symbol script, you can discard its three downloaded tarballs once the archive passes verification. Keep Xcode distribution logs private and remove temporary exports after confirming delivery.

Before a handoff, inspect `git status --short --ignored` and `git diff --cached --check`. Leave other contributors’ files alone. Share the tested commit, environment, device steps and any remaining limitations.
