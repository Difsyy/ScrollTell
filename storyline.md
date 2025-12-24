<!-- storyline.md -->

# Cleaner, Quieter, Safer Streets — by Swapping Short Car Trips

## Story goal & audience

This data story shows how **reducing car dependence for short trips** can unlock multiple co-benefits for communities across the UK.  
Using three datasets — **Co-Benefits Level 1**, **Census 2021 car availability (TS045)**, and **Welsh NO₂ air-quality data** — we reveal how everyday short journeys add up to impacts on:

- **Air quality**
- **Noise**
- **Congestion**
- **Road safety**
- **Physical activity**

The storyline is designed for **community groups, residents, students, and campaigners**. The tone should feel like “your city, your streets, your choices”, nudging people to think:  
> *“Do I really need the car for this trip?”*

---

## Key questions this scrollytelling page answers

1. **How many of our everyday trips are actually short enough that we don’t need a car?**  
2. **What changes in my area if we cut just a slice of short car trips?**  
3. **Are the most car-dependent places also the ones with the most to gain?**  
4. **Who is currently bearing the biggest burden of our car habits?**  
5. **Which local authorities should be the first movers on short-trip car reduction?**  
6. **If we choose not to change, what co-benefits are we leaving on the table?**

Each narrative section below should connect directly to at least one of these questions.

---

## 1) Most trips are short — and many households own several cars

**Key external data**

- In England, **25% of trips are under 1 mile and 70% are under 5 miles** (National Travel Survey).  
  Source: https://www.gov.uk/government/collections/national-travel-survey-statistics  

- NTS technical documentation confirms that short trips make up the majority of everyday journeys.  
  Source: https://doc.ukdataservice.ac.uk/doc/7553/mrdoc/pdf/7553_nts_technical_report-2021.pdf  

**Our dataset insight**

From **Census 2021 car availability (TS045, joined by local authority)**:

- Across ~331 local authorities, around **38% of households own 2+ cars** on average.  
- Around **21% have no car**, with a median of ~18%.  
- In the joined Level-1 + TS045 dataset, local authorities in the **top 20 for multi-car ownership** (≈52% of households with 2+ cars) also show **almost double the combined co-benefit score** compared to the least car-dependent areas (≈7.0 vs 3.8 on our total co-benefit index).

**Relatable framing**

> “If you make 10 trips this week, about **7 are short enough** to walk, wheel, cycle, or take the bus — and many of us still keep a second car on the driveway.”

**Suggested visuals**

- **Figure 1 – 01_hist_2plus_cars.png**  
  Histogram: “How many households own 2+ cars?” (x-axis: % households with 2+ cars; y-axis: number of local authorities).

- Optional sub-view: small multiples or a map showing **short-trip share + multi-car ownership** by local authority.

---

## 2) Air quality improves quickly when traffic drops

**Key external data**

- During the UK COVID-19 mobility dip, urban **NO₂ fell by around 42% on average** across 126 sites, with slightly larger drops at roadside locations.  
  Source: https://acp.copernicus.org/articles/20/15743/2020/  

- Cleaner lockdown air has been linked to a **41% reduction in adult asthma hospital admissions** in England.  
  Source: https://eng.ox.ac.uk/news/lockdown-air-quality-boost-helped-41-reduction-in-adult-asthma-hospital-stays  

**Our dataset insight**

- The Level-1 dataset gives each local authority an **“air_quality” co-benefit score**.  
  Authorities in the **top decile** have ≈**40% higher total co-benefit index** than the median.  
- In **Welsh authorities**, the joined air-quality dataset shows baseline **NO₂ typically around 6 μg/m³**, yet our model still predicts sizeable air-quality co-benefits from reducing short car trips — so even “cleaner” areas can get cleaner.

**Relatable framing**

> “A ~40% drop in NO₂ is like moving the traffic **two or three lanes further away** from where people are breathing.”

**Suggested visuals**

- **Figure 2 – 02_scatter_no2_vs_air_cobenefit.png**  
  Scatter plot: “Who breathes the worst air, and how much can they gain?”  
  x-axis: current NO₂ (μg/m³) from Welsh dataset,  
  y-axis: air-quality co-benefit score (Level-1).

- **Figure 3 – 03_bar_top10_no2_wales.png**  
  Horizontal bar chart: “Top 10 Welsh local authorities by NO₂.”

- Interaction idea: as the user scrolls a slider for “−20% short car trips”, NO₂ bubbles around schools shrink.

---

## 3) Streets get quieter — and healthier for sleep and learning

**Key external data**

- WHO recommends keeping **road-traffic noise below 53 dB Lden** to protect health; risks rise (heart disease, sleep disturbance, annoyance) above this level.  
  Source: https://cdn.who.int/media/docs/default-source/who-compendium-on-health-and-environment/who_compendium_noise_01042022.pdf  

- European Environment Agency analyses show that even **small reductions (1–3 dB)** can meaningfully cut health burdens because decibels are **logarithmic**.  
  Source: https://www.eea.europa.eu/en/analysis/indicators/health-impacts-of-exposure-to-1  

**Our dataset insight**

- Local authorities with high **“noise”** co-benefit scores often also have high **“congestion”** scores — showing the same traffic we remove for clean air also makes streets quieter.

**Relatable framing**

> “A **3 dB** drop is roughly like removing **one in every two identical noise sources** — it doesn’t just sound ‘a bit quieter’; it’s a real, noticeable relief.”

**Suggested visuals**

- Conceptual map / mock noise tile for one authority, with a slider:  
  “Now” vs “Scenario: fewer cars and calmer speeds”.

- In side-text, show how noise and congestion co-benefit bars shrink together when short trips are reduced.

---

## 4) Less congestion = time and money back

**Key external data**

- The INRIX 2024 Global Traffic Scorecard estimates UK drivers lost about **61–62 hours** to congestion in 2024, costing about **£581 per driver** and nearly **£7.8 billion nationally**.  
  Source: https://inrix.com/press-releases/2024-global-traffic-scorecard-uk/  

**Our dataset insight**

- In the joined Level-1 + TS045 dataset, local authorities with higher **“congestion”** co-benefit scores tend to be the same places with high multi-car ownership.  
- The correlation between **% of households with 2+ cars** and **total co-benefit score** is around **0.5** — meaning the most car-dependent places are also the ones that gain the most if those short trips are reduced.

**Relatable framing**

> “On average, we spend **2.5 days a year** stuck in traffic — time we could spend with family, studying, or resting.”

**Suggested visuals**

- **Figure 4 – 04_stacked_cobenefits_top10.png**  
  Stacked bar chart: “How co-benefits break down in the top 10 local authorities”.  
  Shows contributions from air quality, noise, congestion, road safety, physical activity.

- Optional hero numbers for the congestion section:  
  **Hours lost / Days lost / £ per driver**, with a toggle for “−10% car-km on trips <5 miles”.

---

## 5) Safer speeds and fewer conflict points cut serious injuries

**Key external data**

- The **Power Model** of road safety shows serious and fatal crash risk rises **non-linearly** with traffic speed. Small changes in mean speed lead to much larger changes in killed or seriously injured (KSI).  
  Overview: https://pubmed.ncbi.nlm.nih.gov/30472529/  

- Meta-analyses indicate that **10% reductions in mean speed or vehicle-kilometres** can yield **>10% reductions** in injury crashes.

**Our dataset insight**

- Level-1 provides a **“road_safety”** co-benefit score for each authority.  
- High-traffic, urban authorities often sit high on both **total co-benefit** and **road_safety** scores — meaning they stand to gain most from calming speeds and cutting short car trips.

**Relatable framing**

> “If a busy corridor sees **10% fewer vehicles** and speeds calm to **20 mph**, KSI risk can drop by **more than 10%** — fewer blue lights, fewer families impacted.”

**Suggested visuals**

- **Figure 5 – 05_scatter_2plus_vs_cobenefit.png**  
  Scatter plot: “Are more car-dependent places the ones with most to gain?”  
  x-axis: % households with 2+ cars; y-axis: total co-benefit score.

- Overlay concept: crash-heatmap background for one authority, fading as you simulate fewer short-trip car journeys.

---

## 6) People move more — “sneaky exercise” in daily life

**Key external data**

- A 2024 cohort study in **BMJ Public Health** found that people who walk or cycle to work have **lower risks of hospitalisation and cardiovascular disease** than private-vehicle commuters.  
  Source: https://bmjpublichealth.bmj.com/content/2/1/e001295  

- Coverage from the **British Safety Council** highlights around **9% lower risk of any hospitalisation** and **7% lower risk of mental-health-related prescriptions** among pedestrian commuters.  
  Source: https://www.britsafe.org/publications/safety-management-magazine/safety-management-magazine/2024/news/active-travel-may-lead-to-fewer-hospital-admissions/  

**Our dataset insight**

- The **“physical_activity”** co-benefit dominates in total volume when we sum across all local authorities — the biggest single co-benefit category if we cut short car trips.

**Relatable framing**

> “Two 10-minute walks on weekdays give **~100 minutes** of movement a week — already two-thirds of the WHO 150-minute recommendation, without ever ‘working out’.”

**Suggested visuals**

- **Figure 6 – 06_bar_total_cobenefits.png**  
  Bar chart: “What we leave on the table if we keep driving short trips”  
  x-axis: co-benefit type; y-axis: sum across local authorities.  
  Shows physical activity towering over other categories.

- Optional interactive: ring gauge that fills from 0 to 150 minutes/week as the user drags “short trips walked per week”.

---

## 7) Who should move first — and what if we don’t?

**Priority authorities**

- Build a simple **priority score** combining:
  - total co-benefit index  
  - % households with 2+ cars  
  - (where available) higher NO₂ / worse air quality  

- Rank local authorities to show where action on short trips would deliver **the biggest combined gains**.

**Suggested visual**

- **Figure 7 – 07_bar_priority_las.png**  
  Bar chart: “Top 10 local authorities to lead on short-trip car reduction”  
  x-axis: priority score; y-axis: local authority name.

**What we leave on the table**

Use the total sums of each co-benefit across all authorities to answer:

> “If we keep driving the same short trips, how much cleaner air, quieter sleep, saved time, avoided injuries, and ‘sneaky exercise’ are we throwing away?”

This becomes the emotional closing section that reinforces the call to action:  
**“For short trips, choose feet, wheels, or bikes first — and keep the car for when we truly need it.”**
