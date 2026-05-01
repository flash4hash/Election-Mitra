/**
 * @fileoverview Frontend logic for the Election-Mitra application.
 * Manages user interactions, API requests, DOM manipulation, UI animations, and i18n translation.
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Element References
    const generatePlanButton = document.getElementById('generate-btn');
    const voterStatusDropdown = document.getElementById('status');
    const languageDropdown = document.getElementById('language');
    const planResultsContainer = document.getElementById('plan-result');
    const actionButtonsContainer = document.getElementById('action-buttons');
    const printContextContainer = document.getElementById('print-context');
    const printPlanButton = document.getElementById('print-btn');
    const copyPlanButton = document.getElementById('copy-btn');
    const downloadPdfButton = document.getElementById('download-pdf-btn');
    const themeToggleButton = document.getElementById('theme-toggle');

    // Restore saved theme preference on initial page load
    const savedTheme = localStorage.getItem('electionMitraTheme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
        themeToggleButton.innerText = '🌙 Dark Mode';
    }

    // UI Translation Dictionary for Multilingual Support
    const uiTranslations = {
        'English': {
            title: 'Voter Action Plan',
            subtitle: 'Get a personalized checklist for your voting journey.',
            statusLabel: 'Select your status:',
            defaultOption: 'Choose an option...',
            generateBtn: 'Generate My Action Plan',
            copyBtn: '📋 Copy Plan',
            printBtn: '🖨️ Save / Print Plan',
            downloadBtn: '📄 Download PDF',
            loadingText: 'Drafting your official plan...',
            errorSelectStatus: 'Please select a status first.',
            errorConnection: '⚠️ Connection lost or server busy. Please try generating your plan again.',
            rateLimitError: '⏳ Our AI is taking a quick breather to prevent spam. Please wait 60 seconds and try generating your plan again!',
            successCopy: '✅ Copied to Clipboard!',
            statusOptions: ['Just turned 18', 'Moved to a new city', 'Lost my Voter ID', 'Just want to know the election timeline']
        },
        'Hindi': {
            title: 'मतदाता कार्य योजना',
            subtitle: 'अपनी मतदान यात्रा के लिए एक व्यक्तिगत चेकलिस्ट प्राप्त करें।',
            statusLabel: 'अपनी स्थिति चुनें:',
            defaultOption: 'एक विकल्प चुनें...',
            generateBtn: 'मेरी कार्य योजना बनाएं',
            copyBtn: '📋 योजना कॉपी करें',
            printBtn: '🖨️ सहेजें / प्रिंट करें',
            downloadBtn: '📄 PDF डाउनलोड करें',
            loadingText: 'आपकी आधिकारिक योजना तैयार की जा रही है...',
            errorSelectStatus: 'कृपया पहले एक स्थिति चुनें।',
            errorConnection: '⚠️ कनेक्शन टूट गया या सर्वर व्यस्त है। कृपया पुनः प्रयास करें।',
            rateLimitError: '⏳ हमारा AI स्पैम को रोकने के लिए थोड़ा आराम कर रहा है। कृपया 60 सेकंड प्रतीक्षा करें और फिर से प्रयास करें!',
            successCopy: '✅ कॉपी किया गया!',
            statusOptions: ['अभी 18 वर्ष का हुआ हूँ', 'नए शहर में चला गया हूँ', 'मेरा वोटर आईडी खो गया है', 'बस चुनाव की समयसीमा जानना चाहता हूँ']
        },
        'Kannada': {
            title: 'ಮತದಾರರ ಕ್ರಿಯಾ ಯೋಜನೆ',
            subtitle: 'ನಿಮ್ಮ ಮತದಾನದ ಪ್ರಯಾಣಕ್ಕಾಗಿ ವೈಯಕ್ತಿಕಗೊಳಿಸಿದ ಪರಿಶೀಲನಾಪಟ್ಟಿ ಪಡೆಯಿರಿ.',
            statusLabel: 'ನಿಮ್ಮ ಸ್ಥಿತಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ:',
            defaultOption: 'ಒಂದು ಆಯ್ಕೆಯನ್ನು ಆರಿಸಿ...',
            generateBtn: 'ನನ್ನ ಕ್ರಿಯಾ ಯೋಜನೆಯನ್ನು ರಚಿಸಿ',
            copyBtn: '📋 ಯೋಜನೆ ನಕಲಿಸಿ',
            printBtn: '🖨️ ಉಳಿಸಿ / ಮುದ್ರಿಸಿ',
            downloadBtn: '📄 PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
            loadingText: 'ನಿಮ್ಮ ಅಧಿಕೃತ ಯೋಜನೆಯನ್ನು ರಚಿಸಲಾಗುತ್ತಿದೆ...',
            errorSelectStatus: 'ದಯವಿಟ್ಟು ಮೊದಲು ಸ್ಥಿತಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
            errorConnection: '⚠️ ಸಂಪರ್ಕ ಕಡಿತಗೊಂಡಿದೆ ಅಥವಾ ಸರ್ವರ್ ಕಾರ್ಯನಿರತವಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
            rateLimitError: '⏳ ಸ್ಪ್ಯಾಮ್ ತಡೆಗಟ್ಟಲು ನಮ್ಮ AI ಸ್ವಲ್ಪ ವಿರಾಮ ತೆಗೆದುಕೊಳ್ಳುತ್ತಿದೆ. ದಯವಿಟ್ಟು 60 ಸೆಕೆಂಡುಗಳ ಕಾಲ ಕಾಯಿರಿ ಮತ್ತು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ!',
            successCopy: '✅ ನಕಲಿಸಲಾಗಿದೆ!',
            statusOptions: ['ಈಗಷ್ಟೇ 18 ವರ್ಷ ತುಂಬಿದೆ', 'ಹೊಸ ನಗರಕ್ಕೆ ಸ್ಥಳಾಂತರಗೊಂಡಿದ್ದೇನೆ', 'ನನ್ನ ವೋಟರ್ ಐಡಿ ಕಳೆದುಹೋಗಿದೆ', 'ಚುನಾವಣಾ ಟೈಮ್‌ಲೈನ್ ತಿಳಿಯಲು ಬಯಸುತ್ತೇನೆ']
        },
        'Tamil': {
            title: 'வாக்காளர் செயல் திட்டம்',
            subtitle: 'உங்கள் வாக்கு பயணத்திற்கான தனிப்பயனாக்கப்பட்ட சரிபார்ப்புப் பட்டியலைப் பெறுங்கள்.',
            statusLabel: 'உங்கள் நிலையைத் தேர்ந்தெடுக்கவும்:',
            defaultOption: 'ஒரு விருப்பத்தைத் தேர்ந்தெடுக்கவும்...',
            generateBtn: 'என் செயல் திட்டத்தை உருவாக்கு',
            copyBtn: '📋 திட்டத்தை நகலெடு',
            printBtn: '🖨️ சேமி / அச்சிடு',
            downloadBtn: '📄 PDF பதிவிறக்கவும்',
            loadingText: 'உங்கள் அதிகாரப்பூர்வ திட்டம் உருவாக்கப்படுகிறது...',
            errorSelectStatus: 'முதலில் ஒரு நிலையைத் தேர்ந்தெடுக்கவும்.',
            errorConnection: '⚠️ இணைப்பு துண்டிக்கப்பட்டது அல்லது சேவையகம் பிஸியாக உள்ளது. மீண்டும் முயற்சிக்கவும்.',
            rateLimitError: '⏳ ஸ்பேமைத் தடுக்க எங்கள் AI சிறிது ஓய்வு எடுக்கிறது. தயவுசெய்து 60 விநாடிகள் காத்திருந்து மீண்டும் முயற்சிக்கவும்!',
            successCopy: '✅ நகலெடுக்கப்பட்டது!',
            statusOptions: ['இப்போதுதான் 18 வயது நிரம்பியது', 'புதிய நகரத்திற்கு குடிபெயர்ந்துள்ளேன்', 'எனது வாக்காளர் அடையாள அட்டை தொலைந்துவிட்டது', 'தேர்தல் காலவரிசையை மட்டும் தெரிந்துகொள்ள விரும்புகிறேன்']
        },
        'Telugu': {
            title: 'ఓటరు కార్యాచరణ ప్రణాళిక',
            subtitle: 'మీ ఓటింగ్ ప్రయాణం కోసం వ్యక్తిగతీకరించిన చెక్‌లిస్ట్‌ను పొందండి.',
            statusLabel: 'మీ స్థితిని ఎంచుకోండి:',
            defaultOption: 'ఒక ఎంపికను ఎంచుకోండి...',
            generateBtn: 'నా కార్యాచరణ ప్రణాళికను రూపొందించు',
            copyBtn: '📋 ప్రణాళికను కాపీ చేయండి',
            printBtn: '🖨️ సేవ్ చేయండి / ప్రింట్ చేయండి',
            downloadBtn: '📄 PDF డౌన్‌లోడ్ చేయండి',
            loadingText: 'మీ అధికారిక ప్రణాళిక రూపొందించబడుతోంది...',
            errorSelectStatus: 'దయచేసి ముందుగా ఒక స్థితిని ఎంచుకోండి.',
            errorConnection: '⚠️ కనెక్షన్ పోయింది లేదా సర్వర్ బిజీగా ఉంది. దయచేసి మళ్లీ ప్రయత్నించండి.',
            rateLimitError: '⏳ స్పామ్‌ను నిరోధించడానికి మా AI కాస్త విశ్రాంతి తీసుకుంటోంది. దయచేసి 60 సెకన్ల పాటు వేచి ఉండి, మళ్లీ ప్రయత్నించండి!',
            successCopy: '✅ కాపీ చేయబడింది!',
            statusOptions: ['ఇప్పుడే 18 ఏళ్లు నిండాయి', 'కొత్త నగరానికి మారాను', 'నా ఓటరు ID పోయింది', 'కేవలం ఎన్నికల టైమ్‌లైన్ తెలుసుకోవాలనుకుంటున్నాను']
        },
        'Bengali': {
            title: 'ভোটার কর্ম পরিকল্পনা',
            subtitle: 'আপনার ভোটদান যাত্রার জন্য একটি ব্যক্তিগতকৃত চেকলিস্ট পান।',
            statusLabel: 'আপনার স্থিতি নির্বাচন করুন:',
            defaultOption: 'একটি বিকল্প চয়ন করুন...',
            generateBtn: 'আমার কর্ম পরিকল্পনা তৈরি করুন',
            copyBtn: '📋 পরিকল্পনা কপি করুন',
            printBtn: '🖨️ সংরক্ষণ করুন / প্রিন্ট করুন',
            downloadBtn: '📄 PDF ডাউনলোড করুন',
            loadingText: 'আপনার অফিসিয়াল পরিকল্পনা তৈরি করা হচ্ছে...',
            errorSelectStatus: 'অনুগ্রহ করে প্রথমে একটি স্থিতি নির্বাচন করুন।',
            errorConnection: '⚠️ সংযোগ বিচ্ছিন্ন বা সার্ভার ব্যস্ত। অনুগ্রহ করে আবার চেষ্টা করুন।',
            rateLimitError: '⏳ স্প্যাম প্রতিরোধ করতে আমাদের AI একটু বিশ্রাম নিচ্ছে। অনুগ্রহ করে ৬০ সেকেন্ড অপেক্ষা করুন এবং আবার চেষ্টা করুন!',
            successCopy: '✅ কপি করা হয়েছে!',
            statusOptions: ['মাত্র 18 বছর পূর্ণ হয়েছে', 'নতুন শহরে চলে এসেছি', 'আমার ভোটার আইডি হারিয়ে গেছে', 'শুধু নির্বাচনের সময়সূচী জানতে চাই']
        }
    };

    /**
     * Populates the hidden print-context div with document metadata (title and user profile)
     * so it appears as a professional header when the plan is printed or saved as PDF.
     * 
     * @function populatePrintContext
     * @param {string} selectedStatusLabel - The human-readable label of the selected voter status.
     * @returns {void}
     */
    const populatePrintContext = (selectedStatusLabel) => {
        const generatedDate = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
        printContextContainer.innerHTML = `
            <h2>Official Voter Action Plan</h2>
            <p><strong>Profile:</strong> ${selectedStatusLabel}</p>
            <p><strong>Generated on:</strong> ${generatedDate} | Powered by ElectionMitra &amp; Google Gemini</p>
        `;
    };

    /**
     * Generates and downloads a clean, branded PDF of the action plan using html2pdf.js.
     * Clones only the print-context metadata and the plan results, excluding all UI controls.
     *
     * @async
     * @function handleDownloadPdfAction
     * @returns {Promise<void>}
     */
    const handleDownloadPdfAction = async () => {
        const originalButtonText = downloadPdfButton.innerText;
        downloadPdfButton.innerText = '⏳ Generating PDF...';
        downloadPdfButton.disabled = true;

        /**
         * Strips all Unicode emoji and pictographic symbols from a string.
         * Uses the Unicode 'Emoji' and 'Extended_Pictographic' property classes.
         * 
         * @param {string} text - Raw input string potentially containing emojis.
         * @returns {string} Sanitized string with emojis removed.
         */
        const stripEmojis = (text) => text
            .replace(/\p{Emoji}/gu, '')
            .replace(/\p{Extended_Pictographic}/gu, '')
            .trim();

        // Build a clean, isolated container with only the content needed for the PDF
        const pdfContainer = document.createElement('div');
        pdfContainer.style.cssText = 'font-family: Inter, sans-serif; padding: 24px; color: #000; background: #fff; width: 750px;';

        // Clone the print-context header and the plan results into the PDF container
        const contextClone = printContextContainer.cloneNode(true);
        contextClone.style.display = 'block';
        contextClone.style.borderBottom = '2px solid #ccc';
        contextClone.style.paddingBottom = '12px';
        contextClone.style.marginBottom = '20px';
        pdfContainer.appendChild(contextClone);

        const planClone = planResultsContainer.cloneNode(true);
        pdfContainer.appendChild(planClone);

        // Suppress emoji icons and sanitize all text nodes in the PDF container
        pdfContainer.querySelectorAll('.brand-icon').forEach(el => el.style.display = 'none');
        pdfContainer.querySelectorAll('h2, p, strong').forEach(el => {
            if (el.childElementCount === 0) {
                el.textContent = stripEmojis(el.textContent);
            }
        });

        const pdfOptions = {
            margin: 1,
            filename: 'Voter_Action_Plan.pdf',
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
        };

        try {
            await html2pdf().set(pdfOptions).from(pdfContainer).save();
        } catch (pdfError) {
            console.error('Failed to generate PDF:', pdfError);
        } finally {
            downloadPdfButton.innerText = originalButtonText;
            downloadPdfButton.disabled = false;
        }
    };

    /**
     * Translates the static UI elements based on the selected language.
     * 
     * @function translateUI
     * @returns {void}
     */
    const translateUI = () => {
        const lang = languageDropdown.value;
        const trans = uiTranslations[lang] || uiTranslations['English'];

        document.querySelector('.card-header h1').innerText = trans.title;
        document.querySelector('.card-header p').innerText = trans.subtitle;
        document.querySelector('label[for="status"]').innerText = trans.statusLabel;
        
        voterStatusDropdown.options[0].innerText = trans.defaultOption;
        if (trans.statusOptions) {
            for (let i = 1; i < voterStatusDropdown.options.length; i++) {
                voterStatusDropdown.options[i].innerText = trans.statusOptions[i - 1];
            }
        }
        
        generatePlanButton.innerText = trans.generateBtn;
        copyPlanButton.innerText = trans.copyBtn;
        printPlanButton.innerText = trans.printBtn;
        downloadPdfButton.innerText = trans.downloadBtn;

        // Instantly translate the loading text if the user switches languages while waiting
        const loadingEl = planResultsContainer.querySelector('.loading-text');
        if (loadingEl) {
            loadingEl.innerText = trans.loadingText;
        }
        
        // Instantly translate validation errors
        const errorEl = planResultsContainer.querySelector('.error-text');
        if (errorEl) {
            errorEl.innerText = trans.errorSelectStatus;
        }

        // Instantly translate connection/rate limit errors
        const rateLimitEl = planResultsContainer.querySelector('.rate-limit-error');
        if (rateLimitEl) {
            rateLimitEl.innerText = trans.rateLimitError;
        }

        const connectionErrorEl = planResultsContainer.querySelector('.connection-error');
        if (connectionErrorEl) {
            connectionErrorEl.innerText = trans.errorConnection;
        }
    };

    /**
     * Handles the language change event. Updates the UI static text
     * and automatically re-generates the plan if one is already being displayed.
     * 
     * @function handleLanguageChange
     * @returns {void}
     */
    const handleLanguageChange = () => {
        translateUI();
        
        // If a plan is already visible and a status is selected, auto-refresh the plan in the new language
        if (actionButtonsContainer.style.display === 'flex' && voterStatusDropdown.value) {
            fetchAndRenderActionPlan();
        }
    };

    /**
     * Toggles the application theme between dark and light mode,
     * updating the button label and persisting the preference to localStorage.
     * 
     * @function handleThemeToggle
     * @returns {void}
     */
    const handleThemeToggle = () => {
        const isLightMode = document.body.classList.toggle('light-theme');
        themeToggleButton.innerText = isLightMode ? '🌙 Dark Mode' : '☀️ Light Mode';
        localStorage.setItem('electionMitraTheme', isLightMode ? 'light' : 'dark');
    };

    /**
     * Triggers the browser's native print dialog to allow the user to save or print their action plan.
     * 
     * @function handlePrintAction
     * @returns {void}
     */
    const handlePrintAction = () => {
        window.print();
    };

    /**
     * Copies the generated plain text checklist to the user's clipboard and provides visual feedback via Toast.
     * 
     * @async
     * @function handleCopyAction
     * @returns {Promise<void>}
     */
    const handleCopyAction = async () => {
        const lang = languageDropdown.value;
        const trans = uiTranslations[lang] || uiTranslations['English'];

        try {
            const plainTextPlan = planResultsContainer.innerText;
            await navigator.clipboard.writeText(plainTextPlan);
            showToast(trans.successCopy);
        } catch (clipboardError) {
            console.error('Failed to copy text to clipboard:', clipboardError);
        }
    };

    /**
     * Shows a lightweight toast notification.
     * 
     * @function showToast
     * @param {string} message - Message to display in the toast.
     * @returns {void}
     */
    const showToast = (message) => {
        const toast = document.getElementById('toast');
        toast.innerText = message;
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    };

    /**
     * Sanitizes raw HTML received from the generative API by removing line breaks, 
     * <br> tags, and repairing improperly spaced <strong> tags to ensure clean inline rendering.
     * 
     * @function sanitizeGeneratedHTML
     * @param {string} rawHTML - The raw HTML string returned by the API.
     * @returns {string} The cleaned and securely formatted HTML string ready for DOM injection.
     */
    const sanitizeGeneratedHTML = (rawHTML) => {
        let sanitizedHTML = rawHTML
            .replace(/[\r\n]+/g, ' ')
            .replace(/<br\s*\/?>/gi, ' ')
            .replace(/\s{2,}/g, ' ');
        
        sanitizedHTML = sanitizedHTML.replace(/([a-zA-Z0-9])(<strong>)/gi, '$1 $2');
        sanitizedHTML = sanitizedHTML.replace(/(<\/strong>)([a-zA-Z0-9])/gi, '$1 $2');
        
        return sanitizedHTML;
    };

    /**
     * Applies a cascading slide-up animation delay to each list item.
     * 
     * @function applyAnimationDelays
     * @param {NodeListOf<HTMLLIElement>} listItems - The rendered <li> elements.
     * @returns {void}
     */
    const applyAnimationDelays = (listItems) => {
        listItems.forEach((listItem, index) => {
            listItem.style.animationDelay = `${index * 0.2}s`;
        });
    };

    /**
     * Handles the entire flow of fetching a customized action plan from the backend API,
     * managing loading states, handling errors, and updating the DOM upon success.
     * 
     * @async
     * @function fetchAndRenderActionPlan
     * @returns {Promise<void>} Resolves when the entire fetch and render cycle is complete.
     */
    const fetchAndRenderActionPlan = async () => {
        const selectedStatusValue = voterStatusDropdown.value;
        const selectedLanguage = languageDropdown.value;
        const trans = uiTranslations[selectedLanguage] || uiTranslations['English'];

        if (!selectedStatusValue) {
            planResultsContainer.innerHTML = `<p class="error-text">${trans.errorSelectStatus}</p>`;
            return;
        }

        const selectedStatusText = voterStatusDropdown.options[voterStatusDropdown.selectedIndex].text;
        const cacheKey = `plan_v2_${selectedStatusValue}_${selectedLanguage}`;

        // Check if plan exists in cache to save API compute
        const cachedPlanHTML = localStorage.getItem(cacheKey);
        if (cachedPlanHTML) {
            console.log('Loaded from cache');
            populatePrintContext(selectedStatusText);
            planResultsContainer.innerHTML = cachedPlanHTML;
            
            const injectedListItems = planResultsContainer.querySelectorAll('li');
            applyAnimationDelays(injectedListItems);
            
            actionButtonsContainer.style.display = 'flex';
            return;
        }

        // Toggle Loading UI State
        generatePlanButton.disabled = true;
        actionButtonsContainer.style.display = 'none';
        planResultsContainer.innerHTML = `<p class="loading-text">${trans.loadingText}</p>`;

        try {
            const apiResponse = await fetch('/api/generate-plan', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status: selectedStatusText, language: selectedLanguage })
            });

            if (apiResponse.status === 429) {
                throw new Error('RATE_LIMIT_EXCEEDED');
            }

            if (!apiResponse.ok) {
                throw new Error(`HTTP error! Status code: ${apiResponse.status}`);
            }

            const responseData = await apiResponse.json();
            
            if (responseData.error) {
                throw new Error(responseData.error);
            }

            const cleanedHTML = sanitizeGeneratedHTML(responseData.plan);
            
            // Save generated HTML to localStorage for future requests
            localStorage.setItem(cacheKey, cleanedHTML);
            populatePrintContext(selectedStatusText);
            planResultsContainer.innerHTML = cleanedHTML;
            
            const injectedListItems = planResultsContainer.querySelectorAll('li');
            applyAnimationDelays(injectedListItems);

            actionButtonsContainer.style.display = 'flex';

        } catch (fetchError) {
            console.error('Network or server error encountered while fetching the action plan:', fetchError);
            if (fetchError.message === 'RATE_LIMIT_EXCEEDED') {
                planResultsContainer.innerHTML = `<p class="rate-limit-error" style="color: #ef4444; font-weight: bold;">${trans.rateLimitError}</p>`;
            } else {
                planResultsContainer.innerHTML = `<p class="connection-error" style="color: #ef4444; font-weight: bold;">${trans.errorConnection}</p>`;
            }
        } finally {
            generatePlanButton.disabled = false;
        }
    };

    // Event Listener Registrations
    themeToggleButton.addEventListener('click', handleThemeToggle);
    languageDropdown.addEventListener('change', handleLanguageChange);
    printPlanButton.addEventListener('click', handlePrintAction);
    downloadPdfButton.addEventListener('click', handleDownloadPdfAction);
    copyPlanButton.addEventListener('click', handleCopyAction);
    generatePlanButton.addEventListener('click', fetchAndRenderActionPlan);

    // Keyboard Support: Pressing Enter on status dropdown triggers generation
    voterStatusDropdown.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            fetchAndRenderActionPlan();
        }
    });
});
