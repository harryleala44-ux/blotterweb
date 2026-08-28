/* ============================================================
   BARANGAY SAN JUAN - PEACE AND ORDER REPORT FORM
   script.js
   ============================================================ */

(function () {
    'use strict';

    // ============================================================
    // IMAGE URLS (centralized for easy updates)
    // ============================================================
    var IMAGES = {
        seal: 'https://p16-flow-image-sign.ibyteimg.com/tos-mya-i-uo7y4d541q/f1062db790714fa1ba5b472ce64cee2f.png~tplv-0es2k971ck-image.image?rcl=20260825102729A4BB5839045591499C58&rk3s=8e244e95&rrcfp=935dee89&x-expires=1788229650&x-signature=niIX1%2Fpkt577h9acCKuCmfbShF0%3D',
        motto: 'https://p16-flow-image-sign.ibyteimg.com/tos-mya-i-uo7y4d541q/31f4e7a004be447b9a480852ca8d3a56.jpg~tplv-0es2k971ck-image.image?rcl=20260825102729A4BB5839045591499C58&rk3s=8e244e95&rrcfp=935dee89&x-expires=1788229650&x-signature=0MjKE%2FbrkCep5iFCvQiqC40HICo%3D'
    };

    // ============================================================
    // CONSTANTS & CONFIG
    // ============================================================
    var STORAGE_KEY = 'barangay_san_juan_records';
    var FIELD_IDS = [
        'recordId', 'caseDate', 'caseTime', 'natureCase',
        'complainantName', 'victimAge', 'victimGender',
        'compAddress', 'respondent', 'respAddress',
        'narrative', 'remarks', 'compSign', 'deskOfficer'
    ];

    // ============================================================
    // STORAGE LAYER (localStorage)
    // ============================================================
    function getRecords() {
        try {
            var data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            return [];
        }
    }

    function saveRecords(records) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
        updateRecordCount();
    }

    function generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
    }

    function updateRecordCount() {
        var count = getRecords().length;
        var el = document.getElementById('recordCount');
        if (el) {
            el.textContent = count + ' record' + (count !== 1 ? 's' : '') + ' saved';
        }
    }

    // ============================================================
    // TOAST NOTIFICATIONS
    // ============================================================
    function showToast(message, type) {
        type = type || 'success';
        var container = document.getElementById('toastContainer');
        var toast = document.createElement('div');
        toast.className = 'toast toast-' + type;
        toast.textContent = message;
        container.appendChild(toast);

        requestAnimationFrame(function () {
            toast.classList.add('is-visible');
        });

        setTimeout(function () {
            toast.classList.remove('is-visible');
            setTimeout(function () {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    // ============================================================
    // FORM DATA OPERATIONS
    // ============================================================
    function getFormData() {
        var data = {};
        FIELD_IDS.forEach(function (id) {
            var el = document.getElementById(id);
            data[id] = el ? el.value.trim() : '';
        });
        if (!data.recordId) {
            data.recordId = generateId();
        }
        data.savedAt = new Date().toISOString();
        return data;
    }

    function loadFormData(record) {
        FIELD_IDS.forEach(function (id) {
            var el = document.getElementById(id);
            if (el && record[id] !== undefined) {
                el.value = record[id] || '';
            }
        });
    }

    function clearForm() {
        FIELD_IDS.forEach(function (id) {
            var el = document.getElementById(id);
            if (el) {
                el.value = '';
            }
        });
    }

    function validateForm(data) {
        if (!data.caseDate) {
            showToast('Please enter the Date', 'error');
            return false;
        }
        if (!data.natureCase) {
            showToast('Please enter the Nature of the Case', 'error');
            return false;
        }
        if (!data.complainantName) {
            showToast('Please enter the Complainant/Victim name', 'error');
            return false;
        }
        if (data.victimAge) {
            var age = parseInt(data.victimAge, 10);
            if (isNaN(age) || age < 0 || age > 150) {
                showToast('Please enter a valid Age (0-150)', 'error');
                return false;
            }
        }
        return true;
    }

    // ============================================================
    // AGE FIELD: NUMBERS ONLY VALIDATION
    // ============================================================
    function setupAgeValidation() {
        var ageField = document.getElementById('victimAge');
        if (!ageField) return;

        // Block non-numeric keys
        ageField.addEventListener('keydown', function (e) {
            var allowedKeys = [8, 9, 13, 27, 37, 38, 39, 40, 46];
            if (allowedKeys.indexOf(e.keyCode) !== -1) return;
            // Block if not 0-9 (top row) or numpad 0-9
            if ((e.keyCode < 48 || e.keyCode > 57) && (e.keyCode < 96 || e.keyCode > 105)) {
                e.preventDefault();
            }
        });

        // Block pasting non-numeric text
        ageField.addEventListener('paste', function (e) {
            var text = (e.clipboardData || window.clipboardData).getData('text');
            if (!/^\d+$/.test(text)) {
                e.preventDefault();
                showToast('Only numbers are allowed in Age field', 'error');
            }
        });

        // Final cleanup on any input
        ageField.addEventListener('input', function () {
            this.value = this.value.replace(/[^0-9]/g, '');
        });
    }

    // ============================================================
    // BUTTON ACTIONS
    // ============================================================
    function handleNewRecord() {
        clearForm();
        showToast('Form cleared - ready for new record', 'info');
    }

    function handleSaveRecord() {
        var data = getFormData();
        if (!validateForm(data)) return;

        var records = getRecords();
        var idx = records.findIndex(function (r) {
            return r.recordId === data.recordId;
        });

        if (idx >= 0) {
            records[idx] = data;
            showToast('Record updated successfully!', 'success');
        } else {
            records.unshift(data);
            showToast('Record saved successfully!', 'success');
        }

        saveRecords(records);
    }

    function handleSearch() {
        openModal('searchModal');
        renderSearchResults();
        setTimeout(function () {
            var input = document.getElementById('searchInput');
            if (input) input.focus();
        }, 100);
    }

    function handlePreview() {
        renderPreview();
        openModal('previewModal');
    }

    function handlePrint() {
        var isPreviewOpen = document.getElementById('previewModal').classList.contains('is-open');
        if (!isPreviewOpen) {
            renderPreview();
            openModal('previewModal');
            setTimeout(function () {
                window.print();
            }, 250);
        } else {
            window.print();
        }
    }

    // ============================================================
    // SEARCH FUNCTIONALITY
    // ============================================================
    function renderSearchResults() {
        var query = (document.getElementById('searchInput').value || '').toLowerCase().trim();
        var records = getRecords();
        var container = document.getElementById('searchResults');
        if (!container) return;

        if (records.length === 0) {
            container.innerHTML = '<div class="empty-state">No records saved yet. Fill out the form and click SAVE RECORD.</div>';
            return;
        }

        var filtered = query ? records.filter(function (r) {
            return (r.complainantName || '').toLowerCase().indexOf(query) !== -1 ||
                (r.natureCase || '').toLowerCase().indexOf(query) !== -1 ||
                (r.caseDate || '').indexOf(query) !== -1 ||
                (r.respondent || '').toLowerCase().indexOf(query) !== -1;
        }) : records;

        if (filtered.length === 0) {
            container.innerHTML = '<div class="empty-state">No records match your search.</div>';
            return;
        }

        container.innerHTML = filtered.map(function (r) {
            var dateStr = r.caseDate ? formatDate(r.caseDate) : 'No date';
            var meta = [];
            if (r.victimAge) meta.push('Age: ' + r.victimAge);
            if (r.victimGender) meta.push(r.victimGender);

            return `
                <div class="record-item">
                    <div class="record-item-header">
                        <span class="record-item-title">${escapeHtml(r.natureCase || 'Untitled Case')}</span>
                        <span class="record-item-date">${dateStr}${r.caseTime ? ' at ' + r.caseTime : ''}</span>
                    </div>
                    <div class="record-item-meta">
                        <strong>Complainant:</strong> ${escapeHtml(r.complainantName || 'N/A')}
                        ${meta.length ? ' (' + meta.join(', ') + ')' : ''}
                        ${r.respondent ? '<br><strong>Respondent:</strong> ' + escapeHtml(r.respondent) : ''}
                    </div>
                    <div class="record-item-actions">
                        <button class="btn btn-small btn-load" data-load="${r.recordId}">Load to Form</button>
                        <button class="btn btn-small btn-delete" data-delete="${r.recordId}">Delete</button>
                    </div>
                </div>
            `;
        }).join('');
    }

    function loadRecordById(id) {
        var records = getRecords();
        var record = records.find(function (r) {
            return r.recordId === id;
        });
        if (record) {
            loadFormData(record);
            closeModal('searchModal');
            showToast('Record loaded to form', 'success');
        }
    }

    function deleteRecordById(id) {
        if (!confirm('Delete this record? This cannot be undone.')) return;
        var records = getRecords().filter(function (r) {
            return r.recordId !== id;
        });
        saveRecords(records);
        renderSearchResults();
        showToast('Record deleted', 'success');
    }

    // ============================================================
    // PREVIEW REPORT GENERATION
    // ============================================================
    function renderPreview() {
        var d = getFormData();
        var container = document.getElementById('previewContent');
        if (!container) return;

        var dateStr = d.caseDate ? formatDate(d.caseDate) : '_______________';
        var timeStr = d.caseTime || '______';

        container.innerHTML = `
            <div class="preview-header">
                <img class="preview-header-seal" src="${IMAGES.seal}" alt="Barangay San Juan Seal"
                     onerror="this.style.display='none';">
                <h2>Republic of the Philippines</h2>
                <p>Province of Rizal</p>
                <p style="color:#0d6b4f;font-weight:700;font-size:16px;">BARANGAY SAN JUAN</p>
            </div>

            <div class="preview-title">PEACE AND ORDER REPORT FORM</div>

            <div class="preview-row">
                <span class="preview-label">Date of Incident:</span>
                <span class="preview-value">${dateStr}</span>
            </div>
            <div class="preview-row">
                <span class="preview-label">Time of Incident:</span>
                <span class="preview-value">${timeStr}</span>
            </div>
            <div class="preview-row">
                <span class="preview-label">Nature of the Case:</span>
                <span class="preview-value">${escapeHtml(d.natureCase) || '_______________'}</span>
            </div>

            <div style="border-top:1px dashed #ccc;margin:15px 0;"></div>

            <div class="preview-row">
                <span class="preview-label">Complainant / Victim:</span>
                <span class="preview-value">${escapeHtml(d.complainantName) || '_______________'}</span>
            </div>
            <div class="preview-row">
                <span class="preview-label">Age:</span>
                <span class="preview-value" style="max-width:100px;flex:none;">${d.victimAge || '___'}</span>
                <span class="preview-label" style="min-width:80px;margin-left:20px;">Gender:</span>
                <span class="preview-value" style="max-width:120px;flex:none;">${d.victimGender || '________'}</span>
            </div>
            <div class="preview-row">
                <span class="preview-label">Address:</span>
                <span class="preview-value">${escapeHtml(d.compAddress) || '_______________'}</span>
            </div>

            <div style="border-top:1px dashed #ccc;margin:15px 0;"></div>

            <div class="preview-row">
                <span class="preview-label">Respondent:</span>
                <span class="preview-value">${escapeHtml(d.respondent) || '_______________'}</span>
            </div>
            <div class="preview-row">
                <span class="preview-label">Respondent Address:</span>
                <span class="preview-value">${escapeHtml(d.respAddress) || '_______________'}</span>
            </div>

            <div class="preview-narrative">
                <div class="preview-narrative-label">Narrative / Spot Report:</div>
                <div class="preview-narrative-text">${escapeHtml(d.narrative) || '_______________________________________________________________________________________________'}</div>
            </div>

            <div class="preview-row" style="margin-top:15px;">
                <span class="preview-label">Other Remarks:</span>
                <span class="preview-value">${escapeHtml(d.remarks) || '_______________'}</span>
            </div>

            <div class="preview-signatures">
                <div class="preview-signature-block">
                    <div class="preview-signature-line"></div>
                    <div class="preview-signature-name">${escapeHtml(d.compSign) || '__________________________'}</div>
                    <div class="preview-signature-role">Complainant / Victim</div>
                </div>
                <div class="preview-signature-block">
                    <div class="preview-signature-line"></div>
                    <div class="preview-signature-name">${escapeHtml(d.deskOfficer) || '__________________________'}</div>
                    <div class="preview-signature-role">Desk Officer On Duty</div>
                </div>
            </div>

            <div class="preview-footer">
                Barangay San Juan Peace and Order Report Form - Document Control
            </div>
        `;
    }

    // ============================================================
    // MODAL CONTROLS
    // ============================================================
    function openModal(id) {
        var modal = document.getElementById(id);
        if (modal) modal.classList.add('is-open');
    }

    function closeModal(id) {
        var modal = document.getElementById(id);
        if (modal) modal.classList.remove('is-open');
    }

    function setupModalHandlers() {
        // Close buttons
        document.querySelectorAll('[data-close]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                closeModal(this.getAttribute('data-close'));
            });
        });

        // Click outside modal to close
        document.querySelectorAll('.modal-overlay').forEach(function (modal) {
            modal.addEventListener('click', function (e) {
                if (e.target === modal) {
                    modal.classList.remove('is-open');
                }
            });
        });

        // Escape key to close
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal-overlay.is-open').forEach(function (m) {
                    m.classList.remove('is-open');
                });
            }
        });
    }

    // ============================================================
    // EVENT DELEGATION (for dynamic content like search results)
    // ============================================================
    function setupDelegation() {
        document.getElementById('searchResults').addEventListener('click', function (e) {
            var loadBtn = e.target.closest('[data-load]');
            var deleteBtn = e.target.closest('[data-delete]');

            if (loadBtn) {
                loadRecordById(loadBtn.getAttribute('data-load'));
            } else if (deleteBtn) {
                deleteRecordById(deleteBtn.getAttribute('data-delete'));
            }
        });
    }

    // ============================================================
    // BUTTON EVENT BINDINGS
    // ============================================================
    function setupButtons() {
        document.getElementById('btnNew').addEventListener('click', handleNewRecord);
        document.getElementById('btnSave').addEventListener('click', handleSaveRecord);
        document.getElementById('btnSearch').addEventListener('click', handleSearch);
        document.getElementById('btnPreview').addEventListener('click', handlePreview);
        document.getElementById('btnPrint').addEventListener('click', handlePrint);
        document.getElementById('btnPrintFromPreview').addEventListener('click', function () {
            window.print();
        });
        document.getElementById('btnDoSearch').addEventListener('click', renderSearchResults);
        document.getElementById('searchInput').addEventListener('input', renderSearchResults);
    }

    // ============================================================
    // UTILITY FUNCTIONS
    // ============================================================
    function escapeHtml(str) {
        if (!str) return '';
        var div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function formatDate(dateStr) {
        try {
            var parts = dateStr.split('-');
            var months = [
                'January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'
            ];
            return months[parseInt(parts[1], 10) - 1] + ' ' + parseInt(parts[2], 10) + ', ' + parts[0];
        } catch (e) {
            return dateStr;
        }
    }

    // ============================================================
    // INITIALIZATION
    // ============================================================
    function init() {
        setupAgeValidation();
        setupButtons();
        setupModalHandlers();
        setupDelegation();
        updateRecordCount();
    }

    // Run when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
