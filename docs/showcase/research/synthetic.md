# Synthetic difference-in-differences sensitivity check

Nova Scotia's U.S.-bound softwood shipment volume rises by **0.1711 log points** relative to the weighted covered-province comparison in this specification (an **18.66% relative ratio change**). This is a diagnostic observational contrast. The pre-only placebo is **−0.1139 log points**, and omitting Saskatchewan reverses the main estimate's sign. These results do not establish a causal exemption benefit or an export-promotion effect.

## Data and comparison

`quarters.csv` contains quarterly sums of observed monthly cubic metres from the [BC Stats softwood export workbook](https://catalogue.data.gov.bc.ca/dataset/ca3ad618-b023-4f22-b3f2-e9de1bee92d3/resource/c5b794b2-f067-46f4-9d75-5a9dff83573b/download/exp_softwood_exports.xlsx), sheet `Monthly-Prov`. All 320 province-quarter cells for 2010–2019 were independently checked against their three constituent monthly observations with exact agreement. The analysis logs these positive quarterly totals. The workbook labels its product series 440710. Continuity across HS revisions and alignment to the legal duty scope remain unverified.

The index province is NS. Candidate donors are NB, QC, ON, MB, SK, AB and BC. Main fitting uses 24 quarters, 2010Q1–2015Q4. The comparison period contains eight quarters, 2018Q1–2019Q4. All 2016–2017 observations are omitted. The direction is **NS minus covered provinces**, the same orientation as the ordinary DiD.

We proxy eligibility with provincial origin. We lack certification records. Preliminary duties initially covered Atlantic provinces. Certified NS-origin shipments were excluded in November 2017. Province totals do not reveal certification. [Official treatment scope and Atlantic explanation](https://www.international.gc.ca/controls-controles/softwood-bois_oeuvre/other-autres/faq.aspx?lang=eng). The earlier agreement expired in October 2015, so even the last pre quarter crosses a policy change. [Official historical background](https://www.international.gc.ca/controls-controles/softwood-bois_oeuvre/background-generalites.aspx?lang=eng).

## Estimator and numerical checks

The SDID estimator fits earlier Nova Scotia outcomes using nonnegative province weights that sum to one, with an intercept. Earlier quarter weights fit comparison provinces’ later means with an intercept and the same restrictions. The noise estimate is the sample standard deviation of donors' pre first differences. The unit penalty scale is noise times the fourth root of treated-unit count times post-period count. The time scale is noise times 10^-6. Each objective is mean squared residual plus squared penalty scale times squared weight norm. The final estimate subtracts the weighted pre gap from the average post gap.

This follows [Arkhangelsky et al., Synthetic Difference-in-Differences](https://doi.org/10.1257/aer.20190159) and the official implementation's [recipe](https://github.com/synth-inference/synthdid/blob/master/R/synthdid.R) and [objective](https://github.com/synth-inference/synthdid/blob/master/R/solver.R). We solve both objectives with SciPy SLSQP without sparsification. The R package uses Frank-Wolfe, so numerical results may differ. There are no covariates or seasonality adjustments beyond working at the quarterly frequency and fitting the observed series.

Weights sum to one and are nonnegative. For the main fit, the convex optimality gaps are below 2.3e-10. An independent weighted two-way fixed-effect regression reproduces the contrast to numerical tolerance. The script requires agreement within 1e-7. Five alternative starts for time weights reproduce the estimate within approximately 3e-15. The checks cover numerical implementation only.

## Results and sensitivity

| Specification | Log-point contrast |
|---|---:|
| Main | 0.171062 |
| Pre-only placebo: fit 2010–2013, compare 2014–2015 | -0.113862 |
| Omit NB | 0.144011 |
| Omit QC | 0.160206 |
| Omit ON | 0.098712 |
| Omit MB | 0.242289 |
| Omit SK | -0.007853 |
| Omit AB | 0.154702 |
| Omit BC | 0.089622 |

Main donor weights are NB 0.2854, QC 0.1789, ON 0.0338, MB 0, SK 0, AB 0.2369 and BC 0.2651. Time weights concentrate on 2010Q4 (0.3735) and 2015Q1 (0.6265), leaving the baseline sensitive to a narrow part of the available history. The intercept-adjusted pre fit has RMSE **0.1700 log points**. Each donor exclusion re-estimates both weights and the noise scale. Thus a zero unit weight does not imply irrelevance. MB and SK still enter the time-weight fit and noise calculation.

The negative pre-only placebo is evidence of material pre-period instability in this comparison. It is a falsification diagnostic. Its horizon matches the eight-quarter main comparison, but its shorter fitting span differs. The sign reversal on donor omission further weakens robustness. No confidence intervals, p-values or causal conclusion are supplied with one index province and this small, selected donor pool.

Remaining obligations include comparable untreated trends, stable exemption composition, no differential provincial supply shocks and no spillovers through shared U.S. lumber prices. B.C. wildfire supply disruption is an especially relevant donor concern. [Official 2017 sector report](https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/forestry/forest-industry-economics/economic-state/2017_economic_state_of_bc_forest_sector-no_appendix.pdf). Other donors can also have idiosyncratic shocks. Weight optimization does not establish any of these premises. The 2014–2015 placebo is unaffected by the 2017 measures but is not necessarily a period free of all other policy changes.

## Reproduction

Run `python synthetic.py` from an environment containing NumPy and SciPy. The script reads `quarters.csv` beside itself and overwrites `synthetic.json`. Optional first and second arguments specify alternate input and output paths. JSON records the input hash, every unit and time weight, penalties, fit diagnostics, quarterly gaps, donor exclusions and placebo. No private data, external services or inference resampling are used. No Lean proof or kernel certificate is claimed.
