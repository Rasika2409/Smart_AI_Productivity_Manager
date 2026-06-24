// =====================================
// SMART AI PRODUCTIVITY MANAGER
// =====================================

// ---------- STORAGE ----------

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";

let xp =
    Number(localStorage.getItem("xp")) || 0;

let streak =
    Number(localStorage.getItem("streak")) || 0;

let dailyGoal =
    Number(localStorage.getItem("dailyGoal")) || 0;

let focusMode = false;

let taskChart = null;


// ---------- DOM ----------

const taskInput =
    document.getElementById("taskInput");

const category =
    document.getElementById("category");

const priority =
    document.getElementById("priority");

const dueDate =
    document.getElementById("dueDate");

const taskList =
    document.getElementById("taskList");

const searchInput =
    document.getElementById("search");


// =====================================
// GREETING
// =====================================

function updateGreeting() {

    const greeting =
        document.getElementById(
            "greetingText"
        );

    const hour =
        new Date().getHours();

    let text = "";

    if (hour < 12) {

        text = "☀️ Good Morning";

    } else if (hour < 18) {

        text = "🌤 Good Afternoon";

    } else {

        text = "🌙 Good Evening";

    }

    greeting.textContent = text;
}

updateGreeting();




// =====================================
// SAVE
// =====================================

function saveTasks() {

    localStorage.setItem(
        "tasks",
        JSON.stringify(tasks)
    );

}

// =====================================
// CALCULATE XP
// =====================================

function calculateXP() {

    xp = 0;

    tasks.forEach(task => {

        if (task.completed) {

            xp +=
                task.priority === "high" ?
                25 :
                10;
        }

    });

    localStorage.setItem("xp", xp);
}




// =====================================
// ADD TASK
// =====================================

function addTask() {

    const text =
        taskInput.value.trim();

    if (!text) {

        alert("Please enter a task");
        return;

    }

    const task = {

        id: Date.now(),

        text,

        category: category.value,

        priority: priority.value,

        dueDate: dueDate.value,

        completed: false,

        createdAt: new Date().toISOString()

    };

    tasks.push(task);

    saveTasks();

    notifyUser(
        "Task Added",
        text
    );

    taskInput.value = "";
    dueDate.value = "";

    renderTasks();
}

document
    .getElementById("addTaskBtn")
    .addEventListener(
        "click",
        addTask
    );


// =====================================
// DELETE TASK
// =====================================

function deleteTask(id) {

    tasks =
        tasks.filter(
            task => task.id !== id
        );

    calculateXP();

    saveTasks();

    renderTasks();
}


// =====================================
// TOGGLE TASK
// =====================================

function toggleTask(id) {

    tasks.forEach(task => {

        if (task.id === id) {

            task.completed = !task.completed;

            if (task.completed) {

                let gainedXP = 10;

                if (
                    task.priority === "high"
                ) {
                    gainedXP = 25;
                }

                xp += gainedXP;

                localStorage.setItem(
                    "xp",
                    xp
                );
            }
        }
    });

    calculateXP();

    saveTasks();

    renderTasks();

    checkAchievements();
}


// =====================================
// EDIT TASK
// =====================================

function editTask(id) {

    const task =
        tasks.find(
            t => t.id === id
        );

    const updated =
        prompt(
            "Edit Task",
            task.text
        );

    if (!updated) return;

    task.text = updated;

    saveTasks();

    renderTasks();
}


// =====================================
// LEVEL SYSTEM
// =====================================

function updateLevel() {

    let level =
        "Beginner";

    if (xp >= 100)
        level = "Learner";

    if (xp >= 300)
        level = "Expert";

    if (xp >= 700)
        level =
        "Productivity Master";

    document.getElementById(
            "xpPoints"
        ).textContent =
        xp + " XP";

    document.getElementById(
            "userLevel"
        ).textContent =
        level;
}


// =====================================
// DASHBOARD
// =====================================

function updateDashboard() {

    const total =
        tasks.length;

    const completed =
        tasks.filter(
            task =>
            task.completed
        ).length;

    const pending =
        total - completed;

    const score =
        total === 0 ?
        0 :
        Math.round(
            (completed / total) *
            100
        );

    document.getElementById(
        "totalTasks"
    ).textContent = total;

    document.getElementById(
        "completedTasks"
    ).textContent = completed;

    document.getElementById(
        "pendingTasks"
    ).textContent = pending;

    document.getElementById(
            "productivityScore"
        ).textContent =
        score + "%";
}


// =====================================
// DAILY GOAL
// =====================================

document
    .getElementById("saveGoal")
    .addEventListener(
        "click",
        () => {

            dailyGoal =
                Number(
                    document
                    .getElementById(
                        "dailyGoal"
                    ).value
                );

            localStorage.setItem(
                "dailyGoal",
                dailyGoal
            );

            updateGoal();
        }
    );

function updateGoal() {

    const completed =
        tasks.filter(
            task =>
            task.completed
        ).length;

    document.getElementById(
            "goalProgress"
        ).textContent =
        completed +
        "/" +
        dailyGoal;
}


// =====================================
// STREAK
// =====================================

function updateStreak() {

    document.getElementById(
            "streakCount"
        ).textContent =
        streak + " Days";
}


// =====================================
// SEARCH
// =====================================

if (searchInput) {

    searchInput.addEventListener(
        "input",
        () => {
            renderTasks();
        }
    );

}

// =====================================
// FILTERS
// =====================================

document
    .querySelectorAll(
        ".filter-btn"
    )
    .forEach(btn => {

        btn.addEventListener(
            "click",
            () => {

                document
                    .querySelectorAll(
                        ".filter-btn"
                    )
                    .forEach(b =>
                        b.classList.remove(
                            "active"
                        )
                    );

                btn.classList.add(
                    "active"
                );

                currentFilter =
                    btn.dataset.filter;

                renderTasks();
            }
        );
    });


// =====================================
// RENDER TASKS
// =====================================

function renderTasks() {

    taskList.innerHTML = "";

    let filtered = [...tasks];

    const term =
        searchInput.value
        .toLowerCase();
    console.log(searchInput.value);

    filtered =
        filtered.filter(task =>
            task.text
            .toLowerCase()
            .includes(term)
        );

    if (
        currentFilter ===
        "completed"
    ) {

        filtered =
            filtered.filter(
                t => t.completed
            );
    }

    if (
        currentFilter ===
        "pending"
    ) {

        filtered =
            filtered.filter(
                t => !t.completed
            );
    }

    if (
        currentFilter ===
        "high"
    ) {

        filtered =
            filtered.filter(
                t =>
                t.priority ===
                "high"
            );
    }

    if (focusMode) {

        filtered =
            filtered.filter(
                t => !t.completed
            );
    }

    filtered.forEach(task => {

        const li =
            document.createElement(
                "li"
            );

        li.className =
            "task";

        li.dataset.id =
            task.id;

        li.innerHTML = `

<div>

<h3 ondblclick="editTask(${task.id})">
${task.text}
</h3>

<p>
${task.category} |
${task.priority}
</p>

<p>
📅 ${task.dueDate || "No Date"}
</p>

</div>

<div>

<input
type="checkbox"
${task.completed ? "checked" : ""}
onchange="toggleTask(${task.id})">

<button onclick="deleteTask(${task.id})">
🗑️
</button>

</div>

`;

        taskList.appendChild(li);
    });

    updateDashboard();
    updateGoal();
    updateLevel();
    updateStreak();
    checkAchievements();
    updateChart();
}


// =====================================
// THEME
// =====================================

const themeBtn =
    document.getElementById(
        "themeToggle"
    );

themeBtn.addEventListener(
    "click",
    () => {

        document.body
            .classList.toggle(
                "dark"
            );

        localStorage.setItem(
            "theme",
            document.body.classList.contains(
                "dark"
            )
        );
    }
);

if (
    localStorage.getItem(
        "theme"
    ) === "true"
) {

    document.body.classList.add(
        "dark"
    );
}


// =====================================
// NOTIFICATION
// =====================================

if (
    "Notification" in window
) {

    Notification
        .requestPermission();
}

function notifyUser(
    title,
    body
) {

    if (
        Notification.permission ===
        "granted"
    ) {

        new Notification(
            title, {
                body
            }
        );
    }
}


// =====================================
// POMODORO
// =====================================

let timer;

let timeLeft =
    25 * 60;

const timerDisplay =
    document.getElementById(
        "timerDisplay"
    );

function updateTimer() {

    const minutes =
        Math.floor(
            timeLeft / 60
        );

    const seconds =
        timeLeft % 60;

    timerDisplay.textContent =
        `${String(minutes).padStart(2,"0")}:${String(seconds).padStart(2,"0")}`;
}

document
    .getElementById(
        "startTimer"
    )
    .addEventListener(
        "click",
        () => {

            clearInterval(timer);

            timer =
                setInterval(() => {

                    timeLeft--;

                    updateTimer();

                    if (
                        timeLeft <= 0
                    ) {

                        clearInterval(
                            timer
                        );

                        speakReminder(
                            "Pomodoro Session Complete"
                        );

                        alert(
                            "Take a break!"
                        );
                    }

                }, 1000);
        }
    );

document
    .getElementById(
        "pauseTimer"
    )
    .addEventListener(
        "click",
        () =>
        clearInterval(timer)
    );

document
    .getElementById(
        "resetTimer"
    )
    .addEventListener(
        "click",
        () => {

            clearInterval(timer);

            timeLeft =
                25 * 60;

            updateTimer();
        }
    );

updateTimer();


// =====================================
// VOICE
// =====================================

function speakReminder(text) {

    const speech =
        new SpeechSynthesisUtterance(
            text
        );

    speechSynthesis.speak(
        speech
    );
}


// =====================================
// AI ASSISTANT
// =====================================

document
    .getElementById(
        "aiSuggestBtn"
    )
    .addEventListener(
        "click",
        () => {

            const value =
                document
                .getElementById(
                    "aiInput"
                )
                .value
                .trim();

            const output =
                document
                .getElementById(
                    "aiSuggestions"
                );

            if (!value) {

                output.innerHTML =
                    "Enter a task.";

                return;
            }

            output.innerHTML = `

✔ Break "${value}" into smaller tasks<br>
✔ Set a deadline<br>
✔ Work in Pomodoro sessions<br>
✔ Complete hardest step first<br>
✔ Review progress daily

`;
        }
    );

function checkAchievements() {

    const completed =
        tasks.filter(
            task => task.completed
        ).length;

    const badge1 =
        document.getElementById("badge1");

    const badge2 =
        document.getElementById("badge2");

    const badge3 =
        document.getElementById("badge3");

    const badge4 =
        document.getElementById("badge4");

    if (completed >= 1) {
        badge1.style.background = "gold";
        badge1.style.color = "black";
    }

    if (streak >= 7) {
        badge2.style.background = "orange";
    }

    if (completed >= 50) {
        badge3.style.background = "deepskyblue";
    }

    if (xp >= 700) {
        badge4.style.background = "limegreen";
    }
}


// =====================================
// CHART
// =====================================

function updateChart() {

    const canvas =
        document.getElementById(
            "taskChart"
        );

    if (!canvas) return;

    const completed =
        tasks.filter(
            t => t.completed
        ).length;

    const pending =
        tasks.filter(
            t => !t.completed
        ).length;

    const ctx =
        canvas.getContext(
            "2d"
        );

    if (taskChart) {
        taskChart.destroy();
    }
    console.log("Chart Loaded");
    console.log(typeof Chart);
    taskChart = new Chart(ctx, {

        type: "doughnut",

        data: {
            labels: [
                "Completed",
                "Pending"
            ],

            datasets: [{
                data: [
                    completed,
                    pending
                ],
                backgroundColor: [
                    "#00E676",
                    "#FF5252"
                ]
            }]
        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {

                    position: "bottom",

                    labels: {

                        font: {

                            size: 30

                        },

                        padding: 34

                    }

                }

            }

        }

    });
}


// =====================================
// FOCUS MODE
// =====================================

document
    .getElementById(
        "focusBtn"
    )
    .addEventListener(
        "click",
        () => {

            focusMode = !focusMode;

            renderTasks();
        }
    );


// =====================================
// DRAG DROP
// =====================================

if (typeof Sortable !== "undefined") {

    Sortable.create(
        taskList, {

            animation: 150,

            onEnd() {

                const ids = [...taskList.children]
                    .map(item =>
                        Number(
                            item.dataset.id
                        )
                    );

                tasks =
                    ids.map(id =>
                        tasks.find(
                            t =>
                            t.id === id
                        )
                    );

                saveTasks();
            }
        }
    );
}


// =====================================
// EXPORT PDF
// =====================================

document
    .getElementById(
        "exportPDF"
    )
    .addEventListener(
        "click",
        () => {

            const { jsPDF } =
            window.jspdf;

            const pdf =
                new jsPDF();

            pdf.text(
                "Task Report",
                20,
                20
            );

            let y = 40;

            tasks.forEach(task => {

                pdf.text(
                    `${task.text} - ${task.priority}`,
                    20,
                    y
                );

                y += 10;
            });

            pdf.save(
                "Task_Report.pdf"
            );
        }
    );


// =====================================
// EXPORT EXCEL
// =====================================

document
    .getElementById(
        "exportExcel"
    )
    .addEventListener(
        "click",
        () => {

            const data =
                tasks.map(task => ({

                    Task: task.text,

                    Category: task.category,

                    Priority: task.priority,

                    DueDate: task.dueDate,

                    Completed: task.completed
                }));

            const sheet =
                XLSX.utils.json_to_sheet(
                    data
                );

            const workbook =
                XLSX.utils.book_new();

            XLSX.utils.book_append_sheet(
                workbook,
                sheet,
                "Tasks"
            );

            XLSX.writeFile(
                workbook,
                "Task_Report.xlsx"
            );
        }
    );


// =====================================
// INITIAL LOAD
// =====================================

document.getElementById(
    "dailyGoal"
).value = dailyGoal;

calculateXP();
renderTasks();
checkAchievements();
updateChart();