/* ==========================================================================
   STUDENT SCRIPTS
   Protected session logic, Quiz Engine, and Data Reporting.
   ========================================================================== */

// 1. Session Protection (Must be a student)
const sessionUser = JSON.parse(localStorage.getItem("loggedInUser"));
if (!sessionUser || sessionUser.role !== 'student') window.location.href = "StudentLogin.html";

document.addEventListener('DOMContentLoaded', () => {

    // --- MODULE: Offline Icons ---
    const offlineIcons = {
        'fa-bars': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z"/></svg>',
        'fa-house': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L1 12h3v9h6v-6h4v6h6v-9h3L12 3z"/></svg>',
        'fa-book': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/></svg>',
        'fa-file-circle-check': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16l-4-4 1.41-1.41L12 14.17l3.59-3.59L17 12l-5 6zm-3-11V3.5L18.5 9H13z"/></svg>',
        'fa-chart-pie': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M11 2v20c-5.07-.5-9-4.79-9-10s3.93-9.5 9-10zm2 0v8.99L21.46 17c1.23-1.63 1.83-3.69 1.43-5.83C22.15 7.15 18.85 3.85 14.83 3.06 14.23 2.92 13.62 2.87 13 2.87V2zm0 10.99V22c3.55-.42 6.54-2.89 7.82-6.19L13 12.99z"/></svg>',
        'fa-chart-line': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M3.5 18.5l6-6 4 4L22 6.92 20.59 5.5l-7.09 7.09-4-4L2 17.09l1.5 1.41zM2 20h20v2H2z"/></svg>',
        'fa-user': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>',
        'fa-right-from-bracket': '<svg width="1em" height="1em" viewBox="0 0 24 24" fill="currentColor"><path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/></svg>'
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

    // --- MODULE: Core Functions & Toast ---
    const getDB = table => JSON.parse(localStorage.getItem(table)) || [];
    const saveDB = (table, data) => localStorage.setItem(table, JSON.stringify(data));
    
    // Ensure student attempts table exists
    if (!localStorage.getItem('student_attempts')) saveDB('student_attempts', []);

    function showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = (type === 'success' ? '✅ ' : '⚠️ ') + message;
        document.body.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 10);
        setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3000);
    }

    // Set Avatar & Navigation UI
    document.querySelectorAll('.avatar').forEach(a => a.textContent = sessionUser.fullname.substring(0, 2).toUpperCase());
    document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
        e.preventDefault(); localStorage.removeItem('loggedInUser'); window.location.href = "StudentLogin.html"; 
    });

    const sidebar = document.querySelector('.sidebar'), navbar = document.querySelector('.navbar');
    if (sidebar && navbar && !navbar.querySelector('.nav-toggle')) {
        const toggle = document.createElement('button');
        toggle.className = 'nav-toggle'; toggle.innerHTML = offlineIcons['fa-bars'];
        navbar.prepend(toggle);
        toggle.addEventListener('click', () => sidebar.classList.toggle('open'));
    }

    // --- Backend Filters (What belongs to this student?) ---
    const allCourses = getDB('admin_courses');
    const allAssessments = getDB('admin_assessments');
    const myAttempts = getDB('student_attempts').filter(a => a.studentId === sessionUser.id);
    
    // Filter logic: Assessment belongs to student IF it's General OR (Matches Course AND Matches Branch or Course has no specific branch requested)
    const myAssessments = allAssessments.filter(ass => {
        if (ass.courseId === 'General') return true;
        if (ass.courseId === sessionUser.courseId) {
            return !ass.branch || ass.branch === sessionUser.branch;
        }
        return false;
    });

    // Helper: Update global user score based on attempts
    function updateGlobalScore() {
        if (myAttempts.length === 0) return;
        const totalPercents = myAttempts.reduce((acc, attempt) => acc + ((attempt.score / attempt.total) * 100), 0);
        const avgScore = Math.round(totalPercents / myAttempts.length);
        
        let users = getDB('users');
        let uIdx = users.findIndex(u => u.id === sessionUser.id);
        if (uIdx > -1) {
            users[uIdx].score = avgScore;
            saveDB('users', users);
            sessionUser.score = avgScore;
            localStorage.setItem('loggedInUser', JSON.stringify(sessionUser));
        }
    }

    // --- PAGE: INDEX / DASHBOARD ---
    if (document.body.id === 'page-student-dashboard') {
        document.getElementById('dash-name').textContent = sessionUser.fullname;
        document.getElementById('dash-enrolled').textContent = allCourses.find(c => c.id === sessionUser.courseId)?.name || 'General';
        
        document.getElementById('stat-total-ass').textContent = myAssessments.length;
        document.getElementById('stat-completed').textContent = myAttempts.length;
        document.getElementById('stat-pending').textContent = Math.max(0, myAssessments.length - myAttempts.length);
        document.getElementById('stat-score').textContent = (sessionUser.score || 0) + "%";

        const recentLog = document.getElementById('dash-recent-log');
        if (recentLog) {
            if (myAttempts.length === 0) {
                recentLog.innerHTML = '<p style="color:var(--text-secondary);font-size:13px;">No assessments completed yet.</p>';
            } else {
                recentLog.innerHTML = '';
                [...myAttempts].reverse().slice(0, 4).forEach(att => {
                    const tr = document.createElement('tr');
                    tr.innerHTML = `<td>${att.assessmentName}</td><td>${att.score} / ${att.total}</td><td>${new Date(att.date).toLocaleDateString()}</td>`;
                    recentLog.appendChild(tr);
                });
            }
        }
    }

    // --- PAGE: PROFILE ---
    if (document.body.id === 'page-student-profile') {
        document.getElementById('prof-name').value = sessionUser.fullname;
        document.getElementById('prof-email').value = sessionUser.email;
        document.getElementById('prof-pass').value = sessionUser.password;
        
        const cObj = allCourses.find(c => c.id === sessionUser.courseId);
        document.getElementById('prof-course').value = cObj ? cObj.name : 'General';
        document.getElementById('prof-branch').value = sessionUser.branch || 'N/A';

        document.getElementById('save-profile')?.addEventListener('click', () => {
            const newName = document.getElementById('prof-name').value.trim();
            const newPass = document.getElementById('prof-pass').value.trim();
            if (!newName || !newPass) return showToast("Fields cannot be empty.", "error");

            let users = getDB('users');
            let idx = users.findIndex(u => u.id === sessionUser.id);
            if (idx > -1) {
                users[idx].fullname = newName;
                users[idx].password = newPass;
                saveDB('users', users);
                sessionUser.fullname = newName;
                sessionUser.password = newPass;
                localStorage.setItem('loggedInUser', JSON.stringify(sessionUser));
                document.querySelectorAll('.avatar').forEach(a => a.textContent = newName.substring(0, 2).toUpperCase());
                showToast("Profile Updated Successfully.", "success");
            }
        });
    }

    // --- PAGE: COURSES (Read Only) ---
    if (document.body.id === 'page-student-courses') {
        const tbody = document.getElementById('my-course-tbody');
        const cObj = allCourses.find(c => c.id === sessionUser.courseId);
        
        if (cObj && tbody) {
            const peers = getDB('users').filter(u => u.role === 'student' && u.courseId === sessionUser.courseId).length;
            tbody.innerHTML = `<tr>
                <td><strong>${cObj.name}</strong></td>
                <td>${sessionUser.branch || '-'}</td>
                <td>${peers} Students</td>
                <td><span class="status-pill success">Enrolled</span></td>
            </tr>`;
        }
    }

    // --- PAGE: ASSESSMENTS (Quiz Engine) ---
    if (document.body.id === 'page-student-assessments') {
        const tbody = document.getElementById('assessments-tbody');
        const modal = document.getElementById('quiz-modal');
        let currentQuizId = null;

        function renderAssessments() {
            if (!tbody) return; tbody.innerHTML = '';
            if (myAssessments.length === 0) return tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No pending assessments.</td></tr>';

            myAssessments.forEach(ass => {
                const totalQs = ass.questions?.length || 0;
                const pastAttempt = myAttempts.find(a => a.assessmentId === ass.id);
                const statusHtml = pastAttempt ? `<span class="status-pill success">Completed (${pastAttempt.score}/${pastAttempt.total})</span>` : `<span class="status-pill warning">Pending</span>`;
                const btnHtml = pastAttempt ? `<button class="btn" disabled>Done</button>` : `<button class="btn primary start-quiz-btn" data-id="${ass.id}">Start</button>`;

                const tr = document.createElement('tr');
                tr.innerHTML = `<td><strong>${ass.name}</strong></td><td>${totalQs}</td><td>${statusHtml}</td><td>${btnHtml}</td>`;
                tbody.appendChild(tr);
            });

            document.querySelectorAll('.start-quiz-btn').forEach(btn => btn.addEventListener('click', e => {
                currentQuizId = parseInt(e.target.dataset.id);
                startQuiz(currentQuizId);
            }));
        }

        function startQuiz(id) {
            const assessment = myAssessments.find(a => a.id === id);
            if (!assessment || !assessment.questions || assessment.questions.length === 0) return showToast("This assessment has no questions.", "error");

            document.getElementById('quiz-title').textContent = assessment.name;
            const qBody = document.getElementById('quiz-body');
            qBody.innerHTML = '';

            assessment.questions.forEach((q, qIndex) => {
                const block = document.createElement('div');
                block.className = 'quiz-question-block';
                block.innerHTML = `<div class="quiz-q-title">${qIndex + 1}. ${q.title}</div><div class="quiz-options" id="options-${q.id}"></div>`;
                
                const optCont = block.querySelector('.quiz-options');
                if (q.type === 'Multiple Choice') {
                    q.options.forEach(opt => {
                        const lbl = document.createElement('label'); lbl.className = 'quiz-option-label';
                        lbl.innerHTML = `<input type="radio" name="q_${q.id}" value="${opt.id}" class="quiz-radio"> <span>${opt.text}</span>`;
                        optCont.appendChild(lbl);
                    });
                }
                qBody.appendChild(block);
            });

            modal.classList.remove('hidden');
        }

        document.getElementById('close-quiz')?.addEventListener('click', () => {
            if(confirm("Cancel attempt? Progress will be lost.")) modal.classList.add('hidden');
        });

        document.getElementById('submit-quiz')?.addEventListener('click', () => {
            const assessment = myAssessments.find(a => a.id === currentQuizId);
            if (!assessment) return;

            let score = 0;
            const total = assessment.questions.length;

            assessment.questions.forEach(q => {
                if (q.type === 'Multiple Choice') {
                    const selected = document.querySelector(`input[name="q_${q.id}"]:checked`);
                    if (selected) {
                        const correctOpt = q.options.find(o => o.isCorrect);
                        if (correctOpt && selected.value === correctOpt.id) score++;
                    }
                }
            });

            // Save Attempt
            let attempts = getDB('student_attempts');
            attempts.push({ id: Date.now(), studentId: sessionUser.id, assessmentId: assessment.id, assessmentName: assessment.name, score: score, total: total, date: Date.now() });
            saveDB('student_attempts', attempts);
            
            myAttempts.push(attempts[attempts.length - 1]); // Update local array memory
            updateGlobalScore(); // Recalculate score for admin dash

            modal.classList.add('hidden');
            showToast(`Assessment Completed! You scored ${score} out of ${total}.`, "success");
            renderAssessments();
        });

        renderAssessments();
    }

    // --- PAGE: RESULTS ---
    if (document.body.id === 'page-student-results') {
        const tbody = document.getElementById('results-tbody');
        if (tbody) {
            if (myAttempts.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No completed assessments yet.</td></tr>';
            } else {
                [...myAttempts].reverse().forEach(att => {
                    const percentage = Math.round((att.score / att.total) * 100);
                    const pClass = percentage >= 75 ? 'success' : (percentage >= 40 ? 'warning' : '');
                    const tr = document.createElement('tr');
                    tr.innerHTML = `<td><strong>${att.assessmentName}</strong></td><td>${att.score} / ${att.total}</td>
                        <td><span class="status-pill ${pClass}">${percentage}%</span></td><td>${new Date(att.date).toLocaleDateString()}</td>`;
                    tbody.appendChild(tr);
                });
            }
        }
    }

    // --- PAGE: PROGRESS / REPORTS (Charts) ---
    if ((document.body.id === 'page-student-progress' || document.body.id === 'page-student-reports') && typeof Chart !== 'undefined') {
        
        const labels = myAttempts.map((a, i) => `Attempt ${i + 1}`);
        const scores = myAttempts.map(a => Math.round((a.score / a.total) * 100));

        if(document.getElementById('progressChart')) {
            new Chart(document.getElementById('progressChart').getContext('2d'), {
                type: 'line',
                data: { labels: labels.length ? labels : ['No Data'], datasets: [{ label: 'Score %', data: scores.length ? scores : [0], borderColor: '#2563EB', backgroundColor: 'rgba(37, 99, 235, 0.1)', fill: true, tension: 0.3 }] },
                options: { scales: { y: { min: 0, max: 100 } } }
            });
        }

        if(document.getElementById('reportsChart')) {
            let pass = 0, fail = 0;
            scores.forEach(s => s >= 50 ? pass++ : fail++);
            new Chart(document.getElementById('reportsChart').getContext('2d'), {
                type: 'doughnut',
                data: { labels: ['Passed', 'Failed'], datasets: [{ data: scores.length ? [pass, fail] : [0, 1], backgroundColor: ['#22C55E', '#EF4444'] }] },
                options: { cutout: '65%' }
            });
        }
    }
});