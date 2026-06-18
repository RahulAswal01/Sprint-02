const addExpenseBtn = document.getElementById("addExpenseBtn");
const expenseList = document.getElementById("expenseList");
const submitBtn = document.getElementById("submitbtn");
const totalSalary = document.getElementById("totalSalary");
const summaryContainer = document.getElementById("summaryContainer");
const currencySelect = document.getElementById("currencySelect");

const currencySymbols = {
  USD: "$",
  EUR: "€",
  GBP: "£",
  INR: "₹",
  JPY: "¥",
  CAD: "$",
  AUD: "$",
};

let exchangeRates = {};
let currentCurrency = "USD";

async function fetchExchangeRates() {
  try {
    // currency
    const response = await fetch(
      "https://api.exchangerate-api.com/v4/latest/USD",
    );
    const data = await response.json();
    exchangeRates = data.rates;
  } catch (error) {
    exchangeRates = {
      USD: 1,
      EUR: 0.92,
      GBP: 0.79,
      INR: 83,
      JPY: 150,
      CAD: 1.35,
      AUD: 1.52,
    };
  }
}

function updateCurrencySymbols() {
  const symbols = document.querySelectorAll(".currency-symbol");
  symbols.forEach((s) => (s.textContent = currencySymbols[currentCurrency]));
}

function convertValues(oldCurrency, newCurrency) {
  if (!exchangeRates[oldCurrency] || !exchangeRates[newCurrency]) return;

  const conversionFactor =
    exchangeRates[newCurrency] / exchangeRates[oldCurrency];

  if (totalSalary.value) {
    totalSalary.value = (
      parseFloat(totalSalary.value) * conversionFactor
    ).toFixed(2);
  }

  const expenseAmounts = document.querySelectorAll("#expenseAmount");
  expenseAmounts.forEach((input) => {
    if (input.value) {
      input.value = (parseFloat(input.value) * conversionFactor).toFixed(2);
    }
  });

  calculateAndDisplay(true);
}

currencySelect.addEventListener("change", (e) => {
  const newCurrency = e.target.value;
  const oldCurrency = currentCurrency;
  currentCurrency = newCurrency;
  updateCurrencySymbols();
  convertValues(oldCurrency, newCurrency);
  localStorage.setItem("expenseTrackerCurrency", currentCurrency);
});

const expenseRowTemplate = document.querySelector(".expense-row");

let expenseChart = null;

function updateChart(savings, totalExpense) {
  let chartCard = document.getElementById("chartCard");
  if (!chartCard) {
    chartCard = document.createElement("div");
    chartCard.id = "chartCard";
    chartCard.className =
      "bg-white rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-right duration-500 mt-6";
    chartCard.innerHTML = `
      <div class="px-8 py-10">
        <h2 class="text-2xl font-bold text-gray-900 mb-6">Financial Breakdown</h2>
        <div class="relative h-64">
          <canvas id="expensePieChart"></canvas>
        </div>
      </div>
    `;
    summaryContainer.appendChild(chartCard);
  }

  const ctx = document.getElementById("expensePieChart").getContext("2d");

  if (expenseChart) {
    expenseChart.destroy();
  }

  const savingsValue = Math.max(0, savings);

  expenseChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: ["Savings", "Expenses"],
      datasets: [
        {
          data: [savingsValue, totalExpense],
          backgroundColor: ["#22c55e", "#ef4444"],
          borderColor: "#ffffff",
          borderWidth: 2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            padding: 20,
            font: {
              size: 14,
              weight: "600",
            },
          },
        },
        tooltip: {
          callbacks: {
            label: (context) => {
              const value = context.raw;
              const total = context.dataset.data.reduce((a, b) => a + b, 0);
              const percentage =
                total > 0 ? ((value / total) * 100).toFixed(1) : 0;
              const symbol = currencySymbols[currentCurrency];
              return `${context.label}: ${symbol}${value.toLocaleString()} (${percentage}%)`;
            },
          },
        },
      },
      cutout: "70%",
    },
  });
}

function createExpenseRow(name = "", amount = "") {
  const allRows = expenseList.querySelectorAll(".expense-row");
  let newNode;

  if (
    allRows.length === 1 &&
    !allRows[0].querySelector(".inputclass").value &&
    !allRows[0].querySelector("#expenseAmount").value
  ) {
    newNode = allRows[0];
  } else {
    newNode = expenseRowTemplate.cloneNode(true);
    const inputs = newNode.querySelectorAll(".inputclass");
    inputs.forEach((input) => (input.value = ""));
    expenseList.appendChild(newNode);
  }

  const inputs = newNode.querySelectorAll(".inputclass");
  inputs[0].value = name;
  inputs[1].value = amount;

  const symbolSpan = newNode.querySelector(".currency-symbol");
  if (symbolSpan) symbolSpan.textContent = currencySymbols[currentCurrency];
}

addExpenseBtn.addEventListener("click", () => {
  try {
    const allInputs = document.getElementsByClassName("inputclass");
    const lastTwo = Array.from(allInputs).slice(-2);
    if (!lastTwo[0].value || !lastTwo[1].value) {
      return;
    }

    let cloneNode = expenseRowTemplate.cloneNode(true);
    const inputFields = cloneNode.querySelectorAll(".inputclass");
    inputFields.forEach((input) => (input.value = ""));

    const symbolSpan = cloneNode.querySelector(".currency-symbol");
    if (symbolSpan) symbolSpan.textContent = currencySymbols[currentCurrency];

    expenseList.appendChild(cloneNode);
  } catch (error) {}
});

function generatePDF() {
  const element = document.getElementById("summaryContainer");

  if (typeof html2pdf === "undefined") {
    alert(
      "PDF library is still loading or failed to load. Please try again in a few seconds.",
    );
    return;
  }

  const opt = {
    margin: [0.5, 0.5],
    filename: "Expense_Report.pdf",
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: {
      scale: 2,
      useCORS: true,
      letterRendering: true,
      logging: false,
      onclone: (clonedDoc) => {
        const btn = clonedDoc.querySelector("#generateReportBtn");
        if (btn) btn.style.display = "none";

        // Fix: Manually copy canvas content to the cloned element
        const originalCanvases = element.querySelectorAll("canvas");
        const clonedCanvases = clonedDoc.querySelectorAll("canvas");
        originalCanvases.forEach((canvas, index) => {
          const clonedCanvas = clonedCanvases[index];
          if (clonedCanvas) {
            const ctx = clonedCanvas.getContext("2d");
            ctx.drawImage(canvas, 0, 0);
          }
        });
      },
    },
    jsPDF: { unit: "in", format: "letter", orientation: "portrait" },
  };

  html2pdf()
    .set(opt)
    .from(element)
    .save()
    .catch((err) => {
      alert("There was an error generating your PDF.");
    });
}

function calculateAndDisplay(save = true) {
  let totalExpense = 0;
  const expenseRows = expenseList.querySelectorAll(".expense-row");
  const expensesData = [];

  expenseRows.forEach((row) => {
    const inputs = row.querySelectorAll(".inputclass");
    if (inputs.length >= 2) {
      const name = inputs[0].value;
      const amount = Number(inputs[1].value) || 0;

      if (name || amount > 0) {
        totalExpense += amount;
        expensesData.push({ name, amount });
      }
    }
  });

  const salaryValue = Number(totalSalary.value) || 0;

  if (save) {
    localStorage.setItem(
      "expenseTrackerData",
      JSON.stringify({
        salary: salaryValue,
        expenses: expensesData,
      }),
    );
  }

  if (!salaryValue && salaryValue !== 0) {
    summaryContainer.innerHTML = `<div class="mt-6 p-4 rounded-xl text-sm bg-red-100 text-red-800">Invalid input kindly check the given input !!!</div>`;
    return;
  }

  const totalSaving = salaryValue - totalExpense;
  const formattedSalary = salaryValue.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formattedExpenses = totalExpense.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const formattedSavings = totalSaving.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const symbol = currencySymbols[currentCurrency];

  let adviceHTML = "";
  if (salaryValue > 0) {
    const savingsPercent = (totalSaving / salaryValue) * 100;
    let adviceClass = "";
    let adviceText = "";

    if (savingsPercent >= 20) {
      adviceClass = "bg-green-100 text-green-800";
      adviceText = "Great job! You're saving more than 20% of your income.";
    } else if (savingsPercent > 0) {
      adviceClass = "bg-yellow-100 text-yellow-800";
      adviceText = "Good start, but try to reach a 20% savings goal.";
    } else if (savingsPercent === 0) {
      adviceClass = "bg-red-100 text-red-800";
      adviceText = "Warning: your expense is equal to your budget";
    } else {
      adviceClass = "bg-red-100 text-red-800";
      adviceText =
        "Alert: Your expenses exceed your income. Consider reviewing your budget.";
    }
    adviceHTML = `<div class="mt-6 p-4 rounded-xl text-sm ${adviceClass}">${adviceText}</div>`;
  }

  summaryContainer.innerHTML = `
    <div class="bg-white rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-right duration-500">
      <div class="px-8 py-10">
        <h2 class="text-2xl font-bold text-gray-900 mb-6">Summary</h2>
        <div class="space-y-4">
          <div class="flex justify-between items-center p-4 bg-blue-50 rounded-xl border border-blue-100">
            <span class="text-blue-900 font-medium">Total Salary</span>
            <span class="text-xl font-bold text-blue-900">${symbol}${formattedSalary}</span>
          </div>
          <div class="flex justify-between items-center p-4 bg-red-50 rounded-xl border border-red-100">
            <span class="text-red-900 font-medium">Total Expenses</span>
            <span class="text-xl font-bold text-red-900">${symbol}${formattedExpenses}</span>
          </div>
          <div class="pt-4 border-t border-gray-100">
            <div class="flex justify-between items-center p-4 bg-green-50 rounded-xl border border-green-100">
              <span class="text-green-900 font-medium">Monthly Savings</span>
              <span class="text-2xl font-extrabold text-green-900">${symbol}${formattedSavings}</span>
            </div>
          </div>
        </div>
        ${adviceHTML}
        <button
          id="generateReportBtn"
          type="button"
          class="w-full mt-8 bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 cursor-pointer"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
          </svg>
          Generate Report
        </button>
      </div>
    </div>
  `;

  updateChart(totalSaving, totalExpense);
}

summaryContainer.addEventListener("click", (e) => {
  const reportBtn = e.target.closest("#generateReportBtn");
  if (reportBtn) {
    generatePDF();
  }
});

submitBtn.addEventListener("click", (e) => {
  e.preventDefault();
  calculateAndDisplay(true);
});

expenseList.addEventListener("click", (e) => {
  const deleteBtn = e.target.closest(".delete-btn");
  if (deleteBtn) {
    const row = deleteBtn.closest(".expense-row");
    const allRows = expenseList.querySelectorAll(".expense-row");

    if (allRows.length > 1) {
      row.remove();
    } else {
      const inputs = row.querySelectorAll(".inputclass");
      inputs.forEach((input) => (input.value = ""));
    }
    calculateAndDisplay(true);
  }
});

window.addEventListener("DOMContentLoaded", async () => {
  await fetchExchangeRates();

  const savedCurrency = localStorage.getItem("expenseTrackerCurrency");
  if (savedCurrency && currencySymbols[savedCurrency]) {
    currentCurrency = savedCurrency;
    currencySelect.value = currentCurrency;
    updateCurrencySymbols();
  }

  const savedData = localStorage.getItem("expenseTrackerData");
  if (savedData) {
    const data = JSON.parse(savedData);
    totalSalary.value = data.salary || "";

    if (data.expenses && data.expenses.length > 0) {
      const firstRow = expenseList.querySelector(".expense-row");
      const firstInputs = firstRow.querySelectorAll(".inputclass");

      data.expenses.forEach((expense, index) => {
        if (index === 0) {
          firstInputs[0].value = expense.name;
          firstInputs[1].value = expense.amount;
        } else {
          createExpenseRow(expense.name, expense.amount);
        }
      });
    }
    calculateAndDisplay(false);
  }
});
