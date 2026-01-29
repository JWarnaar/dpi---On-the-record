// Workshop Presentation & Storytelling App
// Interactive tool for building presentation structures

class PresentationApp {
    constructor() {
        this.currentSlide = 0;
        this.totalSlides = 3;
        this.data = this.loadData();

        this.init();
    }

    init() {
        this.cacheElements();
        this.bindEvents();
        this.updateUI();
        this.restoreData();
    }

    cacheElements() {
        // Navigation
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.indicators = document.querySelectorAll('.indicator');
        this.progressFill = document.getElementById('progressFill');

        // Slides
        this.slides = document.querySelectorAll('.slide');

        // Modal
        this.previewModal = document.getElementById('previewModal');
        this.previewBtn = document.getElementById('previewBtn');
        this.modalClose = document.getElementById('modalClose');
        this.previewContent = document.getElementById('previewContent');
        this.exportBtn = document.getElementById('exportBtn');

        // Form fields
        this.formFields = {
            hookMessage: document.getElementById('hookMessage'),
            hookChoice: document.getElementById('hookChoice'),
            arcSetup: document.getElementById('arcSetup'),
            arcConflict: document.getElementById('arcConflict'),
            arcResolution: document.getElementById('arcResolution'),
            ctaThink: document.getElementById('ctaThink'),
            ctaFeel: document.getElementById('ctaFeel'),
            ctaDo: document.getElementById('ctaDo'),
            closingStatement: document.getElementById('closingStatement')
        };
    }

    bindEvents() {
        // Navigation buttons
        this.prevBtn.addEventListener('click', () => this.navigate(-1));
        this.nextBtn.addEventListener('click', () => this.navigate(1));

        // Indicator clicks
        this.indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => this.goToSlide(index));
        });

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Modal events
        this.previewBtn.addEventListener('click', () => this.showPreview());
        this.modalClose.addEventListener('click', () => this.hideModal());
        this.previewModal.addEventListener('click', (e) => {
            if (e.target === this.previewModal) this.hideModal();
        });
        this.exportBtn.addEventListener('click', () => this.exportData());

        // Auto-save on input
        Object.values(this.formFields).forEach(field => {
            if (field) {
                field.addEventListener('input', () => this.saveData());
                field.addEventListener('change', () => this.saveData());
            }
        });

        // Structure radio buttons
        document.querySelectorAll('input[name="structure"]').forEach(radio => {
            radio.addEventListener('change', () => this.saveData());
        });

        // CTA checkboxes
        document.querySelectorAll('input[name="cta"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => this.saveData());
        });

        // Touch swipe support
        this.addSwipeSupport();
    }

    addSwipeSupport() {
        let touchStartX = 0;
        let touchEndX = 0;

        const slidesContainer = document.getElementById('slidesContainer');

        slidesContainer.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        slidesContainer.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            this.handleSwipe(touchStartX, touchEndX);
        }, { passive: true });
    }

    handleSwipe(startX, endX) {
        const threshold = 50;
        const diff = startX - endX;

        if (Math.abs(diff) > threshold) {
            if (diff > 0) {
                // Swipe left - next slide
                this.navigate(1);
            } else {
                // Swipe right - previous slide
                this.navigate(-1);
            }
        }
    }

    handleKeyboard(e) {
        // Don't navigate if user is typing in an input
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') {
            // Allow Escape to blur the input
            if (e.key === 'Escape') {
                e.target.blur();
            }
            return;
        }

        switch (e.key) {
            case 'ArrowRight':
            case 'ArrowDown':
            case ' ':
                e.preventDefault();
                this.navigate(1);
                break;
            case 'ArrowLeft':
            case 'ArrowUp':
                e.preventDefault();
                this.navigate(-1);
                break;
            case '1':
                this.goToSlide(0);
                break;
            case '2':
                this.goToSlide(1);
                break;
            case '3':
                this.goToSlide(2);
                break;
            case 'Escape':
                this.hideModal();
                break;
        }
    }

    navigate(direction) {
        const newSlide = this.currentSlide + direction;
        if (newSlide >= 0 && newSlide < this.totalSlides) {
            this.goToSlide(newSlide);
        }
    }

    goToSlide(index) {
        if (index === this.currentSlide || index < 0 || index >= this.totalSlides) {
            return;
        }

        const direction = index > this.currentSlide ? 1 : -1;

        // Update slides
        this.slides.forEach((slide, i) => {
            slide.classList.remove('active', 'exit-left');
            if (i === this.currentSlide) {
                slide.classList.add(direction > 0 ? 'exit-left' : '');
            }
        });

        this.currentSlide = index;
        this.slides[this.currentSlide].classList.add('active');

        this.updateUI();
    }

    updateUI() {
        // Update progress bar
        const progress = ((this.currentSlide + 1) / this.totalSlides) * 100;
        this.progressFill.style.width = `${progress}%`;

        // Update indicators
        this.indicators.forEach((indicator, index) => {
            indicator.classList.remove('active', 'completed');
            if (index === this.currentSlide) {
                indicator.classList.add('active');
            } else if (index < this.currentSlide) {
                indicator.classList.add('completed');
            }
        });

        // Update navigation buttons
        this.prevBtn.disabled = this.currentSlide === 0;
        this.nextBtn.innerHTML = this.currentSlide === this.totalSlides - 1
            ? '<span class="nav-text">Finish</span> <span class="nav-arrow">✓</span>'
            : '<span class="nav-text">Next</span> <span class="nav-arrow">→</span>';

        // If on last slide and clicking "Finish", show preview
        if (this.currentSlide === this.totalSlides - 1) {
            this.nextBtn.onclick = () => this.showPreview();
        } else {
            this.nextBtn.onclick = () => this.navigate(1);
        }
    }

    showPreview() {
        this.generatePreview();
        this.previewModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    hideModal() {
        this.previewModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    generatePreview() {
        const data = this.collectData();

        const html = `
            <div class="preview-section">
                <h3>The Hook</h3>
                <p class="${!data.hookMessage ? 'empty' : ''}">${data.hookMessage || 'Not yet defined'}</p>
                ${data.hookChoice ? `<p><small>Approach: ${this.getHookChoiceLabel(data.hookChoice)}</small></p>` : ''}
            </div>

            <div class="preview-section">
                <h3>Story Arc</h3>
                <p><strong>Setup:</strong> <span class="${!data.arcSetup ? 'empty' : ''}">${data.arcSetup || 'Not defined'}</span></p>
                <p><strong>Challenge:</strong> <span class="${!data.arcConflict ? 'empty' : ''}">${data.arcConflict || 'Not defined'}</span></p>
                <p><strong>Resolution:</strong> <span class="${!data.arcResolution ? 'empty' : ''}">${data.arcResolution || 'Not defined'}</span></p>
                ${data.structure ? `<p><small>Structure: ${this.getStructureLabel(data.structure)}</small></p>` : ''}
            </div>

            <div class="preview-section">
                <h3>Call to Action</h3>
                ${data.ctaThink ? `<p>Think differently about: ${data.ctaThink}</p>` : ''}
                ${data.ctaFeel ? `<p>Feel inspired to: ${data.ctaFeel}</p>` : ''}
                ${data.ctaDo ? `<p>Take action: ${data.ctaDo}</p>` : ''}
                ${!data.ctaThink && !data.ctaFeel && !data.ctaDo ? '<p class="empty">No call to action defined yet</p>' : ''}
            </div>

            <div class="preview-section">
                <h3>Closing Statement</h3>
                <p class="${!data.closingStatement ? 'empty' : ''}">${data.closingStatement || 'Not yet written'}</p>
            </div>
        `;

        this.previewContent.innerHTML = html;
    }

    getHookChoiceLabel(value) {
        const labels = {
            'question': 'A thought-provoking question',
            'statistic': 'A surprising statistic',
            'story': 'A personal story',
            'quote': 'A powerful quote',
            'demonstration': 'A live demonstration'
        };
        return labels[value] || value;
    }

    getStructureLabel(value) {
        const labels = {
            'problem-solution': 'Problem → Solution',
            'chronological': 'Chronological',
            'comparison': 'Before → After'
        };
        return labels[value] || value;
    }

    collectData() {
        const structureRadio = document.querySelector('input[name="structure"]:checked');
        const ctaCheckboxes = document.querySelectorAll('input[name="cta"]:checked');

        return {
            hookMessage: this.formFields.hookMessage?.value || '',
            hookChoice: this.formFields.hookChoice?.value || '',
            arcSetup: this.formFields.arcSetup?.value || '',
            arcConflict: this.formFields.arcConflict?.value || '',
            arcResolution: this.formFields.arcResolution?.value || '',
            structure: structureRadio?.value || '',
            ctaThink: ctaCheckboxes.length && this.formFields.ctaThink?.value || '',
            ctaFeel: ctaCheckboxes.length && this.formFields.ctaFeel?.value || '',
            ctaDo: ctaCheckboxes.length && this.formFields.ctaDo?.value || '',
            closingStatement: this.formFields.closingStatement?.value || ''
        };
    }

    saveData() {
        const data = this.collectData();

        // Also save checkbox states
        const ctaChecked = {};
        document.querySelectorAll('input[name="cta"]').forEach(cb => {
            ctaChecked[cb.value] = cb.checked;
        });
        data.ctaChecked = ctaChecked;

        try {
            localStorage.setItem('workshop_presentation_data', JSON.stringify(data));
        } catch (e) {
            console.warn('Could not save to localStorage:', e);
        }
    }

    loadData() {
        try {
            const saved = localStorage.getItem('workshop_presentation_data');
            return saved ? JSON.parse(saved) : {};
        } catch (e) {
            console.warn('Could not load from localStorage:', e);
            return {};
        }
    }

    restoreData() {
        const data = this.data;

        if (Object.keys(data).length === 0) return;

        // Restore text fields
        if (data.hookMessage && this.formFields.hookMessage) {
            this.formFields.hookMessage.value = data.hookMessage;
        }
        if (data.hookChoice && this.formFields.hookChoice) {
            this.formFields.hookChoice.value = data.hookChoice;
        }
        if (data.arcSetup && this.formFields.arcSetup) {
            this.formFields.arcSetup.value = data.arcSetup;
        }
        if (data.arcConflict && this.formFields.arcConflict) {
            this.formFields.arcConflict.value = data.arcConflict;
        }
        if (data.arcResolution && this.formFields.arcResolution) {
            this.formFields.arcResolution.value = data.arcResolution;
        }
        if (data.ctaThink && this.formFields.ctaThink) {
            this.formFields.ctaThink.value = data.ctaThink;
        }
        if (data.ctaFeel && this.formFields.ctaFeel) {
            this.formFields.ctaFeel.value = data.ctaFeel;
        }
        if (data.ctaDo && this.formFields.ctaDo) {
            this.formFields.ctaDo.value = data.ctaDo;
        }
        if (data.closingStatement && this.formFields.closingStatement) {
            this.formFields.closingStatement.value = data.closingStatement;
        }

        // Restore structure selection
        if (data.structure) {
            const structureRadio = document.querySelector(`input[name="structure"][value="${data.structure}"]`);
            if (structureRadio) structureRadio.checked = true;
        }

        // Restore CTA checkboxes
        if (data.ctaChecked) {
            Object.entries(data.ctaChecked).forEach(([value, checked]) => {
                const checkbox = document.querySelector(`input[name="cta"][value="${value}"]`);
                if (checkbox) checkbox.checked = checked;
            });
        }
    }

    exportData() {
        const data = this.collectData();

        const text = `WORKSHOP: PRESENTATION & STORYTELLING
========================================

THE HOOK
--------
Core Message: ${data.hookMessage || '[Not defined]'}
Opening Approach: ${data.hookChoice ? this.getHookChoiceLabel(data.hookChoice) : '[Not selected]'}

THE JOURNEY
-----------
Story Structure: ${data.structure ? this.getStructureLabel(data.structure) : '[Not selected]'}

Story Arc:
  1. Setup: ${data.arcSetup || '[Not defined]'}
  2. Challenge: ${data.arcConflict || '[Not defined]'}
  3. Resolution: ${data.arcResolution || '[Not defined]'}

THE IMPACT
----------
Call to Action:
${data.ctaThink ? `  • Think differently about: ${data.ctaThink}` : ''}
${data.ctaFeel ? `  • Feel inspired to: ${data.ctaFeel}` : ''}
${data.ctaDo ? `  • Take action: ${data.ctaDo}` : ''}
${!data.ctaThink && !data.ctaFeel && !data.ctaDo ? '  [No call to action defined]' : ''}

Closing Statement:
${data.closingStatement || '[Not written]'}

========================================
Generated: ${new Date().toLocaleString()}
`;

        // Create and download file
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'my-presentation-structure.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new PresentationApp();
});
