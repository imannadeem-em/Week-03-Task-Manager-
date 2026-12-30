const KEY = "taskflow_tasks_v1",
  THEME = "taskflow_theme_v1";

let tasks = read(),
  view = "all",
  statusFilter = "all",
  categoryFilter = "all",
  toastTimer;

const $ = (s) => document.querySelector(s);

function read() {
  try {
    let x = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(x) ? x : [];
  } catch {
    return [];
  }
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(tasks));
}

function id() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
}

function safe(s = "") {
  return String(s).replace(/[&<>"']/g, (c) =>
    ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    }[c])
  );
}

function date(s) {
  return s
    ? new Date(s + "T00:00:00").toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "No due date";
}

function overdue(t) {
  let d = new Date();
  d.setHours(0, 0, 0, 0);
  return (
    t.dueDate &&
    new Date(t.dueDate + "T00:00:00") < d &&
    t.status !== "Completed"
  );
}

function toast(s) {
  $("#toast").textContent = s;
  $("#toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(
    () => $("#toast").classList.remove("show"),
    2300
  );
}

function dashboard() {
  let total = tasks.length,
    done = tasks.filter((t) => t.status === "Completed").length,
    pending = tasks.filter((t) => t.status === "Pending").length,
    progress = tasks.filter((t) => t.status === "In Progress").length,
    pct = total ? Math.round((done / total) * 100) : 0;

  $("#total").textContent = total;
  $("#done").textContent = done;
  $("#pending").textContent = pending;
  $("#progress").textContent = progress;
  $("#navTotal").textContent = total;
  $("#percent").textContent = pct + "%";
  $("#bar").style.width = pct + "%";
  $("#progressText").textContent = `${done} of ${total} tasks completed`;
  $("#message").textContent =
    total && done === total
      ? "Beautiful work — everything is complete!"
      : done
      ? "Nice momentum. Keep taking it one step at a time."
      : "Every completed task is a win.";
}

function visibleTasks() {
  let a = [...tasks],
    q = $("#search").value.trim().toLowerCase(),
    p = $("#priorityFilter").value;

  if (view === "completed") {
    a = a.filter((t) => t.status === "Completed");
  }

  if (view === "today") {
    let d = new Date(),
      s = [
        d.getFullYear(),
        String(d.getMonth() + 1).padStart(2, "0"),
        String(d.getDate()).padStart(2, "0"),
      ].join("-");
    a = a.filter((t) => t.dueDate === s && t.status !== "Completed");
  }

  if (view === "upcoming") {
    let d = new Date();
    d.setHours(0, 0, 0, 0);
    a = a.filter(
      (t) =>
        t.dueDate &&
        new Date(t.dueDate + "T00:00:00") > d &&
        t.status !== "Completed"
    );
  }

  if (categoryFilter !== "all") {
    a = a.filter((t) => t.category === categoryFilter);
  }

  if (statusFilter !== "all") {
    a = a.filter((t) => t.status === statusFilter);
  }

  if (p !== "all") {
    a = a.filter((t) => t.priority === p);
  }

  if (q) {
    a = a.filter((t) =>
      (t.title + " " + t.description).toLowerCase().includes(q)
    );
  }

  let s = $("#sort").value,
    rank = { High: 0, Medium: 1, Low: 2 };

  a.sort((x, y) =>
    s === "priority"
      ? rank[x.priority] - rank[y.priority]
      : s === "new"
      ? y.created - x.created
      : s === "latest"
      ? (y.dueDate || "").localeCompare(x.dueDate || "")
      : (x.dueDate || "9999").localeCompare(y.dueDate || "9999")
  );

  return a;
}

function render() {
  let a = visibleTasks();

  $("#count").textContent = a.length;

  $("#list").innerHTML = a
    .map(
      (t) => `
      <article class="task ${t.status === "Completed" ? "isdone" : ""}" data-id="${safe(t.id)}">
        <div class="taskhead">
          <span class="taskcat">${safe(t.category)}</span>
          <div>
            <button data-action="view" title="View details">👁</button>
            <button data-action="edit" title="Edit">✎</button>
            <button data-action="delete" title="Delete">⌫</button>
          </div>
        </div>

        <div class="taskname">
          <input type="checkbox" data-action="complete" ${
            t.status === "Completed" ? "checked" : ""
          }>
          <span>${safe(t.title)}</span>
        </div>

        ${t.description ? `<p class="taskdesc">${safe(t.description)}</p>` : ""}

        <div class="taskmeta">
          <span class="pill ${t.priority.toLowerCase()}">
            ${safe(t.priority)} priority
          </span>
          <span class="pill ${t.status === "Completed" ? "completed" : ""}">
            ${safe(t.status)}
          </span>
          <span class="pill ${overdue(t) ? "overdue" : ""}">
            ◷ ${overdue(t) ? "Overdue · " : ""}${date(t.dueDate)}
          </span>
        </div>
      </article>`
    )
    .join("");

  $("#empty").hidden = !!a.length;
  $("#list").hidden = !a.length;

  dashboard();
}

function setView(v, c = "all") {
  view = v;
  categoryFilter = c;
  statusFilter = "all";

  document
    .querySelectorAll(".nav")
    .forEach((b) => b.classList.toggle("active", b.dataset.view === v));

  $("#crumb").textContent =
    c !== "all"
      ? c
      : {
          all: "Overview",
          today: "Today",
          upcoming: "Upcoming",
          completed: "Completed",
        }[v];

  $("#title").childNodes[0].textContent =
    (c !== "all"
      ? c
      : {
          all: "All",
          today: "Today",
          upcoming: "Upcoming",
          completed: "Completed",
        }[v]) + " tasks ";

  document
    .querySelectorAll(".chips button")
    .forEach((b) =>
      b.classList.toggle("chosen", b.dataset.status === "all")
    );

  render();
}

function openModal(t = null) {
  $("#form").reset();
  $("#error").textContent = "";
  $("#taskId").value = t?.id || "";
  $("#modalTitle").textContent = t ? "Edit task" : "Create a task";
  $("#save").textContent = t ? "Update task ↗" : "Save task ↗";

  if (t) {
    $("#taskTitle").value = t.title;
    $("#description").value = t.description || "";
    $("#dueDate").value = t.dueDate || "";
    $("#taskPriority").value = t.priority;
    $("#category").value = t.category;
    $("#status").value = t.status;
  }

  $("#overlay").classList.add("open");
  $("#taskTitle").focus();
}

function closeModal() {
  $("#overlay").classList.remove("open");
}

$("#form").addEventListener("submit", (e) => {
  e.preventDefault();

  let title = $("#taskTitle").value.trim();

  if (!title) {
    $("#error").textContent = "Please enter a task title.";
    return;
  }

  let old = tasks.find((t) => t.id === $("#taskId").value),
    t = {
      id: old?.id || id(),
      title,
      description: $("#description").value.trim(),
      dueDate: $("#dueDate").value,
      priority: $("#taskPriority").value,
      category: $("#category").value,
      status: $("#status").value,
      created: old?.created || Date.now(),
    };

  if (old) {
    tasks = tasks.map((x) => (x.id === old.id ? t : x));
    toast("Task updated successfully.");
  } else {
    tasks.unshift(t);
    toast("Your new task has been added.");
  }

  save();
  closeModal();
  render();
});

$("#list").addEventListener("click", (e) => {
  let b = e.target.closest("[data-action]");
  if (!b) return;

  let card = b.closest(".task"),
    t = tasks.find((x) => x.id === card.dataset.id);

  if (b.dataset.action === "view") showDetails(t);
  if (b.dataset.action === "edit") openModal(t);

  if (
    b.dataset.action === "delete" &&
    confirm(`Delete "${t.title}"? This action cannot be undone.`)
  ) {
    tasks = tasks.filter((x) => x.id !== t.id);
    save();
    render();
    toast("Task deleted.");
  }
});

$("#list").addEventListener("change", (e) => {
  if (e.target.dataset.action !== "complete") return;

  let card = e.target.closest(".task"),
    t = tasks.find((x) => x.id === card.dataset.id);

  t.status = e.target.checked ? "Completed" : "Pending";

  save();
  render();
  toast(
    t.status === "Completed"
      ? "Task completed — well done!"
      : "Task moved to pending."
  );
});

document.querySelectorAll(".nav").forEach(
  (b) =>
    (b.onclick = () => {
      setView(b.dataset.view);
      $("#sidebar").classList.remove("open");
    })
);

$("#categories").onclick = (e) => {
  let b = e.target.closest("[data-cat]");
  if (b) {
    setView("all", b.dataset.cat);
    $("#sidebar").classList.remove("open");
  }
};

$("#chips").onclick = (e) => {
  let b = e.target.closest("[data-status]");
  if (!b) return;

  statusFilter = b.dataset.status;

  document
    .querySelectorAll(".chips button")
    .forEach((x) => x.classList.toggle("chosen", x === b));

  render();
};

["search", "priorityFilter", "sort"].forEach((id) =>
  $("#" + id).addEventListener(id === "search" ? "input" : "change", render)
);

$("#add").onclick = () => openModal();
$("#emptyAdd").onclick = () => openModal();
$("#close").onclick = $("#cancel").onclick = closeModal;

$("#overlay").onclick = (e) => {
  if (e.target.id === "overlay") closeModal();
};

document.onkeydown = (e) => {
  if (e.key === "Escape") closeModal();

  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    $("#search").focus();
  }
};

function theme() {
  document.body.classList.toggle("light");
  localStorage.setItem(
    THEME,
    document.body.classList.contains("light") ? "light" : "dark"
  );
}

if (localStorage.getItem(THEME) === "light") {
  document.body.classList.add("light");
}

$("#theme").onclick = $("#themeTop").onclick = theme;

$("#menu").onclick = () => $("#sidebar").classList.toggle("open");

function showDetails(t) {
  $("#dTitle").textContent = t.title;
  $("#dDesc").textContent = t.description || "No description";
  $("#dMeta").textContent = `Due: ${date(t.dueDate)}
Priority: ${t.priority}
Category: ${t.category}
Status: ${t.status}
Created: ${new Date(t.created).toLocaleDateString()}`;

  $("#details").showModal();
}

let now = new Date();

$("#date").textContent = now
  .toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  })
  .toUpperCase();

$("#greeting").innerHTML =
  (now.getHours() < 12
    ? "Good morning"
    : now.getHours() < 18
    ? "Good afternoon"
    : "Good evening") + "<span>.</span>";

render();