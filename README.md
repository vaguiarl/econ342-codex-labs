# ECON 342 Codex Data Labs

Public, reproducible data-analysis labs for **ECON 342 International Trade** at
Simon Fraser University.

These labs use real trade data and AI-assisted coding. Codex can help inspect,
write, run, and repair code. Students remain responsible for the economic
definitions, validation checks, and interpretation.

This is the public student repository. Selected student-facing classes are also
published here as interactive web slides. Instructor notes, solutions,
assessments, grading materials, and student submissions are maintained
separately in a private repository.

## Interactive classes

Open the live course hub at
<https://vaguiarl.github.io/econ342-codex-labs/>.

Each week has a full classroom deck and a shorter study deck. The web slides
include keyboard and touch navigation, accessible interactive figures, and
click-to-expand visuals.

| Week | Full class | Study version | Topic |
|---|---|---|---|
| 2 | [Interactive class](https://vaguiarl.github.io/econ342-codex-labs/week02/) | [Study deck](https://vaguiarl.github.io/econ342-codex-labs/week02/study/) | Comparative advantage and Canada–U.S. trade |
| 3 | [Interactive class](https://vaguiarl.github.io/econ342-codex-labs/week03/) | [Study deck](https://vaguiarl.github.io/econ342-codex-labs/week03/study/) | Product space and Canada’s possible next exports |
| 4 | [Interactive class](https://vaguiarl.github.io/econ342-codex-labs/week04/) | [Study deck](https://vaguiarl.github.io/econ342-codex-labs/week04/study/) | Gravity, distance, and trading partners |
| 6 | [Interactive class](https://vaguiarl.github.io/econ342-codex-labs/week06/) | [Study deck](https://vaguiarl.github.io/econ342-codex-labs/week06/study/) | Krugman model: scale, variety, monopolistic competition, and two-way trade |
| 7 | [Interactive class](https://vaguiarl.github.io/econ342-codex-labs/week07/) | [Study deck](https://vaguiarl.github.io/econ342-codex-labs/week07/study/) | Firm heterogeneity: exporter selection, entry, exit, and reallocation |
| 8 | [Interactive class](https://vaguiarl.github.io/econ342-codex-labs/week08/) | [Study deck](https://vaguiarl.github.io/econ342-codex-labs/week08/study/) | Heckscher–Ohlin, Stolper–Samuelson, Canadian adjustment evidence, and the distribution of gains and losses |
| 11 | [Interactive class](https://vaguiarl.github.io/econ342-codex-labs/week11/) | [Study deck](https://vaguiarl.github.io/econ342-codex-labs/week11/study/) | Trade, bargaining, and the cost of war; optional [Panama Canal experiment](https://vaguiarl.github.io/econ342-codex-labs/week11/model/) |
| 12 | [Final lecture](https://vaguiarl.github.io/econ342-codex-labs/week12/) | [Principles companion](https://vaguiarl.github.io/econ342-codex-labs/week12/study/) | Academic principles for success; [anonymous projects showcase](https://vaguiarl.github.io/econ342-codex-labs/week12/projects/) connecting the opening survey to Canadian trade evidence |

Week 6 assignment: [Market Scale, Political Size, and Canada's Future](https://vaguiarl.github.io/econ342-codex-labs/week06/econ342_scale_nations_ai_assignment.pdf)

The web version is the main classroom format; PDF remains useful for printing
and offline access.

## Course podcast

[**A Mill, a Home, and the Canadian Trade Puzzle**](https://vaguiarl.github.io/econ342-codex-labs/podcast/)
connects Canadian trade and risk to scale, exporting firms, and factor rewards.
The 30:22 episode has clickable chapters, a searchable transcript, licensed
music interludes, and nine Midterm 2 practice questions reviewing Weeks 6–8.
The new research paper is final-project enrichment, not additional Midterm 2 material.
The review revisits already covered material and begins at 20:16. Download the [transcript and source notes](https://vaguiarl.github.io/econ342-codex-labs/podcast/transcript.pdf).
Narration is AI-generated in Victor Aguiar's authorized voice.

## Available labs

| Week | Lab | Main question |
|---|---|---|
| 3 | [Canada in the Product Space](labs/week03-product-space/) | Which products are near Canada's existing export capabilities but still have RCA below one? |

## Get the files

Either clone the repository:

```bash
git clone https://github.com/vaguiarl/econ342-codex-labs.git
cd econ342-codex-labs
```

or select **Code → Download ZIP** on GitHub and extract the folder.

## Set up Python

Python 3.12 is recommended.

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

On Windows PowerShell, activate the environment with
`.venv\Scripts\Activate.ps1`.

Then create a team copy of the Week 3 starter:

```bash
make week03-start TEAM=team-XX
make week03-run TEAM=team-XX
```

Replace `team-XX` with the label assigned in class. The start command refuses
to overwrite an existing analysis.

## Optional Docker environment

If Docker Compose is installed:

```bash
docker compose build
docker compose run --rm labs make week03-start TEAM=team-XX
docker compose run --rm labs make week03-run TEAM=team-XX
```

## How each lab works

1. Read the lab guide before editing.
2. Audit the supplied data.
3. Verify one calculation manually.
4. Ask Codex to complete the starter program.
5. Inspect the tests and outputs yourself.
6. Interpret the result without overstating what the data establish.
7. Submit through the course submission channel, not GitHub.

Never commit names, student numbers, email addresses, submissions, or API
keys. Team work is stored under the ignored `work/` directory.

## Data and licensing

Each lab contains a fixed classroom dataset and a manifest recording its
source, year, classification, dimensions, transformations, and SHA-256 hash.
Run `make verify-data` to check the downloaded files.

Original code is available under the MIT License. Original instructional text
is available under CC BY 4.0. Third-party data are not relicensed and remain
subject to their source terms. See [LICENSE.md](LICENSE.md) and
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
