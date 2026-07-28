# **Orders Dashboard**

Welcome to the _Software Engineering_ lab!

This lab contains a basic application to view Orders data for a fictional storefront. This document contains a list of milestones to work towards, which are representative of the baseline skills expected of a Software Engineer.

The intention is that you do this lab the _old-fashioned way_. The use of AI tools is discouraged. AI tools have their place, and they have become an essential part of most developers' real workflows. However, the purpose of this lab is to help you identify gaps that may affect your day-to-day work.

It is encouraged that you keep a note (use a notebook, apple note, plain text file, or whatever works for you) whenever you get stuck. In such situations, seek help from your mentor and peers. By the end, you should have a comprehensive list of areas of study and things to improve.

> **Side Note:** Keeping notes for yourself going forward is a great way to keep yourself honest about your goals and improvement over time.

Goals are somewhat ambiguous on purpose. Knowing how to move forward without complete clarity is part of the work.

## Setup
1. Pre-requisites:
    - Git
    - [Homebrew](https://brew.sh) (on Mac)
    - Your IDE of choice
2. Fork this repository into your Xtillion github account
3. Clone the repository to your local machine

## Project Structure
```sh
orders-dashboard/
├── backend/                      # FastAPI service (RCSR) — flat-file storage today
│   ├── app/
│   │   ├── main.py               # app wiring: CORS, routers, error handlers
│   │   ├── core/                 # cross-cutting infra
│   │   │   ├── settings.py        # env-driven config (pydantic-settings)
│   │   │   ├── logger.py          # structlog setup
│   │   │   ├── router.py          # route registration under /api
│   │   │   ├── health_routes.py
│   │   │   └── errors/            # AppError hierarchy + global handlers
│   │   └── api/
│   │       └── orders/           # one feature module (RCSR layering)
│   │           ├── routes.py      # HTTP endpoints (thin)
│   │           ├── controller.py  # pass-through orchestration
│   │           ├── service.py     # business logic + validation
│   │           ├── repository.py  # flat-file store — THE seam (-> Postgres)
│   │           ├── ingest.py      # Excel parsing (pandas)
│   │           └── models.py      # Pydantic request/response models
│   ├── tests/                    # pytest suite
│   ├── pyproject.toml            # dependencies + ruff config (uv)
│   └── .env.example
├── frontend/                     # React + Vite dashboard (TanStack Query, shadcn/ui)
│   ├── src/
│   │   ├── app.tsx               # dashboard layout
│   │   ├── main.tsx              # React entry point
│   │   ├── api/client.ts         # backend client + query functions
│   │   ├── components/           # dashboard-stats, orders-table, trends, upload-orders, ui/
│   │   └── lib/                  # shared types + helpers
│   ├── vite.config.ts            # dev proxy -> backend
│   └── package.json
├── data/                         # order spreadsheets
│   ├── orders-small.xlsx         # sample uploads (small / sample / large)
│   ├── orders-sample.xlsx
│   └── orders-large.xlsx
├── Makefile                      # one task runner for backend + frontend
└── README.md                     # this file — lab overview + milestones
```

- **Backend** — see [`backend/README.md`](backend/README.md).
- **Frontend** — see [`frontend/README.md`](frontend/README.md).

# Milestones
Use this list to track progress:
- [ ] 1A: Get the code running
- [ ] 1B: Containerize the application
- [ ] 2A: Spin up a real database
- [ ] 2B: Connect the database
- [ ] 3A: Order API
- [ ] 3B: New Order UI
- [ ] 4A: Continuous Integration

## 1A: Get the code running
Install Python, npm, and all project dependencies. Take advantage of the included Makefile (you may need to install [Make](https://www.gnu.org/software/make/)).

> **Side Note:** Makefiles are a great way to quickly set up a project and to wrap complex commands. Your future teammates will appreciate well-written makefiles that make setting up a breeze.

Once dependencies are installed, run the code and open the app in a web browser. Try uploading one of the excel files from `data/`.

## 1B: Containerize the application
Running all components of an app from the terminal is unreliable and too dependent on a developer's local environment. To make this app runnable anywhere, it must be containerized. Download and set up [Docker](https://www.docker.com).

You will need to write a [`Dockerfile`](https://docs.docker.com/reference/dockerfile/) for each component (one for the frontend and one for the backend). The Dockerfile defines the [Image](https://www.geeksforgeeks.org/devops/what-is-docker-image/) for each sub-component of your application.

It is recommended that you also write a [`docker-compose.yml`](https://docs.docker.com/compose/). As the name implies, this file _orchestrates_ how your Images communicate with each other, what parameters they received, etc.

If you have never written these files by hand, have no fear! Feel free to browse examples on the internet and our internal Xtillion Repositories:
- [X-Review](https://github.com/xtillion/X-Review)
- [X-Portal](https://github.com/xtillion/portal)

This application is very simple, so the docker files will be simple as well. Consider what elements are actually needed rather than just copy pasting large chunks of another file.

> **Tip:** Since this is a development server, I recommend looking into _Hot Module Reloading (HMR)_. Setting up your docker-compose this way will allow your app to refresh on changes to the code, making development smoother.

_**Goal:**_ If someone else were to download this repository, they should be able to get the app up and running with a single terminal command. Get your mentor or a peer to pull your repository and attempt to run the app with a single command.

_**Bonus:**_ Implement the command `make setup`. If a user runs this command, it should install all Python and npm dependencies, set up the dev environment, build the docker Images, and run the application. I would encourage you to try this, even if you choose not to implement every single thing.


## 2A: Spin up a real database
All order data lives in a flat file that's rewritten on every upload and re-read on every request. This _technically_ makes the app work, but is not a sustainable solution in the long term.

Start by adding a Postgres image to your docker-compose. Build a schema file so that the database is spun up with the right schema. You do not have to define the final schema right now, but it might be helpful to define a test schema to make sure its working.

_**Goal:**_ When spinning up your development environment, a Postgres image should spin up with it. Make sure you define a volume so that data may be persisted.


## 2B: Connect the database
Now that you have a working database, change all endpoints to use that instead of reading and writing to the Excel.

You should have an endpoint to bulk insert the Excel data into the database. Ensure all of the necessary values are in place for the backend to connect to the DB.

After this, the Excel file should no longer be read or written on any request path.

_**Goal:**_ All API requests behave the same externally, but no longer use the Excel file.

_**Bonus:**_ Ensure that the backend deduplicates rows and orders.


## 3A: Order API
Currently, orders can only enter the system through a spreadsheet upload. Apps that replace an existing process often start this way, as many businesses run their processes extensively with Excel. Moving away from these Excels is a common occurrence.

Build the path a storefront would use: a single-order API and the in-app form that drives it.

Implement a `POST /api/orders` endpoint which validates one or more orders against a Pydantic model and inserts them, reusing the persistence layer. It should return the created IDs of the created orders.

> **Tip:** Use Swagger or `curl` to test the endpoint. Adding orders this way should make them appear in the existing orders table and trends.

_**Goal:**_ Endpoint validates input, inserts orders, and returns the IDs. Bad inputs, backend errors, and such return an [appropriate status code](https://en.wikipedia.org/wiki/List_of_HTTP_status_codes). The endpoint should have passing tests and there should be no regressions on existing features.


## 3B: New Order UI
The new endpoint needs a UI!

Build a form that submits to this endpoint. Consider where in the frontend this feature makes most sense. A separate tab? A button and a modal? What UI best accommodates adding one vs multiple orders at once?

_**Goal:**_ An in-app "Add order" form that submits to `POST /api/orders` and refreshes the dashboard automatically on success (invalidate the orders query), reusing the loading/error pattern already in the app.

_**Bonus:**_ Add client-side validation for the data models.


## 4A: Continuous Integration
I hope you have been writing tests!

It is common for projects to have deployed environments that pull directly from `main`. For this reason, it is important that `main` is protected at all costs.

For this reason, feature branches must often pass all tests before being allowed to merge. Add a GitHub Actions workflow that lints, tests, and builds the images.

Consider the following:
1. How do you lint and test each component locally?
2. Some of your tests may need a database. How will workflow provide one?

_**Goal:**_ The workflow must run on PR and push and succeed. Workflow must lint, test, and build the backend and frontend

_**Bonus:**_ The workflow has layer caching (pip, npm, docker buildx), a Python-version matrix, and a branch-protection rule requiring the check before merge.



