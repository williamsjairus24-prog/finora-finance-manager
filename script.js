// =============================================
// FINTRACK - PERSONAL & BUSINESS FINANCE TRACKER
// =============================================


// =============================================
// 1. APPLICATION DATA
// =============================================

const STORAGE_KEY = "fintrack_transactions_v1";

let transactions = [];

let editingId = null;

let toastTimer;


// =============================================
// 2. TRANSACTION CATEGORIES
// =============================================

const categories = {

    Personal: {

        Income: [
            "Salary",
            "Freelance",
            "Business Income",
            "Investment Returns",
            "Gifts",
            "Other Income"
        ],

        Expense: [
            "Food",
            "Transport",
            "Education",
            "Housing",
            "Healthcare",
            "Entertainment",
            "Utilities",
            "Savings",
            "Shopping",
            "Other Expense"
        ]

    },

    Business: {

        Income: [
            "Sales Revenue",
            "Service Revenue",
            "Contract Payments",
            "Investment Returns",
            "Other Income"
        ],

        Expense: [
            "Inventory",
            "Business Rent",
            "Utilities",
            "Staff Salaries",
            "Marketing",
            "Logistics",
            "Maintenance",
            "Packaging",
            "Bank Charges",
            "Taxes",
            "Other Expense"
        ]

    }

};


// =============================================
// 3. GET HTML ELEMENTS
// =============================================

const transactionForm = document.getElementById("transactionForm");

const transactionType = document.getElementById("transactionType");

const financeType = document.getElementById("financeType");

const transactionName = document.getElementById("transactionName");

const transactionAmount = document.getElementById("transactionAmount");

const transactionCategory = document.getElementById("transactionCategory");

const paymentMethod = document.getElementById("paymentMethod");

const transactionDate = document.getElementById("transactionDate");

const transactionNote = document.getElementById("transactionNote");

const submitButton = document.getElementById("submitButton");

const formHeading = document.getElementById("formHeading");

const cancelEdit = document.getElementById("cancelEdit");

const transactionTable = document.getElementById("transactionTable");

const recentTransactions = document.getElementById("recentTransactions");

const searchInput = document.getElementById("searchInput");

const financeFilter = document.getElementById("financeFilter");

const typeFilter = document.getElementById("typeFilter");


// =============================================
// 4. GENERAL HELPER FUNCTIONS
// =============================================

function formatCurrency(amount) {

    return new Intl.NumberFormat("en-NG", {

        style: "currency",

        currency: "NGN",

        minimumFractionDigits: 2,

        maximumFractionDigits: 2

    }).format(amount);

}


function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function(character) {

        const characters = {

            "&": "&amp;",

            "<": "&lt;",

            ">": "&gt;",

            '"': "&quot;",

            "'": "&#039;"

        };

        return characters[character];

    });

}


function generateId() {

    if (window.crypto && typeof window.crypto.randomUUID === "function") {

        return window.crypto.randomUUID();

    }

    return "transaction-" + Date.now() + "-" + Math.random().toString(36).slice(2);

}


function showToast(message) {

    const toast = document.getElementById("toast");

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(function() {

        toast.classList.remove("show");

    }, 3000);

}


function getLocalDateString() {

    const now = new Date();

    const year = now.getFullYear();

    const month = String(now.getMonth() + 1).padStart(2, "0");

    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


function formatDate(dateString) {

    if (!dateString) return "No date";

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString("en-NG", {

        day: "numeric",

        month: "short",

        year: "numeric"

    });

}


// =============================================
// 5. LOCAL STORAGE
// =============================================

function saveTransactions() {

    try {

        localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));

        return true;

    } catch (error) {

        console.error("Unable to save transactions:", error);

        showToast("Unable to save data. Check your browser storage.");

        return false;

    }

}


function loadTransactions() {

    try {

        let savedData = localStorage.getItem(STORAGE_KEY);

        // Migrate records from the previous project version

        if (savedData === null) {

            savedData = localStorage.getItem("transactions");

        }

        if (savedData !== null) {

            const parsedData = JSON.parse(savedData);

            if (!Array.isArray(parsedData)) {

                throw new Error("Saved transaction data is invalid.");

            }

            transactions = parsedData.map(function(transaction) {

                return {

                    id: transaction.id || generateId(),

                    type: transaction.type,

                    financeType: transaction.financeType,

                    name: transaction.name,

                    amount: Number(transaction.amount),

                    category: transaction.category,

                    paymentMethod: transaction.paymentMethod,

                    date: transaction.date,

                    note: transaction.note || ""

                };

            });

            saveTransactions();

        }

    } catch (error) {

        console.error("Unable to load saved transactions:", error);

        transactions = [];

        showToast("Saved data could not be loaded.");

    }

}


// =============================================
// 6. NAVIGATION
// =============================================

const navItems = document.querySelectorAll(".nav-item");

const pageViews = document.querySelectorAll(".page-view");

const pageTitles = {

    dashboard: "Financial Overview",

    transactions: "Transactions",

    add: "Add Transaction"

};


function showView(viewName) {

    pageViews.forEach(function(view) {

        view.classList.remove("active-view");

    });

    const selectedView = document.getElementById(viewName + "View");

    if (!selectedView) return;

    selectedView.classList.add("active-view");

    navItems.forEach(function(button) {

        button.classList.toggle("active", button.dataset.view === viewName);

    });

    document.getElementById("pageTitle").textContent = pageTitles[viewName];

    document.getElementById("breadcrumbName").textContent = pageTitles[viewName];

    document.getElementById("sidebar").classList.remove("open");

    if (viewName === "transactions") {

        renderTransactions();

    }

    if (viewName === "dashboard") {

        renderDashboard();

    }

}


document.querySelectorAll("[data-view]").forEach(function(button) {

    button.addEventListener("click", function() {

        const viewName = button.dataset.view;

        if (viewName === "add") {

            resetTransactionForm();

        }

        showView(viewName);

    });

});


document.getElementById("menuToggle").addEventListener("click", function() {

    document.getElementById("sidebar").classList.toggle("open");

});


// =============================================
// 7. CATEGORY MANAGEMENT
// =============================================

function updateCategoryOptions(selectedCategory = "") {

    const selectedFinance = financeType.value;

    const selectedType = transactionType.value;

    const availableCategories = categories[selectedFinance][selectedType];

    transactionCategory.innerHTML = '<option value="">Select category</option>';

    availableCategories.forEach(function(category) {

        const option = document.createElement("option");

        option.value = category;

        option.textContent = category;

        transactionCategory.appendChild(option);

    });

    if (availableCategories.includes(selectedCategory)) {

        transactionCategory.value = selectedCategory;

    }

}


financeType.addEventListener("change", function() {

    updateCategoryOptions();

});


transactionType.addEventListener("change", function() {

    updateCategoryOptions();

});


// =============================================
// 8. ADD AND UPDATE TRANSACTIONS
// =============================================

transactionForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const amount = Number(transactionAmount.value);

    if (!Number.isFinite(amount) || amount <= 0) {

        showToast("Please enter a valid transaction amount.");

        return;

    }

    const transactionData = {

        type: transactionType.value,

        financeType: financeType.value,

        name: transactionName.value.trim(),

        amount: amount,

        category: transactionCategory.value,

        paymentMethod: paymentMethod.value,

        date: transactionDate.value,

        note: transactionNote.value.trim()

    };


    if (!transactionData.name || !transactionData.category || !transactionData.date) {

        showToast("Please complete all required fields.");

        return;

    }


    if (editingId) {

        const existingTransaction = transactions.find(function(transaction) {

            return transaction.id === editingId;

        });

        if (!existingTransaction) {

            showToast("Transaction could not be found.");

            return;

        }

        Object.assign(existingTransaction, transactionData);

        showToast("Transaction updated successfully!");

    } else {

        transactions.push({

            id: generateId(),

            ...transactionData

        });

        showToast("Transaction added successfully!");

    }


    if (!saveTransactions()) {

        return;

    }

    resetTransactionForm();

    renderDashboard();

    renderTransactions();

    showView("dashboard");

});


// =============================================
// 9. RESET TRANSACTION FORM
// =============================================

function resetTransactionForm() {

    transactionForm.reset();

    editingId = null;

    financeType.value = "Personal";

    transactionType.value = "Income";

    updateCategoryOptions();

    transactionDate.value = getLocalDateString();

    formHeading.textContent = "Add New Transaction";

    submitButton.textContent = "Save Transaction";

    cancelEdit.style.display = "none";

}


cancelEdit.addEventListener("click", function() {

    resetTransactionForm();

    showView("transactions");

});


// =============================================
// 10. EDIT TRANSACTION
// =============================================

function editTransaction(id) {

    const transaction = transactions.find(function(item) {

        return item.id === id;

    });

    if (!transaction) {

        showToast("Transaction not found.");

        return;

    }

    editingId = id;

    transactionType.value = transaction.type;

    financeType.value = transaction.financeType;

    updateCategoryOptions(transaction.category);

    transactionName.value = transaction.name;

    transactionAmount.value = transaction.amount;

    paymentMethod.value = transaction.paymentMethod;

    transactionDate.value = transaction.date;

    transactionNote.value = transaction.note || "";

    formHeading.textContent = "Edit Transaction";

    submitButton.textContent = "Update Transaction";

    cancelEdit.style.display = "inline-block";

    showView("add");

}


// =============================================
// 11. DELETE TRANSACTION
// =============================================

function deleteTransaction(id) {

    const transaction = transactions.find(function(item) {

        return item.id === id;

    });

    if (!transaction) {

        showToast("Transaction not found.");

        return;

    }

    const confirmed = confirm(

        `Are you sure you want to delete "${transaction.name}"?`

    );

    if (!confirmed) return;

    transactions = transactions.filter(function(item) {

        return item.id !== id;

    });

    saveTransactions();

    renderDashboard();

    renderTransactions();

    showToast("Transaction deleted successfully!");

}


// =============================================
// 12. CALCULATE FINANCIAL TOTALS
// =============================================

function calculateTotals(records) {

    const income = records

        .filter(function(transaction) {

            return transaction.type === "Income";

        })

        .reduce(function(total, transaction) {

            return total + transaction.amount;

        }, 0);


    const expenses = records

        .filter(function(transaction) {

            return transaction.type === "Expense";

        })

        .reduce(function(total, transaction) {

            return total + transaction.amount;

        }, 0);


    return {

        income: income,

        expenses: expenses,

        balance: income - expenses

    };

}


// =============================================
// 13. UPDATE DASHBOARD SUMMARY
// =============================================

function renderDashboard() {

    const personalRecords = transactions.filter(function(transaction) {

        return transaction.financeType === "Personal";

    });

    const businessRecords = transactions.filter(function(transaction) {

        return transaction.financeType === "Business";

    });


    const overall = calculateTotals(transactions);

    const personal = calculateTotals(personalRecords);

    const business = calculateTotals(businessRecords);


    document.getElementById("totalBalance").textContent = formatCurrency(overall.balance);

    document.getElementById("totalIncome").textContent = formatCurrency(overall.income);

    document.getElementById("totalExpenses").textContent = formatCurrency(overall.expenses);

    document.getElementById("totalTransactions").textContent = transactions.length.toLocaleString();


    document.getElementById("personalIncome").textContent = formatCurrency(personal.income);

    document.getElementById("personalExpenses").textContent = formatCurrency(personal.expenses);

    document.getElementById("personalBalance").textContent = formatCurrency(personal.balance);


    document.getElementById("businessIncome").textContent = formatCurrency(business.income);

    document.getElementById("businessExpenses").textContent = formatCurrency(business.expenses);

    document.getElementById("businessBalance").textContent = formatCurrency(business.balance);


    renderRecentTransactions();

    renderMonthlyChart();

    renderCategoryBreakdown();

}


// =============================================
// 14. RENDER RECENT TRANSACTIONS
// =============================================

function renderRecentTransactions() {

    recentTransactions.innerHTML = "";

    const latestTransactions = [...transactions]

        .sort(function(a, b) {

            return b.date.localeCompare(a.date);

        })

        .slice(0, 5);


    document.getElementById("recentEmpty").classList.toggle(

        "show",

        latestTransactions.length === 0

    );


    latestTransactions.forEach(function(transaction) {

        const row = document.createElement("tr");

        const typeClass = transaction.type === "Income"

            ? "income-badge"

            : "expense-badge";


        const amountClass = transaction.type === "Income"

            ? "amount-income"

            : "amount-expense";


        const sign = transaction.type === "Income" ? "+" : "-";


        row.innerHTML = `

            <td>

                <div class="transaction-name">

                    <div class="transaction-symbol">₦</div>

                    <strong>${escapeHTML(transaction.name)}</strong>

                </div>

            </td>

            <td>

                <span class="type-badge ${typeClass}">

                    ${escapeHTML(transaction.type)}

                </span>

            </td>

            <td>

                ${escapeHTML(transaction.financeType)}

            </td>

            <td>

                ${formatDate(transaction.date)}

            </td>

            <td class="${amountClass}">

                ${sign}${formatCurrency(transaction.amount)}

            </td>

        `;


        recentTransactions.appendChild(row);

    });

}


// =============================================
// 15. RENDER ALL TRANSACTIONS
// =============================================

function renderTransactions() {

    transactionTable.innerHTML = "";

    const searchTerm = searchInput.value.toLowerCase().trim();

    const selectedFinance = financeFilter.value;

    const selectedType = typeFilter.value;


    const filteredTransactions = [...transactions]

        .filter(function(transaction) {

            const matchesSearch =

                transaction.name.toLowerCase().includes(searchTerm) ||

                transaction.category.toLowerCase().includes(searchTerm) ||

                (transaction.note || "").toLowerCase().includes(searchTerm);


            const matchesFinance =

                selectedFinance === "All" ||

                transaction.financeType === selectedFinance;


            const matchesType =

                selectedType === "All" ||

                transaction.type === selectedType;


            return matchesSearch && matchesFinance && matchesType;

        })

        .sort(function(a, b) {

            return b.date.localeCompare(a.date);

        });


    document.getElementById("transactionEmpty").classList.toggle(

        "show",

        filteredTransactions.length === 0

    );


    document.getElementById("transactionCount").textContent =

        `Showing ${filteredTransactions.length} of ${transactions.length} transactions`;


    filteredTransactions.forEach(function(transaction) {

        const row = document.createElement("tr");

        const typeClass = transaction.type === "Income"

            ? "income-badge"

            : "expense-badge";


        const amountClass = transaction.type === "Income"

            ? "amount-income"

            : "amount-expense";


        const sign = transaction.type === "Income" ? "+" : "-";


        row.innerHTML = `

            <td>

                <div class="transaction-name">

                    <div class="transaction-symbol">₦</div>

                    <div>

                        <strong>${escapeHTML(transaction.name)}</strong>

                    </div>

                </div>

            </td>


            <td>${escapeHTML(transaction.category)}</td>


            <td>

                <span class="type-badge finance-badge">

                    ${escapeHTML(transaction.financeType)}

                </span>

            </td>


            <td>${escapeHTML(transaction.paymentMethod)}</td>


            <td>${formatDate(transaction.date)}</td>


            <td class="${amountClass}">

                ${sign}${formatCurrency(transaction.amount)}

            </td>


            <td>

                <div class="action-buttons">

                    <button class="action-button edit-button" data-action="edit">

                        Edit

                    </button>


                    <button class="action-button delete-button" data-action="delete">

                        Delete

                    </button>

                </div>

            </td>

        `;


        row.querySelector('[data-action="edit"]').addEventListener("click", function() {

            editTransaction(transaction.id);

        });


        row.querySelector('[data-action="delete"]').addEventListener("click", function() {

            deleteTransaction(transaction.id);

        });


        transactionTable.appendChild(row);

    });

}


// =============================================
// 16. SEARCH AND FILTER
// =============================================

searchInput.addEventListener("input", renderTransactions);

financeFilter.addEventListener("change", renderTransactions);

typeFilter.addEventListener("change", renderTransactions);


// =============================================
// 17. MONTHLY FINANCIAL CHART
// =============================================

function renderMonthlyChart() {

    const chart = document.getElementById("monthlyChart");

    chart.innerHTML = "";

    const months = [];

    const today = new Date();

    for (let i = 5; i >= 0; i--) {

        const date = new Date(today.getFullYear(), today.getMonth() - i, 1);

        months.push({

            year: date.getFullYear(),

            month: date.getMonth(),

            label: date.toLocaleDateString("en-NG", { month: "short" }),

            income: 0,

            expenses: 0

        });

    }


    transactions.forEach(function(transaction) {

        const transactionDate = new Date(transaction.date + "T00:00:00");

        const matchingMonth = months.find(function(month) {

            return month.year === transactionDate.getFullYear() &&

                month.month === transactionDate.getMonth();

        });


        if (matchingMonth) {

            if (transaction.type === "Income") {

                matchingMonth.income += transaction.amount;

            } else {

                matchingMonth.expenses += transaction.amount;

            }

        }

    });


    const highestValue = Math.max(

        ...months.map(function(month) {

            return Math.max(month.income, month.expenses);

        }),

        1

    );


    months.forEach(function(month) {

        const monthColumn = document.createElement("div");

        monthColumn.className = "chart-month";


        const bars = document.createElement("div");

        bars.className = "chart-bars";


        const incomeBar = document.createElement("div");

        incomeBar.className = "chart-bar income-bar";

        incomeBar.style.height = Math.max((month.income / highestValue) * 130, 3) + "px";

        incomeBar.title = "Income: " + formatCurrency(month.income);


        const expenseBar = document.createElement("div");

        expenseBar.className = "chart-bar expense-bar";

        expenseBar.style.height = Math.max((month.expenses / highestValue) * 130, 3) + "px";

        expenseBar.title = "Expenses: " + formatCurrency(month.expenses);


        bars.appendChild(incomeBar);

        bars.appendChild(expenseBar);


        const label = document.createElement("small");

        label.textContent = month.label;


        monthColumn.appendChild(bars);

        monthColumn.appendChild(label);


        chart.appendChild(monthColumn);

    });

}


// =============================================
// 18. EXPENSE CATEGORY BREAKDOWN
// =============================================

function renderCategoryBreakdown() {

    const container = document.getElementById("categoryBreakdown");

    container.innerHTML = "";


    const expenseCategories = {};


    transactions

        .filter(function(transaction) {

            return transaction.type === "Expense";

        })

        .forEach(function(transaction) {

            const key = transaction.financeType + " - " + transaction.category;

            expenseCategories[key] =

                (expenseCategories[key] || 0) + transaction.amount;

        });


    const sortedCategories = Object.entries(expenseCategories)

        .sort(function(a, b) {

            return b[1] - a[1];

        })

        .slice(0, 6);


    if (sortedCategories.length === 0) {

        container.innerHTML = `

            <div class="empty-chart">

                Your expense categories will appear here.

            </div>

        `;

        return;

    }


    const highest = sortedCategories[0][1];


    sortedCategories.forEach(function(category) {

        const item = document.createElement("div");

        item.className = "category-item";


        const percentage = (category[1] / highest) * 100;


        item.innerHTML = `

            <div class="category-label">

                <span>${escapeHTML(category[0])}</span>

                <strong>${formatCurrency(category[1])}</strong>

            </div>


            <div class="category-track">

                <div class="category-progress" style="width: ${percentage}%"></div>

            </div>

        `;


        container.appendChild(item);

    });

}


// =============================================
// 19. EXPORT TRANSACTIONS TO CSV
// =============================================

function exportTransactions() {

    if (transactions.length === 0) {

        showToast("There are no transactions to export.");

        return;

    }


    const headers = [

        "Description",

        "Transaction Type",

        "Finance Type",

        "Category",

        "Amount",

        "Payment Method",

        "Date",

        "Note"

    ];


    function safeCSV(value) {

        let text = String(value ?? "");

        if (/^[\s]*[=+\-@]/.test(text)) {

            text = "'" + text;

        }

        return '"' + text.replace(/"/g, '""') + '"';

    }


    const rows = transactions.map(function(transaction) {

        return [

            transaction.name,

            transaction.type,

            transaction.financeType,

            transaction.category,

            transaction.amount,

            transaction.paymentMethod,

            transaction.date,

            transaction.note || ""

        ].map(safeCSV).join(",");

    });


    const csvContent = [

        headers.map(safeCSV).join(","),

        ...rows

    ].join("\n");


    const blob = new Blob(["\uFEFF" + csvContent], {

        type: "text/csv;charset=utf-8;"

    });


    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download = "FINORA-Transactions.csv";

    link.click();

    URL.revokeObjectURL(url);

    showToast("Your transaction records have been exported!");

}


document.getElementById("exportDashboard").addEventListener("click", exportTransactions);


// =============================================
// 20. APPLICATION INITIALISATION
// =============================================

function initialiseApp() {

    document.getElementById("currentDate").textContent =

        new Date().toLocaleDateString("en-NG", {

            day: "numeric",

            month: "short",

            year: "numeric"

        });


    transactionDate.value = getLocalDateString();

    updateCategoryOptions();

    cancelEdit.style.display = "none";


    loadTransactions();

    renderDashboard();

    renderTransactions();

    showView("dashboard");


    console.log("FINORA application loaded successfully.");

    console.log("Total saved transactions:", transactions.length);

}


initialiseApp();