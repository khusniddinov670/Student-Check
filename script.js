// O‘quvchilar ro‘yxati. Har bir o‘quvchida ism va davomat holati saqlanadi.
const students = [];

const studentInput = document.getElementById("studentName");
const addButton = document.getElementById("addStudent");
const studentList = document.getElementById("studentList");

function renderStudents() {
  // Eski ro‘yxatni tozalab, yangidan chizamiz.
  studentList.innerHTML = "";

  students.forEach((student, index) => {
    const row = document.createElement("div");
    row.className = "student-row";

    const name = document.createElement("span");
    name.className = "student-name";
    name.textContent = student.name;

    const status = document.createElement("span");
    status.className = "status";
    status.textContent = student.status || "Belgilanmagan";

    const actions = document.createElement("div");
    actions.className = "student-actions";

    const options = [
      ["Kelgan", "present"],
      ["Kelmagan", "absent"],
      ["Kechikkan", "late"]
    ];

    options.forEach(([label, value]) => {
      const button = document.createElement("button");
      button.textContent = label;
      button.className = value;
      button.addEventListener("click", () => {
        students[index].status = label;
        renderStudents();
        updateStats();
      });
      actions.appendChild(button);
    });

    row.append(name, status, actions);
    studentList.appendChild(row);
  });
}

function addStudent() {
  const name = studentInput.value.trim();

  if (!name) {
    alert("Iltimos, o‘quvchi ismini kiriting.");
    return;
  }

  students.push({ name, status: "" });
  studentInput.value = "";
  renderStudents();
  updateStats();
}

function updateStats() {
  document.getElementById("presentCount").textContent =
    students.filter(s => s.status === "Kelgan").length;

  document.getElementById("absentCount").textContent =
    students.filter(s => s.status === "Kelmagan").length;

  document.getElementById("lateCount").textContent =
    students.filter(s => s.status === "Kechikkan").length;
}

addButton.addEventListener("click", addStudent);

// Enter tugmasi ham o‘quvchi qo‘shadi.
studentInput.addEventListener("keydown", event => {
  if (event.key === "Enter") addStudent();
});
