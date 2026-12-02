const STATUS_LABELS = {
  "1": "Single",
  "2": "Married filing jointly",
  "3": "Married filing separately",
  "4": "Head of Household",
};

let importedRows = [];

function parseNumber(value, fallback = 0) {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : fallback;
  }
  const cleaned = String(value ?? "").replace(/[$,%\s]/g, "");
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function formatCurrency(num) {
  return num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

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

function calculateOhioTax(statetaxable) {
  if (statetaxable <= 26050) {
    return 0.0;
  } else if (statetaxable <= 100000) {
    return 342.0 + (statetaxable - 26050) * 0.0275;
  } else {
    return 2394.32 + (statetaxable - 100000) * 0.03125;
  }
}

function calculateLocalTax(localtaxable, localrateInput) {
  return localtaxable * (localrateInput / 100.0);
}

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

function updateTaxOutputs() {
  const calc = getCurrentCalculation();
  document.getElementById("state-tax").value = formatCurrency(calc.stateTax);
  document.getElementById("federal-tax").value = formatCurrency(calc.fedTax);
  document.getElementById("local-tax").value = formatCurrency(calc.localTax);
  return calc;
}