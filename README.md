# ECON 342 Codex Data Labs

Public, reproducible data-analysis labs for **ECON 342 International Trade** at
Simon Fraser University.

These labs use real trade data and AI-assisted coding. Codex can help inspect,
write, run, and repair code. Students remain responsible for the economic
definitions, validation checks, and interpretation.

## Course design and student projects

In class, students explain trade models and do short calculations by hand. For their final project, pairs use AI-assisted research to develop a six-page Canadian policy memo, check their evidence, and defend a recommendation. The [course hub](https://vaguiarl.github.io/econ342-codex-labs/) explains the teaching design. [Selected student projects](https://vaguiarl.github.io/econ342-codex-labs/showcase/) include slide summaries and downloadable memos shared with the authors’ permission. Student authors retain copyright.

Lecture slides, study decks and the course podcast are available by request. [Request course materials](https://vaguiarl.github.io/econ342-codex-labs/#lecture-slides) or open [ECON 342 in SFU Canvas](https://canvas.sfu.ca/courses/16589/modules) as an enrolled student.

## Research companion

[Where did the lumber go?](https://vaguiarl.github.io/econ342-codex-labs/showcase/research/) compares the three B.C. lumber projects on common volumes. It includes an export market model, a test against sixteen years of shipments, and ordinary and synthetic difference-in-differences comparisons. The [replication guide](docs/showcase/research/) explains the calculation, the unstable results, and why they cannot establish a causal effect. The extension is separate from student-authored work.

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
The only submission exception is reviewed showcase material in `docs/showcase/`
with fresh permission from every author for public HTML and PDF publication
and agreed attribution. Student IDs, contact details, and private assessment
information remain excluded. Permission records and unapproved previews stay
outside this public repository.

## Data and licensing

Each lab contains a fixed classroom dataset and a manifest recording its
source, year, classification, dimensions, transformations, and SHA-256 hash.
Run `make verify-data` to check the downloaded files.

Original code is available under the MIT License. Original instructional text
is available under CC BY 4.0. Third-party data are not relicensed and remain
subject to their source terms. See [LICENSE.md](LICENSE.md) and
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
Student-authored showcase work is excluded from the repository's MIT and
CC BY grants; permission to host it does not grant a reuse license.
