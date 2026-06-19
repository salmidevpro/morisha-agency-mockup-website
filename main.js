/**
 * Morisha Agency - Core Enterprise Web Functionality Script
 * Handles Global Mobile Navigation, Mega-Menu Behaviors, 
 * and Multi-Step B2B Procurement Wizard Routing.
 */

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initProcurementWizard();
});

/**
 * 1. Global Navigation Controls
 * Toggles responsive mobile menu states and handles viewport interactions.
 */
function initNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');

    if (!navToggle || !navMenu) return;

    navToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        navMenu.classList.toggle('active');
        
        // Dynamically toggle accessible icon state
        const icon = navToggle.querySelector('i');
        if (icon) {
            if (navMenu.classList.contains('active')) {
                icon.className = 'fa-solid fa-xmark';
            } else {
                icon.className = 'fa-solid fa-bars';
            }
        }
    });

    // Mobile sub-menu toggle handler for the Mega Menu link
    const megaItem = document.querySelector('.nav-item.has-mega');
    if (megaItem) {
        const megaLink = megaItem.querySelector('.nav-link');
        megaLink.addEventListener('click', (e) => {
            if (window.innerWidth <= 992) {
                e.preventDefault(); // Stop redirection on mobile viewports
                megaItem.classList.toggle('mobile-open');
            }
        });
    }

    // Close mobile navigation when clicking outside the container layout
    document.addEventListener('click', (e) => {
        if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && !navToggle.contains(e.target)) {
            navMenu.classList.remove('active');
            const icon = navToggle.querySelector('i');
            if (icon) icon.className = 'fa-solid fa-bars';
        }
    });
}

/**
 * 2. Multi-Step B2B Procurement Form Wizard
 * Manages step sequence transitions, field validations, and visual step indicators.
 */
function initProcurementWizard() {
    const form = document.getElementById('procurementForm');
    if (!form) return; // Terminate early if running on standard content pages

    const steps = Array.from(form.querySelectorAll('.form-step'));
    const progressSteps = Array.from(document.querySelectorAll('#quoteProgress .progress-step'));
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');
    
    let currentStep = 1;
    const totalSteps = steps.length;

    /**
     * Updates form visibility states, button mappings, and progress trackers
     */
    function renderStepState() {
        // Step Content Frame Mapping
        steps.forEach(step => {
            const stepIndex = parseInt(step.getAttribute('data-step'), 10);
            if (stepIndex === currentStep) {
                step.classList.add('active');
            } else {
                step.classList.remove('active');
            }
        });

        // Step Counter Progress Dots Mapping
        progressSteps.forEach(pStep => {
            const pStepIndex = parseInt(pStep.getAttribute('data-step'), 10);
            if (pStepIndex <= currentStep) {
                pStep.classList.add('active');
            } else {
                pStep.classList.remove('active');
            }
        });

        // Multi-Step Button Flow Rules
        if (currentStep === 1) {
            prevBtn.style.display = 'none';
            nextBtn.style.display = 'inline-block';
            submitBtn.style.display = 'none';
        } else if (currentStep === totalSteps) {
            prevBtn.style.display = 'inline-block';
            nextBtn.style.display = 'none';
            submitBtn.style.display = 'inline-block';
        } else {
            prevBtn.style.display = 'inline-block';
            nextBtn.style.display = 'inline-block';
            submitBtn.style.display = 'none';
        }
    }

    /**
     * Validates inputs contained inside the current step block before progressing
     * @returns {boolean}
     */
    function validateCurrentStep() {
        const activeStepContainer = steps.find(step => parseInt(step.getAttribute('data-step'), 10) === currentStep);
        if (!activeStepContainer) return true;

        // Query fields requiring browser validation hooks
        const interactiveElements = activeStepContainer.querySelectorAll('input[required], select[required], textarea[required]');
        let isStepValid = true;

        for (const element of interactiveElements) {
            if (!element.checkValidity()) {
                element.reportValidity(); // Focuses and triggers native HTML validation tooltips
                isStepValid = false;
                break; // Break loop early to focus on the first invalid field
            }
        }

        return isStepValid;
    }

    // Step Advancement Event Handler
    nextBtn.addEventListener('click', () => {
        if (validateCurrentStep()) {
            if (currentStep < totalSteps) {
                currentStep++;
                renderStepState();
                window.scrollTo({ top: form.offsetTop - 120, behavior: 'smooth' });
            }
        }
    });

    // Step Regression Event Handler
    prevBtn.addEventListener('click', () => {
        if (currentStep > 1) {
            currentStep--;
            renderStepState();
            window.scrollTo({ top: form.offsetTop - 120, behavior: 'smooth' });
        }
    });

    // Final Form Transmission Handler
    form.addEventListener('submit', (e) => {
        // If the backend requires a JSON payload / custom AJAX endpoint, prevent default here
        // e.preventDefault();
        
        // Final structural safety check
        if (!validateCurrentStep()) {
            e.preventDefault();
            return;
        }

        // Script handles native hand-off smoothly down standard POST routes
        submitBtn.disabled = true;
        submitBtn.innerText = "Transmitting Procurement Request...";
    });
}