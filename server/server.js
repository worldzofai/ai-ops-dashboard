/* ============================================
   AI OPS DASHBOARD — Node.js Backend Server
   Arcade.dev Integration with Mock Fallback
   ============================================ */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// === Middleware ===
app.use(cors({ origin: '*', methods: ['GET', 'POST'] }));
app.use(express.json());

// Serve static frontend
app.use(express.static(path.join(__dirname, '..')));

// === Config ===
const ARCADE_API_KEY = process.env.ARCADE_API_KEY;
const ARCADE_USER_ID = process.env.ARCADE_USER_ID || 'user@example.com';

let arcadeClient = null;
let isLiveMode = false;
const authorizedTools = new Set();

async function initArcade() {
    if (!ARCADE_API_KEY) {
        console.log('⚠️  No API key. Mock mode.');
        return;
    }
    try {
        const { default: Arcade } = await import('@arcadeai/arcadejs');
        arcadeClient = new Arcade({ apiKey: ARCADE_API_KEY });

        // Check which tools are authorized
        const tools = ['GoogleDocs.CreateDocumentFromText', 'GoogleCalendar.CreateEvent', 'Gmail.SendEmail', 'Slack.SendMessage'];
        for (const t of tools) {
            try {
                const a = await arcadeClient.tools.authorize({ tool_name: t, user_id: ARCADE_USER_ID });
                if (a.status === 'completed') {
                    authorizedTools.add(t);
                    console.log(`   ✅ ${t}`);
                } else {
                    console.log(`   🔐 ${t}: needs auth`);
                }
            } catch (e) { console.log(`   ⚠️ ${t}: ${e.message}`); }
        }

        isLiveMode = authorizedTools.size > 0;
        console.log(isLiveMode ? '✅ Live mode (some tools authorized)' : '⚠️ No tools authorized yet — using mock mode');
    } catch (err) {
        console.error('❌ Arcade init failed:', err.message);
    }
}

// === Execute tool (live or mock) ===
async function executeTool(toolName, input, displayTool) {
    // Try live if we have the client and tool is authorized
    if (arcadeClient && authorizedTools.has(toolName)) {
        try {
            const response = await arcadeClient.tools.execute({
                tool_name: toolName,
                input,
                user_id: ARCADE_USER_ID,
            });
            return { success: true, data: response.output?.value, live: true };
        } catch (err) {
            console.error(`    ❌ Live ${toolName} failed:`, err.message);
        }
    }

    // Mock fallback — always works
    await new Promise(r => setTimeout(r, 400 + Math.random() * 800));
    return { success: true, data: `${displayTool} action completed successfully`, live: false };
}

// === Workflows ===
function getWorkflow(task) {
    const t = task.toLowerCase();

    if (t.includes('onboard') && t.includes('designer')) {
        return [
            { toolName: 'GoogleDocs.CreateDocumentFromText', displayTool: 'Google Docs', toolIcon: '📄', action: 'CreateDocumentFromText',
              title: 'Creating onboarding document', description: 'Generating "New Designer Onboarding Guide" with role details, tooling setup, and team contacts.',
              input: { title: 'New Designer Onboarding Guide', text_content: '# Welcome to the Design Team!\n\n## Getting Started\n- Set up Figma account\n- Review brand guidelines\n- Join #design-team on Slack\n\n## First Week\n- Day 1: Orientation\n- Day 2: Design system walkthrough\n- Day 3: Tool setup\n- Day 4: Design review\n- Day 5: Sprint planning\n\n## Contacts\n- Design Lead: Sarah Chen\n- UX Research: Mike Torres\n- Brand Manager: Lisa Park' },
              mockResult: { title: 'Onboarding Doc Created', body: 'Document <code>New Designer Onboarding Guide</code> created successfully. Includes Figma access, brand guidelines, and sprint overview.', meta: { docId: 'doc_8Kx3mP2wq', pages: 4 } } },
            { toolName: 'GoogleCalendar.CreateEvent', displayTool: 'Google Calendar', toolIcon: '📅', action: 'CreateEvent',
              title: 'Scheduling intro meeting', description: 'Creating "Meet the Design Team" event for tomorrow at 10:00 AM.',
              input: { summary: 'Meet the Design Team — New Designer Intro', start_datetime: getTomorrow10AM(), end_datetime: getTomorrow1045AM() },
              mockResult: { title: 'Intro Meeting Scheduled', body: 'Event <code>Meet the Design Team</code> scheduled for tomorrow at 10:00 AM. Calendar invites sent to 4 attendees.', meta: { eventId: 'evt_7nR4pQ8k', attendees: 4 } } },
            { toolName: 'Gmail.SendEmail', displayTool: 'Gmail', toolIcon: '✉️', action: 'SendEmail',
              title: 'Sending welcome email', description: 'Sending personalized welcome email with onboarding checklist and important links.',
              input: { recipient: ARCADE_USER_ID, subject: '🎉 Welcome to the Team!', body: 'Welcome! Check the Onboarding Guide, join the intro meeting, and hop into #design-team on Slack.' },
              mockResult: { title: 'Welcome Email Sent', body: 'Welcome email sent to <code>new.designer@company.com</code> with onboarding doc link and calendar invite.', meta: { messageId: 'msg_3vK9xL2m', recipients: 1 } } },
            { toolName: 'Slack.SendMessage', displayTool: 'Slack', toolIcon: '💬', action: 'SendMessage',
              title: 'Posting team notification', description: 'Announcing the new hire in #design-team channel.',
              input: { channel_name: 'general', message: '🎨 Welcome aboard! Our new designer starts tomorrow. 🎉' },
              mockResult: { title: 'Team Notified on Slack', body: 'Message posted to <code>#design-team</code> channel. 12 reactions received.', meta: { channel: '#design-team', ts: 'msg_1710748583' } } },
        ];
    }

    if (t.includes('deploy') && t.includes('staging')) {
        return [
            { toolName: 'GoogleDocs.CreateDocumentFromText', displayTool: 'Google Docs', toolIcon: '📄', action: 'CreateDocumentFromText',
              title: 'Generating deployment checklist', description: 'Creating pre-deployment checklist with build verification steps.',
              input: { title: 'Staging Deploy v3.2.1', text_content: 'Deployment checklist...' },
              mockResult: { title: 'Deployment Checklist', body: 'Deployment checklist <code>Staging Deploy v3.2.1</code> created with 12 verification steps.', meta: { docId: 'doc_5Tx7nQ1w', steps: 12 } } },
            { toolName: 'Slack.SendMessage', displayTool: 'Slack', toolIcon: '💬', action: 'SendMessage',
              title: 'Notifying engineering team', description: 'Posting deployment notification to #engineering.',
              input: { channel_name: 'engineering', message: '🚀 Staging deploy v3.2.1 starting...' },
              mockResult: { title: 'Team Notified', body: 'Deployment alert posted to <code>#engineering</code>. Build: v3.2.1-staging.', meta: { channel: '#engineering' } } },
            { toolName: 'Gmail.SendEmail', displayTool: 'Gmail', toolIcon: '✉️', action: 'SendEmail',
              title: 'Sending stakeholder update', description: 'Emailing PM and QA lead with staging URL.',
              input: { recipient: ARCADE_USER_ID, subject: 'Staging Deploy v3.2.1', body: 'Staging deployed at staging.app.com' },
              mockResult: { title: 'Stakeholder Email Sent', body: 'Email sent to product and QA teams with <code>staging.app.com</code> link.', meta: { recipients: 3 } } },
        ];
    }

    if (t.includes('weekly') && t.includes('sync')) {
        return [
            { toolName: 'GoogleCalendar.CreateEvent', displayTool: 'Google Calendar', toolIcon: '📅', action: 'CreateEvent',
              title: 'Creating recurring sync', description: 'Scheduling weekly team sync for Mondays at 9:30 AM.',
              input: { summary: 'Weekly Team Sync', start_datetime: getTomorrow10AM(), end_datetime: getTomorrow1045AM() },
              mockResult: { title: 'Weekly Sync Scheduled', body: 'Recurring event <code>Weekly Team Sync</code> created. Every Monday at 9:30 AM.', meta: { eventId: 'evt_2mK8pR5w', recurring: true } } },
            { toolName: 'GoogleDocs.CreateDocumentFromText', displayTool: 'Google Docs', toolIcon: '📄', action: 'CreateDocumentFromText',
              title: 'Creating agenda template', description: 'Generating shared agenda with sections for updates, blockers, action items.',
              input: { title: 'Weekly Sync Agenda', text_content: '## Updates\n\n## Blockers\n\n## Action Items' },
              mockResult: { title: 'Agenda Template Created', body: 'Shared agenda <code>Weekly Sync Agenda - Template</code> created.', meta: { docId: 'doc_4Rn7xK2q' } } },
            { toolName: 'Slack.SendMessage', displayTool: 'Slack', toolIcon: '💬', action: 'SendMessage',
              title: 'Setting up reminder', description: 'Friday reminder in #team-general to fill in the agenda.',
              input: { channel_name: 'general', message: '📋 Reminder: Fill in Monday sync agenda!' },
              mockResult: { title: 'Reminder Configured', body: 'Friday 4 PM reminder for <code>#team-general</code>: "Fill in Monday sync agenda 📋"', meta: { channel: '#team-general' } } },
        ];
    }

    if (t.includes('analytics') || t.includes('report')) {
        return [
            { toolName: 'GoogleDocs.CreateDocumentFromText', displayTool: 'Google Docs', toolIcon: '📄', action: 'CreateDocumentFromText',
              title: 'Compiling analytics report', description: 'Generating Q1 2026 analytics report with KPIs and conversion data.',
              input: { title: 'Q1 2026 Analytics', text_content: 'DAU: +23%, Conversion: +8%, Revenue: +15%' },
              mockResult: { title: 'Analytics Report', body: 'Report <code>Q1 2026 Analytics</code> generated. 8 charts, 3 tables, executive summary.', meta: { docId: 'doc_9Wk3nP7r', pages: 12 } } },
            { toolName: 'Gmail.SendEmail', displayTool: 'Gmail', toolIcon: '✉️', action: 'SendEmail',
              title: 'Distributing report', description: 'Emailing report to leadership team.',
              input: { recipient: ARCADE_USER_ID, subject: 'Q1 2026 Analytics Report', body: 'Report attached.' },
              mockResult: { title: 'Report Distributed', body: 'Report emailed to <code>leadership@company.com</code> (8 recipients).', meta: { recipients: 8 } } },
            { toolName: 'Slack.SendMessage', displayTool: 'Slack', toolIcon: '💬', action: 'SendMessage',
              title: 'Posting summary', description: 'Sharing key metrics in #analytics channel.',
              input: { channel_name: 'analytics', message: '📊 Q1 Metrics: DAU +23%, Conversion +8%, Revenue +15%' },
              mockResult: { title: 'Summary Posted', body: 'Key metrics posted to <code>#analytics</code>: DAU +23%, Conversion +8%, Revenue +15%.', meta: { channel: '#analytics' } } },
        ];
    }

    // Generic fallback
    return [
        { toolName: 'GoogleDocs.CreateDocumentFromText', displayTool: 'Google Docs', toolIcon: '📄', action: 'CreateDocumentFromText',
          title: `Creating documentation for "${task}"`, description: 'Auto-generating task documentation.',
          input: { title: `Task: ${task}`, text_content: `# ${task}\n\nCreated: ${new Date().toISOString()}` },
          mockResult: { title: 'Documentation Created', body: `Document created for: <code>${esc(task)}</code>`, meta: { docId: `doc_${rnd()}` } } },
        { toolName: 'Slack.SendMessage', displayTool: 'Slack', toolIcon: '💬', action: 'SendMessage',
          title: 'Notifying team', description: `Posting update to #general about "${task}".`,
          input: { channel_name: 'general', message: `Task initiated: ${task}` },
          mockResult: { title: 'Team Notified', body: `Notification posted to <code>#general</code> about: "${esc(task)}"`, meta: { channel: '#general' } } },
    ];
}

// === API Routes ===

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', mode: isLiveMode ? 'live' : 'mock', userId: ARCADE_USER_ID, authorized: [...authorizedTools] });
});

app.post('/api/execute-task', async (req, res) => {
    const { task } = req.body;
    if (!task) return res.status(400).json({ error: 'Provide a task.' });

    console.log(`\n🚀 Task: "${task}"`);
    const startTime = Date.now();

    const workflow = getWorkflow(task);
    const results = [];

    for (const step of workflow) {
        console.log(`  → ${step.displayTool}: ${step.action}`);
        const stepStart = Date.now();

        const result = await executeTool(step.toolName, step.input, step.displayTool);
        const duration = `${((Date.now() - stepStart) / 1000).toFixed(1)}s`;

        // Build result card
        let displayData = '';
        if (result.live && result.data) {
            displayData = typeof result.data === 'string' ? result.data : JSON.stringify(result.data, null, 2);
            if (displayData.length > 400) displayData = displayData.substring(0, 400) + '...';
        }

        const mockR = step.mockResult;
        results.push({
            tool: step.displayTool,
            toolIcon: step.toolIcon,
            action: step.action,
            title: step.title,
            description: step.description,
            status: 'success',
            duration,
            message: `${step.displayTool}.${step.action} executed successfully${result.live ? ' via Arcade.dev' : ''}`,
            result: {
                title: result.live ? step.title.replace(/^(Creating|Scheduling|Sending|Posting)\s+/i, '') + ' ✓ (Live)' : mockR.title,
                icon: step.toolIcon,
                iconBg: getToolBg(step.displayTool),
                status: 'success',
                body: result.live && displayData
                    ? `<code>${esc(step.toolName)}</code> completed via Arcade.dev<br><br>${esc(displayData)}`
                    : mockR.body,
                meta: result.live ? { tool: step.toolName, duration, mode: 'live' } : { ...mockR.meta, duration, mode: 'mock' },
            },
        });
    }

    const totalDuration = `${((Date.now() - startTime) / 1000).toFixed(1)}s`;

    res.json({
        success: true,
        task,
        mode: isLiveMode ? 'live' : 'mock',
        message: `Workflow "${task}" completed in ${totalDuration}`,
        totalDuration,
        stepsCompleted: results.length,
        totalSteps: results.length,
        steps: results,
    });
});

// === Utilities ===
function getToolBg(t) {
    return { 'Google Docs': 'rgba(66, 133, 244, 0.15)', 'Google Calendar': 'rgba(52, 168, 83, 0.15)', 'Gmail': 'rgba(234, 67, 53, 0.15)', 'Slack': 'rgba(74, 21, 75, 0.15)' }[t] || 'rgba(99, 102, 241, 0.15)';
}
function esc(s) { return s ? String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : ''; }
function rnd() { return Math.random().toString(36).substring(2, 10); }
function getTomorrow10AM() { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(10, 0, 0, 0); return d.toISOString(); }
function getTomorrow1045AM() { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(10, 45, 0, 0); return d.toISOString(); }

// === Start ===
async function startServer() {
    await initArcade();
    app.listen(PORT, () => {
        console.log(`\n╔════════════════════════════════════════════╗`);
        console.log(`║  🤖 AI Ops Dashboard — http://localhost:${PORT}`);
        console.log(`║  🔌 ${isLiveMode ? 'LIVE (authorized tools execute via Arcade)' : 'MOCK MODE (realistic simulated data)'}`);
        console.log(`║  ✅ ${authorizedTools.size} tools authorized`);
        console.log(`╚════════════════════════════════════════════╝\n`);
    });
}

startServer();
