# Worthy of Them

> They've always been worthy. Now it's our turn.

*From the project's founding brief: "We are finally ready to step up and be worthy of the companionship given to us by these miraculous beings."*

Worthy of Them is an entry for the PetFinder.my "AI Fur Good" research hackathon on Kaggle. It is a hopeful fundraising idea for shelter animals. A donor sees an animal, the path it is on without help, and one possible future with help. Each gift flips a card on a four-step game plan: **the vet, two real needs, going home.**

**Live demo:** https://worthy-of-them.vercel.app (sandbox only)

## What you will see
1. Tap the picture. A short story plays: a quiet "waiting" scene, then *"But what if you could change his life?"*, then a hopeful scene. There is a Skip button, and repeat visits go straight to the cards.
2. Four cards, each with a price. Giving an amount flips that card and every card to its left. Funding only moves forward.
3. At 100% funded, every donor gets a printable copy of the whole story, six panels, signed "Thank you for my life!".
4. Risk is shown for groups only, such as "About X in 10 animals like him are never adopted". It is never a percentage for one animal.

## Honest labels (disclosures)
- **AI art.** Pictures marked "AI-illustrated" were made by an image model from a real photo, keeping the animal's real markings. They are illustrations, not photos. Each one is labeled on screen and in the printable. Every cached image gets a human check against the real photo before it ships.
- **Sandbox payments.** No real money moves. There are no real donors, no personal data and no card details. Donor records are synthetic.
- **Sample data.** Animals shown are sample or historical. None is presented as available for adoption. The demo animal is already adopted, so his "without help" side is labeled hypothetical.
- **No live data.** Nothing here scrapes, crawls or queries the live PetFinder.my site.

## Repo layout
| Path | What it is |
|---|---|
| `notebook/furgood_pipeline.ipynb` | Model story: load data, features, two calibrated heads, validation, cohort wording, per-animal goals, demo export, cost table |
| `app/public/` | The static front end (plain HTML, CSS and JS, no build step) |
| `app/public/data/demo.json` | What the front end reads. The notebook's export step writes this shape |
| `app/public/img/<animal-id>/` | Cached art. Nothing is generated while someone views the page |
| `docs/` | Concept, cost table and validation notes |

## Run it
Front end (any static server will do):
```
cd app/public
python3 -m http.server 8000     # then open http://localhost:8000
```
Notebook:
1. Download the official adoption data from the competition page on Kaggle (you must accept its rules). Put the training file at `data/official_animals.csv`. The `data/` folder is ignored by git on purpose.
2. Open `notebook/furgood_pipeline.ipynb` and run all cells. Without the file it runs in a labeled synthetic smoke-test mode, and those numbers must never be quoted.
3. The export step writes `export/demo.json` and `export/cost_per_1000_users.csv`.

## Sample input and output
Input (one animal in `demo.json`): a name, four cards with RM prices, cached image paths and labels.
Output (screen): the story, the four flip cards, a funding bar and the printable. Funding Benner (RM 450 in sandbox) flips all four cards and shows the printable.

## Model (see `docs/validation.md`)
Classical machine learning only: calibrated random forests with two heads, "overlooked" (waited 31+ days) and "never adopted". No AI or model calls happen when someone views the page, so the cost story is simple. See `docs/cost.md`.

## Data and licensing
- Data: the PetFinder.my Adoption Prediction data from the competition, downloaded by you under the competition's rules. It is not redistributed here. No outside datasets are used.
- Code: Apache-2.0. See `LICENSE`.

## Status
Early build. The front end has one finished example animal, with placeholder crops standing in for the vet, need and going-home art. The remaining demo animals come from the notebook export on the official data. Open items are in `docs/status.md`.
