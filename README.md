<!-- README.md -->

# Cleaner, Quieter, Safer Streets — Short-Trip Car Reduction Scrollytelling

This project is an interactive **data scrollytelling website** that encourages people to **reduce car use for short trips** by showing the multiple co-benefits for their community.

The site is aimed at **community groups, residents, students, and campaigners** who want clear, visual evidence that everyday travel choices matter.

---

## Goal

Use real UK data to tell a compelling story:

- Most everyday trips are short enough to do **without a car**.
- Cutting a slice of short car trips can improve **air quality, noise, congestion, road safety, and physical activity**.
- The **most car-dependent places** are often the ones with **most to gain**.
- Some local authorities and neighbourhoods should be **priority targets** for action.
- If we don’t change, we are leaving a lot of **health and quality-of-life benefits** on the table.

The narrative structure and copy are defined in [`storyline.md`].

---

## Data

Place all CSVs under a `data/` folder:

1. `data/Dataset_level1.csv`  
   - Source: Co-Benefits Level 1  
   - One row per small area / local authority  
   - Expected columns (or similar):
     - `local_authority`
     - `nation`
     - `population`
     - `households`
     - `air_quality`
     - `noise`
     - `congestion`
     - `road_safety`
     - `physical_activity`
   - We also derive:
     - `total_cobenefit` = sum of the five co-benefit columns.

2. `data/TS045_2021_car_ownership.csv`  
   - Source: Census 2021 table TS045 (car or van availability).  
   - Aggregated to local-authority level.  
   - Expected columns:
     - `local_authority`
     - `pct_no_car`
     - `pct_1_car`
     - `pct_2plus_cars`

3. `data/cleaned_air_quality.csv`  
   - Source: Welsh NO₂ air-quality indicators (cleaned).  
   - One row per Welsh local authority.  
   - Expected columns:
     - `local_authority`
     - `no2_mean_ugm3` (annual mean NO₂ in μg/m³)
     - (Optional) additional pollutants or metrics.

> All joins are done on `local_authority`. For Welsh-only visuals, we join `cleaned_air_quality.csv` with the Level-1 subset where `nation == "Wales"`.

---

## Key views / charts to implement

Use the plots already prototyped in the EDA as inspiration:

1. **Histogram – multi-car households**  
   - File reference: `01_hist_2plus_cars.png`  
   - Answers: *“How many households own 2+ cars?”*

2. **Scatter – car dependence vs co-benefit potential**  
   - File reference: `05_scatter_2plus_vs_cobenefit.png`  
   - x: `% households with 2+ cars` (TS045)  
   - y: `total_cobenefit` (Level-1)

3. **Stacked bars – co-benefit breakdown (top 10 LAs)**  
   - File reference: `02_stacked_cobenefits_top10.png`  
   - Shows how air quality, noise, congestion, safety, and physical activity contribute in the highest-potential authorities.

4. **Scatter – current NO₂ vs air-quality co-benefit (Wales)**  
   - File reference: `02_scatter_no2_vs_air_cobenefit.png`  
   - Answers: *“Who breathes the worst air, and how much can they gain?”*

5. **Bars – top 10 Welsh authorities by NO₂**  
   - File reference: `03_bar_top10_no2_wales.png`

6. **Bars – priority authorities**  
   - File reference: `07_bar_priority_las.png`  
   - Uses a simple composite score (e.g. scaled `total_cobenefit` × `% 2+ cars` × normalised NO₂ where available).

7. **Bars – total co-benefits by type**  
   - File reference: `06_bar_total_cobenefits.png`  
   - Answers: *“What do we leave on the table if we keep driving short trips?”*

You can either recreate these charts with D3/Chart.js or use the existing images as static assets.

---

## UX & scrollytelling notes

- Overall style: **clean, modern, accessible**, with a focus on **short-trip reduction** (cars vs walking/wheeling/cycling).
- Use sections that match the headings in `storyline.md`:
  1. Most trips are short…
  2. Air gets cleaner…
  3. Streets get quieter…
  4. Congestion falls…
  5. Safety improves…
  6. People move more…
  7. Who should move first? / What we leave on the table.
- Each section should:
  - Show **one main visual**.
  - Include a short **headline takeaway** and **1–2 lines of explanation**.
  - Offer a simple **interaction** where possible (e.g. sliders for “% of short trips reduced”).

Call-to-action at the end:

> “For trips under 3–5 miles, try walking, wheeling, cycling, or taking the bus first. The co-benefits add up for everyone.”

---

## How Copilot should use this repo

When prompting Copilot:

- Tell it to **read `storyline.md` first** for content and narrative order.
- Tell it to **read the CSVs in `/data`** to build data-driven components.
- Ask it to generate:
  - A single-page scrollytelling site (e.g. Next.js + React + D3 or your preferred stack).
  - Re-usable chart components wired to the datasets above.
  - Responsive, accessible layout with clear typography and minimal but friendly colour palette.

This README and `storyline.md` together should give Copilot enough context to build an aesthetic, data-driven experience centred on **reducing short car trips**.
