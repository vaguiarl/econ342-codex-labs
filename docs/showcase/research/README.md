# Where did the lumber go?

[Read the illustrated course analysis](https://vaguiarl.github.io/econ342-codex-labs/showcase/research/). This extension compares the three student memos about Japan and B.C. lumber. A separate [student memo on China and the EU](../projects/overseas-markets/) asks how additional sales and redirected orders affect risk. The other two memos examine clothing prices and power for computing. Their data overlap, their outcomes differ and their scenarios lack independent sampling errors. We compare the magnitudes using a common denominator where possible. There is no pooled policy estimate.

## Reproduce the analysis

From this directory, run these commands with Python 3.12 in a virtual environment. The published CSVs suffice. Run the optional extraction first only to reconstruct them from the original vintage.

```sh
python -m pip install -r requirements.txt
# Optional, only with the exact December 2026 workbook
# python extract.py /path/to/exp_softwood_exports.xlsx
python synthetic.py
python analysis.py
python verify.py
```

Open the parent site via a static HTTP server. The page reads local `results.js`. The Python program checks the hash of the panel used by the synthetic estimator. It checks market clearing, the zero-change benchmark, the recovered price threshold and the two-shock inverse calculation. The [synthetic note](synthetic.md) records the optimization, comparison weights, numerical checks and limitations. The full outputs are in [synthetic.json](synthetic.json).

## Source and units

The Province of British Columbia publishes the [BC Stats international commodity export series](https://open.canada.ca/data/en/dataset/ca3ad618-b023-4f22-b3f2-e9de1bee92d3) and [rolling softwood workbook](https://catalogue.data.gov.bc.ca/dataset/ca3ad618-b023-4f22-b3f2-e9de1bee92d3/resource/c5b794b2-f067-46f4-9d75-5a9dff83573b/download/exp_softwood_exports.xlsx). Data adapted from Statistics Canada, International Trade Statistics, December 2026 custom extract. Contains information licensed under the [Open Government Licence – British Columbia](https://www2.gov.bc.ca/gov/content?id=A519A56BC2BF44E4A008B33FCF527F61). Neither government endorses this analysis. The workbook changes over time. The exact SHA-256 is in [extract.py](extract.py). A later vintage needs an explicit revision check.

* [markets.csv](markets.csv) uses Annual-Dest for 2010–2025, checked against Monthly-Dest. Columns are B.C. export quantities in cubic metres. China refers to mainland China, Korea to South Korea. Non-U.S. volume equals world less U.S. volume. A 10% fall in U.S. sales requires growth of 0.1 times U.S. shipments divided by the candidate markets’ original shipments if they alone must replace all losses.
* [quarters.csv](quarters.csv) sums Monthly-Prov for each province and quarter in 2010–2019, checked against Annual-Prov. All columns beyond year and quarter are U.S.-bound m³. Province and destination sheets disagree in 2019 for B.C. (12,957,770 and 12,787,813 m³). The annual Nova Scotia–B.C. comparison changes from +36.48% to +37.38% if the second figure replaces the first. Neither the workbook’s historical 440710 label nor provincial origin proves duty coverage for individual entries.
* The eight decline years are all consecutive-year comparisons in the 2010–2025 window with lower U.S. shipment volumes. The six simultaneous declines are a sample count. A shared fall cannot identify a decline in demand or tell us how much more would have been lost without diversification.

## Structural exercise

One common normalized mill-price index clears a partial-equilibrium market for B.C. exports. United States volume is fixed at the specified reduced level. Japan and remaining buyers have constant-elasticity demand. A Japan-specific wedge reduction lowers its delivered price at a given mill price. The supply curve describes export quantities, including the possibility of diverting output to domestic uses. It does not describe total production.

For baseline world volume Q, U.S. volume U, Japan J, other R, U.S. loss fraction l and Japanese price cut c, solve

```
Q p^eta = U (1 - l) + J [p (1 - c)]^(-epsilon) + R p^(-epsilon)
```

Export supply strictly increases and total demand strictly decreases with positive price and positive elasticities. Their limits guarantee a unique solution. At the price that restores baseline export volume, p = 1, the required cut is 1 − (1 + lU/J)^(−1/epsilon). With the default 2024 baseline and assumed elasticities of 1 and 3, the required cut is 22.59%. This is a delivered-price equivalent. Whether freight costs could fall that far, who would pay and whether net benefits are positive are separate questions.

Each historical reconstruction imposes that year's realized U.S. loss, using the previous year's quantities and no Japan wedge change. The resulting common price must fall and non-U.S. demand must rise. The observed sign disagrees in six cases. In the two-shock exercise, the implied 2025 export supply and overseas demand multipliers at common price p are the observed world-volume ratio divided by p and the non-U.S. volume ratio times p cubed. Quantities alone leave a continuum of possible shocks. A comparable grade-specific price would help distinguish them. The elasticities are assumptions throughout.

## Historical comparison and audit

The index province is Nova Scotia. The exposure is eligibility for the new Atlantic exclusion in full calendar years. Qualifying, certified products were excluded on November 8, 2017. [Global Affairs Canada](https://www.international.gc.ca/controls-controles/softwood-bois_oeuvre/other-autres/faq.aspx?lang=eng) describes the origin requirements. The [earlier agreement](https://www.international.gc.ca/controls-controles/softwood-bois_oeuvre/background-generalites.aspx?lang=eng) expired in October 2015. The [2016 petition and provisional duties in 2017](https://www.international.gc.ca/controls-controles/softwood-bois_oeuvre/recent.aspx?lang=eng) motivate omitting both transition years. The design does not encode a permanent duty rate, estimate effective exposure or test a Japanese export program.

Annual DiD computes the mean log change for Nova Scotia less that for New Brunswick or B.C. between 2014–15 and 2018–19. Exponentiate the difference and subtract one for the relative change. The earlier diagnostic compares 2012–13 and 2014–15. For a comparison to synthetic DiD on the same sample we also give every earlier quarter and each of the seven comparison provinces equal weight. The earlier annual diagnostic and the synthetic placebo differ in their windows and aggregation. An estimate that varies with province, timing or donor pool offers weak guidance for causal decisions. Certification, parallel trends, seasonality, differential supply shocks, product mix and trade diversion remain unresolved. No standard errors or inference are claimed.

[Lean-DiD](https://github.com/vaguiarl/lean-did) checked the [declared annual calendar](design.json) under Lean 4.35.0. The [certificate](calendar-check.json) reports kernel_checked true and structural_status passed. All six annual baseline–target pairs admit exactly NB and BC within the three-province declaration. The main and sensitivity estimates use only those comparisons. See [generated cases](Cases.lean) and the [compiler log](lean-check.txt). To reproduce the check use the verifier version identified in the certificate with an empty output directory.

```sh
python /path/to/lean-did/scripts/verify_design.py design.json --output-dir /path/to/new-audit
```

The proof checks observed dates, the assumed two-year exclusion window and eligible controls within the declared pool. It cannot verify historical coding, the placebo, synthetic weights, market equations, parallel trends, spillovers, or causal interpretation.
