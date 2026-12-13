# Third-party data notices

## UN Comtrade

The Week 2 interactive class uses 2023 merchandise-trade values retrieved from
the UN Comtrade API to compare Canada’s and the United States’ shares of world
exports by HS 2022 chapter:

- <https://comtradeapi.un.org/>
- <https://unstats.un.org/unsd/classifications/Econ>

The relative-specialization ratios are author calculations for teaching. They
describe observed trade shares and should not, by themselves, be interpreted
as causal estimates or immutable technological advantages. Third-party data
are not relicensed under this repository’s MIT or CC BY 4.0 terms and remain
subject to the source provider’s applicable terms.

## Harvard Growth Lab Atlas of Economic Complexity

The Week 3 classroom files were retrieved from the public GraphQL API of the
Growth Lab at Harvard University's *Atlas of Economic Complexity*:

- <https://atlas.hks.harvard.edu/>
- <https://github.com/harvard-growth-lab/api-docs/blob/main/atlas.md>

Underlying goods data are sourced by the Atlas from UN Comtrade. The files in
this repository were retrieved on September 28, 2026, and transformed into a
fixed 2024 HS92 four-digit country-product matrix for classroom analysis. See
the lab's `data/manifest.json` for the transformations and checksums.

The Atlas FAQ encourages reuse and adaptation with appropriate citation. These
third-party data are not relicensed under this repository's MIT or CC BY 4.0
terms and remain subject to the source providers' applicable terms.

Recommended citation:

> Growth Lab at Harvard University. *The Atlas of Economic Complexity*.
> Harvard Kennedy School. <https://atlas.hks.harvard.edu/>.

Method reference:

> Hidalgo, C. A., Klinger, B., Barabási, A.-L., and Hausmann, R. (2007).
> “The Product Space Conditions the Development of Nations.” *Science*,
> 317(5837), 482–487. <https://doi.org/10.1126/science.1144581>.

## Statistics Canada

The Week 4 interactive class uses Canadian merchandise-trade totals and
provincial trade values derived from Statistics Canada tables, including:

- Table 12-10-0173-01: <https://doi.org/10.25318/1210017301-eng>
- Table 36-10-0222-01: <https://doi.org/10.25318/3610022201-eng>
- Table 12-10-0171-01: <https://doi.org/10.25318/1210017101-eng>

Statistics Canada data are used under the Statistics Canada Open Licence.
Derived classroom values are identified by year and unit in the slides.

## CEPII Gravity and BACI

The Week 4 worldwide cross-section, trade network, and gravity estimates use
CEPII Gravity V202211 and BACI merchandise-trade data for 2019:

- CEPII Gravity: <https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=8>
- CEPII BACI: <https://www.cepii.fr/CEPII/en/bdd_modele/bdd_modele_item.asp?id=37>

The estimates and figures are author calculations for teaching. They are
descriptive, not causal, and third-party data remain subject to CEPII's terms.


## Podcast music

The course podcast *A Mill, a Home, and the Canadian Trade Puzzle* uses:

> 'Neon' by Scott Buckley - released under CC-BY 4.0. www.scottbuckley.com.au

- Track source: <https://www.scottbuckley.com.au/library/neon/>
- Licence: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
- Changes: excerpts from the original track, fades, level adjustment, and
  mixing with narration. No artist endorsement is implied.

*Four-Note Thread* is an original instrumental theme generated for ECON 342
with ElevenLabs Music. The narration is AI-generated in Victor Aguiar's
authorized voice. The episode's complete audience-facing music credits are
in [docs/podcast/music_credits.txt](docs/podcast/music_credits.txt), its audio
metadata, the listening page, and the transcript. Repository text and code
licences do not replace the third-party music licence.

## B.C. softwood lumber research companion

The [research companion](docs/showcase/research/) uses quantities from [BC Stats, International Commodity Exports Trade Data](https://open.canada.ca/data/en/dataset/ca3ad618-b023-4f22-b3f2-e9de1bee92d3), softwood workbook, December 2026 vintage. Adapted from Statistics Canada, International Trade Statistics. Contains information licensed under the [Open Government Licence – British Columbia](https://www2.gov.bc.ca/gov/content?id=A519A56BC2BF44E4A008B33FCF527F61). The source agencies do not endorse the analysis. Data preparation, methods, references and limits appear in the [replication notes](docs/showcase/research/README.md).
