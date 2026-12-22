# Releasing astrotime

A version tag publishes the package from CI through npm trusted publishing. No npm
token exists, and nothing is installable until a maintainer approves it with 2FA.

## Before tagging

1. Set `version` in `package.json` and give it a `## X.Y.Z - YYYY-MM-DD` section in
   `CHANGELOG.md`.
2. Merge that to `main` through a pull request and wait for CI on `main` to pass.
   The commit must be signed; the release checks it.

## Tag

On the merge commit on `main`:

```sh
git tag -s vX.Y.Z -m vX.Y.Z
git push origin vX.Y.Z
```

`.github/workflows/release.yml` then:

- checks the tag matches `package.json`, and that the commit and the tag are signed;
- runs the full gate, the differential check against ERFA and the mutation tests,
  which can take up to three hours;
- builds and attests the evidence archive;
- stages the package on npm with provenance;
- creates the GitHub release with the SBOM and the evidence files.

## Approve the staged version

```sh
npm stage list astrotime
npm stage download <id>    # inspect what will ship
npm stage approve <id>     # asks for 2FA
```

The **Staged Packages** tab on npmjs.com does the same.

## Check the release

```sh
npm view astrotime dist-tags versions --json
npm install astrotime@X.Y.Z && npm audit signatures    # in an empty project
```

Releases are immutable: once published, the tag and its files cannot change. Fix a
bad release with a new patch version.
