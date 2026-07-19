// =====================================================
// Scripts.js
// Optimized Logic for Public & Student Portal
// =====================================================

document.addEventListener("DOMContentLoaded", () => {
    initPublicDatabase(); 
    initNavigation();
    initRegistration();
    initStudentLogin();
    initAdminLogin();
    initForgotPassword();
    initDynamicStats();
});

// --- MODULE: Mock Database Initialization ---
function initPublicDatabase() {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const adminExists = users.some(user => user.role === 'admin');

    if (!adminExists) {
        users.push({
            id: 1,
            fullname: "System Admin",
            email: "admin@example.com",
            password: "1234",
            role: "admin"
        });
    } else {
        const adminIndex = users.findIndex(user => user.role === 'admin');
        users[adminIndex] = {
            ...users[adminIndex],
            fullname: "System Admin",
            email: "admin@example.com",
            password: "1234",
            role: "admin"
        };
    }

    localStorage.setItem('users', JSON.stringify(users));

    if (!localStorage.getItem('admin_courses')) {
        localStorage.setItem('admin_courses', JSON.stringify([])); 
    }
    if (!localStorage.getItem('admin_assessments')) {
        localStorage.setItem('admin_assessments', JSON.stringify([])); 
    }
}

const branchPresets = {
    'BTech': ['Computer Science', 'Civil Engineering', 'Mechanical Engineering', 'Information Technology', 'Electrical Engineering'],
    'BBA': ['Human Resource', 'Marketing', 'Finance'],
    'BCA': ['Software Development', 'Data Analytics', 'Web Development'],
    'MBA': ['Business Analytics', 'Finance', 'Human Resource', 'Marketing'],
    'MCA': ['Cyber Security', 'Data Science', 'Artificial Intelligence']
};

function syncCourseToDB(courseName, branchName) {
    if (!courseName || courseName === 'General') return 'General';
    
    let courses = JSON.parse(localStorage.getItem('admin_courses')) || [];
    let course = courses.find(c => c.name.toLowerCase() === courseName.toLowerCase());
    
    if (!course) {
        course = { id: 'c_' + Date.now(), name: courseName, status: "Active", branches: [] };
        if (branchName) course.branches.push(branchName);
        courses.push(course);
        localStorage.setItem('admin_courses', JSON.stringify(courses));
    } else {
        if (branchName && !course.branches.includes(branchName)) {
            course.branches.push(branchName);
            localStorage.setItem('admin_courses', JSON.stringify(courses));
        }
    }
    return course.id;
}

// --- MODULE: General Navigation & Stats ---
function initNavigation() {
    const attachNav = (id, url) => {
        const btn = document.getElementById(id);
        if (btn) btn.addEventListener("click", () => window.location.href = url);
    };
    attachNav("loginBtn", "StudentLogin.html");
    attachNav("adminLoginBtn", "AdminLogin.html");
    attachNav("registerBtn", "Register.html");
    attachNav("startJourneyBtn", "Register.html");
    
    const learnMoreBtn = document.getElementById("learnMoreBtn");
    if (learnMoreBtn) {
        learnMoreBtn.addEventListener("click", () => {
            const features = document.getElementById("features");
            if (features) features.scrollIntoView({ behavior: "smooth" });
        });
    }
}

function initDynamicStats() {
    const users = JSON.parse(localStorage.getItem("users")) || [];
    const courses = JSON.parse(localStorage.getItem("admin_courses")) || [];
    const assessments = JSON.parse(localStorage.getItem("admin_assessments")) || [];

    const studentCount = users.filter(u => u.role === 'student').length;

    const setStat = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val + "+";
    };
    
    setStat("front-students", studentCount);
    setStat("front-courses", courses.length);
    setStat("front-assessments", assessments.length);
}

// --- MODULE: Registration Validation & Creation ---
function populateCourseSelect(selectId) {
    const select = document.getElementById(selectId);
    if (!select) return;
    select.innerHTML = '<option value="" disabled selected>Select Course</option>';
    
    let courses = JSON.parse(localStorage.getItem('admin_courses')) || [];
    let allCourseNames = [...new Set([...Object.keys(branchPresets), ...courses.map(c => c.name)])];
    
    allCourseNames.forEach(name => {
        select.add(new Option(name, name));
    });
    select.add(new Option('Other (Add New Custom Course)', 'Custom'));
}

function populateBranchSelect(courseName, selectId) {
    const select = document.getElementById(selectId);
    if (!select) return;
    select.innerHTML = '<option value="" disabled selected>Select Branch</option>';
    
    if (!courseName || courseName === 'Custom') {
        select.disabled = true;
        return;
    }

    let courses = JSON.parse(localStorage.getItem('admin_courses')) || [];
    let dbCourse = courses.find(c => c.name.toLowerCase() === courseName.toLowerCase());
    
    let availableBranches = branchPresets[courseName] || [];
    if (dbCourse && dbCourse.branches) availableBranches = [...new Set([...availableBranches, ...dbCourse.branches])];

    select.disabled = false;
    availableBranches.forEach(b => select.add(new Option(b, b)));
    select.add(new Option('Other (Add New Custom Branch)', 'Custom'));
}

function initRegistration() {
    const form = document.getElementById("registerForm");
    const courseSelect = document.getElementById("course");
    const customCourse = document.getElementById("custom-course");
    const branchSelect = document.getElementById("branch");
    const customBranch = document.getElementById("custom-branch");

    if (courseSelect) {
        populateCourseSelect("course");

        courseSelect.addEventListener("change", (e) => {
            const val = e.target.value;
            customCourse.classList.toggle('hidden', val !== 'Custom');
            branchSelect.classList.toggle('hidden', val === 'Custom');
            customBranch.classList.toggle('hidden', val !== 'Custom');
            
            if (val !== 'Custom') populateBranchSelect(val, "branch");
        });

        branchSelect.addEventListener("change", (e) => {
            customBranch.classList.toggle('hidden', e.target.value !== 'Custom');
        });
    }

    if (form) {
        form.addEventListener("submit", function (e) {
            e.preventDefault();

            const fullname = document.getElementById("fullname").value.trim();
            const email = document.getElementById("email").value.trim().toLowerCase();
            const password = document.getElementById("password").value.trim();
            const confirmPassword = document.getElementById("confirmPassword").value.trim();
            
            const isCustomCourse = (courseSelect.value === 'Custom');
            const courseVal = isCustomCourse ? customCourse.value.trim() : courseSelect.value;
            const branchVal = (isCustomCourse || branchSelect.value === 'Custom') ? customBranch.value.trim() : (branchSelect.value || '');

            if (!fullname || !email || !password || !confirmPassword || !courseVal) {
                alert("Please fill all the required fields."); return;
            }

            // Fixed bug: General courses might not have a branch
            if (!isCustomCourse && courseVal !== 'General' && !branchVal) {
                alert("Please select a Branch for the chosen course."); return;
            }
            if (!/^[A-Za-z ]{3,50}$/.test(fullname)) {
                alert("Please enter a valid Full Name."); return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                alert("Please enter a valid Email Address."); return;
            }
            if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/.test(password)) {
                alert("Password must contain: Minimum 8 characters, Uppercase, Lowercase, Number, and Special Character."); return;
            }
            if (password !== confirmPassword) {
                alert("Passwords do not match."); return;
            }

            let users = JSON.parse(localStorage.getItem("users")) || [];
            if (users.some(user => user.email === email)) {
                alert("This Email is already Registered."); return;
            }

            users.push({
                id: Date.now(), fullname, email, password, 
                courseId: syncCourseToDB(courseVal, branchVal), branch: branchVal, 
                registrationDate: Date.now(), role: "student", score: 0
            });

            localStorage.setItem("users", JSON.stringify(users));
            alert("Registration Successful!\nYou can now Login.");
            
            form.reset();
            window.location.href = "StudentLogin.html";
        });
    }
}

// --- MODULE: Authentications ---
function initStudentLogin() {
    const form = document.getElementById("studentLoginForm");
    if (!form) return;

    const emailInp = document.getElementById("email");
    const rememberChk = document.getElementById("remember");
    const rememberedUser = JSON.parse(localStorage.getItem("rememberUser"));

    if (rememberedUser && rememberedUser.email) {
        emailInp.value = rememberedUser.email;
        rememberChk.checked = true;
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = emailInp.value.trim().toLowerCase();
        const password = document.getElementById("password").value.trim();

        if (!email || !password) { alert("Please fill all the fields."); return; }

        let users = JSON.parse(localStorage.getItem("users")) || [];
        const user = users.find(u => u.email === email && u.password === password && u.role === 'student');
        
        if (!user) { alert("Invalid Email or Password."); return; }

        alert(`Welcome ${user.fullname}!`);
        localStorage.setItem("loggedInUser", JSON.stringify(user));

        if (rememberChk.checked) localStorage.setItem("rememberUser", JSON.stringify({ email }));
        else localStorage.removeItem("rememberUser");

        window.location.href = "../Student/Student Index.html";
    });
}

function initAdminLogin() {
    const form = document.getElementById("adminLoginForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value.trim();

        if (!email || !password) { alert("Please fill all the fields."); return; }

        let users = JSON.parse(localStorage.getItem("users")) || [];
        const adminUser = users.find(u => u.email === email && u.password === password && u.role === 'admin');

        if (adminUser) {
            alert("Welcome Admin!");
            localStorage.setItem("loggedInAdmin", "true");
            window.location.href = "../Admin/Admin Index.html";
        } else {
            alert("Invalid Admin Credentials.");
        }
    });
}

function initForgotPassword() {
    const btn = document.getElementById("forgotPassword");
    if (btn) btn.addEventListener("click", (e) => { e.preventDefault(); alert("Forgot Password feature will be available soon."); });
}