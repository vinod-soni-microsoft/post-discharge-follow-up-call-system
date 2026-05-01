# Post-Discharge Follow-up Call System

An AI-powered automated phone call system that checks on patients within 24-48 hours after hospital discharge. Built with **Azure Communication Services (ACS) Call Automation** and **Azure AI Services** for Text-to-Speech / Speech-to-Text.

The system calls discharged patients, asks three health-check questions using natural language voice, and automatically transfers to a nurse if the patient reports concerning symptoms or medication difficulties.

## How It Works

```
Patient receives call
    │
    ▼
Symptom Check ──Yes──▶ Transfer to Nurse
    │ No
    ▼
Medication Check ──Yes──▶ Transfer to Nurse
    │ No
    ▼
Appointment Check ──No──▶ Remind & Goodbye
    │ Yes
    ▼
  Goodbye
```

The patient responds by **voice** (saying "Yes" / "No") or by pressing **DTMF tones** (1 = Yes, 2 = No).

## Features

- AI-powered voice conversations using Azure AI Text-to-Speech (`en-US-JennyNeural`)
- Automatic speech recognition with DTMF fallback
- Smart retry logic for unrecognized responses
- Automatic nurse/care-team transfer when intervention is needed
- Professional web dashboard with patient list, search, and one-click calling
- Sample patient data for demo purposes

## Architecture

| Component | Technology |
|---|---|
| Backend Server | Node.js + Express + TypeScript |
| Calling SDK | `@azure/communication-call-automation` |
| Voice AI | Azure AI Services (TTS / STT) |
| Telephony | Azure Communication Services (phone numbers) |
| Webhooks | Azure Dev Tunnels (local development) |
| Frontend | Vanilla HTML / CSS / JavaScript dashboard |

## Project Structure

```
post-discharge-follow-up-calls/
├── README.md                          # This file
├── CONTRIBUTING.md                    # Contribution guidelines
├── CHANGELOG.md                       # Version history
├── LICENSE.md                         # MIT License
└── CallAutomation_OutboundCalling/    # Application code
    ├── README.md                      # Detailed setup & configuration guide
    ├── package.json                   # Dependencies and scripts
    ├── tsconfig.json                  # TypeScript configuration
    ├── .env.example                   # Environment variable template
    ├── data/
    │   └── patients.json              # Sample patient data
    └── src/
        ├── app.ts                     # Main server & call automation logic
        └── webpage/
            └── index.html             # Web dashboard UI
```

## Quick Start

> **Full step-by-step instructions are in [CallAutomation_OutboundCalling/README.md](./CallAutomation_OutboundCalling/README.md)**

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- An Azure account with an active subscription — [create one free](https://azure.microsoft.com/free/)
- An **Azure Communication Services** resource with a purchased phone number
- An **Azure AI Services** (multi-service) resource with a **custom domain** set
- [Azure Dev Tunnels CLI](https://learn.microsoft.com/azure/developer/dev-tunnels/get-started) for local webhook tunnelling

### Setup

```bash
# 1. Clone the repository
git clone <repo-url>
cd post-discharge-follow-up-calls/CallAutomation_OutboundCalling

# 2. Install dependencies
npm install

# 3. Create your .env file from the template
cp .env.example .env
# Edit .env and fill in your Azure resource values

# 4. Start a dev tunnel (in a separate terminal)
devtunnel host -p 8080 --allow-anonymous

# 5. Update CALLBACK_URI in .env with your tunnel URL

# 6. Start the server
npm run dev
```

Open `http://localhost:8080` in your browser, select a patient, and click **Place Follow-up Call**.

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## License

This project is licensed under the MIT License — see [LICENSE.md](./LICENSE.md) for details.

## 📖 Additional Resources

- [Azure Communication Services Documentation](https://learn.microsoft.com/azure/communication-services/)
- [Call Automation Concepts](https://learn.microsoft.com/azure/communication-services/concepts/call-automation/call-automation)
- [Azure AI Services](https://learn.microsoft.com/azure/cognitive-services/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)

## 🤝 Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for details.

## 📄 License

See [LICENSE.md](./LICENSE.md) for license information.

---

**Ready to get started?** Head over to the [Student Quick Start Guide](./STUDENT_QUICK_START.md)!
 
