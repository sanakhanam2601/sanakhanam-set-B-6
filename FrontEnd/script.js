
/* ==========================================
   COURSEHUB - COURSE MANAGEMENT SYSTEM
   ========================================== */

// API CONFIGURATION

const API_URL = "http://localhost:8080/api/courses";

let courses = [];

let alertTimer;


// DOM SHORTCUT

const $ = id => document.getElementById(id);


// LOAD COURSES WHEN PAGE OPENS

document.addEventListener("DOMContentLoaded", loadCourses);


// ==========================================
// CONNECTION STATUS
// ==========================================

function setConnection(online) {

    $("statusDot").className =
        online ? "status-dot online" : "status-dot offline";

    $("statusText").textContent =
        online ? "API connected" : "API unavailable";
}


// ==========================================
// ALERT MESSAGE
// ==========================================

function showAlert(message, type = "success") {

    $("alertBox").textContent = message;

    $("alertBox").className = `alert ${type}`;

    clearTimeout(alertTimer);

    alertTimer = setTimeout(() => {
        $("alertBox").classList.add("hidden");
    }, 4500);
}


// ==========================================
// READ API RESPONSE
// ==========================================

async function readResponse(response) {

    const text = await response.text();

    if (!text) return null;

    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
}


function getErrorMessage(data, response) {

    if (typeof data === "string" && data.trim()) {
        return data;
    }

    if (data && typeof data === "object") {

        return data.message ||
            data.error ||
            data.detail ||
            `Request failed (${response.status})`;
    }

    return `Request failed (${response.status})`;
}


// ==========================================
// HTML SAFETY
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, ch => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[ch]);
}


// ==========================================
// CURRENCY FORMAT
// ==========================================

function formatCurrency(value) {

    const amount = Number(value);

    if (!Number.isFinite(amount)) return "₹0";

    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(amount);
}


// ==========================================
// LOAD COURSES - GET
// ==========================================

async function loadCourses() {

    $("courseTableBody").innerHTML = `
        <tr>
            <td colspan="7" class="empty">
                Loading courses...
            </td>
        </tr>
    `;

    try {

        const response = await fetch(API_URL, {
            headers: {
                Accept: "application/json"
            }
        });

        const data = await readResponse(response);

        if (!response.ok) {
            throw new Error(getErrorMessage(data, response));
        }

        if (!Array.isArray(data)) {
            throw new Error("GET API must return a JSON array.");
        }

        courses = data;

        setConnection(true);

        renderAll();

    } catch (error) {

        courses = [];

        setConnection(false);

        updateStats();

        $("courseTableBody").innerHTML = `
            <tr>
                <td colspan="7" class="empty">
                    Unable to load courses.
                    <br><br>
                    ${escapeHTML(error.message)}
                    <br><br>
                    Check whether your Spring Boot application is running.
                </td>
            </tr>
        `;

        $("recordCount").textContent =
            "Showing 0 courses";

        showAlert(error.message, "error");
    }
}


// ==========================================
// RENDER ALL SECTIONS
// ==========================================

function renderAll() {

    updateStats();

    renderTable();
}


// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function updateStats() {

    const total = courses.length;

    const instructors = new Set(
        courses.map(c =>
            String(c.instructorName || "").trim().toLowerCase()
        ).filter(Boolean)
    ).size;

    const totalFees = courses.reduce(
        (sum, c) => sum + (Number(c.fees) || 0), 0
    );

    const averageFees = total > 0
        ? totalFees / total
        : 0;

    const totalDuration = courses.reduce(
        (sum, c) => sum + (Number(c.duration) || 0), 0
    );


    $("totalCourses").textContent = total;

    $("totalInstructors").textContent = instructors;

    $("averageFees").textContent =
        formatCurrency(averageFees);

    $("totalDuration").textContent =
        `${totalDuration} months`;
}


// ==========================================
// DISPLAY COURSES - GET
// ==========================================

function renderTable() {

    const query = $("searchInput").value.trim().toLowerCase();

    const durationFilter = $("durationFilter").value;

    const sort = $("sortFilter").value;


    let rows = courses.filter(course => {

        const searchable = [

            course.courseName,
            course.courseCode,
            course.instructorName,
            course.description

        ].join(" ").toLowerCase();


        const duration = Number(course.duration) || 0;

        let durationMatches = true;

        if (durationFilter === "short") {
            durationMatches = duration >= 1 && duration <= 3;
        }

        if (durationFilter === "medium") {
            durationMatches = duration >= 4 && duration <= 6;
        }

        if (durationFilter === "long") {
            durationMatches = duration > 6;
        }


        return searchable.includes(query) && durationMatches;
    });


    // SORT COURSES

    rows.sort((a, b) => {

        if (sort === "name-desc") {
            return String(b.courseName || "")
                .localeCompare(String(a.courseName || ""));
        }

        if (sort === "fees-asc") {
            return (Number(a.fees) || 0) -
                (Number(b.fees) || 0);
        }

        if (sort === "fees-desc") {
            return (Number(b.fees) || 0) -
                (Number(a.fees) || 0);
        }

        if (sort === "duration-asc") {
            return (Number(a.duration) || 0) -
                (Number(b.duration) || 0);
        }

        if (sort === "duration-desc") {
            return (Number(b.duration) || 0) -
                (Number(a.duration) || 0);
        }

        return String(a.courseName || "")
            .localeCompare(String(b.courseName || ""));
    });


    if (!rows.length) {

        $("courseTableBody").innerHTML = `
            <tr>
                <td colspan="7" class="empty">
                    No courses found.
                    <br><br>
                    Try changing your search or filters.
                </td>
            </tr>
        `;

    } else {

        $("courseTableBody").innerHTML =
            rows.map(course => {

                const shortDescription =
                    String(course.description || "");

                const description =
                    shortDescription.length > 65
                        ? shortDescription.substring(0, 65) + "..."
                        : shortDescription;


                return `
                    <tr>

                        <td>
                            <div class="course-title">
                                📚 ${escapeHTML(course.courseName)}
                            </div>

                            <div class="course-id">
                                Course ID: ${escapeHTML(course.courseId)}
                            </div>
                        </td>

                        <td>
                            <span class="course-code">
                                ${escapeHTML(course.courseCode)}
                            </span>
                        </td>

                        <td>
                            👨‍🏫 ${escapeHTML(course.instructorName)}
                        </td>

                        <td>
                            ⏱️ ${escapeHTML(course.duration)} months
                        </td>

                        <td>
                            <span class="fee">
                                ${escapeHTML(formatCurrency(course.fees))}
                            </span>
                        </td>

                        <td class="description-cell">
                            ${escapeHTML(description)}
                        </td>

                        <td>
                            <div class="action-group">

                                <button
                                    class="action-btn view-btn"
                                    data-action="view"
                                    data-id="${escapeHTML(course.courseId)}">
                                    View
                                </button>

                                <button
                                    class="action-btn edit-btn"
                                    data-action="edit"
                                    data-id="${escapeHTML(course.courseId)}">
                                    Edit
                                </button>

                                <button
                                    class="action-btn delete-btn"
                                    data-action="delete"
                                    data-id="${escapeHTML(course.courseId)}">
                                    Delete
                                </button>

                            </div>
                        </td>

                    </tr>
                `;

            }).join("");
    }


    $("recordCount").textContent =
        `Showing ${rows.length} of ${courses.length} courses`;
}


// ==========================================
// OPEN ADD COURSE FORM
// ==========================================

function openAddForm() {

    $("courseForm").reset();

    $("courseId").value = "";

    $("modalTitle").textContent =
        "Add a new course";

    $("saveBtn").textContent =
        "Save Course";

    $("modalOverlay").classList.remove("hidden");

    $("courseName").focus();
}


// ==========================================
// OPEN EDIT COURSE FORM
// ==========================================

function openEditForm(id) {

    const course = courses.find(
        item => String(item.courseId) === String(id)
    );

    if (!course) {

        showAlert(
            "Course not found. Refresh and try again.",
            "error"
        );

        return;
    }


    $("courseId").value = course.courseId;

    $("courseName").value = course.courseName ?? "";

    $("courseCode").value = course.courseCode ?? "";

    $("duration").value = course.duration ?? "";

    $("fees").value = course.fees ?? "";

    $("instructorName").value =
        course.instructorName ?? "";

    $("description").value =
        course.description ?? "";


    $("modalTitle").textContent =
        "Update course details";

    $("saveBtn").textContent =
        "Update Course";

    $("modalOverlay").classList.remove("hidden");

    $("courseName").focus();
}


// ==========================================
// CLOSE FORM
// ==========================================

function closeForm() {

    $("modalOverlay").classList.add("hidden");

    $("courseForm").reset();

    $("courseId").value = "";
}


// ==========================================
// GET FORM DATA
// ==========================================

function getFormData() {

    return {

        courseName:
            $("courseName").value.trim(),

        courseCode:
            $("courseCode").value.trim(),

        duration:
            Number($("duration").value),

        fees:
            Number($("fees").value),

        instructorName:
            $("instructorName").value.trim(),

        description:
            $("description").value.trim()

    };
}


// ==========================================
// FORM VALIDATION
// ==========================================

function validateForm(data) {

    if (
        !data.courseName ||
        !data.courseCode ||
        !data.instructorName ||
        !data.description
    ) {
        return "Please complete all required fields.";
    }

    if (
        !Number.isInteger(data.duration) ||
        data.duration <= 0
    ) {
        return "Duration must be a positive whole number of months.";
    }

    if (
        !Number.isFinite(data.fees) ||
        data.fees < 0
    ) {
        return "Please enter valid course fees.";
    }

    return "";
}


// ==========================================
// POST AND PUT OPERATIONS
// ==========================================

$("courseForm").addEventListener("submit", async event => {

    event.preventDefault();

    const id = $("courseId").value;

    const editing = Boolean(id);

    const data = getFormData();

    const error = validateForm(data);


    if (error) {

        showAlert(error, "error");

        return;
    }


    $("saveBtn").disabled = true;

    $("saveBtn").textContent =
        editing ? "Updating..." : "Saving...";


    try {

        const response = await fetch(
            editing
                ? `${API_URL}/${encodeURIComponent(id)}`
                : API_URL,
            {
                method: editing ? "PUT" : "POST",

                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json"
                },

                body: JSON.stringify(data)
            }
        );


        const result = await readResponse(response);

        if (!response.ok) {

            throw new Error(getErrorMessage(result, response));
        }


        closeForm();

        await loadCourses();

        showAlert(
            editing
                ? "Course updated successfully! 🎉"
                : "New course added successfully! 📚",
            "success"
        );


    } catch (error) {

        showAlert(error.message, "error");

    } finally {

        $("saveBtn").disabled = false;

        $("saveBtn").textContent =
            editing ? "Update Course" : "Save Course";
    }

});


// ==========================================
// GET COURSE BY ID
// ==========================================

async function viewCourse(id) {

    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                headers: {
                    Accept: "application/json"
                }
            }
        );


        const course = await readResponse(response);

        if (!response.ok) {

            throw new Error(getErrorMessage(course, response));
        }

        if (!course || typeof course !== "object") {

            throw new Error("Course details could not be read.");
        }


        const details = [

            ["Course ID", course.courseId],

            ["Course name", course.courseName],

            ["Course code", course.courseCode],

            ["Duration", `${course.duration ?? "—"} months`],

            ["Course fees", formatCurrency(course.fees)],

            ["Instructor name", course.instructorName],

            ["Description", course.description]

        ];


        $("viewDetails").innerHTML = details.map(([label, value]) => {

            const full = label === "Description" ? "full" : "";

            return `
                <div class="detail-card ${full}">

                    <div class="detail-label">
                        ${escapeHTML(label)}
                    </div>

                    <div class="detail-value">
                        ${escapeHTML(value ?? "—")}
                    </div>

                </div>
            `;

        }).join("");


        $("viewOverlay").classList.remove("hidden");


    } catch (error) {

        showAlert(error.message, "error");
    }

}


// ==========================================
// CLOSE VIEW MODAL
// ==========================================

function closeView() {

    $("viewOverlay").classList.add("hidden");
}


// ==========================================
// DELETE COURSE
// ==========================================

async function deleteCourse(id) {

    const course = courses.find(
        item => String(item.courseId) === String(id)
    );


    if (!course) {

        showAlert(
            "Course not found. Refresh and try again.",
            "error"
        );

        return;
    }


    const confirmed = window.confirm(
        `Are you sure you want to delete "${course.courseName}"?`
    );


    if (!confirmed) return;


    try {

        const response = await fetch(
            `${API_URL}/${encodeURIComponent(id)}`,
            {
                method: "DELETE",

                headers: {
                    Accept: "application/json"
                }
            }
        );


        const result = await readResponse(response);

        if (!response.ok) {

            throw new Error(getErrorMessage(result, response));
        }


        await loadCourses();

        showAlert(
            "Course deleted successfully.",
            "success"
        );


    } catch (error) {

        showAlert(error.message, "error");
    }

}


// ==========================================
// TABLE ACTIONS
// ==========================================

$("courseTableBody").addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;


    if (button.dataset.action === "view") {
        viewCourse(id);
    }

    if (button.dataset.action === "edit") {
        openEditForm(id);
    }

    if (button.dataset.action === "delete") {
        deleteCourse(id);
    }

});


// ==========================================
// BUTTON EVENTS
// ==========================================

$("addBtn").addEventListener("click", openAddForm);

$("refreshBtn").addEventListener("click", loadCourses);

$("closeBtn").addEventListener("click", closeForm);

$("cancelBtn").addEventListener("click", closeForm);

$("closeViewBtn").addEventListener("click", closeView);

$("closeViewAction").addEventListener("click", closeView);


// ==========================================
// SEARCH
// ==========================================

$("searchInput").addEventListener("input", renderTable);


// ==========================================
// FILTERS AND SORTING
// ==========================================

$("durationFilter").addEventListener("change", renderTable);

$("sortFilter").addEventListener("change", renderTable);


// ==========================================
// CLICK OUTSIDE MODAL TO CLOSE
// ==========================================

$("modalOverlay").addEventListener("click", event => {

    if (event.target === $("modalOverlay")) {
        closeForm();
    }

});


$("viewOverlay").addEventListener("click", event => {

    if (event.target === $("viewOverlay")) {
        closeView();
    }

});


// ==========================================
// ESCAPE KEY
// ==========================================

document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeForm();

        closeView();
    }

});
