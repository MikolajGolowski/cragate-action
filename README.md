# CRAGate GitHub Action

Run deterministic EU Cyber Resilience Act (Reg. (EU) 2024/2847) and BSI TR-03183-2 v2.1.0 release checks in GitHub Actions, upload SARIF 2.1.0 alerts to the GitHub Security tab, and optionally generate the 8-file Annex VII release evidence ZIP inside your own runner.

Free forever on public and private repositories. Runs inside your runner with zero third-party cloud uploads.

## Quick Start (Free Release Gate)

```yaml
name: CRA Release Gate
on: [pull_request, push]

permissions:
  contents: read
  security-events: write

jobs:
  cragate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: MikolajGolowski/cragate-action@v1
        with:
          path: .
          fail-on-kev: true
          min-score: 75
          upload-sarif: true
```

## Release Evidence Pack (Pro License Key — $39 One-Time)

Add your offline Ed25519 `CRAG1...` license key as a repository or organization secret (`CRAGATE_LICENSE_KEY`) to emit `cra-evidence-<version>.zip` as a build artifact:

```yaml
      - uses: MikolajGolowski/cragate-action@v1
        id: cragate
        with:
          path: .
          fail-on-kev: true
          sme-simplified: false
          license-key: ${{ secrets.CRAGATE_LICENSE_KEY }}
          pack-output: dist/cra-evidence.zip

      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: cra-annex-vii-pack
          path: ${{ steps.cragate.outputs.pack-path }}
```

Purchase a $39 one-time Pro License Key (unlimited private and public repositories for one legal organization, no subscription, offline Ed25519 verification): https://cragate.techrelis.com/?utm_source=github&utm_campaign=exp6-gh-action#pricing

## Inputs

| Input | Required | Default | Description |
|---|---|---|---|
| `path` | No | `.` | Repository directory, lockfile path, or CycloneDX/SPDX JSON path |
| `config-path` | No | `cra.config.json` | Optional CRA manufacturer and product metadata JSON |
| `fail-on-kev` | No | `true` | Fail the workflow step if any dependency matches the CISA KEV catalog |
| `min-score` | No | `0` | Fail the workflow step if the 0-100 CRA readiness score is below this integer |
| `offline` | No | `false` | Disable live `api.osv.dev` batch queries (BSI rules + bundled CISA KEV still run) |
| `upload-sarif` | No | `true` | Write SARIF 2.1.0 output (`cragate-results.sarif`) for GitHub Code Scanning |
| `license-key` | No | `""` | Optional offline-verified `CRAG1...` Pro key to build the 8-file Annex VII ZIP |
| `sme-simplified` | No | `false` | Use CRA Article 33(5) simplified Annex VII layout when building the Pro ZIP |
| `pack-output` | No | `cra-evidence.zip` | Output path for the generated Annex VII evidence ZIP (requires `license-key`) |

## Outputs

| Output | Description |
|---|---|
| `score` | Overall 0-100 deterministic CRA readiness score |
| `status` | Gate verdict (`PASS`, `WARN`, `FAIL`, or `KEV-24H`) |
| `kev-count` | Number of active CISA KEV matches detected |
| `osv-count` | Number of OSV.dev vulnerability advisories matched |
| `bsi-pass-count` | Number of BSI TR-03183-2 v2.1.0 checks passed |
| `sarif-file` | Path to generated SARIF 2.1.0 file (if enabled) |
| `pack-path` | Path to generated Annex VII evidence ZIP (when `license-key` is supplied) |

## What the Action Checks

1. **BSI TR-03183-2 v2.1.0 & NTIA Minimum Elements:** CycloneDX 1.6 / SPDX schema compliance, valid PURLs, supplier identity, ISO-8601 timestamps, hashes, and dependency graph integrity.
2. **Article 14 Vulnerability & KEV Screening:** Offline matching against bundled CISA KEV active exploits plus optional batched OSV.dev queries (sends PURL and version only; fails open if OSV is unreachable).
3. **Production License Hygiene:** Detects copyleft and `UNKNOWN` licenses across production dependencies across npm, pnpm, yarn, Python (`requirements.txt`, `poetry.lock`, `uv.lock`), Rust (`Cargo.lock`), and Go (`go.mod`).

## Legal Notice & Deterministic Tool Disclosure

- **Not Legal Advice (German RDG § 2) & Not a Notified Body:** CRAGate is a deterministic engineering and technical documentation utility mapped to Regulation (EU) 2024/2847 and BSI TR-03183-2 v2.1.0. It does not constitute legal advice under German RDG § 2 or Polish law, and it is not a Notified Body conformity assessment.
- **EU AI Act Art. 50:** CRAGate uses 100% deterministic parsing and regulatory mapping rules. No generative AI model generates scores, classifications, or technical documentation.
- **Operator:** techrelis Sp. z o.o., ul. Wincentego Pola 10/7, 38-200 Jasło, Polska (KRS 0001170930, NIP 6852359083, REGON 541619338, share capital 5 000,00 PLN).
- **Support & Web Pre-Flight Checker:** mikolaj@techrelis.com | https://cragate.techrelis.com/?utm_source=github&utm_campaign=exp6-gh-action
