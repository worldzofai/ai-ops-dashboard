# 🤖 AI Ops Dashboard

**Intelligent Workflow Orchestration** — Transform AI agents from planners into operators.

AI Ops Dashboard leverages [Arcade.dev](https://arcade.dev) for secure, real-world execution of tasks across Google Docs, Gmail, Google Calendar, and Slack. Define a task in natural language, and the dashboard orchestrates multi-step workflows across your connected tools automatically.

![AI Ops Dashboard](https://img.shields.io/badge/Status-Active-brightgreen) ![Node.js](https://img.shields.io/badge/Node.js-18+-green) ![License](https://img.shields.io/badge/License-MIT-blue)

---

## ✨ Features

- **Natural Language Task Execution** — Type a task like *"Onboard a new designer"* and watch the AI orchestrate a multi-step workflow
- **Multi-Tool Orchestration** — Connects to Google Docs, Gmail, Google Calendar, and Slack via Arcade.dev
- **Real-Time Activity Feed** — Live feed shows each step executing with progress indicators
- **Results Panel** — Detailed cards showing what each tool action produced
- **Mock Fallback** — Works without API keys using realistic simulated data
- **Preset Workflows** — One-click suggestion chips for common operations
- **Task History** — Track and re-run previous workflows

## 🚀 Quick Start

### Frontend Only (No API keys needed)

Simply open `index.html` in a browser — the dashboard works with mock data out of the box.

### Full Stack (With Arcade.dev)

1. **Clone the repo**
   ```bash
   git clone https://github.com/worldzofai/ai-ops-dashboard.git
   cd ai-ops-dashboard
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your Arcade.dev API key and user ID
   ```

4. **Start the server**
   ```bash
   npm start
   ```

5. **Open the dashboard**
   Navigate to `http://localhost:3001`

## 🔧 Project Structure

```
ai-ops-dashboard/
├── index.html              # Main dashboard UI
├── css/
│   └── styles.css          # Full design system & styles
├── js/
│   └── app.js              # Frontend application logic
├── server/
│   ├── server.js           # Express backend + Arcade.dev integration
│   ├── .env.example        # Environment variable template
│   ├── package.json        # Server dependencies
│   └── package-lock.json
├── .gitignore
└── README.md
```

## 🔌 Connected Tools

| Tool | Actions | Description |
|------|---------|-------------|
| 📄 Google Docs | `CreateDocumentFromText` | Create & edit documents |
| 📅 Google Calendar | `CreateEvent` | Schedule & manage events |
| ✉️ Gmail | `SendEmail` | Send emails |
| 💬 Slack | `SendMessage` | Team messaging & notifications |

## 📋 Preset Workflows

| Workflow | Steps | Tools Used |
|----------|-------|------------|
| 🎨 Onboard a new designer | 4 | Docs → Calendar → Gmail → Slack |
| 🚀 Deploy staging build | 3 | Docs → Slack → Gmail |
| 📅 Weekly team sync | 3 | Calendar → Docs → Slack |
| 📊 Generate analytics report | 3 | Docs → Gmail → Slack |

## ⚙️ Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `ARCADE_API_KEY` | Your Arcade.dev project API key | For live mode |
| `ARCADE_GATEWAY_URL` | Arcade.dev MCP gateway URL | For live mode |
| `ARCADE_USER_ID` | Email for tool authorization | For live mode |
| `PORT` | Server port (default: 3001) | No |
| `NODE_ENV` | Environment (development/production) | No |

## 🛠️ Tech Stack

- **Frontend**: Vanilla HTML, CSS, JavaScript
- **Backend**: Node.js, Express
- **Tool Integration**: [Arcade.dev](https://arcade.dev) SDK
- **AI**: Anthropic Claude (via Arcade.dev)

## 📄 License

MIT License — feel free to use this for your own projects.

---

Built with ❤️ by [World of AI](https://github.com/worldzofai)
