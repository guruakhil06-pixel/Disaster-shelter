# Disaster Shelter Capacity & Allocation Optimizer (PS #55)

A client-side disaster relief management and allocation platform built with **React, TypeScript, Vite, Tailwind CSS, Recharts, Lucide React, and LocalStorage**.

- **College:** Rajeev Gandhi Memorial College of Engineering & Technology (Autonomous), Nandyal, Andhra Pradesh
- **Department:** Computer Science and Engineering (Data Science)
- **Academic Year:** 2026-2027
- **Project Mentor:** Dr. S. Karimulla Basha M.Tech. (PhD), Assistant Professor, Dept. of CSE (Data Science)
- **Team Members:** S. Akshaya (25091A3210), Y. Guru Akhil (25091A3244)

## How to Run

```bash
npm install
npm run dev
```

Run tests and production build:

```bash
npm run test:sample
npm run build
```

## Key Features

- **Home Dashboard:** Real-time metrics, occupancy breakdown bar chart, allocation donut chart, food availability chart, utilisation gauge, and activity feed.
- **Family & Shelter Registration:** Full CRUD with unique-ID validation, search, sorting, capacity progress bars, and automatic allocation consistency resets.
- **Allocation & Explainability:** Deterministic allocation run, per-family "Why this shelter?" evaluation trace, shelter-wise remaining summary, print view, and CSV export.
- **Shelter Monitoring:** Live occupancy cards, medical/availability filters, and occupancy vs distance chart.
- **Interactive Bipartite Visualization:** SVG graph with animated step-by-step matching, speed slider, Pause/Next Step controls, narration log, and `RESET DEMO`.
- **Algorithm & About Pages:** 10-step explanation, flowchart, pseudocode, OOP class diagram, complexity (`O(F × S)`), and project identity.

## Folder Structure

```text
src/
  domain/         # Pure TypeScript OOP classes (Family, Shelter, Allocation, AllocationEngine, sampleData)
  store/          # Reducer, ShelterContext, ToastContext, LocalStorage persistence
  pages/          # 9 application route pages
  components/     # Layout shell, modals, cards, badges, diagrams
  charts/         # Recharts data visualizations
  visualization/  # Interactive bipartite SVG graph and narration panel
  utils/          # CSV export utility
```

## Algorithm Note

This application uses **Greedy Nearest-Suitable-Shelter Allocation (bipartite model)**: families are evaluated in registration order, filtered against capacity, food (`FOOD_PER_MEMBER = 1`), and medical constraints, and matched to the nearest suitable shelter (with ties broken by registration order). It models suitability as a bipartite graph and is fast and fair by order, though not guaranteed to maximise global allocation count (global maximum matching / min-cost flow is noted as future scope).
