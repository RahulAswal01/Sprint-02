const addExpenseBtn = document.getElementById("addExpenseBtn");
const expenseGrid = document.getElementById("expenseGrid");
const expenseList = document.getElementById("expenseList");
const expenseName = document.getElementById("expenseName");
const submitBtn = document.getElementById("submitbtn");
const totalSalary = document.getElementById("totalSalary");

addExpenseBtn.addEventListener("click", () => {
  try {
    const allInputs = document.getElementsByClassName("inputclass");
    const inputclass = Array.from(allInputs).slice(-2);
    if (!inputclass[0].value || !inputclass[1].value) {
      console.log("code here");
      return;
    }
    console.log("else here");
    let cloneNode = expenseGrid.cloneNode(true);

    const inputField = cloneNode.querySelectorAll(".inputclass");
    
    for (let i = 0; i < inputField.length; i++) {
      inputField[i].value = "";
    }
    expenseList.appendChild(cloneNode);
  } catch (error) {
    console.log("errr");
  }
});

const summaryContainer = document.getElementById("summaryContainer");

submitBtn.addEventListener("click", (e) => {
  e.preventDefault();
  let totalExpense = 0;
  const expenseAmount = document.querySelectorAll("#expenseAmount");
  for (let i = 0; i < expenseAmount.length; i++) {
    totalExpense += Number(expenseAmount[i].value);
  }

  const salaryValue = Number(totalSalary.value) || 0;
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
    } else if (savingsPercent == 0) {
      adviceClass = "bg-red-100 text-red-800";
      adviceText = "Warning: your expense is equal to your bugdet ";
    } else {
      adviceClass = "bg-red-100 text-red-800";
      adviceText =
        "alert: Your expenses exceed your income. Consider reviewing your budget.";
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
});
