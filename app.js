(() => {
  const STORAGE_KEY = "siteforce_manpower_logs_v1";

  const todayISO = () => {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    const local = new Date(d.getTime() - offset * 60000);
    return local.toISOString().split("T")[0];
  };

  const formatINR = (num) => {
    return "₹" + Math.round(num).toLocaleString("en-IN");
  };

  const getSampleData = (dateStr) => [
    {
      id: "mp-101",
      date: dateStr,
      contractor: "Shree Infra Engineers",
      zone: "Crusher House",
      shift: "General (08:00 - 17:00)",
      trade: "Fitter / Millwright",
      skillLevel: "Skilled",
      plannedCount: 14,
      actualCount: 13,
      dailyRate: 950,
      overtimeHrs: 6,
      safetyStatus: "Compliant",
      remarks: "Primary crusher base frame alignment & shim packing"
    },
    {
      id: "mp-102",
      date: dateStr,
      contractor: "Shree Infra Engineers",
      zone: "Crusher House",
      shift: "General (08:00 - 17:00)",
      trade: "Rigger",
      skillLevel: "Skilled",
      plannedCount: 10,
      actualCount: 10,
      dailyRate: 850,
      overtimeHrs: 4,
      safetyStatus: "Compliant",
      remarks: "50T Hydra lifting assistance for hopper segments"
    },
    {
      id: "mp-103",
      date: dateStr,
      contractor: "Apex Structural Works",
      zone: "Structural Erection",
      shift: "Day Shift (06:00 - 14:00)",
      trade: "Welder (TIG/ARC)",
      skillLevel: "Skilled",
      plannedCount: 12,
      actualCount: 9,
      dailyRate: 980,
      overtimeHrs: 0,
      safetyStatus: "Partial",
      remarks: "Conveyor gallery truss joint welding (3 welders on leave)"
    },
    {
      id: "mp-104",
      date: dateStr,
      contractor: "Vanguard Civil Corp",
      zone: "Civil Foundation",
      shift: "General (08:00 - 17:00)",
      trade: "Bar Bender",
      skillLevel: "Semi-Skilled",
      plannedCount: 16,
      actualCount: 15,
      dailyRate: 720,
      overtimeHrs: 0,
      safetyStatus: "Compliant",
      remarks: "Stacker-Reclaimer rail beam reinforcement tying"
    },
    {
      id: "mp-105",
      date: dateStr,
      contractor: "Vanguard Civil Corp",
      zone: "Civil Foundation",
      shift: "General (08:00 - 17:00)",
      trade: "Helper / Unskilled",
      skillLevel: "Unskilled",
      plannedCount: 25,
      actualCount: 24,
      dailyRate: 520,
      overtimeHrs: 8,
      safetyStatus: "Compliant",
      remarks: "Shuttering shifting, curing & housekeeping"
    },
    {
      id: "mp-106",
      date: dateStr,
      contractor: "Eastern BOP Erectors",
      zone: "BOP Mechanical",
      shift: "Evening Shift (14:00 - 22:00)",
      trade: "Gas Cutter",
      skillLevel: "Semi-Skilled",
      plannedCount: 6,
      actualCount: 6,
      dailyRate: 780,
      overtimeHrs: 2,
      safetyStatus: "Compliant",
      remarks: "Pipe rack gusset plate trimming & edge preparation"
    }
  ];

  // State
  let records = [];
  const reportDateInput = document.getElementById("reportDate");
  reportDateInput.value = todayISO();

  const loadRecords = () => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        records = JSON.parse(raw);
        return;
      } catch (e) {
        console.error("Failed to parse saved records:", e);
      }
    }
    records = getSampleData(reportDateInput.value);
    saveRecords();
  };

  const saveRecords = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  };

  // DOM References
  const form = document.getElementById("manpowerForm");
  const editIdInput = document.getElementById("editId");
  const formTitle = document.getElementById("formTitle");
  const submitBtn = document.getElementById("submitBtn");
  const cancelEditBtn = document.getElementById("cancelEditBtn");

  const searchInput = document.getElementById("searchInput");
  const filterZone = document.getElementById("filterZone");
  const filterSkill = document.getElementById("filterSkill");

  const tbody = document.getElementById("manpowerTbody");
  const emptyState = document.getElementById("emptyState");

  // Calculate single record cost (Standard 8h shift + 1.5x OT hourly rate)
  const calcRecordCost = (rec) => {
    const baseCost = rec.actualCount * rec.dailyRate;
    const hourlyRate = rec.dailyRate / 8;
    const otCost = (rec.overtimeHrs || 0) * hourlyRate * 1.5;
    return baseCost + otCost;
  };

  const getFilteredRecords = () => {
    const selectedDate = reportDateInput.value;
    const query = searchInput.value.trim().toLowerCase();
    const zoneVal = filterZone.value;
    const skillVal = filterSkill.value;

    return records.filter((r) => {
      if (r.date !== selectedDate) return false;
      if (zoneVal !== "ALL" && r.zone !== zoneVal) return false;
      if (skillVal !== "ALL" && r.skillLevel !== skillVal) return false;
      if (query) {
        const hay = `${r.contractor} ${r.trade} ${r.zone} ${r.remarks || ""}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });
  };

  const renderKPIs = (dayRecords) => {
    let totalPlanned = 0;
    let totalActual = 0;
    let skilledCount = 0;
    let unskilledCount = 0;
    let totalCost = 0;
    let totalOT = 0;

    dayRecords.forEach((r) => {
      totalPlanned += Number(r.plannedCount) || 0;
      totalActual += Number(r.actualCount) || 0;
      if (r.skillLevel === "Skilled" || r.skillLevel === "Semi-Skilled") {
        skilledCount += Number(r.actualCount) || 0;
      } else {
        unskilledCount += Number(r.actualCount) || 0;
      }
      totalCost += calcRecordCost(r);
      totalOT += Number(r.overtimeHrs) || 0;
    });

    const diff = totalActual - totalPlanned;
    const diffText = diff === 0 ? "On target" : diff > 0 ? `+${diff} surplus` : `${diff} shortfall`;

    document.getElementById("kpiTotal").textContent = totalActual;
    document.getElementById("kpiPlannedDiff").textContent = `vs ${totalPlanned} Planned (${diffText})`;

    const skilledPct = totalActual ? Math.round((skilledCount / totalActual) * 100) : 0;
    const unskilledPct = totalActual ? Math.round((unskilledCount / totalActual) * 100) : 0;

    document.getElementById("kpiSkilled").textContent = skilledCount;
    document.getElementById("kpiSkilledPct").textContent = `${skilledPct}% Skilled & Semi-Skilled`;

    document.getElementById("kpiUnskilled").textContent = unskilledCount;
    document.getElementById("kpiUnskilledPct").textContent = `${unskilledPct}% Helpers / Unskilled`;

    document.getElementById("kpiCost").textContent = formatINR(totalCost);
    document.getElementById("kpiOvertimeSub").textContent = `Incl. ${totalOT} OT hrs (1.5x)`;
  };

  const renderCharts = (dayRecords) => {
    const tradeContainer = document.getElementById("tradeBars");
    const zoneContainer = document.getElementById("zoneSummary");

    const tradeMap = {};
    const zoneMap = {};

    dayRecords.forEach((r) => {
      if (!tradeMap[r.trade]) tradeMap[r.trade] = { planned: 0, actual: 0 };
      tradeMap[r.trade].planned += Number(r.plannedCount) || 0;
      tradeMap[r.trade].actual += Number(r.actualCount) || 0;

      if (!zoneMap[r.zone]) zoneMap[r.zone] = { planned: 0, actual: 0 };
      zoneMap[r.zone].planned += Number(r.plannedCount) || 0;
      zoneMap[r.zone].actual += Number(r.actualCount) || 0;
    });

    const trades = Object.entries(tradeMap).sort((a, b) => b[1].actual - a[1].actual);
    const zones = Object.entries(zoneMap).sort((a, b) => b[1].actual - a[1].actual);

    document.getElementById("tradeCountBadge").textContent = `${trades.length} Trades`;
    document.getElementById("zoneCountBadge").textContent = `${zones.length} Zones`;

    if (trades.length === 0) {
      tradeContainer.innerHTML = `<p class="cell-sub">No deployment data for selected date.</p>`;
    } else {
      const maxVal = Math.max(...trades.map(([, v]) => Math.max(v.planned, v.actual)), 1);
      tradeContainer.innerHTML = trades
        .map(([trade, stats]) => {
          const pct = Math.min(100, Math.round((stats.actual / maxVal) * 100));
          const isShort = stats.actual < stats.planned;
          return `
            <div class="bar-row">
              <span class="bar-label" title="${trade}">${trade}</span>
              <div class="bar-track">
                <div class="bar-fill ${isShort ? "shortfall" : ""}" style="width: ${pct}%"></div>
              </div>
              <span class="bar-val">${stats.actual} / ${stats.planned}</span>
            </div>
          `;
        })
        .join("");
    }

    if (zones.length === 0) {
      zoneContainer.innerHTML = `<p class="cell-sub">No zone allocation recorded.</p>`;
    } else {
      zoneContainer.innerHTML = zones
        .map(([zone, stats]) => {
          const adherence = stats.planned ? Math.round((stats.actual / stats.planned) * 100) : 100;
          return `
            <div class="zone-item">
              <div>
                <strong>${zone}</strong>
                <div class="cell-sub">${adherence}% attendance against plan</div>
              </div>
              <div>
                <strong>${stats.actual}</strong> <span class="cell-sub">/ ${stats.planned}</span>
              </div>
            </div>
          `;
        })
        .join("");
    }
  };

  const renderTable = (filtered) => {
    if (filtered.length === 0) {
      tbody.innerHTML = "";
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");
    tbody.innerHTML = filtered
      .map((r) => {
        const skillBadge =
          r.skillLevel === "Skilled"
            ? "pill-skilled"
            : r.skillLevel === "Semi-Skilled"
            ? "pill-semi"
            : "pill-unskilled";

        const safetyBadge =
          r.safetyStatus === "Compliant"
            ? "pill-ok"
            : r.safetyStatus === "Partial"
            ? "pill-warn"
            : "pill-hold";

        const safetyLabel =
          r.safetyStatus === "Compliant"
            ? "TBT & PPE OK"
            : r.safetyStatus === "Partial"
            ? "PPE Pending"
            : "Safety Hold";

        const cost = calcRecordCost(r);

        return `
          <tr>
            <td>
              <div class="cell-main">${escapeHtml(r.contractor)}</div>
              <div class="cell-sub">${escapeHtml(r.zone)}</div>
            </td>
            <td>
              <div class="cell-main">${escapeHtml(r.trade)}</div>
              <div class="cell-sub">${escapeHtml(r.shift)}</div>
              ${r.remarks ? `<div class="cell-sub"><em>${escapeHtml(r.remarks)}</em></div>` : ""}
            </td>
            <td><span class="pill ${skillBadge}">${escapeHtml(r.skillLevel)}</span></td>
            <td class="num">
              <strong>${r.actualCount}</strong> / ${r.plannedCount}
            </td>
            <td class="num">${r.overtimeHrs || 0}h</td>
            <td class="num">${formatINR(cost)}</td>
            <td><span class="pill ${safetyBadge}">${safetyLabel}</span></td>
            <td>
              <div class="action-group">
                <button class="icon-btn" data-edit="${r.id}">Edit</button>
                <button class="icon-btn del" data-del="${r.id}">Del</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  };

  const escapeHtml = (str) => {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  };

  const refreshUI = () => {
    const selectedDate = reportDateInput.value;
    const dayRecords = records.filter((r) => r.date === selectedDate);
    const filteredRecords = getFilteredRecords();

    renderKPIs(dayRecords);
    renderCharts(dayRecords);
    renderTable(filteredRecords);
  };

  // Form Submit (Create or Update)
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const payload = {
      id: editIdInput.value || "mp-" + Date.now(),
      date: reportDateInput.value,
      contractor: document.getElementById("contractor").value.trim(),
      zone: document.getElementById("zone").value,
      shift: document.getElementById("shift").value,
      trade: document.getElementById("trade").value,
      skillLevel: document.getElementById("skillLevel").value,
      plannedCount: Number(document.getElementById("plannedCount").value),
      actualCount: Number(document.getElementById("actualCount").value),
      dailyRate: Number(document.getElementById("dailyRate").value),
      overtimeHrs: Number(document.getElementById("overtimeHrs").value) || 0,
      safetyStatus: document.getElementById("safetyStatus").value,
      remarks: document.getElementById("remarks").value.trim()
    };

    if (editIdInput.value) {
      const idx = records.findIndex((r) => r.id === editIdInput.value);
      if (idx !== -1) records[idx] = payload;
    } else {
      records.unshift(payload);
    }

    saveRecords();
    resetForm();
    refreshUI();
  });

  const resetForm = () => {
    form.reset();
    editIdInput.value = "";
    formTitle.textContent = "Log Daily Manpower";
    submitBtn.textContent = "Add Entry";
    cancelEditBtn.classList.add("hidden");
  };

  cancelEditBtn.addEventListener("click", resetForm);

  // Edit & Delete Table Delegation
  tbody.addEventListener("click", (e) => {
    const editId = e.target.getAttribute("data-edit");
    const delId = e.target.getAttribute("data-del");

    if (editId) {
      const rec = records.find((r) => r.id === editId);
      if (!rec) return;
      editIdInput.value = rec.id;
      document.getElementById("contractor").value = rec.contractor;
      document.getElementById("zone").value = rec.zone;
      document.getElementById("shift").value = rec.shift;
      document.getElementById("trade").value = rec.trade;
      document.getElementById("skillLevel").value = rec.skillLevel;
      document.getElementById("plannedCount").value = rec.plannedCount;
      document.getElementById("actualCount").value = rec.actualCount;
      document.getElementById("dailyRate").value = rec.dailyRate;
      document.getElementById("overtimeHrs").value = rec.overtimeHrs;
      document.getElementById("safetyStatus").value = rec.safetyStatus;
      document.getElementById("remarks").value = rec.remarks || "";

      formTitle.textContent = "Edit Manpower Entry";
      submitBtn.textContent = "Update Entry";
      cancelEditBtn.classList.remove("hidden");
      form.scrollIntoView({ behavior: "smooth" });
    }

    if (delId) {
      records = records.filter((r) => r.id !== delId);
      saveRecords();
      refreshUI();
    }
  });

  // Export CSV
  document.getElementById("exportCsvBtn").addEventListener("click", () => {
    const rows = getFilteredRecords();
    if (rows.length === 0) {
      alert("No records on this date to export.");
      return;
    }

    const headers = [
      "Date",
      "Contractor",
      "Work Zone",
      "Shift",
      "Trade",
      "Skill Class",
      "Planned",
      "Actual",
      "Daily Rate (INR)",
      "OT Hours",
      "Estimated Wage Cost (INR)",
      "Safety Status",
      "Remarks"
    ];

    const csvLines = [
      headers.join(","),
      ...rows.map((r) =>
        [
          r.date,
          `"${(r.contractor || "").replace(/"/g, '""')}"`,
          `"${r.zone}"`,
          `"${r.shift}"`,
          `"${r.trade}"`,
          r.skillLevel,
          r.plannedCount,
          r.actualCount,
          r.dailyRate,
          r.overtimeHrs || 0,
          Math.round(calcRecordCost(r)),
          r.safetyStatus,
          `"${(r.remarks || "").replace(/"/g, '""')}"`
        ].join(",")
      )
    ];

    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `manpower-report-${reportDateInput.value}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  });

  // Reset Demo Data
  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    const d = reportDateInput.value;
    records = records.filter((r) => r.date !== d).concat(getSampleData(d));
    saveRecords();
    refreshUI();
  });

  // Listeners for Filters & Date
  reportDateInput.addEventListener("change", () => {
    resetForm();
    refreshUI();
  });
  searchInput.addEventListener("input", refreshUI);
  filterZone.addEventListener("change", refreshUI);
  filterSkill.addEventListener("change", refreshUI);

  // Init
  loadRecords();
  refreshUI();
})();
