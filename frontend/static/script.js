let cpuGraph, memoryGraph, processGraph

const chartDefaults = {
  options: {
    responsive: true,
    animation: { duration: 800 },
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8892b0', font: { size: 11 } } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8892b0', font: { size: 11 } } }
    }
  }
}

function createGraphs() {
  cpuGraph = new Chart(document.getElementById("cpuGraph"), {
    type: "line",
    data: { labels: [], datasets: [{ label: "CPU %", data: [], borderColor: "#ff6b6b", backgroundColor: "rgba(255,107,107,0.1)", fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: "#ff6b6b" }] },
    options: { ...chartDefaults.options }
  })

  memoryGraph = new Chart(document.getElementById("memoryGraph"), {
    type: "line",
    data: { labels: [], datasets: [{ label: "Memory %", data: [], borderColor: "#4ecdc4", backgroundColor: "rgba(78,205,196,0.1)", fill: true, tension: 0.4, pointRadius: 3, pointBackgroundColor: "#4ecdc4" }] },
    options: { ...chartDefaults.options }
  })

  processGraph = new Chart(document.getElementById("processGraph"), {
    type: "bar",
    data: { labels: [], datasets: [{ label: "Processes", data: [], backgroundColor: "rgba(167,139,250,0.5)", borderColor: "#a78bfa", borderWidth: 1, borderRadius: 4 }] },
    options: { ...chartDefaults.options }
  })
}

function getStatus(value, type) {
  if (type === "cpu" || type === "mem") {
    if (value > 85) return ["Critical", "status-critical"]
    if (value > 60) return ["Warning", "status-warning"]
    return ["Normal", "status-normal"]
  }
  if (type === "proc") {
    if (value > 300) return ["Critical", "status-critical"]
    if (value > 200) return ["Warning", "status-warning"]
    return ["Normal", "status-normal"]
  }
}

function updateCard(valueId, barId, statusId, value, max, type) {
  document.getElementById(valueId).textContent = type === "proc" ? value : value + "%"
  document.getElementById(barId).style.width = Math.min((value / max) * 100, 100) + "%"
  const [label, cls] = getStatus(value, type)
  const el = document.getElementById(statusId)
  el.textContent = label
  el.className = "status-badge " + cls
}

function loadGraph() {
  const device = document.getElementById("deviceSelect").value
  document.getElementById("errorBanner").style.display = "none"

  fetch("/api/metrics")
    .then(res => res.json())
    .then(data => {
      document.getElementById("loadingOverlay").style.display = "none"

      const filtered = data.filter(row => row.device_id === device).reverse()

      cpuGraph.data.labels = []
      memoryGraph.data.labels = []
      processGraph.data.labels = []
      cpuGraph.data.datasets[0].data = []
      memoryGraph.data.datasets[0].data = []
      processGraph.data.datasets[0].data = []

      let latest = null

      filtered.forEach((row, i) => {
        const t = new Date(row.timestamp).toLocaleTimeString()
        cpuGraph.data.labels.push(t)
        cpuGraph.data.datasets[0].data.push(row.cpu_usage)
        memoryGraph.data.labels.push(t)
        memoryGraph.data.datasets[0].data.push(row.memory_usage)
        processGraph.data.labels.push(t)
        processGraph.data.datasets[0].data.push(row.process_count)
        latest = row
      })

      cpuGraph.update()
      memoryGraph.update()
      processGraph.update()

      if (latest) {
        updateCard("cpuValue", "cpuBar", "cpuStatus", latest.cpu_usage, 100, "cpu")
        updateCard("memValue", "memBar", "memStatus", latest.memory_usage, 100, "mem")
        updateCard("procValue", "procBar", "procStatus", latest.process_count, 400, "proc")
        document.getElementById("predValue").textContent = latest.prediction || "--"
        document.getElementById("suggestionText").textContent = latest.suggestion || "--"
      }

      document.getElementById("lastUpdated").textContent = "Updated: " + new Date().toLocaleTimeString()
    })
    .catch(() => {
      document.getElementById("loadingOverlay").style.display = "none"
      document.getElementById("errorBanner").style.display = "block"
    })
}

function populateDevices() {
  fetch("/api/metrics")
    .then(res => res.json())
    .then(data => {
      const devices = [...new Set(data.map(r => r.device_id))]
      const sel = document.getElementById("deviceSelect")
      sel.innerHTML = devices.map(d => `<option value="${d}">${d}</option>`).join("")
      loadGraph()
    })
    .catch(() => {
      document.getElementById("loadingOverlay").style.display = "none"
      document.getElementById("errorBanner").style.display = "block"
    })
}

function toggleTheme() {
  const html = document.documentElement
  const isDark = html.getAttribute("data-theme") === "dark"
  html.setAttribute("data-theme", isDark ? "light" : "dark")

  const gridColor = isDark ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.05)"
  const tickColor = isDark ? "#5c6480" : "#8892b0"

  ;[cpuGraph, memoryGraph, processGraph].forEach(chart => {
    chart.options.scales.x.grid.color = gridColor
    chart.options.scales.y.grid.color = gridColor
    chart.options.scales.x.ticks.color = tickColor
    chart.options.scales.y.ticks.color = tickColor
    chart.update()
  })
}

createGraphs()
populateDevices()
setInterval(loadGraph, 5000)
