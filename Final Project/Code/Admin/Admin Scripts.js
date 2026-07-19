/* ==========================================================================
   ADMIN SCRIPTS
   Protected session logic and optimized data handling.
   ========================================================================== */

// 1. Session Protection
if (!localStorage.getItem("loggedInAdmin")) window.location.href = "AdminLogin.html";

document.addEventListener('DOMContentLoaded', () => {

    // --- MODULE: Offline Icon Injection ---
    const offlineIcons = {
      'fa-bell': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/></svg>',
      'fa-house': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L1 12h3v9h6v-6h4v6h6v-9h3L12 3z"/></svg>',
      'fa-user-graduate': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/></svg>',
      'fa-book': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/></svg>',
      'fa-file-circle-check': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16l-4-4 1.41-1.41L12 14.17l3.59-3.59L17 12l-5 6zm-3-11V3.5L18.5 9H13z"/></svg>',
      'fa-chart-line': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M3.5 18.5l6-6 4 4L22 6.92 20.59 5.5l-7.09 7.09-4-4L2 17.09l1.5 1.41zM2 20h20v2H2z"/></svg>',
      'fa-right-from-bracket': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>',
      'fa-calendar': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/></svg>',
      'fa-download': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>',
      'fa-print': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/></svg>',
      'fa-magnifying-glass': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0016 9.5 6.5 6.5 0 109.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 14z"/></svg>',
      'fa-plus': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/></svg>',
      'fa-bars': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>'
    };
    
    document.querySelectorAll('i[class^="fa-"]').forEach(i => {
        const iconName = Array.from(i.classList).find(c => c.startsWith('fa-') && c !== 'fa-solid' && c !== 'fa-regular');
        if (offlineIcons[iconName]) {
            const svgSpan = document.createElement('span');
            svgSpan.innerHTML = offlineIcons[iconName];
            svgSpan.className = i.className;
            svgSpan.style.display = 'inline-flex';
            svgSpan.style.alignItems = 'center';
            svgSpan.style.justifyContent = 'center';
            i.replaceWith(svgSpan);
        }
    });

    // --- MODULE: Toast Notifications ---
    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = (type === 'success' ? '✅ ' : '⚠️ ') + message;
        document.body.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3000);
    }

    // --- MODULE: Database Core ---
    const getDB = table => JSON.parse(localStorage.getItem(table)) || [];
    const saveDB = (table, data) => localStorage.setItem(table, JSON.stringify(data));

    function initDatabase() {
        if (!localStorage.getItem('admin_courses')) saveDB('admin_courses', []); 
        if (!localStorage.getItem('admin_assessments')) saveDB('admin_assessments', []);
        if (!localStorage.getItem('users')) {
            saveDB('users', [{ id: 0, fullname: "System Admin", email: "admin@123.com", password: "Admin@123", role: "admin" }]);
        }
    }
    initDatabase();

    const branchPresets = {
        'BTech': ['Computer Science', 'Civil Engineering', 'Mechanical Engineering', 'Information Technology', 'Electrical Engineering'],
        'BBA': ['Human Resource', 'Marketing', 'Finance'],
        'BCA': ['Software Development', 'Data Analytics', 'Web Development'],
        'MBA': ['Business Analytics', 'Finance', 'Human Resource', 'Marketing'],
        'MCA': ['Cyber Security', 'Data Science', 'Artificial Intelligence']
    };

    function syncCourseToDB(courseName, branchName) {
        if (!courseName || courseName === 'General') return 'General';
        let courses = getDB('admin_courses');
        let course = courses.find(c => c.name.toLowerCase() === courseName.toLowerCase());
        
        if (!course) {
            course = { id: 'c_' + Date.now(), name: courseName, status: "Active", branches: branchName ? [branchName] : [] };
            courses.push(course);
        } else if (branchName && !course.branches.includes(branchName)) {
            course.branches.push(branchName);
        }
        saveDB('admin_courses', courses);
        return course.id;
    }

    function populateUniversalCourseSelect(selectId, includeGeneral = false) {
        const select = document.getElementById(selectId);
        if (!select) return;
        select.innerHTML = includeGeneral ? '<option value="General">General (All Students)</option>' : '<option value="" disabled selected>Select Course</option>';
        
        let allCourseNames = [...new Set([...Object.keys(branchPresets), ...getDB('admin_courses').map(c => c.name)])];
        allCourseNames.forEach(name => select.add(new Option(name, name)));
        select.add(new Option('Other (Add New Custom Course)', 'Custom'));
    }

    function populateUniversalBranchSelect(courseName, selectId) {
        const select = document.getElementById(selectId);
        if (!select) return;
        select.innerHTML = '<option value="" disabled selected>Select Branch</option>';
        
        if (!courseName || courseName === 'Custom' || courseName === 'General') {
            select.disabled = true; return;
        }

        let dbCourse = getDB('admin_courses').find(c => c.name.toLowerCase() === courseName.toLowerCase());
        let availableBranches = [...new Set([...(branchPresets[courseName] || []), ...(dbCourse?.branches || [])])];

        select.disabled = false;
        availableBranches.forEach(b => select.add(new Option(b, b)));
        select.add(new Option('Other (Add New Custom Branch)', 'Custom'));
    }

    function bindCustomSelects(courseId, customCId, branchId, customBId) {
        const courseSelect = document.getElementById(courseId), customCourse = document.getElementById(customCId);
        const branchSelect = document.getElementById(branchId), customBranch = document.getElementById(customBId);

        if (courseSelect) {
            courseSelect.addEventListener('change', (e) => {
                const val = e.target.value;
                customCourse?.classList.toggle('hidden', val !== 'Custom');
                branchSelect?.classList.toggle('hidden', val === 'Custom');
                customBranch?.classList.toggle('hidden', val !== 'Custom');
                if (val !== 'Custom') populateUniversalBranchSelect(val, branchId);
            });
        }
        if (branchSelect) {
            branchSelect.addEventListener('change', (e) => customBranch?.classList.toggle('hidden', e.target.value !== 'Custom'));
        }
    }

    // --- MODULE: General Navigation & Handlers ---
    document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
        e.preventDefault(); localStorage.removeItem('loggedInAdmin'); window.location.href = "AdminLogin.html"; 
    });

    const sidebar = document.querySelector('.sidebar'), navbar = document.querySelector('.navbar');
    if (sidebar && navbar && !navbar.querySelector('.nav-toggle')) {
      const toggle = document.createElement('button');
      toggle.className = 'nav-toggle'; toggle.innerHTML = offlineIcons['fa-bars'] || '≡';
      navbar.prepend(toggle);
      toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
    }

    // --- PAGE: DASHBOARD ---
    if (document.body.id === 'page-admin-dashboard') {
        const users = getDB('users').filter(u => u.role === 'student');
        const courses = getDB('admin_courses'), assessments = getDB('admin_assessments');
  
        const avgScore = users.length ? Math.round(users.reduce((acc, u) => acc + (parseInt(u.score) || 0), 0) / users.length) : 0;
        
        document.getElementById('dash-students').textContent = users.length;
        document.getElementById('dash-courses').textContent = courses.length;
        document.getElementById('dash-assessments').textContent = assessments.length;
        document.getElementById('dash-avg-score').textContent = avgScore + "%";
  
        const recentCont = document.getElementById('dash-recent-assessments');
        if (recentCont) {
            if (assessments.length === 0) {
                recentCont.innerHTML = '<p class="empty-msg">No recent assessments available.</p>';
            } else {
                recentCont.innerHTML = '';
                [...assessments].reverse().slice(0, 4).forEach(ass => {
                    const cObj = courses.find(c => c.id === ass.courseId);
                    const div = document.createElement('div');
                    div.className = 'recent-ass-item';
                    div.innerHTML = `<div><span class="recent-ass-title">${ass.name}</span><br><span class="recent-ass-meta">${cObj ? cObj.name : 'General'} • ${ass.questions?.length || 0} Qs</span></div><span class="status-pill active recent-ass-pill">Active</span>`;
                    recentCont.appendChild(div);
                });
            }
        }

        document.querySelector('.filters .action-btn.outline')?.addEventListener('click', () => window.print());
        
        document.querySelector('.filters .action-btn:not(.outline)')?.addEventListener('click', () => {
            showToast("Generating text summary...", "success");
            let text = "=== CAREER LINK DASHBOARD SUMMARY ===\n\n";
            text += `Students: ${users.length} | Courses: ${courses.length} | Assessments: ${assessments.length} | Avg Readiness: ${avgScore}%\n`;
            const blob = new Blob([text], { type: "text/plain" }), a = document.createElement("a");
            a.href = window.URL.createObjectURL(blob); a.download = "CareerLink_Summary.txt"; a.click();
        });

        // Ensure Chart.js is present (Unmodified by prompt rules)
        if (typeof Chart !== 'undefined') {
            const chartLabels = ["Jan", "Feb", "Mar", "Apr", "May"].reverse(); // Mock dynamic
            new Chart(document.getElementById('growthChart').getContext('2d'), { type: 'bar', data: { labels: chartLabels, datasets: [{ label: 'Students', data: [0,0,0,0,users.length], backgroundColor: '#2563EB', borderRadius: 4 }] } });
            
            let high = 0, med = 0, low = 0;
            users.forEach(u => u.score >= 75 ? high++ : u.score >= 40 ? med++ : low++);
            new Chart(document.getElementById('engagementChart').getContext('2d'), { type: 'line', data: { labels: ['Low', 'Medium', 'High'], datasets: [{ label: 'Students', data: [low, med, high], borderColor: '#F59E0B', tension: 0.3 }] } });
            new Chart(document.getElementById('completionChart').getContext('2d'), { type: 'doughnut', data: { labels: ['Ready', 'Needs Work'], datasets: [{ data: [high+med, low], backgroundColor: ['#22C55E', '#EF4444'] }] } });
        }
    }
  
    // --- PAGE: STUDENTS ---
    if (document.body.id === 'page-admin-students') {
        const tableBody = document.querySelector('#students-tbody');
        const modal = document.getElementById('student-modal');
        let currentEditId = null;

        bindCustomSelects('student-course', 'custom-student-course', 'student-branch', 'custom-student-branch');

        function renderStudents() {
            if (!tableBody) return; tableBody.innerHTML = '';
            const users = getDB('users').filter(u => u.role === 'student'), courses = getDB('admin_courses');
            
            document.getElementById('student-total').textContent = users.length;
            document.getElementById('student-courses').textContent = courses.length;
            document.getElementById('student-readiness').textContent = users.filter(u => (u.score || 0) > 75).length;
            document.getElementById('student-new').textContent = users.length ? Math.round(users.reduce((acc, u) => acc + (u.score || 0), 0) / users.length) + "%" : "0%"; 
  
            if (!users.length) return tableBody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding: 20px;">No students.</td></tr>';
  
            users.forEach(student => {
                const initials = student.fullname.substring(0, 2).toUpperCase(), courseName = courses.find(c => c.id === student.courseId)?.name || 'Unassigned', score = student.score || 0; 
                const scoreClass = score > 75 ? 'score-high' : (score > 40 ? 'score-med' : 'score-low');
  
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td class="student-cell"><span class="student-avatar">${initials}</span>${student.fullname}</td>
                    <td>${student.email}</td><td>${courseName}</td><td>${student.branch || '-'}</td>
                    <td><span class="${scoreClass}">${score}%</span></td>
                    <td style="display: flex; gap: 8px;">
                        <button class="action-link-btn edit-color edit-btn" data-id="${student.id}">Edit</button>
                        <button class="action-link-btn del-color del-btn" data-id="${student.id}">Del</button>
                    </td>`;
                tableBody.appendChild(tr);
            });
  
            document.querySelectorAll('.edit-btn').forEach(btn => btn.addEventListener('click', e => {
                currentEditId = parseInt(e.target.dataset.id); const student = getDB('users').find(u => u.id === currentEditId);
                if (modal && student) {
                    populateUniversalCourseSelect('student-course');
                    document.getElementById('student-modal-title').textContent = "Edit Student";
                    ['name','email','password','score'].forEach(k => document.getElementById(`student-${k}`).value = student[k === 'name' ? 'fullname' : k] || 0);
                    
                    const cObj = courses.find(c => c.id === student.courseId);
                    if (cObj) {
                        const courseSel = document.getElementById('student-course'); courseSel.value = cObj.name; courseSel.dispatchEvent(new Event('change'));
                        setTimeout(() => { if (student.branch) document.getElementById('student-branch').value = student.branch; }, 50);
                    }
                    modal.classList.remove('hidden');
                }
            }));
            
            document.querySelectorAll('.del-btn').forEach(btn => btn.addEventListener('click', e => {
                if(confirm("Delete student?")) {
                    saveDB('users', getDB('users').filter(u => u.id !== parseInt(e.target.dataset.id)));
                    showToast("Student deleted.", "success"); renderStudents();
                }
            }));
        }

        document.getElementById('open-student-modal')?.addEventListener('click', () => {
            currentEditId = null; populateUniversalCourseSelect('student-course');
            document.getElementById('student-modal-title').textContent = "Add Student";
            ['name','email','password'].forEach(k => document.getElementById(`student-${k}`).value = '');
            document.getElementById('student-score').value = '0';
            const courseSelect = document.getElementById('student-course');
            if (courseSelect) { courseSelect.value = ''; courseSelect.dispatchEvent(new Event('change')); }
            modal.classList.remove('hidden');
        });

        ['close-student-modal', 'cancel-student-modal'].forEach(id => document.getElementById(id)?.addEventListener('click', () => modal.classList.add('hidden')));

        document.getElementById('save-student-modal')?.addEventListener('click', () => {
            const fullname = document.getElementById('student-name').value.trim(), email = document.getElementById('student-email').value.trim().toLowerCase();
            const password = document.getElementById('student-password').value.trim(), score = parseInt(document.getElementById('student-score').value);
            const courseSelect = document.getElementById('student-course'), branchSelect = document.getElementById('student-branch');
            const isCustom = courseSelect.value === 'Custom';
            const courseVal = isCustom ? document.getElementById('custom-student-course').value.trim() : courseSelect.value;
            const branchVal = (isCustom || branchSelect.value === 'Custom') ? document.getElementById('custom-student-branch').value.trim() : (branchSelect.value || '');

            if (!fullname || !email || !password || isNaN(score) || !courseVal) return showToast("Fill all required fields.", "error");
            if (!isCustom && courseVal !== 'General' && !branchVal) return showToast("Select a Branch.", "error");

            let users = getDB('users');
            if (currentEditId) {
                const idx = users.findIndex(u => u.id === currentEditId);
                if(idx > -1) { users[idx] = { ...users[idx], fullname, email, password, score, courseId: syncCourseToDB(courseVal, branchVal), branch: branchVal }; }
            } else {
                if (users.find(u => u.email === email)) return showToast("Email exists!", "error");
                users.push({ id: Date.now(), fullname, email, password, courseId: syncCourseToDB(courseVal, branchVal), branch: branchVal, role: "student", score, registrationDate: Date.now() });
            }
            saveDB('users', users); modal.classList.add('hidden'); renderStudents(); showToast("Saved.", "success");
        });
  
        document.getElementById('student-search-page')?.addEventListener('input', e => {
            const query = e.target.value.toLowerCase();
            document.querySelectorAll('#students-table-page tbody tr').forEach(row => row.style.display = row.textContent.toLowerCase().includes(query) ? '' : 'none');
        });
        renderStudents();
    }
  
    // --- PAGE: COURSES ---
    if (document.body.id === 'page-admin-courses') {
        const tableBody = document.getElementById('courses-tbody');
        const courseModal = document.getElementById('course-modal');
        let currentCourseEditId = null;

        bindCustomSelects('course-name-select', 'custom-course-input', 'course-branches-select', 'custom-branch-input');
        
        function renderExistingBranches(course) {
            const list = document.getElementById('existing-branches-list'); if (!list) return;
            if (!course?.branches?.length) return list.innerHTML = '<span class="empty-msg">No branches yet.</span>';
            list.innerHTML = '';
            course.branches.forEach(branch => {
                const tag = document.createElement('span'); tag.className = 'existing-branch-tag';
                tag.innerHTML = `${branch} <button class="del-branch-icon" data-branch="${branch}">&times;</button>`;
                list.appendChild(tag);
            });
            document.querySelectorAll('.del-branch-icon').forEach(btn => btn.addEventListener('click', e => {
                if(confirm(`Remove '${e.target.dataset.branch}'?`)) {
                    let courses = getDB('admin_courses');
                    let idx = courses.findIndex(c => c.id === course.id);
                    if (idx > -1) {
                        courses[idx].branches = courses[idx].branches.filter(b => b !== e.target.dataset.branch);
                        saveDB('admin_courses', courses); course.branches = courses[idx].branches;
                        renderExistingBranches(course); renderCourses(); showToast("Branch removed.", "success");
                    }
                }
            }));
        }

        function renderCourses() {
            if(!tableBody) return; tableBody.innerHTML = '';
            const courses = getDB('admin_courses'), users = getDB('users');
            if (!courses.length) return tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding: 20px;">No courses.</td></tr>';
  
            courses.forEach(course => {
                const tr = document.createElement('tr');
                tr.innerHTML = `<td><strong>${course.name}</strong></td><td>${course.branches?.length ? course.branches.join(', ') : '-'}</td>
                    <td>${users.filter(u => u.courseId === course.id).length} Students</td>
                    <td><span class="status-pill ${course.status === 'Active' ? 'active' : ''}">${course.status}</span></td>
                    <td style="display: flex; gap: 8px;">
                        <button class="action-link-btn edit-color edit-course" data-id="${course.id}">Edit</button>
                        <button class="action-link-btn del-color del-course" data-id="${course.id}">Del</button>
                    </td>`;
                tableBody.appendChild(tr);
            });

            document.querySelectorAll('.edit-course').forEach(btn => btn.addEventListener('click', e => {
                currentCourseEditId = e.target.dataset.id; const course = getDB('admin_courses').find(c => c.id === currentCourseEditId);
                if (course && courseModal) {
                    populateUniversalCourseSelect('course-name-select');
                    document.getElementById('course-modal-title').textContent = "Edit Course & Branches";
                    document.getElementById('course-name-select').value = 'Custom';
                    document.getElementById('course-name-select').dispatchEvent(new Event('change'));
                    document.getElementById('custom-course-input').value = course.name;
                    document.getElementById('existing-branches-wrapper')?.classList.remove('hidden');
                    renderExistingBranches(course); courseModal.classList.remove('hidden');
                }
            }));
  
            document.querySelectorAll('.del-course').forEach(btn => btn.addEventListener('click', e => {
                if(confirm("Delete this course?")) { saveDB('admin_courses', getDB('admin_courses').filter(c => c.id !== e.target.dataset.id)); showToast("Deleted.", "success"); renderCourses(); }
            }));
        }

        document.getElementById('open-course-modal')?.addEventListener('click', () => {
            currentCourseEditId = null; document.getElementById('course-modal-title').textContent = "Add Course / Branch";
            populateUniversalCourseSelect('course-name-select');
            document.getElementById('existing-branches-wrapper')?.classList.add('hidden');
            if(courseModal) courseModal.classList.remove('hidden');
        });

        ['close-course-modal', 'cancel-course-modal'].forEach(id => document.getElementById(id)?.addEventListener('click', () => courseModal.classList.add('hidden')));

        document.getElementById('save-course-modal')?.addEventListener('click', () => {
            const courseSelect = document.getElementById('course-name-select'), customCourse = document.getElementById('custom-course-input');
            const branchSelect = document.getElementById('course-branches-select'), customBranch = document.getElementById('custom-branch-input');
            const isCustom = courseSelect.value === 'Custom', name = isCustom ? customCourse.value.trim() : courseSelect.value;
            const branchToAdd = (isCustom || branchSelect.value === 'Custom') ? customBranch.value.trim() : (branchSelect.value || '');

            if (!name) return showToast("Course Name required!", "error");
            if (!currentCourseEditId && !isCustom && !branchToAdd && name !== 'General') return showToast("Select a Branch!", "error");

            let courses = getDB('admin_courses'), existingCourseIndex = currentCourseEditId ? courses.findIndex(c => c.id === currentCourseEditId) : courses.findIndex(c => c.name.toLowerCase() === name.toLowerCase());

            if (existingCourseIndex > -1) {
                courses[existingCourseIndex].name = name;
                if (branchToAdd && !courses[existingCourseIndex].branches.includes(branchToAdd)) courses[existingCourseIndex].branches.push(branchToAdd);
            } else {
                courses.push({ id: 'c_' + Date.now(), name, status: "Active", branches: branchToAdd ? [branchToAdd] : [] });
            }
            saveDB('admin_courses', courses); courseModal.classList.add('hidden'); renderCourses(); showToast("Saved.", "success");
        });
        renderCourses();
    }
  
    // --- PAGE: ASSESSMENTS ---
    if (document.body.id === 'page-admin-assessments') {
        const tableBody = document.getElementById('assessments-list'), modal = document.getElementById('assessment-modal');
        bindCustomSelects('assessment-course', 'custom-assessment-course', 'assessment-branch', 'custom-assessment-branch');

        let currentAssessmentId = null, currentAssEditId = null, currentQuestionEditIndex = null, optionUniqueId = 0;
        const qbType = document.getElementById('qb-question-type'), qbMcqCont = document.getElementById('qb-mcq-container'), qbOptsList = document.getElementById('qb-options-list');

        qbType?.addEventListener('change', e => {
            qbMcqCont.style.display = e.target.value === 'Multiple Choice' ? 'block' : 'none';
            if (e.target.value === 'Multiple Choice' && qbOptsList.children.length === 0) addOptionRow(); 
        });

        function addOptionRow(text = '', isCorrect = false) {
            if(!qbOptsList) return; optionUniqueId++;
            const div = document.createElement('div'); div.className = 'mcq-option-row';
            div.innerHTML = `<input type="radio" name="mcq-correct" class="mcq-radio" value="opt_${optionUniqueId}" ${isCorrect ? 'checked' : ''}>
                <input type="text" class="mcq-opt-val" data-id="opt_${optionUniqueId}" value="${text}" placeholder="Option ${qbOptsList.children.length + 1} text...">
                <button type="button" class="del-opt-btn">&times;</button>`;
            qbOptsList.appendChild(div);
            div.querySelector('.del-opt-btn').addEventListener('click', () => { div.remove(); Array.from(qbOptsList.querySelectorAll('.mcq-opt-val')).forEach((inp, idx) => inp.placeholder = `Option ${idx + 1} text...`); });
        }
        
        document.getElementById('qb-add-option-btn')?.addEventListener('click', () => addOptionRow());

        function resetQuestionBuilderForm() {
            document.getElementById('qb-question-title').value = ''; qbType.value = ''; qbType.dispatchEvent(new Event('change'));
            if (qbOptsList) qbOptsList.innerHTML = ''; optionUniqueId = 0; currentQuestionEditIndex = null;
            document.getElementById('qb-add-btn').textContent = 'Save Question'; document.getElementById('qb-cancel-edit-btn').classList.add('hidden');
        }

        document.getElementById('qb-cancel-edit-btn')?.addEventListener('click', resetQuestionBuilderForm);

        function renderQuestions(assId) {
            const assessment = getDB('admin_assessments').find(a => a.id === assId), qbList = document.getElementById('qb-question-list');
            if(!qbList) return; qbList.innerHTML = '';
            document.getElementById('qb-empty-state').style.display = (!assessment || !assessment.questions?.length) ? 'block' : 'none';
            
            assessment?.questions?.forEach((q, idx) => {
                const li = document.createElement('li'); li.className = 'qb-list-item';
                li.innerHTML = `<div class="qb-list-header"><span class="qb-list-title"><strong>Q${idx + 1}:</strong> ${q.title} <span class="qb-list-tag">${q.type}</span></span> 
                    <div class="qb-list-actions"><button class="action-link-btn edit-color edit-q-btn" data-index="${idx}">Edit</button><button class="action-link-btn del-color del-q-btn" data-index="${idx}">Del</button></div></div>
                    ${q.type === 'Multiple Choice' ? `<ul class="qb-list-mcq-options">${q.options.map(o => `<li>${o.text} ${o.isCorrect ? '✅' : ''}</li>`).join('')}</ul>` : ''}`;
                qbList.appendChild(li);
            });

            document.querySelectorAll('.edit-q-btn').forEach(btn => btn.addEventListener('click', e => {
                currentQuestionEditIndex = parseInt(e.target.dataset.index); const q = assessment.questions[currentQuestionEditIndex];
                document.getElementById('qb-question-title').value = q.title; qbType.value = q.type; qbType.dispatchEvent(new Event('change'));
                qbOptsList.innerHTML = ''; if (q.type === 'Multiple Choice') q.options.forEach(opt => addOptionRow(opt.text, opt.isCorrect));
                document.getElementById('qb-add-btn').textContent = "Update"; document.getElementById('qb-cancel-edit-btn').classList.remove('hidden');
            }));

            document.querySelectorAll('.del-q-btn').forEach(btn => btn.addEventListener('click', e => {
                const idx = parseInt(e.target.dataset.index); let assessments = getDB('admin_assessments');
                assessments.find(a => a.id === assId).questions.splice(idx, 1); saveDB('admin_assessments', assessments);
                if (currentQuestionEditIndex === idx) resetQuestionBuilderForm();
                renderQuestions(assId); renderAssessments(); showToast("Deleted.", "success");
            }));
        }
  
        function renderAssessments() {
            if(!tableBody) return; tableBody.innerHTML = '';
            const assessments = getDB('admin_assessments'), courses = getDB('admin_courses');
            if (!assessments.length) return tableBody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:20px;">No assessments.</td></tr>';
  
            assessments.forEach(ass => {
                const cObj = courses.find(c => c.id === ass.courseId);
                const tr = document.createElement('tr');
                tr.innerHTML = `<td><strong>${ass.name}</strong></td><td>${ass.courseId === 'General' ? 'General' : (cObj ? cObj.name + (ass.branch ? ` - ${ass.branch}` : '') : 'Unknown')}</td>
                    <td>${ass.questions?.length || 0} Questions</td><td><span class="status-pill active">${ass.status}</span></td>
                    <td style="display: flex; gap: 8px;">
                        <button class="action-link-btn edit-color edit-ass" data-id="${ass.id}">Edit</button>
                        <button class="btn primary manage-qs-btn" data-id="${ass.id}" data-name="${ass.name}" style="padding:4px 8px; font-size:12px;">Manage Qs</button>
                        <button class="action-link-btn del-color del-ass" data-id="${ass.id}">Del</button>
                    </td>`;
                tableBody.appendChild(tr);
            });

            document.querySelectorAll('.edit-ass').forEach(btn => btn.addEventListener('click', e => {
                currentAssEditId = parseInt(e.target.dataset.id); const ass = getDB('admin_assessments').find(a => a.id === currentAssEditId);
                if (modal && ass) {
                    populateUniversalCourseSelect('assessment-course', true);
                    document.getElementById('modal-title').textContent = "Edit Assessment"; document.getElementById('assessment-name').value = ass.name;
                    const courseSelect = document.getElementById('assessment-course'); courseSelect.value = courses.find(c => c.id === ass.courseId)?.name || 'General'; courseSelect.dispatchEvent(new Event('change'));
                    setTimeout(() => { if (ass.branch) document.getElementById('assessment-branch').value = ass.branch; }, 50);
                    modal.classList.remove('hidden');
                }
            }));
  
            document.querySelectorAll('.del-ass').forEach(btn => btn.addEventListener('click', e => {
                if(confirm("Delete assessment?")) {
                    const id = parseInt(e.target.dataset.id); saveDB('admin_assessments', getDB('admin_assessments').filter(a => a.id !== id));
                    if (currentAssessmentId === id) { currentAssessmentId = null; document.getElementById('qb-container').style.display = 'none'; document.getElementById('qb-prompt').style.display = 'block'; }
                    showToast("Deleted.", "success"); renderAssessments();
                }
            }));

            document.querySelectorAll('.manage-qs-btn').forEach(btn => btn.addEventListener('click', e => {
                currentAssessmentId = parseInt(e.target.dataset.id); resetQuestionBuilderForm();
                document.getElementById('qb-prompt').style.display = 'none'; document.getElementById('qb-container').style.display = 'grid'; 
                document.getElementById('qb-title').textContent = `Adding Questions to: ${e.target.getAttribute('data-name')}`;
                renderQuestions(currentAssessmentId); document.querySelector('.question-builder').scrollIntoView({ behavior: 'smooth' });
            }));
        }

        document.getElementById('qb-add-btn')?.addEventListener('click', () => {
            if (!currentAssessmentId) return showToast("Select assessment first.", "error");
            const title = document.getElementById('qb-question-title').value.trim(), type = qbType.value;
            if (!title || !type) return showToast("Enter title & type.", "error");
            let questionObj = { id: Date.now(), title, type };

            if (type === 'Multiple Choice') {
                const optInputs = document.querySelectorAll('.mcq-opt-val'), selected = document.querySelector('input[name="mcq-correct"]:checked');
                if (optInputs.length < 2) return showToast("Min 2 options.", "error");
                if (!selected) return showToast("Select correct answer.", "error");
                questionObj.options = Array.from(optInputs).map(inp => ({ id: inp.dataset.id, text: inp.value, isCorrect: selected.value === inp.dataset.id }));
            }

            let assessments = getDB('admin_assessments'), assIndex = assessments.findIndex(a => a.id === currentAssessmentId);
            if (assIndex > -1) {
                if (currentQuestionEditIndex !== null) assessments[assIndex].questions[currentQuestionEditIndex] = questionObj;
                else { assessments[assIndex].questions = assessments[assIndex].questions || []; assessments[assIndex].questions.push(questionObj); }
                saveDB('admin_assessments', assessments); resetQuestionBuilderForm(); renderQuestions(currentAssessmentId); renderAssessments(); showToast("Saved.", "success");
            }
        });
  
        document.getElementById('create-assessment')?.addEventListener('click', () => {
            currentAssEditId = null; document.getElementById('modal-title').textContent = "Create Assessment";
            populateUniversalCourseSelect('assessment-course', true); document.getElementById('assessment-name').value = '';
            document.getElementById('assessment-course').value = 'General'; document.getElementById('assessment-course').dispatchEvent(new Event('change'));
            modal?.classList.remove('hidden');
        });
  
        ['close-modal', 'cancel-modal'].forEach(id => document.getElementById(id)?.addEventListener('click', () => modal.classList.add('hidden')));
  
        document.getElementById('save-modal')?.addEventListener('click', () => {
            const name = document.getElementById('assessment-name').value.trim(), cSel = document.getElementById('assessment-course').value, bSel = document.getElementById('assessment-branch').value;
            if (!name || !cSel) return showToast("Name & Course required.", "error");
            
            const isC = cSel === 'Custom', cVal = isC ? document.getElementById('custom-assessment-course').value.trim() : cSel;
            const bVal = (isC || bSel === 'Custom') ? document.getElementById('custom-assessment-branch').value.trim() : (bSel || '');
            if (!isC && cVal !== 'General' && !bVal) return showToast("Select Branch.", "error");
  
            let assessments = getDB('admin_assessments');
            if (currentAssEditId) {
                const idx = assessments.findIndex(a => a.id === currentAssEditId);
                if (idx > -1) assessments[idx] = { ...assessments[idx], name, courseId: syncCourseToDB(cVal, bVal), branch: bVal };
            } else { assessments.push({ id: Date.now(), name, courseId: syncCourseToDB(cVal, bVal), branch: bVal, status: "Active", questions: [], registrationDate: Date.now() }); }
            saveDB('admin_assessments', assessments); modal.classList.add('hidden'); renderAssessments(); showToast("Saved.", "success");
        });
        renderAssessments();
    }
  
    // --- PAGE: REPORTS ---
    if (document.body.id === 'page-admin-reports' && typeof Chart !== 'undefined') {
        const reportCourseSelect = document.querySelector('.filter-select');
        
        if (reportCourseSelect) {
            reportCourseSelect.innerHTML = '<option value="">All Courses</option>';
            getDB('admin_courses').forEach(c => reportCourseSelect.add(new Option(c.name, c.id)));
        }

        let completionChart, studentChart, distChart, trendChart;
        function initReportCharts(filteredCourseId = "") {
            let users = getDB('users').filter(u => u.role === 'student'), assessments = getDB('admin_assessments');
            if (filteredCourseId) { users = users.filter(u => u.courseId === filteredCourseId); assessments = assessments.filter(a => a.courseId === filteredCourseId); }

            let passed = 0, failed = 0; users.forEach(u => (u.score || 0) >= 50 ? passed++ : failed++);
            const passPercent = users.length ? Math.round((passed / users.length) * 100) : 0, failPercent = users.length ? 100 - passPercent : 0; 
      
            ['rep-pass-rate', 'rep-completion-rate'].forEach(id => { if(document.getElementById(id)) document.getElementById(id).textContent = passPercent + "%"; });
            if (document.getElementById('rep-total-assessments')) document.getElementById('rep-total-assessments').textContent = assessments.length;

            if (completionChart) completionChart.destroy(); if (studentChart) studentChart.destroy();
            if (distChart) distChart.destroy(); if (trendChart) trendChart.destroy();

            const cOpts = { type: 'doughnut', options: { cutout: '70%', plugins: { legend: { display: false } } } };
            if(document.getElementById('completionRateChart')) completionChart = new Chart(document.getElementById('completionRateChart').getContext('2d'), { ...cOpts, data: { labels: ['Passed', 'Failed'], datasets: [{ data: [passPercent, failPercent], backgroundColor: ['#22C55E', '#e2e8f0'], borderWidth: 0 }] } });
            if(document.getElementById('studentCompletionChart')) studentChart = new Chart(document.getElementById('studentCompletionChart').getContext('2d'), { ...cOpts, data: { labels: ['Ready', 'Needs Work'], datasets: [{ data: [passPercent, failPercent], backgroundColor: ['#2563EB', '#e2e8f0'], borderWidth: 0 }] } });

            const chartLabels = ["Jan", "Feb", "Mar", "Apr", "May"].reverse();
            if(document.getElementById('performanceDistChart')) distChart = new Chart(document.getElementById('performanceDistChart').getContext('2d'), { type: 'bar', data: { labels: chartLabels, datasets: [{ label: 'Assessments', data: [0,0,0,0,assessments.length], backgroundColor: '#2563EB', borderRadius: 4 }] }});
            if(document.getElementById('topSkillsChart')) trendChart = new Chart(document.getElementById('topSkillsChart').getContext('2d'), { type: 'line', data: { labels: chartLabels, datasets: [{ label: 'Students', data: [0,0,0,0,users.length], borderColor: '#22C55E', backgroundColor: 'rgba(34, 197, 94, 0.15)', fill: true, tension: 0.4 }] }});
        }

        document.querySelector('.filter-actions .btn.primary')?.addEventListener('click', () => { initReportCharts(reportCourseSelect?.value || ""); showToast("Filtered.", "success"); });
        document.querySelector('.filter-actions .btn:not(.primary)')?.addEventListener('click', () => {
            let students = getDB('users').filter(u => u.role === 'student');
            if (reportCourseSelect?.value) students = students.filter(u => u.courseId === reportCourseSelect.value);
            if (!students.length) return showToast("No data to export.", "error");

            let csvString = "data:text/csv;charset=utf-8,Full Name,Email,Branch,Score\n" + students.map(st => `"${st.fullname}","${st.email}","${st.branch || '-'}","${st.score || 0}%"`).join('\n');
            const link = document.createElement("a"); link.href = encodeURI(csvString); link.download = "Report.csv"; link.click(); showToast("Exported CSV.", "success");
        });

        initReportCharts();
    }
});