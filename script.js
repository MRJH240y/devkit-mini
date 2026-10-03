function showSection(id) {
  document.querySelectorAll('.section').forEach(sec => sec.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

const months = [
  "January","February","March","April","May","June",
  "July","August","September","October","November","December"
];

const monthList = document.getElementById("monthList");

if (monthList) {
  months.forEach((m, i) => {
    const div = document.createElement("div");

    div.textContent = m;

    div.onclick = () => {
        window.location.href = `planner.html?month=${i + 1}&year=${new Date().getFullYear()}`;
    };

    monthList.appendChild(div);
  });
}

function convertTemp() {
  const value =
    parseFloat(document.getElementById("tempInput").value);

  const unit =
    document.getElementById("unit").value;

  if (isNaN(value)) {
    document.getElementById("result").innerText =
      "Please enter a valid number.";
    return;
  }

  let c;
  let f;
  let k;

  switch(unit) {

    case "C":
      c = value;
      f = (c * 9/5) + 32;
      k = c + 273.15;
      break;

    case "F":
      c = (value - 32) * 5/9;
      f = value;
      k = c + 273.15;
      break;

    case "K":

      if (value < 0) {
      document.getElementById("result").innerText =
      "Kelvin cannot be below 0.";
      return;
    }

      c = value - 273.15;
      f = (c * 9/5) + 32;
      k = value;
      break;
  }

  document.getElementById("result").innerHTML = `
    Celsius: ${c.toFixed(2)} °C<br>
    Fahrenheit: ${f.toFixed(2)} °F<br>
    Kelvin: ${k.toFixed(2)} K
  `;
}

const STORAGE_KEY = "devkit-mini-data";

function createDefaultData() {
  return {
    version: 1,
    todos: [],
    monthlyTodos: []
  };
}

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return createDefaultData();
    }

    const parsed = JSON.parse(saved);

    if (!parsed || typeof parsed !== "object") {
      return createDefaultData();
    }

    if (!Array.isArray(parsed.todos)) {
      parsed.todos = [];
    }

    if (!Array.isArray(parsed.monthlyTodos)) {
        parsed.monthlyTodos = [];
    }

    return parsed;

  } catch (error) {
    console.error("Failed to load data:", error);
    return createDefaultData();
  }
}

function saveData() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(appData)
    );
  } catch (error) {
    console.error("Failed to save data:", error);
    alert("Unable to save data.");
  }
}

let appData = loadData();

function renderTodos() {
  const list = document.getElementById("todoList");

  if (!list) {
    return;
  }

  list.innerHTML = "";

  appData.todos.forEach((todo, index) => {
    const div = document.createElement("div");
    div.className = "todo-item";

    const text = document.createElement("span");
    text.textContent = todo.text;

    if (todo.done) {
      text.classList.add("done");
    }

    text.onclick = () => {
      appData.todos[index].done = !appData.todos[index].done;
      saveData();
      renderTodos();
    };

    const edit = document.createElement("button");
    edit.textContent = "Edit";

    edit.onclick = () => {
      const newText = prompt(
        "Edit task:",
        todo.text
      );

      if (newText !== null && newText.trim() !== "") {
        appData.todos[index].text = newText.trim();
        saveData();
        renderTodos();
      }
    };

    const del = document.createElement("button");
    del.textContent = "Delete";

    del.onclick = () => {
      appData.todos.splice(index, 1);
      saveData();
      renderTodos();
    };

    div.appendChild(text);
    div.appendChild(edit);
    div.appendChild(del);

    list.appendChild(div);
  });
}

function addTodo() {
  const input = document.getElementById("todoInput");
  const text = input.value.trim();

  if (text === "") {
    return;
  }

  appData.todos.push({
    id: crypto.randomUUID(),
    text: text,
    done: false,
    createdAt: new Date().toISOString()
  });

  input.value = "";

  saveData();
  renderTodos();
}

function getPlannerDate() {
  const params = new URLSearchParams(window.location.search);

  const month = parseInt(params.get("month"));
  const year = parseInt(params.get("year"));

  const currentDate = new Date();

  return {
    month: month >= 1 && month <= 12
      ? month
      : currentDate.getMonth() + 1,

    year: year >= 1
      ? year
      : currentDate.getFullYear()
  };
}

function renderPlannerTitle() {
  const title = document.getElementById("plannerTitle");

  if (!title) {
    return;
  }

  const { month, year } = getPlannerDate();

  title.textContent = `${months[month - 1]} ${year}`;
}

function changePlannerYear(amount) {
  const params = new URLSearchParams(window.location.search);

  const month = parseInt(params.get("month"));
  let year = parseInt(params.get("year"));

  const currentDate = new Date();

  const selectedMonth =
    month >= 1 && month <= 12
      ? month
      : currentDate.getMonth() + 1;

  if (isNaN(year) || year < 1) {
    year = currentDate.getFullYear();
  }

  year += amount;

  window.location.href =
    `planner.html?month=${selectedMonth}&year=${year}`;
}

function renderMonthlyTodos() {
  const list = document.getElementById("monthlyTodoList");

  if (!list) {
    return;
  }

  list.innerHTML = "";

  const { month, year } = getPlannerDate();

  const monthPrefix =
    `${year}-${String(month).padStart(2, "0")}`;

  const monthlyTodos = appData.monthlyTodos
    .filter(todo => todo.date.startsWith(monthPrefix))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (monthlyTodos.length === 0) {
    list.innerHTML = "<p>No tasks for this month.</p>";
    return;
  }

  const grouped = {};

  monthlyTodos.forEach(todo => {
    if (!grouped[todo.date]) {
      grouped[todo.date] = [];
    }

    grouped[todo.date].push(todo);
  });

  Object.keys(grouped).forEach(date => {

    const dateTitle = document.createElement("h3");

    const dateObject =
    new Date(`${date}T00:00:00`);

    dateTitle.textContent = 
        dateObject.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
    });
    
    list.appendChild(dateTitle);

    grouped[date].forEach(todo => {

      const div = document.createElement("div");
      div.className = "todo-item";

      const text = document.createElement("span");
      text.textContent = todo.text;

      if (todo.done) {
        text.classList.add("done");
      }

      text.onclick = () => {
        todo.done = !todo.done;

        saveData();
        renderMonthlyTodos();
      };

      const edit = document.createElement("button");
      edit.textContent = "Edit";

      edit.onclick = () => {
        const newText = prompt(
          "Edit task:",
          todo.text
        );

        if (
          newText !== null &&
          newText.trim() !== ""
        ) {
          todo.text = newText.trim();

          saveData();
          renderMonthlyTodos();
        }
      };

      const del = document.createElement("button");
      del.textContent = "Delete";

      del.onclick = () => {
        const confirmed = confirm(
          "Delete this task?"
        );

        if (!confirmed) {
          return;
        }

        appData.monthlyTodos =
          appData.monthlyTodos.filter(
            item => item.id !== todo.id
          );

        saveData();
        renderMonthlyTodos();
      };

      div.appendChild(text);
      div.appendChild(edit);
      div.appendChild(del);

      list.appendChild(div);
    });
  });
}

const prevYear = document.getElementById("prevYear");
const nextYear = document.getElementById("nextYear");

if (prevYear && nextYear) {
  prevYear.onclick = () => {
    changePlannerYear(-1);
  };

  nextYear.onclick = () => {
    changePlannerYear(1);
  };
}

function addMonthlyTodo() {
  const input = document.getElementById("monthlyTodoInput");
  const dateInput = document.getElementById("monthlyTodoDate");

  if (!input || !dateInput) {
    return;
  }

    const text = input.value.trim();
    const date = dateInput.value;

    if (text === "" || date === "") {
    return;
    }

    const { month, year } = getPlannerDate();

    const selectedDate = new Date(`${date}T00:00:00`);

    if (
    selectedDate.getFullYear() !== year ||
    selectedDate.getMonth() + 1 !== month
    )   {
    alert("Please select a date within the current month.");
    return;
    }

  appData.monthlyTodos.push({
    id: crypto.randomUUID(),
    text: text,
    done: false,
    date: date,
    createdAt: new Date().toISOString()
  });

  input.value = "";
  dateInput.value = "";

  saveData();
  renderMonthlyTodos();
}

const addMonthlyTodoButton =
  document.getElementById("addMonthlyTodo");

if (addMonthlyTodoButton) {
  addMonthlyTodoButton.onclick = addMonthlyTodo;
}

function setPlannerDateLimits() {
  const dateInput = document.getElementById("monthlyTodoDate");

  if (!dateInput) {
    return;
  }

  const { month, year } = getPlannerDate();

  const monthString = String(month).padStart(2, "0");

  const lastDay =
    new Date(year, month, 0).getDate();

  const lastDayString =
    String(lastDay).padStart(2, "0");

  const minDate =
    `${year}-${monthString}-01`;

  const maxDate =
    `${year}-${monthString}-${lastDayString}`;

  dateInput.min = minDate;
  dateInput.max = maxDate;
}

function exportData() {
  const data = JSON.stringify(appData, null, 2);

  const blob = new Blob(
    [data],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  const date = new Date()
    .toISOString()
    .slice(0, 10);

  link.href = url;
  link.download = `devkit-backup-${date}.json`;

  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

function importData(event) {
  const file = event.target.files[0];

  if (!file) {
    return;
  }

  const reader = new FileReader();

  reader.onload = function(e) {
    try {
      const imported = JSON.parse(e.target.result);

      if (!validateImportedData(imported)) {
        alert("Invalid backup file.");
        return;
      }

      const confirmed = confirm(
        "Importing this backup will replace your current data.\n\nContinue?"
      );

      if (!confirmed) {
        return;
      }

      appData = imported;

      saveData();
      renderTodos();

      alert("Data imported successfully.");

    } catch (error) {
      console.error(error);
      alert("Unable to read this backup file.");
    }

    event.target.value = "";
  };

  reader.readAsText(file);
}

function validateImportedData(data) {
  if (!data || typeof data !== "object") {
    return false;
  }

  if (typeof data.version !== "number") {
    return false;
  }

  if (!Array.isArray(data.todos)) {
    return false;
  }

  if (!Array.isArray(data.monthlyTodos)) {
    return false;
  }

  return true;
}

if (document.getElementById("todoList")) {
    renderTodos();
}

if (document.getElementById("plannerTitle")) {
    renderPlannerTitle();
}

if (document.getElementById("monthlyTodoList")) {
    renderMonthlyTodos();
}

if (document.getElementById("monthlyTodoDate")) {
  setPlannerDateLimits();
}
