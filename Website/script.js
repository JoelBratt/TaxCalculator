//gives the status numbers to be used in the script
const STATUS_LABELS = {
  "1": "Single",
  "2": "Married filing jointly",
  "3": "Married filing separately",
  "4": "Head of Household",
};

let importedRows = [];
//strips the number to be used in calculation
function parseNumber(value, fallback = 0) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : fallback;
  }
  const cleaned = String(value ?? "").replace(/[$,%\s]/g, "");
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : fallback;
}
//formats number by 2 decimal places
function formatCurrency(num) {
  return num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
//Calculates the federal tax based on tax brackets
function calculateFederalTax(taxable, status) {
  let tax = 0.0;

  if (status === "1") {
    if (taxable <= 11925) {
      tax = taxable * 0.10;
    } else if (taxable <= 48475) {
      tax = 1192.50 + (taxable - 11925) * 0.12;
    } else if (taxable <= 103350) {
      tax = 5578.50 + (taxable - 48475) * 0.22;
    } else if (taxable <= 197300) {
      tax = 17651.00 + (taxable - 103350) * 0.24;
    } else if (taxable <= 250525) {
      tax = 40199.00 + (taxable - 197300) * 0.32;
    } else if (taxable <= 626350) {
      tax = 57231.00 + (taxable - 250525) * 0.35;
    } else {
      tax = 188769.75 + (taxable - 626350) * 0.37;
    }
  } else if (status === "2") {
    if (taxable <= 23850) {
      tax = taxable * 0.10;
    } else if (taxable <= 96950) {
      tax = 2385.00 + (taxable - 23850) * 0.12;
    } else if (taxable <= 206700) {
      tax = 11157.00 + (taxable - 96950) * 0.22;
    } else if (taxable <= 394600) {
      tax = 35302.00 + (taxable - 206700) * 0.24;
    } else if (taxable <= 501050) {
      tax = 80398.00 + (taxable - 394600) * 0.32;
    } else if (taxable <= 751600) {
      tax = 114462.00 + (taxable - 501050) * 0.35;
    } else {
      tax = 202154.50 + (taxable - 751600) * 0.37;
    }
  } else if (status === "3") {
    if (taxable <= 11925) {
      tax = taxable * 0.10;
    } else if (taxable <= 48475) {
      tax = 1192.50 + (taxable - 11925) * 0.12;
    } else if (taxable <= 103350) {
      tax = 5578.50 + (taxable - 48475) * 0.22;
    } else if (taxable <= 197300) {
      tax = 17651.00 + (taxable - 103350) * 0.24;
    } else if (taxable <= 250525) {
      tax = 40199.00 + (taxable - 197300) * 0.32;
    } else if (taxable <= 375800) {
      tax = 57231.00 + (taxable - 250525) * 0.35;
    } else {
      tax = 101077.25 + (taxable - 375800) * 0.37;
    }
  } else if (status === "4") {
    if (taxable <= 17000) {
      tax = taxable * 0.10;
    } else if (taxable <= 64850) {
      tax = 1700.00 + (taxable - 17000) * 0.12;
    } else if (taxable <= 103350) {
      tax = 7442.00 + (taxable - 64850) * 0.22;
    } else if (taxable <= 197300) {
      tax = 15912.00 + (taxable - 103350) * 0.24;
    } else if (taxable <= 250500) {
      tax = 38460.00 + (taxable - 197300) * 0.32;
    } else if (taxable <= 626350) {
      tax = 55486.00 + (taxable - 250500) * 0.35;
    } else {
      tax = 187033.50 + (taxable - 626350) * 0.37;
    }
  }

  return Math.round(tax * 100) / 100;
}
//calculates the state income tax
function calculateOhioTax(statetaxable) {
  if (statetaxable <= 26050) {
    return 0.0;
  } else if (statetaxable <= 100000) {
    return 342.0 + (statetaxable - 26050) * 0.0275;
  } else {
    return 2394.32 + (statetaxable - 100000) * 0.03125;
  }
}
//calulates the local tax
function calculateLocalTax(localtaxable, localrateInput) {
  return localtaxable * (localrateInput / 100.0);
}
//takes the information from the inputs to use in calculation
function getCurrentCalculation() {
  const firstName = document.getElementById("first-name").value.trim();
  const lastName = document.getElementById("last-name").value.trim();
  const status = document.getElementById("filing-status").value || "1";
  const statusName = STATUS_LABELS[status] || "Single";

  const taxable = Math.trunc(parseNumber(document.getElementById("taxable-income").value, 0));
  const localtaxable = Math.trunc(parseNumber(document.getElementById("gross-income").value, 0));
  const localrateInput = parseNumber(document.getElementById("local-rate").value, 0);

  const statetaxable = taxable;
  const fedtaxable = taxable;

  const fedTax = calculateFederalTax(fedtaxable, status);
  const stateTax = calculateOhioTax(statetaxable);
  const localTax = calculateLocalTax(localtaxable, localrateInput);
  const totalTax = fedTax + stateTax + localTax;
  const effectiveRate = fedtaxable > 0 ? (totalTax / fedtaxable) * 100 : 0.0;

  return {
    firstName,
    lastName,
    fullName: `${firstName} ${lastName}`.trim() || "Taxpayer",
    status,
    statusName,
    taxable,
    statetaxable,
    fedtaxable,
    localtaxable,
    localrateInput,
    fedTax,
    stateTax,
    localTax,
    totalTax,
    effectiveRate,
  };
}
// updates the read only outputs
function updateTaxOutputs() {
  const calc = getCurrentCalculation();
  document.getElementById("state-tax").value = formatCurrency(calc.stateTax);
  document.getElementById("federal-tax").value = formatCurrency(calc.fedTax);
  document.getElementById("local-tax").value = formatCurrency(calc.localTax);
  return calc;
}
//builds the rows for a calculation run
function buildReportRows(calc, includeHeader = true) {
  const rows = [];

  if (includeHeader) {
    rows.push(["TAX SUMMARY REPORT", ""]);
    rows.push(["Taxpayer Name", calc.fullName]);
    rows.push(["Filing Status", calc.statusName]);
    rows.push([]);
    rows.push(["Category", "Base Amount ($)", "Rate / Details", "Calculated Tax ($)"]);
  }

  rows.push([
    "Federal Income Tax",
    formatCurrency(calc.fedtaxable),
    "Progressive Brackets (2025)",
    formatCurrency(calc.fedTax),
  ]);
  rows.push([
    "Ohio State Tax",
    formatCurrency(calc.statetaxable),
    "Ohio 2025 Brackets",
    formatCurrency(calc.stateTax),
  ]);
  rows.push([
    "Local Tax",
    formatCurrency(calc.localtaxable),
    `${calc.localrateInput}% Flat`,
    formatCurrency(calc.localTax),
  ]);
  rows.push([]);
  rows.push(["TOTAL COMBINED TAX", "", "", formatCurrency(calc.totalTax)]);
  rows.push(["Overall Effective Tax Rate", "", "", `${calc.effectiveRate.toFixed(2)}%`]);

  return rows;
}

//reads the csv and turns it into rows
function parseCsvText(text) {
  const rows = [];
  let currentRow = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      currentRow.push(currentField);
      currentField = "";
    } else if (char === "\r" && nextChar === "\n") {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
      i++;
    } else if (char === "\n" || char === "\r") {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  return rows;
}
//quotes a single csv cell if it contains and form of break
function toCsvCell(value) {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

//converts the rows into a csv string
function rowsToCsvString(rows) {
  return rows.map((row) => row.map(toCsvCell).join(",")).join("\r\n");
}

//renders the csv and gives it borders so it appears as a table
function renderCsvInBox(rows) {
  const display = document.getElementById("csv-display");
  display.innerHTML = "";

  if (!rows || rows.length === 0) {
    return;
  }

  const table = document.createElement("table");
  table.style.width = "100%";
  table.style.borderCollapse = "collapse";
  table.style.fontSize = "0.9rem";

  rows.forEach((row) => {
    const tr = document.createElement("tr");
    row.forEach((cell) => {
      const td = document.createElement("td");
      td.textContent = cell;
      td.style.border = "1px solid #cccccc";
      td.style.padding = "4px 6px";
      tr.appendChild(td);
    });
    table.appendChild(tr);
  });

  display.appendChild(table);
}

//downloads the csv
function downloadCsv(csvText, filename = "tax_summary.csv") {
  const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

//reads the csv file and displays them into the box
function handleImportCsv(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    const text = String(e.target?.result ?? "");
    importedRows = parseCsvText(text);
    renderCsvInBox(importedRows);
  };
  reader.readAsText(file);
}

//does the exporting of the csv
function handleExportCsv() {
  const calc = updateTaxOutputs();
  let combinedRows;

  if (importedRows.length > 0) {
    combinedRows = [
      ...importedRows,
      [],
      ["--- UPDATED / NEW ENTRY ---", "", "", ""],
      ...buildReportRows(calc, false),
    ];
  } else {
    combinedRows = buildReportRows(calc, true);
  }

  importedRows = combinedRows;
  renderCsvInBox(combinedRows);
  downloadCsv(rowsToCsvString(combinedRows), "tax_summary.csv");
}

document.addEventListener("DOMContentLoaded", () => {
  const initialCalc = updateTaxOutputs();
//builds a table in the box 
  renderCsvInBox(buildReportRows(initialCalc, true));

  document.getElementById("calculate-btn")?.addEventListener("click", () => {
    const calc = updateTaxOutputs();
    if (importedRows.length === 0) {
      renderCsvInBox(buildReportRows(calc, true));
    }
  });

  document.getElementById("export-csv-btn")?.addEventListener("click", handleExportCsv);
  document.getElementById("csv-file-input")?.addEventListener("change", handleImportCsv);
//updates the field
  ["first-name", "last-name", "filing-status", "taxable-income", "gross-income", "local-rate"].forEach(
    (id) => {
      document.getElementById(id)?.addEventListener("input", () => {
        const calc = updateTaxOutputs();
        if (importedRows.length === 0) {
          renderCsvInBox(buildReportRows(calc, true));
        }
      });
      document.getElementById(id)?.addEventListener("change", () => {
        const calc = updateTaxOutputs();
        if (importedRows.length === 0) {
          renderCsvInBox(buildReportRows(calc, true));
        }
      });
    }
  );
});