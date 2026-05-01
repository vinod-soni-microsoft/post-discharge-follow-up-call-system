# Post-Discharge Follow-up Call Automation

An automated call system that checks on patients within 24-48 hours after hospital discharge. Built with Azure Communication Services Call Automation SDK and Azure AI Cognitive Services (Text-to-Speech / Speech-to-Text).

## Call Flow

1. **Symptom Check** — *"Are you currently experiencing any concerning symptoms such as fever, shortness of breath, chest pain, or severe pain?"*
2. **Medication Check** — *"Are you having any difficulty taking your medications or need help understanding your prescription?"*
3. **Appointment Check** — *"Have you scheduled a follow-up appointment with your doctor or care provider?"*

**Branching:** If the patient answers **Yes** to symptoms or medication issues, the call is automatically transferred to a nurse or care team member.

## Prerequisites

- An Azure account with an active subscription — [Create one for free](https://azure.microsoft.com/free/)
- [Visual Studio Code](https://code.visualstudio.com/download) and [Node.js](https://nodejs.org/en/download) installed
- An Azure Communication Services resource with a phone number — [Create ACS resource](https://docs.microsoft.com/azure/communication-services/quickstarts/create-communication-resource)
- An Azure AI Multi-Service (Cognitive Services) resource — [Create here](https://learn.microsoft.com/azure/cognitive-services/cognitive-services-apis-create-account)

## Setup

### 1. Install dependencies

```bash
cd CallAutomation_OutboundCalling
npm install
```

### 2. Host a dev tunnel (for local development)

[Azure DevTunnels](https://learn.microsoft.com/en-us/azure/developer/dev-tunnels/get-started?tabs=windows) exposes your local server publicly so ACS can send call events to it.

```bash
devtunnel create --allow-anonymous
devtunnel port create -p 8080
devtunnel host
```

### 3. Configure the application

Create a `.env` file in the `CallAutomation_OutboundCalling` folder with:

```env
CONNECTION_STRING=<ACS resource connection string>
ACS_RESOURCE_PHONE_NUMBER=<ACS phone number, e.g. +1425XXXXXXX>
CALLBACK_URI=<Dev tunnel URL, e.g. https://xxxxx.devtunnels.ms>
COGNITIVE_SERVICES_ENDPOINT=<Azure AI Cognitive Services endpoint>
NURSE_PHONE_NUMBER=<Phone number of nurse/care team to transfer to, e.g. +1425XXXXXXX>
PORT=8080
```

| Variable | Description |
|---|---|
| `CONNECTION_STRING` | ACS resource connection string |
| `ACS_RESOURCE_PHONE_NUMBER` | Outbound caller ID (ACS phone number) |
| `CALLBACK_URI` | Public base URL for ACS to send call event callbacks |
| `COGNITIVE_SERVICES_ENDPOINT` | Azure AI endpoint for TTS/STT |
| `NURSE_PHONE_NUMBER` | Phone number to transfer the call to if patient needs assistance |
| `PORT` | Local server port (default 8080) |

### 4. Run the app

```bash
npm run dev
```

Navigate to `http://localhost:8080/` in your browser.

## Usage

1. Enter the **patient name** and their **phone number** (E.164 format, e.g. `+12065551234`)
2. Click **Place Follow-up Call**
3. The automated system will call the patient and walk through the 3 health-check questions
4. If the patient reports symptoms or medication difficulties, the call is transferred to the nurse line configured in `NURSE_PHONE_NUMBER`

## Value

- Improves care continuity post-discharge
- Helps prevent hospital readmissions through early intervention
- Scales follow-up care without additional staff burden