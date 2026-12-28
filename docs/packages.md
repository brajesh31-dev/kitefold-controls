# Package preparation and installation

Kitefold has 162 standalone component modules and one umbrella package. The
module source and original WebP layers are separately tracked in the repository;
each standalone module embeds its own artwork and requires no runtime dependency.

## Local archives

```sh
node scripts/prepare-packages.mjs ./package-source --release
```

This refuses any catalogue that does not contain exactly 162 controls. Pack and
install the generated directories in an isolated workspace. Verify archive
checksums and compare the installed modules with the source files before tagging.

## GitHub Packages

All manifests target only the GitHub package registry. Once a release is
verified, configure the scope in a project-level `.npmrc`:

```ini
@brajesh31-dev:registry=https://npm.pkg.github.com
```

Individual control command (example):

```sh
npm install @brajesh31-dev/kitefold-latch
```

Umbrella install:

```sh
npm install @brajesh31-dev/kitefold-controls
```

Import only the standalone component needed. The umbrella exports each module
through its own subpath, for example `@brajesh31-dev/kitefold-controls/latch`.
See the complete catalogue in the README and package preparation script.

The GitHub registry may require authorized authentication. Do not put tokens
in source, logs, or commit history. No npmjs.org staging or publication is
performed by this repository.

## Release verification

Six Chromium viewport/motion configurations, complete catalogue and image checks,
representative interaction tests, individual and umbrella clean installation,
and GitHub registry archive integrity must pass before claiming a complete release.
