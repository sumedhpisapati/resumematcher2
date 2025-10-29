// src/static/js/main.js
// src/static/js/main.js

document.addEventListener('DOMContentLoaded', function() {
    // Elements
    const dropArea = document.getElementById('drop-area');
    const resumeInput = document.getElementById('resume-input');
    const chooseFileBtn = document.getElementById('choose-file-btn');
    const selectedFileText = document.getElementById('selected-file');
    const uploadForm = document.getElementById('upload-form');
    const resultsPanel = document.getElementById('results-panel');
    const percentRing = document.getElementById('percent-ring');
    const summaryText = document.getElementById('summary-text');
    const matchSummary = document.getElementById('match-summary');
    const commonKeywords = document.getElementById('common-keywords');
    const missingKeywords = document.getElementById('missing-keywords');

    let selectedFile = null;

    // File chooser
    chooseFileBtn.addEventListener('click', () => resumeInput.click());

    resumeInput.addEventListener('change', (e) => {
        if (e.target.files && e.target.files[0]) {
            selectedFile = e.target.files[0];
            selectedFileText.textContent = selectedFile.name;
        }
    });

    // Drag & drop
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
    });

    function preventDefaults (e) {
        e.preventDefault();
        e.stopPropagation();
    }

    ['dragenter','dragover'].forEach(ev => {
        dropArea.addEventListener(ev, () => dropArea.classList.add('dragover'));
    });
    ['dragleave','drop'].forEach(ev => {
        dropArea.addEventListener(ev, () => dropArea.classList.remove('dragover'));
    });

    dropArea.addEventListener('drop', (e) => {
        const dt = e.dataTransfer;
        const files = dt.files;
        if (files && files[0]) {
            selectedFile = files[0];
            // reflect in hidden input so FormData picks it up (create a DataTransfer)
            const dataTransfer = new DataTransfer();
            dataTransfer.items.add(selectedFile);
            resumeInput.files = dataTransfer.files;
            selectedFileText.textContent = selectedFile.name;
        }
    });

    // Form submit
    uploadForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const jobDescription = document.getElementById('job_description').value.trim();
        if (!jobDescription) {
            M.toast({html: 'Please enter a job description.'});
            return;
        }

        if (!resumeInput.files || !resumeInput.files[0]) {
            M.toast({html: 'Please select or drop a resume file.'});
            return;
        }

        const formData = new FormData();
        formData.append('resume', resumeInput.files[0]);
        formData.append('job_description', jobDescription);

        try {
            const resp = await fetch('/upload', { method: 'POST', body: formData });
            const data = await resp.json();
            if (resp.ok && data.status === 'success') {
                renderResults(data);
            } else {
                const msg = data.error || 'Server returned an error';
                M.toast({html: msg});
            }
        } catch (err) {
            console.error(err);
            M.toast({html: 'Network error — please try again.'});
        }
    });

    function clearChildren(node) {
        while (node.firstChild) node.removeChild(node.firstChild);
    }

    function renderChips(container, items) {
        clearChildren(container);
        if (!items || items.length === 0) {
            const span = document.createElement('span');
            span.className = 'grey-text small';
            span.textContent = '—';
            container.appendChild(span);
            return;
        }
        items.forEach(it => {
            const chip = document.createElement('div');
            chip.className = 'chip';
            chip.textContent = it;
            container.appendChild(chip);
        });
    }

    function renderResults(data) {
        resultsPanel.style.display = 'block';
        // Percentage
        const pct = Number(data.match_percentage) || 0;
        renderPercentRing(percentRing, pct);

        // Summary
        matchSummary.textContent = `${pct}% Match`;
        summaryText.textContent = data.summary || '';

        // Keywords
        renderChips(commonKeywords, data.common_keywords || []);
        renderChips(missingKeywords, data.missing_keywords || []);

        // scroll to results on small screens
        resultsPanel.scrollIntoView({ behavior: 'smooth' });
    }

    function renderPercentRing(container, percentage) {
        // Clear
        container.innerHTML = '';
        const size = 140;
        const stroke = 12;
        const radius = (size - stroke) / 2;
        const circumference = 2 * Math.PI * radius;
        const svgNS = 'http://www.w3.org/2000/svg';

        const svg = document.createElementNS(svgNS, 'svg');
        svg.setAttribute('width', size);
        svg.setAttribute('height', size);

        // background circle
        const bg = document.createElementNS(svgNS, 'circle');
        bg.setAttribute('cx', size/2);
        bg.setAttribute('cy', size/2);
        bg.setAttribute('r', radius);
        bg.setAttribute('stroke', '#e6eef9');
        bg.setAttribute('stroke-width', stroke);
        bg.setAttribute('fill', 'none');
        svg.appendChild(bg);

        // progress circle
        const prog = document.createElementNS(svgNS, 'circle');
        prog.setAttribute('cx', size/2);
        prog.setAttribute('cy', size/2);
        prog.setAttribute('r', radius);
        prog.setAttribute('stroke-width', stroke);
        prog.setAttribute('stroke-linecap', 'round');
        prog.setAttribute('fill', 'none');
        prog.setAttribute('transform', `rotate(-90 ${size/2} ${size/2})`);
        prog.setAttribute('stroke-dasharray', `${circumference} ${circumference}`);
        const offset = circumference - (percentage/100) * circumference;
        prog.setAttribute('stroke-dashoffset', offset);
        prog.setAttribute('stroke', getColorForPercentage(percentage));
        svg.appendChild(prog);

        // text
        const txt = document.createElementNS(svgNS, 'text');
        txt.setAttribute('x', '50%');
        txt.setAttribute('y', '50%');
        txt.setAttribute('dominant-baseline', 'middle');
        txt.setAttribute('text-anchor', 'middle');
        txt.setAttribute('font-size', '20');
        txt.setAttribute('fill', '#0d47a1');
        txt.textContent = `${percentage}%`;
        svg.appendChild(txt);

        container.appendChild(svg);
    }

    function getColorForPercentage(pct) {
        if (pct >= 80) return '#2e7d32'; // green
        if (pct >= 60) return '#388e3c';
        if (pct >= 40) return '#f9a825'; // amber
        return '#c62828'; // red
    }

});
