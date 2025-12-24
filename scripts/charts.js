// scripts/charts.js - Enhanced with modern design and animations

// Enhanced color palette matching CSS
const colors = {
    air_quality: "#10b981",
    noise: "#f59e0b",
    congestion: "#3b82f6",
    road_safety: "#ef4444",
    physical_activity: "#8b5cf6",
    default: "#6b7280"
};

// Enhanced margins for better spacing
const margin = { top: 50, right: 30, bottom: 60, left: 70 };

// Helper to parse numbers with commas (e.g. "1,234")
const parseEuroFloat = (str) => {
    if (!str) return 0;
    if (typeof str === 'number') return str;
    return parseFloat(str.replace(',', '.'));
};

// Shared tooltip element
let sharedTooltip = null;

// Format number with commas
const formatNumber = (num) => {
    return num.toLocaleString('en-US', { maximumFractionDigits: 1 });
};

// Create enhanced tooltip
const createTooltip = () => {
    if (!sharedTooltip) {
        sharedTooltip = d3.select("body")
            .append("div")
            .attr("class", "tooltip")
            .style("opacity", 0);
    }
    return sharedTooltip;
};

// Add grid lines helper
const addGridLines = (svg, x, y, width, height) => {
    // Horizontal grid lines
    svg.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x)
            .tickSize(-height)
            .tickFormat("")
        );

    // Vertical grid lines
    svg.append("g")
        .attr("class", "grid")
        .call(d3.axisLeft(y)
            .tickSize(-width)
            .tickFormat("")
        );
};

// Main Data Loading & Processing
Promise.all([
    d3.dsv(";", "Data/Dataset level-1.csv"),
    d3.csv("Data/TS045-2021-4.csv"),
    d3.csv("Data/cleaned_air_quality.csv")
]).then(([level1Data, carData, airData]) => {
    
    console.log("Data loaded");

    // --- Process Level 1 Data ---
    const cobenefitsByLA = d3.rollup(level1Data, 
        v => ({
            air_quality: d3.sum(v, d => parseEuroFloat(d.air_quality)),
            noise: d3.sum(v, d => parseEuroFloat(d.noise)),
            congestion: d3.sum(v, d => parseEuroFloat(d.congestion)),
            road_safety: d3.sum(v, d => parseEuroFloat(d.road_safety)),
            physical_activity: d3.sum(v, d => parseEuroFloat(d.physical_activity)),
            nation: v[0].nation
        }),
        d => d.local_authority
    );

    // --- Process Car Data ---
    const carOwnershipByLA = new Map();
    const carGroups = d3.group(carData, d => d["Lower tier local authorities"]);

    carGroups.forEach((rows, la) => {
        const validRows = rows.filter(d => d["Car or van availability (5 categories) Code"] !== "-8");
        const totalHouseholds = d3.sum(validRows, d => +d.Observation);
        
        if (totalHouseholds > 0) {
            const noCar = d3.sum(validRows.filter(d => d["Car or van availability (5 categories) Code"] === "0"), d => +d.Observation);
            const oneCar = d3.sum(validRows.filter(d => d["Car or van availability (5 categories) Code"] === "1"), d => +d.Observation);
            const twoPlusCars = d3.sum(validRows.filter(d => ["2", "3"].includes(d["Car or van availability (5 categories) Code"])), d => +d.Observation);

            carOwnershipByLA.set(la, {
                pct_no_car: (noCar / totalHouseholds) * 100,
                pct_1_car: (oneCar / totalHouseholds) * 100,
                pct_2plus_cars: (twoPlusCars / totalHouseholds) * 100
            });
        }
    });

    // --- Process Air Quality Data ---
    const airQualityByLA = new Map();
    airData.forEach(d => {
        airQualityByLA.set(d.local_authority, {
            no2: +d.NO2,
            pm10: +d.PM10,
            pm2_5: +d.PM2_5
        });
    });

    // --- Merge All Data ---
    const mergedData = [];
    
    cobenefitsByLA.forEach((value, key) => {
        const la = key;
        const carInfo = carOwnershipByLA.get(la) || { pct_no_car: 0, pct_1_car: 0, pct_2plus_cars: 0 };
        const airInfo = airQualityByLA.get(la) || { no2: null };

        const total_cobenefit = value.air_quality + value.noise + value.congestion + value.road_safety + value.physical_activity;

        const normCar = carInfo.pct_2plus_cars / 60;
        const normBenefit = total_cobenefit / 15;
        const normAir = airInfo.no2 ? airInfo.no2 / 15 : 0;
        const priority_score = normCar + normBenefit + normAir;

        mergedData.push({
            local_authority: la,
            nation: value.nation,
            ...value,
            total_cobenefit: total_cobenefit,
            ...carInfo,
            ...airInfo,
            priority_score: priority_score
        });
    });

    console.log("Merged Data Sample:", mergedData[0]);

    // --- Render Charts ---
    renderChart1(mergedData);
    renderChart2(mergedData);
    renderChart3(mergedData);
    renderChart4(mergedData);
    renderChart5(mergedData);
    renderChart6(mergedData);
    renderChart7(mergedData);

}).catch(err => console.error("Error loading data:", err));


// --- Enhanced Chart Functions ---

function renderChart1(data) {
    // Histogram: % households with 2+ cars
    const container = d3.select("#chart1");
    container.html(""); // Clear container
    
    const containerWidth = container.node().getBoundingClientRect().width;
    const containerHeight = container.node().getBoundingClientRect().height;
    const width = containerWidth - margin.left - margin.right;
    const height = containerHeight - margin.top - margin.bottom;

    const svg = container.append("svg")
        .attr("width", containerWidth)
        .attr("height", containerHeight)
        .attr("viewBox", `0 0 ${containerWidth} ${containerHeight}`)
        .attr("preserveAspectRatio", "xMidYMid meet")
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.pct_2plus_cars) * 1.05])
        .range([0, width])
        .nice();

    const histogram = d3.bin()
        .value(d => d.pct_2plus_cars)
        .domain(x.domain())
        .thresholds(x.ticks(25));

    const bins = histogram(data);

    const y = d3.scaleLinear()
        .domain([0, d3.max(bins, d => d.length) * 1.1])
        .range([height, 0])
        .nice();

    // Add grid lines
    addGridLines(svg, x, y, width, height);

    // Axes
    const xAxis = d3.axisBottom(x)
        .tickFormat(d => d + "%")
        .ticks(8);

    const yAxis = d3.axisLeft(y)
        .ticks(6);

    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .attr("class", "axis")
        .call(xAxis);

    svg.append("g")
        .attr("class", "axis")
        .call(yAxis);

    // Axis labels
    svg.append("text")
        .attr("class", "axis-label")
        .attr("x", width / 2)
        .attr("y", height + 45)
        .style("text-anchor", "middle")
        .text("Households with 2+ cars (%)");
    
    svg.append("text")
        .attr("class", "axis-label")
        .attr("transform", "rotate(-90)")
        .attr("y", -50)
        .attr("x", -height / 2)
        .style("text-anchor", "middle")
        .text("Number of Local Authorities");

    // Create gradient for bars
    const gradient = svg.append("defs")
        .append("linearGradient")
        .attr("id", "histogramGradient")
        .attr("x1", "0%")
        .attr("y1", "0%")
        .attr("x2", "0%")
        .attr("y2", "100%");

    gradient.append("stop")
        .attr("offset", "0%")
        .attr("stop-color", colors.air_quality)
        .attr("stop-opacity", 1);

    gradient.append("stop")
        .attr("offset", "100%")
        .attr("stop-color", colors.congestion)
        .attr("stop-opacity", 0.8);

    // Bars with animation
    const bars = svg.selectAll("rect")
        .data(bins)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", d => x(d.x0))
        .attr("width", d => Math.max(0, x(d.x1) - x(d.x0) - 1))
        .attr("y", height)
        .attr("height", 0)
        .attr("fill", "url(#histogramGradient)")
        .attr("rx", 2)
        .attr("ry", 2);

    // Animate bars
    bars.transition()
        .duration(800)
        .delay((d, i) => i * 20)
        .attr("y", d => y(d.length))
        .attr("height", d => height - y(d.length));

    // Add tooltip
    const tooltip = createTooltip();
    bars.on("mouseover", function(event, d) {
            d3.select(this).attr("opacity", 0.7);
            tooltip.transition().duration(200).style("opacity", 0.95);
            tooltip.html(`<strong>Range: ${d.x0.toFixed(1)}% - ${d.x1.toFixed(1)}%</strong><br/>Count: ${d.length} authorities`)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 28) + "px");
        })
        .on("mouseout", function() {
            d3.select(this).attr("opacity", 1);
            tooltip.transition().duration(200).style("opacity", 0);
        });
}

function renderChart2(data) {
    // Stacked Bar: Top 10 LAs by total co-benefit
    const top10 = data.sort((a, b) => b.total_cobenefit - a.total_cobenefit).slice(0, 10);
    
    const container = d3.select("#chart2");
    container.html("");
    
    const containerWidth = container.node().getBoundingClientRect().width;
    const containerHeight = container.node().getBoundingClientRect().height;
    const width = containerWidth - margin.left - margin.right;
    const height = containerHeight - margin.top - margin.bottom;

    const svg = container.append("svg")
        .attr("width", containerWidth)
        .attr("height", containerHeight)
        .attr("viewBox", `0 0 ${containerWidth} ${containerHeight}`)
        .attr("preserveAspectRatio", "xMidYMid meet")
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const subgroups = ["air_quality", "noise", "congestion", "road_safety", "physical_activity"];
    const groups = top10.map(d => d.local_authority);

    const x = d3.scaleBand()
        .domain(groups)
        .range([0, width])
        .padding(0.25);

    const y = d3.scaleLinear()
        .domain([0, d3.max(top10, d => d.total_cobenefit) * 1.1])
        .range([height, 0])
        .nice();

    const color = d3.scaleOrdinal()
        .domain(subgroups)
        .range([colors.air_quality, colors.noise, colors.congestion, colors.road_safety, colors.physical_activity]);

    const stackedData = d3.stack()
        .keys(subgroups)
        .order(d3.stackOrderNone)
        .offset(d3.stackOffsetNone)
        (top10);

    // Add grid lines
    addGridLines(svg, x, y, width, height);

    // Axes
    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .attr("class", "axis")
        .call(d3.axisBottom(x))
        .selectAll("text")
            .attr("transform", "translate(-10,0)rotate(-45)")
            .style("text-anchor", "end")
            .style("font-size", "11px");

    svg.append("g")
        .attr("class", "axis")
        .call(d3.axisLeft(y).ticks(6));

    // Legend - Enhanced
    const legend = svg.append("g")
        .attr("class", "legend")
        .attr("transform", `translate(${width - 120}, 10)`);

    const legendItems = legend.selectAll("g")
        .data(subgroups.slice().reverse())
        .enter().append("g")
        .attr("class", "legend-item")
        .attr("transform", (d, i) => `translate(0,${i * 22})`);

    legendItems.append("rect")
        .attr("width", 16)
        .attr("height", 16)
        .attr("rx", 3)
        .attr("fill", d => color(d));

    legendItems.append("text")
        .attr("x", 20)
        .attr("y", 12)
        .style("font-size", "11px")
        .style("fill", "#4a5568")
        .text(d => d.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()));

    // Stacked bars with animation
    const bars = svg.append("g")
        .selectAll("g")
        .data(stackedData)
        .enter().append("g")
        .attr("fill", d => color(d.key));

    bars.selectAll("rect")
        .data(d => d)
        .enter().append("rect")
        .attr("class", "bar")
        .attr("x", d => x(d.data.local_authority))
        .attr("width", x.bandwidth())
        .attr("y", height)
        .attr("height", 0)
        .attr("rx", 3)
        .attr("ry", 3)
        .on("mouseover", function(event, d) {
            d3.select(this).attr("opacity", 0.8);
            const tooltip = createTooltip();
            tooltip.transition().duration(200).style("opacity", 0.95);
            const value = (d[1] - d[0]).toFixed(2);
            tooltip.html(`<span class="tooltip-title">${d.data.local_authority}</span><br/>${d.key.replace(/_/g, ' ')}: ${value}`)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 28) + "px");
        })
        .on("mouseout", function() {
            d3.select(this).attr("opacity", 1);
            createTooltip().transition().duration(200).style("opacity", 0);
        });

    // Animate bars
    bars.selectAll("rect")
        .transition()
        .duration(600)
        .delay((d, i) => i * 30)
        .attr("y", d => y(d[1]))
        .attr("height", d => y(d[0]) - y(d[1]));
}

function renderChart3(data) {
    // Scatter: Car dependence vs Total Co-benefit
    const container = d3.select("#chart3");
    container.html("");
    
    const containerWidth = container.node().getBoundingClientRect().width;
    const containerHeight = container.node().getBoundingClientRect().height;
    const width = containerWidth - margin.left - margin.right;
    const height = containerHeight - margin.top - margin.bottom;

    const svg = container.append("svg")
        .attr("width", containerWidth)
        .attr("height", containerHeight)
        .attr("viewBox", `0 0 ${containerWidth} ${containerHeight}`)
        .attr("preserveAspectRatio", "xMidYMid meet")
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.pct_2plus_cars) * 1.05])
        .range([0, width])
        .nice();

    const y = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.total_cobenefit) * 1.1])
        .range([height, 0])
        .nice();

    // Add grid lines
    addGridLines(svg, x, y, width, height);

    // Axes
    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .attr("class", "axis")
        .call(d3.axisBottom(x).ticks(8));

    svg.append("g")
        .attr("class", "axis")
        .call(d3.axisLeft(y).ticks(6));

    // Axis labels
    svg.append("text")
        .attr("class", "axis-label")
        .attr("x", width / 2)
        .attr("y", height + 45)
        .style("text-anchor", "middle")
        .text("Households with 2+ cars (%)");

    svg.append("text")
        .attr("class", "axis-label")
        .attr("transform", "rotate(-90)")
        .attr("y", -50)
        .attr("x", -height / 2)
        .style("text-anchor", "middle")
        .text("Total Co-benefit Score");

    // Tooltip
    const tooltip = createTooltip();

    // Create gradient for dots
    const gradient = svg.append("defs")
        .append("radialGradient")
        .attr("id", "scatterGradient")
        .attr("cx", "50%")
        .attr("cy", "50%")
        .attr("r", "50%");

    gradient.append("stop")
        .attr("offset", "0%")
        .attr("stop-color", colors.congestion)
        .attr("stop-opacity", 1);

    gradient.append("stop")
        .attr("offset", "100%")
        .attr("stop-color", colors.air_quality)
        .attr("stop-opacity", 0.8);

    // Dots with animation
    const dots = svg.append("g")
        .selectAll("circle")
        .data(data)
        .enter()
        .append("circle")
        .attr("class", "dot")
        .attr("cx", d => x(d.pct_2plus_cars))
        .attr("cy", height)
        .attr("r", 0)
        .style("fill", colors.congestion)
        .style("opacity", 0.75)
        .on("mouseover", function(event, d) {
            d3.select(this)
                .attr("r", 7)
                .style("opacity", 1);
            tooltip.transition().duration(200).style("opacity", 0.95);
            tooltip.html(`<span class="tooltip-title">${d.local_authority}</span><br/>2+ Cars: ${d.pct_2plus_cars.toFixed(1)}%<br/>Co-benefit Score: ${formatNumber(d.total_cobenefit)}`)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 28) + "px");
        })
        .on("mouseout", function() {
            d3.select(this)
                .attr("r", 5)
                .style("opacity", 0.75);
            tooltip.transition().duration(200).style("opacity", 0);
        });

    // Animate dots
    dots.transition()
        .duration(800)
        .delay((d, i) => i % 20 * 10)
        .attr("cy", d => y(d.total_cobenefit))
        .attr("r", 5);
}

function renderChart4(data) {
    // Scatter: NO2 vs Air Quality Co-benefit (Wales only)
    const walesData = data.filter(d => d.no2 !== null && d.no2 !== undefined);

    const container = d3.select("#chart4");
    container.html("");
    
    const containerWidth = container.node().getBoundingClientRect().width;
    const containerHeight = container.node().getBoundingClientRect().height;
    const width = containerWidth - margin.left - margin.right;
    const height = containerHeight - margin.top - margin.bottom;

    const svg = container.append("svg")
        .attr("width", containerWidth)
        .attr("height", containerHeight)
        .attr("viewBox", `0 0 ${containerWidth} ${containerHeight}`)
        .attr("preserveAspectRatio", "xMidYMid meet")
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear()
        .domain([0, d3.max(walesData, d => d.no2) * 1.1])
        .range([0, width])
        .nice();

    const y = d3.scaleLinear()
        .domain([0, d3.max(walesData, d => d.air_quality) * 1.1])
        .range([height, 0])
        .nice();

    // Create beautiful gradient for dots
    const dotGradient = svg.append("defs")
        .append("radialGradient")
        .attr("id", "dotGradient4")
        .attr("cx", "30%")
        .attr("cy", "30%")
        .attr("r", "70%");

    dotGradient.append("stop")
        .attr("offset", "0%")
        .attr("stop-color", "#10b981")
        .attr("stop-opacity", 1);

    dotGradient.append("stop")
        .attr("offset", "70%")
        .attr("stop-color", "#059669")
        .attr("stop-opacity", 0.9);

    dotGradient.append("stop")
        .attr("offset", "100%")
        .attr("stop-color", "#047857")
        .attr("stop-opacity", 0.7);

    // Add shadow filter for depth
    const filter = svg.append("defs")
        .append("filter")
        .attr("id", "dotShadow")
        .attr("x", "-50%")
        .attr("y", "-50%")
        .attr("width", "200%")
        .attr("height", "200%");

    filter.append("feGaussianBlur")
        .attr("in", "SourceAlpha")
        .attr("stdDeviation", 2)
        .attr("result", "blur");

    filter.append("feOffset")
        .attr("in", "blur")
        .attr("dx", 1)
        .attr("dy", 1)
        .attr("result", "offsetBlur");

    const feMerge = filter.append("feMerge");
    feMerge.append("feMergeNode").attr("in", "offsetBlur");
    feMerge.append("feMergeNode").attr("in", "SourceGraphic");

    // Add grid lines
    addGridLines(svg, x, y, width, height);

    // Axes - matching other charts
    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .attr("class", "axis")
        .call(d3.axisBottom(x).ticks(8));

    svg.append("g")
        .attr("class", "axis")
        .call(d3.axisLeft(y).ticks(6));

    // Axis labels - matching other charts
    svg.append("text")
        .attr("class", "axis-label")
        .attr("x", width / 2)
        .attr("y", height + 45)
        .style("text-anchor", "middle")
        .text("Current NO₂ (µg/m³)");

    svg.append("text")
        .attr("class", "axis-label")
        .attr("transform", "rotate(-90)")
        .attr("y", -50)
        .attr("x", -height / 2)
        .style("text-anchor", "middle")
        .text("Air Quality Co-benefit Score");

    // Tooltip
    const tooltip = createTooltip();

    // Enhanced dots with gradient and shadow
    const dots = svg.append("g")
        .selectAll("circle")
        .data(walesData)
        .enter()
        .append("circle")
        .attr("class", "dot")
        .attr("cx", d => x(d.no2))
        .attr("cy", height)
        .attr("r", 0)
        .style("fill", "url(#dotGradient4)")
        .style("filter", "url(#dotShadow)")
        .style("opacity", 0.85)
        .style("stroke", "#ffffff")
        .style("stroke-width", 1.5)
        .on("mouseover", function(event, d) {
            d3.select(this)
                .attr("r", 9)
                .style("opacity", 1)
                .style("stroke-width", 2.5);
            tooltip.transition().duration(200).style("opacity", 0.95);
            tooltip.html(`<span class="tooltip-title">${d.local_authority}</span><br/>NO₂: ${d.no2.toFixed(1)} µg/m³<br/>Air Quality Gain: ${formatNumber(d.air_quality)}`)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 28) + "px");
        })
        .on("mouseout", function() {
            d3.select(this)
                .attr("r", 7)
                .style("opacity", 0.85)
                .style("stroke-width", 1.5);
            tooltip.transition().duration(200).style("opacity", 0);
        });

    // Animate dots with staggered delay
    dots.transition()
        .duration(800)
        .delay((d, i) => i * 20)
        .ease(d3.easeCubicOut)
        .attr("cy", d => y(d.air_quality))
        .attr("r", 7);
}

function renderChart5(data) {
    // Horizontal Bar: Top 10 Welsh LAs by NO2
    const walesData = data.filter(d => d.no2 !== null && d.no2 !== undefined)
                          .sort((a, b) => b.no2 - a.no2)
                          .slice(0, 10);

    const container = d3.select("#chart5");
    container.html("");
    
    const containerWidth = container.node().getBoundingClientRect().width;
    const containerHeight = container.node().getBoundingClientRect().height;
    const width = containerWidth - margin.left - margin.right;
    const height = containerHeight - margin.top - margin.bottom;

    const svg = container.append("svg")
        .attr("width", containerWidth)
        .attr("height", containerHeight)
        .attr("viewBox", `0 0 ${containerWidth} ${containerHeight}`)
        .attr("preserveAspectRatio", "xMidYMid meet")
        .append("g")
        .attr("transform", `translate(${margin.left + 40},${margin.top})`); // Extra left margin for names

    const x = d3.scaleLinear()
        .domain([0, d3.max(walesData, d => d.no2) * 1.1])
        .range([0, width - 40])
        .nice();

    const y = d3.scaleBand()
        .range([0, height])
        .domain(walesData.map(d => d.local_authority))
        .padding(0.15);


    // Add grid lines
    svg.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x)
            .tickSize(-height)
            .tickFormat("")
        );

    // Axes - matching other charts
    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .attr("class", "axis")
        .call(d3.axisBottom(x).ticks(6));

    svg.append("g")
        .attr("class", "axis")
        .call(d3.axisLeft(y));

    // Create enhanced gradient with multiple stops for depth
    const gradient = svg.append("defs")
        .append("linearGradient")
        .attr("id", "barGradient5")
        .attr("x1", "0%")
        .attr("y1", "0%")
        .attr("x2", "100%")
        .attr("y2", "0%");

    gradient.append("stop")
        .attr("offset", "0%")
        .attr("stop-color", "#3b82f6")
        .attr("stop-opacity", 1);

    gradient.append("stop")
        .attr("offset", "50%")
        .attr("stop-color", "#10b981")
        .attr("stop-opacity", 1);

    gradient.append("stop")
        .attr("offset", "100%")
        .attr("stop-color", "#059669")
        .attr("stop-opacity", 0.95);

    // Add shadow filter for bars
    const barFilter = svg.append("defs")
        .append("filter")
        .attr("id", "barShadow5")
        .attr("x", "-20%")
        .attr("y", "-20%")
        .attr("width", "140%")
        .attr("height", "140%");

    barFilter.append("feGaussianBlur")
        .attr("in", "SourceAlpha")
        .attr("stdDeviation", 3)
        .attr("result", "blur");

    barFilter.append("feOffset")
        .attr("in", "blur")
        .attr("dx", 2)
        .attr("dy", 2)
        .attr("result", "offsetBlur");

    const feMergeBar = barFilter.append("feMerge");
    feMergeBar.append("feMergeNode").attr("in", "offsetBlur");
    feMergeBar.append("feMergeNode").attr("in", "SourceGraphic");

    // Bars with enhanced styling
    const bars = svg.selectAll("rect")
        .data(walesData)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", x(0))
        .attr("y", d => y(d.local_authority))
        .attr("width", 0)
        .attr("height", y.bandwidth())
        .attr("fill", "url(#barGradient5)")
        .attr("filter", "url(#barShadow5)")
        .attr("rx", 6)
        .attr("ry", 6)
        .style("stroke", "#ffffff")
        .style("stroke-width", 0.5)
        .on("mouseover", function(event, d) {
            d3.select(this)
                .attr("opacity", 0.85)
                .style("stroke-width", 2);
            const tooltip = createTooltip();
            tooltip.transition().duration(200).style("opacity", 0.95);
            tooltip.html(`<span class="tooltip-title">${d.local_authority}</span><br/>NO₂: ${d.no2.toFixed(1)} µg/m³`)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 28) + "px");
        })
        .on("mouseout", function() {
            d3.select(this)
                .attr("opacity", 1)
                .style("stroke-width", 0.5);
            createTooltip().transition().duration(200).style("opacity", 0);
        });

    // Animate bars
    bars.transition()
        .duration(700)
        .delay((d, i) => i * 60)
        .ease(d3.easeCubicOut)
        .attr("width", d => x(d.no2) - x(0));

    // Add value labels on bars with better spacing (no bold)
    const labels = svg.selectAll(".bar-label")
        .data(walesData)
        .enter()
        .append("text")
        .attr("class", "bar-label")
        .attr("x", x(0))
        .attr("y", d => y(d.local_authority) + y.bandwidth() / 2)
        .attr("dy", "0.35em")
        .style("font-size", "13px")
        .style("fill", "#111827")
        .style("letter-spacing", "0.03em")
        .style("opacity", 0)
        .text(d => d.no2.toFixed(1));

    // Animate labels with more spacing from bars
    labels.transition()
        .duration(700)
        .delay((d, i) => i * 60 + 350)
        .attr("x", d => Math.min(x(d.no2) + 15, width - 5))
        .style("opacity", 1);
        
    svg.append("text")
        .attr("x", (width - 40) / 2)
        .attr("y", -10)
        .style("text-anchor", "middle")
        .text("Top 10 Welsh Authorities by NO₂");
}

function renderChart6(data) {
    // Horizontal Bar: Top 10 Priority LAs
    const priorityData = data.sort((a, b) => b.priority_score - a.priority_score).slice(0, 10);

    const container = d3.select("#chart6");
    container.html("");
    
    const containerWidth = container.node().getBoundingClientRect().width;
    const containerHeight = container.node().getBoundingClientRect().height;
    const width = containerWidth - margin.left - margin.right;
    const height = containerHeight - margin.top - margin.bottom;

    const svg = container.append("svg")
        .attr("width", containerWidth)
        .attr("height", containerHeight)
        .attr("viewBox", `0 0 ${containerWidth} ${containerHeight}`)
        .attr("preserveAspectRatio", "xMidYMid meet")
        .append("g")
        .attr("transform", `translate(${margin.left + 50},${margin.top})`);

    const x = d3.scaleLinear()
        .domain([0, d3.max(priorityData, d => d.priority_score) * 1.1])
        .range([0, width - 50])
        .nice();

    const y = d3.scaleBand()
        .range([0, height])
        .domain(priorityData.map(d => d.local_authority))
        .padding(0.15);

    // Add grid lines
    svg.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x)
            .tickSize(-height)
            .tickFormat("")
        );

    // Axes
    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .attr("class", "axis")
        .call(d3.axisBottom(x).ticks(6));

    svg.append("g")
        .attr("class", "axis")
        .call(d3.axisLeft(y));

    // Create gradient
    const gradient = svg.append("defs")
        .append("linearGradient")
        .attr("id", "barGradient6")
        .attr("x1", "0%")
        .attr("y1", "0%")
        .attr("x2", "100%")
        .attr("y2", "0%");

    gradient.append("stop")
        .attr("offset", "0%")
        .attr("stop-color", colors.road_safety)
        .attr("stop-opacity", 1);

    gradient.append("stop")
        .attr("offset", "100%")
        .attr("stop-color", colors.physical_activity)
        .attr("stop-opacity", 0.9);

    // Bars with animation
    const bars = svg.selectAll("rect")
        .data(priorityData)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", x(0))
        .attr("y", d => y(d.local_authority))
        .attr("width", 0)
        .attr("height", y.bandwidth())
        .attr("fill", colors.road_safety)
        .attr("rx", 4)
        .attr("ry", 4)
        .on("mouseover", function(event, d) {
            d3.select(this).attr("opacity", 0.8);
            const tooltip = createTooltip();
            tooltip.transition().duration(200).style("opacity", 0.95);
            tooltip.html(`<strong>${d.local_authority}</strong><br/>Priority Score: ${d.priority_score.toFixed(2)}<br/>Co-benefit: ${formatNumber(d.total_cobenefit)}`)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 28) + "px");
        })
        .on("mouseout", function() {
            d3.select(this).attr("opacity", 1);
            createTooltip().transition().duration(200).style("opacity", 0);
        });

    // Animate bars
    bars.transition()
        .duration(600)
        .delay((d, i) => i * 50)
        .attr("width", d => x(d.priority_score) - x(0));
}

function renderChart7(data) {
    // Bar Chart: Total Co-benefits by Type (Sum across all LAs)
    const totals = {
        "Air Quality": d3.sum(data, d => d.air_quality),
        "Noise": d3.sum(data, d => d.noise),
        "Congestion": d3.sum(data, d => d.congestion),
        "Road Safety": d3.sum(data, d => d.road_safety),
        "Physical Activity": d3.sum(data, d => d.physical_activity)
    };

    const chartData = Object.entries(totals)
        .map(([key, value]) => ({ key, value }))
        .sort((a, b) => b.value - a.value);

    const container = d3.select("#chart7");
    container.html("");
    
    const containerWidth = container.node().getBoundingClientRect().width;
    const containerHeight = container.node().getBoundingClientRect().height;
    const width = containerWidth - margin.left - margin.right;
    const height = containerHeight - margin.top - margin.bottom;

    const svg = container.append("svg")
        .attr("width", containerWidth)
        .attr("height", containerHeight)
        .attr("viewBox", `0 0 ${containerWidth} ${containerHeight}`)
        .attr("preserveAspectRatio", "xMidYMid meet")
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleBand()
        .range([0, width])
        .domain(chartData.map(d => d.key))
        .padding(0.3);

    const y = d3.scaleLinear()
        .domain([0, d3.max(chartData, d => d.value) * 1.1])
        .range([height, 0])
        .nice();

    // Add grid lines
    addGridLines(svg, x, y, width, height);

    // Axes
    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .attr("class", "axis")
        .call(d3.axisBottom(x));

    svg.append("g")
        .attr("class", "axis")
        .call(d3.axisLeft(y).ticks(6).tickFormat(d => formatNumber(d)));

    // Color mapping
    const colorMap = {
        "Air Quality": colors.air_quality,
        "Noise": colors.noise,
        "Congestion": colors.congestion,
        "Road Safety": colors.road_safety,
        "Physical Activity": colors.physical_activity
    };

    // Bars with animation
    const bars = svg.selectAll("rect")
        .data(chartData)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", d => x(d.key))
        .attr("width", x.bandwidth())
        .attr("y", height)
        .attr("height", 0)
        .attr("fill", d => colorMap[d.key])
        .attr("rx", 4)
        .attr("ry", 4)
        .on("mouseover", function(event, d) {
            d3.select(this).attr("opacity", 0.8);
            const tooltip = createTooltip();
            tooltip.transition().duration(200).style("opacity", 0.95);
            tooltip.html(`<span class="tooltip-title">${d.key}</span><br/>Total: ${formatNumber(d.value)}`)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 28) + "px");
        })
        .on("mouseout", function() {
            d3.select(this).attr("opacity", 1);
            createTooltip().transition().duration(200).style("opacity", 0);
        });

    // Animate bars
    bars.transition()
        .duration(600)
        .delay((d, i) => i * 100)
        .attr("y", d => y(d.value))
        .attr("height", d => height - y(d.value));

    // Add value labels on bars (no bold)
    bars.append("text")
        .attr("x", d => x(d.key) + x.bandwidth() / 2)
        .attr("y", d => y(d.value) - 5)
        .attr("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#111827")
        .style("letter-spacing", "0.02em")
        .text(d => formatNumber(d.value))
        .style("opacity", 0)
        .transition()
        .duration(600)
        .delay((d, i) => i * 100 + 300)
        .style("opacity", 0.95);
}
