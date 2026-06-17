const addExpenseBtn = document.getElementById("addExpenseBtn");
const expenseList = document.getElementById("expenseList");
const submitBtn = document.getElementById("submitbtn");
const totalSalary = document.getElementById("totalSalary");
const summaryContainer = document.getElementById("summaryContainer");

// Use the first row as a template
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

  // Treat negative savings as 0 for visualization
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
              const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
              return `${context.label}: $${value.toLocaleString()} (${percentage}%)`;
            }
          }
        }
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
    expenseList.appendChild(cloneNode);
  } catch (error) {
    console.error(error);
  }
});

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
            <span class="text-xl font-bold text-blue-900">$${formattedSalary}</span>
          </div>
          <div class="flex justify-between items-center p-4 bg-red-50 rounded-xl border border-red-100">
            <span class="text-red-900 font-medium">Total Expenses</span>
            <span class="text-xl font-bold text-red-900">$${formattedExpenses}</span>
          </div>
          <div class="pt-4 border-t border-gray-100">
            <div class="flex justify-between items-center p-4 bg-green-50 rounded-xl border border-green-100">
              <span class="text-green-900 font-medium">Monthly Savings</span>
              <span class="text-2xl font-extrabold text-green-900">$${formattedSavings}</span>
            </div>
          </div>
        </div>
        ${adviceHTML}
      </div>
    </div>
  `;

  updateChart(totalSaving, totalExpense);
}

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

window.addEventListener("DOMContentLoaded", () => {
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
