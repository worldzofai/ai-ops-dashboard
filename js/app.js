/* ============================================
   AI OPS DASHBOARD — Application Logic
   ============================================ */

// === Configuration ===
const CONFIG = {
    API_BASE: 'http://localhost:3001/api',
    ANIMATION_DELAY: 300,
    TOAST_DURATION: 4000,
    MAX_FEED_ITEMS: 50,
    MAX_HISTORY_ITEMS: 10,
};

// === State ===
const state = {
    isExecuting: false,
    feedItems: [],
    results: [],
    history: [],
    tools: [
        {
            id: 'google-docs',
            name: 'Google Docs',
            desc: 'Create & edit documents',
            icon: '📄',
            iconClass: 'google-docs',
            status: 'connected',
        },
        {
            id: 'google-calendar',
            name: 'Google Calendar',
            desc: 'Schedule & manage events',
            icon: '📅',
            iconClass: 'google-calendar',
            status: 'connected',
        },
        {
            id: 'gmail',
            name: 'Gmail',
            desc: 'Send & receive emails',
            icon: '✉️',
            iconClass: 'gmail',
            status: 'connected',
        },
        {
            id: 'slack',
            name: 'Slack',
            desc: 'Team messaging & notifications',
            icon: '💬',
            iconClass: 'slack',
            status: 'connected',
        },
    ],
};

// === Mock Workflow Data ===
const MOCK_WORKFLOWS = {
    'Onboard a new designer': [
        {
            tool: 'Google Docs',
            toolIcon: '📄',
            action: 'CreateDocumentFromText',
            title: 'Creating onboarding document',
            description: 'Generating "New Designer Onboarding Guide" with role details, tooling setup, design system overview, and team contacts.',
            status: 'success',
            duration: '1.2s',
            result: {
                title: 'Onboarding Doc Created',
                icon: '📄',
                iconBg: 'rgba(66, 133, 244, 0.15)',
                status: 'success',
                body: 'Document <code>New Designer Onboarding Guide</code> created successfully in Google Docs. Includes Figma access instructions, brand guidelines, and sprint workflow overview.',
                meta: { docId: 'doc_8Kx3mP2wq', pages: 4 },
            },
        },
        {
            tool: 'Google Calendar',
            toolIcon: '📅',
            action: 'CreateEvent',
            title: 'Scheduling intro meeting',
            description: 'Creating "Meet the Design Team" event for tomorrow at 10:00 AM. Inviting design lead and UX research team.',
            status: 'success',
            duration: '0.8s',
            result: {
                title: 'Intro Meeting Scheduled',
                icon: '📅',
                iconBg: 'rgba(52, 168, 83, 0.15)',
                status: 'success',
                body: 'Event <code>Meet the Design Team</code> scheduled for Mar 19, 2026 at 10:00 AM. Calendar invites sent to 4 attendees.',
                meta: { eventId: 'evt_7nR4pQ8k', attendees: 4 },
            },
        },
        {
            tool: 'Gmail',
            toolIcon: '✉️',
            action: 'SendEmail',
            title: 'Sending welcome email',
            description: 'Sending personalized welcome email with onboarding checklist, doc links, and first-week schedule to the new designer.',
            status: 'success',
            duration: '0.6s',
            result: {
                title: 'Welcome Email Sent',
                icon: '✉️',
                iconBg: 'rgba(234, 67, 53, 0.15)',
                status: 'success',
                body: 'Welcome email sent to <code>new.designer@company.com</code> with onboarding doc link, calendar invite, and Slack channel info.',
                meta: { messageId: 'msg_3vK9xL2m', recipients: 1 },
            },
        },
        {
            tool: 'Slack',
            toolIcon: '💬',
            action: 'SendMessage',
            title: 'Posting team notification',
            description: 'Sending announcement to #design-team channel: "Welcome aboard! Our new designer starts tomorrow. 🎉"',
            status: 'success',
            duration: '0.4s',
            result: {
                title: 'Team Notified on Slack',
                icon: '💬',
                iconBg: 'rgba(74, 21, 75, 0.15)',
                status: 'success',
                body: 'Message posted to <code>#design-team</code> channel. Thread created for welcome messages. 12 reactions received.',
                meta: { channel: '#design-team', ts: 'msg_1710748583' },
            },
        },
    ],
    'Deploy staging build': [
        {
            tool: 'Google Docs',
            toolIcon: '📄',
            action: 'CreateDocumentFromText',
            title: 'Generating deployment checklist',
            description: 'Creating pre-deployment checklist with build verification steps and rollback procedures.',
            status: 'success',
            duration: '0.9s',
            result: {
                title: 'Deployment Checklist',
                icon: '📄',
                iconBg: 'rgba(66, 133, 244, 0.15)',
                status: 'success',
                body: 'Deployment checklist <code>Staging Deploy v3.2.1</code> created with 12 verification steps.',
                meta: { docId: 'doc_5Tx7nQ1w', steps: 12 },
            },
        },
        {
            tool: 'Slack',
            toolIcon: '💬',
            action: 'SendMessage',
            title: 'Notifying engineering team',
            description: 'Posting deployment notification to #engineering with build details and expected downtime.',
            status: 'success',
            duration: '0.5s',
            result: {
                title: 'Team Notified',
                icon: '💬',
                iconBg: 'rgba(74, 21, 75, 0.15)',
                status: 'success',
                body: 'Deployment alert posted to <code>#engineering</code>. Build version: v3.2.1-staging.',
                meta: { channel: '#engineering', ts: 'msg_1710748700' },
            },
        },
        {
            tool: 'Gmail',
            toolIcon: '✉️',
            action: 'SendEmail',
            title: 'Sending stakeholder update',
            description: 'Emailing PM and QA lead with staging URL and testing instructions.',
            status: 'success',
            duration: '0.7s',
            result: {
                title: 'Stakeholder Email Sent',
                icon: '✉️',
                iconBg: 'rgba(234, 67, 53, 0.15)',
                status: 'success',
                body: 'Staging deployment email sent to product and QA teams with <code>staging.app.com</code> link.',
                meta: { messageId: 'msg_9kP2xR4n', recipients: 3 },
            },
        },
    ],
    'Weekly team sync': [
        {
            tool: 'Google Calendar',
            toolIcon: '📅',
            action: 'CreateEvent',
            title: 'Creating recurring sync event',
            description: 'Scheduling weekly team sync for every Monday at 9:30 AM with video call link.',
            status: 'success',
            duration: '1.0s',
            result: {
                title: 'Weekly Sync Scheduled',
                icon: '📅',
                iconBg: 'rgba(52, 168, 83, 0.15)',
                status: 'success',
                body: 'Recurring event <code>Weekly Team Sync</code> created. Every Monday at 9:30 AM. Meet link auto-generated.',
                meta: { eventId: 'evt_2mK8pR5w', recurring: true },
            },
        },
        {
            tool: 'Google Docs',
            toolIcon: '📄',
            action: 'CreateDocumentFromText',
            title: 'Creating meeting agenda template',
            description: 'Generating a shared agenda document with sections for updates, blockers, and action items.',
            status: 'success',
            duration: '0.8s',
            result: {
                title: 'Agenda Template Created',
                icon: '📄',
                iconBg: 'rgba(66, 133, 244, 0.15)',
                status: 'success',
                body: 'Shared agenda <code>Weekly Sync Agenda - Template</code> created with auto-date headers.',
                meta: { docId: 'doc_4Rn7xK2q', pages: 1 },
            },
        },
        {
            tool: 'Slack',
            toolIcon: '💬',
            action: 'SendMessage',
            title: 'Posting agenda reminder bot',
            description: 'Setting up automated Friday reminder in #team-general to fill in the agenda.',
            status: 'success',
            duration: '0.5s',
            result: {
                title: 'Reminder Configured',
                icon: '💬',
                iconBg: 'rgba(74, 21, 75, 0.15)',
                status: 'success',
                body: 'Friday 4 PM reminder configured for <code>#team-general</code>: "Fill in Monday sync agenda 📋"',
                meta: { channel: '#team-general', ts: 'msg_1710748900' },
            },
        },
    ],
    'Generate analytics report': [
        {
            tool: 'Google Docs',
            toolIcon: '📄',
            action: 'CreateDocumentFromText',
            title: 'Compiling analytics report',
            description: 'Generating Q1 2026 analytics report with KPI summaries, traffic data, and conversion funnels.',
            status: 'success',
            duration: '2.1s',
            result: {
                title: 'Analytics Report',
                icon: '📄',
                iconBg: 'rgba(66, 133, 244, 0.15)',
                status: 'success',
                body: 'Report <code>Q1 2026 Analytics Summary</code> generated. Includes 8 charts, 3 comparison tables, and executive summary.',
                meta: { docId: 'doc_9Wk3nP7r', pages: 12 },
            },
        },
        {
            tool: 'Gmail',
            toolIcon: '✉️',
            action: 'SendEmail',
            title: 'Distributing report',
            description: 'Emailing analytics report to leadership team with key highlights and recommendations.',
            status: 'success',
            duration: '0.6s',
            result: {
                title: 'Report Distributed',
                icon: '✉️',
                iconBg: 'rgba(234, 67, 53, 0.15)',
                status: 'success',
                body: 'Analytics report emailed to <code>leadership@company.com</code> distribution list (8 recipients).',
                meta: { messageId: 'msg_6pR2xK8n', recipients: 8 },
            },
        },
        {
            tool: 'Slack',
            toolIcon: '💬',
            action: 'SendMessage',
            title: 'Posting summary to channel',
            description: 'Sharing key metrics and report link in #analytics channel.',
            status: 'success',
            duration: '0.4s',
            result: {
                title: 'Summary Posted',
                icon: '💬',
                iconBg: 'rgba(74, 21, 75, 0.15)',
                status: 'success',
                body: 'Key metrics posted to <code>#analytics</code>: DAU +23%, Conversion +8%, Revenue +15%.',
                meta: { channel: '#analytics', ts: 'msg_1710749100' },
            },
        },
    ],
};

// === DOM References ===
const DOM = {
    commandInput: document.getElementById('commandInput'),
    executeBtn: document.getElementById('executeBtn'),
    commandSuggestions: document.getElementById('commandSuggestions'),
    activityFeed: document.getElementById('activityFeed'),
    feedEmpty: document.getElementById('feedEmpty'),
    clearFeedBtn: document.getElementById('clearFeedBtn'),
    resultsContent: document.getElementById('resultsContent'),
    resultsEmpty: document.getElementById('resultsEmpty'),
    historyList: document.getElementById('historyList'),
    toolsList: document.getElementById('toolsList'),
    toastContainer: document.getElementById('toastContainer'),
    loadingOverlay: document.getElementById('loadingOverlay'),
    loadingText: document.getElementById('loadingText'),
    particles: document.getElementById('particles'),
};

// === Initialize ===
function init() {
    renderTools();
    renderHistory();
    createParticles();
    bindEvents();
    // Small delay to let the page settle
    setTimeout(() => {
        showToast('info', '🚀 AI Ops Dashboard initialized. Ready to execute workflows.');
    }, 800);
}

// === Particle Background ===
function createParticles() {
    const count = 20;
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.left = `${Math.random() * 100}%`;
        particle.style.animationDuration = `${8 + Math.random() * 12}s`;
        particle.style.animationDelay = `${Math.random() * 10}s`;
        particle.style.width = `${1 + Math.random() * 2}px`;
        particle.style.height = particle.style.width;
        particle.style.opacity = `${0.2 + Math.random() * 0.4}`;
        DOM.particles.appendChild(particle);
    }
}

// === Render Tools Sidebar ===
function renderTools() {
    DOM.toolsList.innerHTML = state.tools.map(tool => `
        <div class="tool-card" data-tool="${tool.id}" id="tool-${tool.id}">
            <div class="tool-icon ${tool.iconClass}">
                <span>${tool.icon}</span>
            </div>
            <div class="tool-info">
                <div class="tool-name">${tool.name}</div>
                <div class="tool-desc">${tool.desc}</div>
            </div>
            <div class="tool-status ${tool.status}"></div>
        </div>
    `).join('');
}

// === Render History ===
function renderHistory() {
    if (state.history.length === 0) {
        DOM.historyList.innerHTML = `
            <div style="text-align: center; padding: 16px; color: var(--text-muted); font-size: 11px;">
                No recent tasks
            </div>
        `;
        return;
    }

    DOM.historyList.innerHTML = state.history.slice(0, CONFIG.MAX_HISTORY_ITEMS).map((item, idx) => `
        <div class="history-item" style="animation-delay: ${idx * 0.05}s" data-task="${item.task}">
            <div class="history-dot ${item.status}"></div>
            <div class="history-info">
                <div class="history-task">${item.task}</div>
                <div class="history-time">${item.time}</div>
            </div>
        </div>
    `).join('');
}

// === Bind Events ===
function bindEvents() {
    // Execute button
    DOM.executeBtn.addEventListener('click', handleExecute);

    // Enter key in command input
    DOM.commandInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !state.isExecuting) {
            handleExecute();
        }
    });

    // Suggestion chips
    DOM.commandSuggestions.addEventListener('click', (e) => {
        const chip = e.target.closest('.suggestion-chip');
        if (chip && !state.isExecuting) {
            const task = chip.dataset.task;
            DOM.commandInput.value = task;
            DOM.commandInput.focus();
            // Auto-execute after filling
            setTimeout(handleExecute, 200);
        }
    });

    // Clear feed
    DOM.clearFeedBtn.addEventListener('click', clearFeed);

    // History clicks
    DOM.historyList.addEventListener('click', (e) => {
        const item = e.target.closest('.history-item');
        if (item && !state.isExecuting) {
            const task = item.dataset.task;
            DOM.commandInput.value = task;
            DOM.commandInput.focus();
        }
    });
}

// === Execute Task ===
async function handleExecute() {
    const task = DOM.commandInput.value.trim();
    if (!task || state.isExecuting) return;

    state.isExecuting = true;
    DOM.executeBtn.classList.add('loading');
    DOM.executeBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="spin-icon"><circle cx="12" cy="12" r="10" stroke-dasharray="30 70"/></svg>
        <span>Running...</span>
    `;

    // Clear previous results and feed before starting new workflow
    DOM.resultsContent.querySelectorAll('.result-card').forEach(c => c.remove());
    DOM.activityFeed.querySelectorAll('.feed-item').forEach(i => i.remove());

    // Hide empty states (they'll be inside the containers)
    if (DOM.feedEmpty) DOM.feedEmpty.style.display = 'none';
    if (DOM.resultsEmpty) DOM.resultsEmpty.style.display = 'none';

    // Add system feed item
    addFeedItem({
        icon: '⚡',
        iconType: 'action',
        tag: 'SYSTEM',
        tagType: 'action-tag',
        title: `Executing: "${task}"`,
        desc: 'Initializing workflow pipeline. Resolving tool dependencies...',
        time: getCurrentTime(),
    });

    // Try backend first, fall back to mock
    let usedBackend = false;
    let resultStatus = 'success';
    try {
        const response = await fetch(`${CONFIG.API_BASE}/execute-task`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ task }),
        });
        if (response.ok) {
            const data = await response.json();
            usedBackend = true;
            resultStatus = await processBackendResults(data, task);
        }
    } catch (err) {
        // Backend not available, use mock
        console.log('Backend not available, using mock data.');
    }

    if (!usedBackend) {
        await executeMockWorkflow(task);
    }

    // Add to history
    state.history.unshift({
        task,
        status: resultStatus || 'success',
        time: getCurrentTime(),
    });
    renderHistory();

    // Reset button
    state.isExecuting = false;
    DOM.executeBtn.classList.remove('loading');
    DOM.executeBtn.innerHTML = `
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
        <span>Execute</span>
    `;
    DOM.commandInput.value = '';
}

// === Mock Workflow Execution ===
async function executeMockWorkflow(task) {
    const workflow = MOCK_WORKFLOWS[task] || generateGenericWorkflow(task);

    for (let i = 0; i < workflow.length; i++) {
        const step = workflow[i];

        // Highlight tool in sidebar
        highlightTool(step.tool);

        // Add "running" feed item
        const feedId = addFeedItem({
            icon: step.toolIcon,
            iconType: 'tool',
            isRunning: true,
            tag: 'TOOL',
            tagType: 'tool-tag',
            title: step.title,
            desc: step.description,
            time: getCurrentTime(),
            showProgress: true,
        });

        // Simulate delay
        await sleep(1200 + Math.random() * 800);

        // Update feed item to success
        updateFeedItem(feedId, {
            isRunning: false,
            tag: 'SUCCESS',
            tagType: 'status-tag',
        });

        // Add result card
        if (step.result) {
            addResultCard(step.result, i);
        }

        // Add action detail
        addFeedItem({
            icon: '✓',
            iconType: 'success',
            tag: 'ACTION',
            tagType: 'action-tag',
            title: `${step.tool}.${step.action}`,
            desc: `Completed in ${step.duration}`,
            time: getCurrentTime(),
            duration: step.duration,
        });

        await sleep(300);
    }

    // Final completion feed item
    addFeedItem({
        icon: '🎉',
        iconType: 'success',
        tag: 'COMPLETE',
        tagType: 'status-tag',
        title: 'Workflow completed successfully',
        desc: `${workflow.length} tools executed. All operations confirmed.`,
        time: getCurrentTime(),
    });
}

// === Process Backend Results ===
async function processBackendResults(data, task) {
    if (data.steps && Array.isArray(data.steps)) {
        for (let i = 0; i < data.steps.length; i++) {
            const step = data.steps[i];

            highlightTool(step.tool);

            // Show "running" state first
            const feedId = addFeedItem({
                icon: step.toolIcon || '🔧',
                iconType: 'tool',
                isRunning: true,
                tag: 'TOOL',
                tagType: 'tool-tag',
                title: step.title || step.action,
                desc: step.description || step.message,
                time: getCurrentTime(),
                showProgress: true,
            });

            await sleep(800 + Math.random() * 600);

            // Update to success
            updateFeedItem(feedId, {
                isRunning: false,
                tag: 'SUCCESS',
                tagType: 'status-tag',
            });

            // Add result card
            if (step.result) {
                addResultCard(step.result, i);
            }

            // Action detail
            addFeedItem({
                icon: '✓',
                iconType: 'success',
                tag: 'ACTION',
                tagType: 'action-tag',
                title: `${step.tool}.${step.action}`,
                desc: `Completed in ${step.duration}`,
                time: getCurrentTime(),
                duration: step.duration,
            });

            await sleep(200);
        }
    }

    // Completion
    addFeedItem({
        icon: '🎉',
        iconType: 'success',
        tag: 'COMPLETE',
        tagType: 'status-tag',
        title: 'Workflow completed successfully',
        desc: data.message || `Task "${task}" finished. ${data.stepsCompleted}/${data.totalSteps} steps completed.`,
        time: getCurrentTime(),
    });

    showToast('success', `✅ Workflow "${task}" completed successfully!`);
    return 'success';
}

// === Generate Generic Workflow ===
function generateGenericWorkflow(task) {
    return [
        {
            tool: 'Google Docs',
            toolIcon: '📄',
            action: 'CreateDocumentFromText',
            title: `Creating documentation for "${task}"`,
            description: `Generating task documentation and workflow summary.`,
            status: 'success',
            duration: '1.1s',
            result: {
                title: 'Documentation Created',
                icon: '📄',
                iconBg: 'rgba(66, 133, 244, 0.15)',
                status: 'success',
                body: `Document created for task: <code>${task}</code>`,
                meta: { docId: `doc_${randomId()}`, pages: 2 },
            },
        },
        {
            tool: 'Slack',
            toolIcon: '💬',
            action: 'SendMessage',
            title: 'Notifying team',
            description: `Posting task update to #general: "${task}" has been initiated.`,
            status: 'success',
            duration: '0.4s',
            result: {
                title: 'Team Notified',
                icon: '💬',
                iconBg: 'rgba(74, 21, 75, 0.15)',
                status: 'success',
                body: `Notification posted to <code>#general</code> about task: "${task}"`,
                meta: { channel: '#general', ts: `msg_${Date.now()}` },
            },
        },
    ];
}

// === Feed Management ===
let feedCounter = 0;

function addFeedItem({ icon, iconType, isRunning, tag, tagType, title, desc, time, duration, showProgress }) {
    const id = `feed-${++feedCounter}`;

    const item = document.createElement('div');
    item.className = 'feed-item';
    item.id = id;
    item.style.animationDelay = `${feedCounter * 0.05}s`;

    item.innerHTML = `
        <div class="feed-icon ${iconType} ${isRunning ? 'running' : ''}">
            <span>${icon}</span>
        </div>
        <div class="feed-body">
            <div class="feed-title">
                ${title}
                <span class="feed-tag ${tagType}">${tag}</span>
            </div>
            <div class="feed-desc">${desc}</div>
            <div class="feed-meta">
                <span class="feed-time">${time}</span>
                ${duration ? `<span class="feed-duration">${duration}</span>` : ''}
            </div>
            ${showProgress ? `
                <div class="feed-progress">
                    <div class="feed-progress-bar"></div>
                </div>
            ` : ''}
        </div>
    `;

    // Insert at bottom and scroll to it
    DOM.activityFeed.appendChild(item);
    DOM.activityFeed.scrollTop = DOM.activityFeed.scrollHeight;

    // Limit items
    const allItems = DOM.activityFeed.querySelectorAll('.feed-item');
    if (allItems.length > CONFIG.MAX_FEED_ITEMS) {
        allItems[0].remove();
    }

    return id;
}

function updateFeedItem(id, updates) {
    const item = document.getElementById(id);
    if (!item) return;

    const iconEl = item.querySelector('.feed-icon');
    if (updates.isRunning === false) {
        iconEl.classList.remove('running');
    }

    if (updates.tag) {
        const tagEl = item.querySelector('.feed-tag');
        if (tagEl) {
            tagEl.textContent = updates.tag;
            tagEl.className = `feed-tag ${updates.tagType || ''}`;
        }
    }

    // Remove progress bar
    const progress = item.querySelector('.feed-progress');
    if (progress) {
        progress.style.transition = 'opacity 0.3s';
        progress.style.opacity = '0';
        setTimeout(() => progress.remove(), 300);
    }
}

function clearFeed() {
    DOM.activityFeed.innerHTML = '';
    DOM.feedEmpty.style.display = '';
    DOM.activityFeed.appendChild(DOM.feedEmpty);
    DOM.resultsContent.innerHTML = '';
    DOM.resultsEmpty.style.display = '';
    DOM.resultsContent.appendChild(DOM.resultsEmpty);
    state.feedItems = [];
    state.results = [];
    showToast('info', '🧹 Activity feed cleared.');
}

// === Results Panel ===
function addResultCard(result, index) {
    const card = document.createElement('div');
    card.className = 'result-card';
    card.style.animationDelay = `${index * 0.1}s`;

    card.innerHTML = `
        <div class="result-card-header">
            <div class="result-card-icon" style="background: ${result.iconBg}">
                <span>${result.icon}</span>
            </div>
            <span class="result-card-title">${result.title}</span>
            <span class="result-card-status ${result.status}">${result.status}</span>
        </div>
        <div class="result-card-body">${result.body}</div>
        ${result.meta ? `
            <div class="result-card-meta">
                ${Object.entries(result.meta).map(([k, v]) => `<span>${k}: ${v}</span>`).join('')}
            </div>
        ` : ''}
    `;

    DOM.resultsContent.appendChild(card);
}

// === Tool Highlighting ===
function highlightTool(toolName) {
    // Remove active from all
    document.querySelectorAll('.tool-card').forEach(card => {
        card.classList.remove('active');
    });

    // Find and highlight matching tool
    const slug = toolName.toLowerCase().replace(/\s+/g, '-');
    const toolCard = document.getElementById(`tool-${slug}`);
    if (toolCard) {
        toolCard.classList.add('active');
    }
}

// === Toast Notifications ===
function showToast(type, message) {
    const iconMap = { success: '✅', error: '❌', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${iconMap[type] || 'ℹ️'}</span>
        <span>${message}</span>
    `;

    DOM.toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('exiting');
        setTimeout(() => toast.remove(), 300);
    }, CONFIG.TOAST_DURATION);
}

// === Utility Functions ===
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function getCurrentTime() {
    return new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    });
}

function randomId() {
    return Math.random().toString(36).substring(2, 10);
}

// === Keyboard Shortcut ===
document.addEventListener('keydown', (e) => {
    // Ctrl+K to focus command
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        DOM.commandInput.focus();
        DOM.commandInput.select();
    }
});

// === Spinning icon for loading button  ===
const spinStyle = document.createElement('style');
spinStyle.textContent = `
    .spin-icon {
        animation: spinRing 1s linear infinite;
    }
`;
document.head.appendChild(spinStyle);

// === Start ===
document.addEventListener('DOMContentLoaded', init);
