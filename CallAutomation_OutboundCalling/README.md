# Post-Discharge Follow-up Call Automation

An automated call system that checks on patients within 24-48 hours after hospital discharge. Built with Azure Communication Services Call Automation SDK and Azure AI Services (Text-to-Speech / Speech-to-Text).

## Call Flow

1. **Symptom Check** — *"Are you currently experiencing any concerning symptoms such as fever, shortness of breath, chest pain, or severe pain?"*
2. **Medication Check** — *"Are you having any difficulty taking your medications or need help understanding your prescription?"*
3. **Appointment Check** — *"Have you scheduled a follow-up appointment with your doctor or care provider?"*

**Branching:** If the patient answers **Yes** to symptoms or medication issues, the call is automatically transferred to a nurse or care team member.

## Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- [Visual Studio Code](https://code.visualstudio.com/download) (recommended)
- [Azure CLI](https://learn.microsoft.com/cli/azure/install-azure-cli) installed and signed in
- [Azure Dev Tunnels CLI](https://learn.microsoft.com/azure/developer/dev-tunnels/get-started?tabs=windows) installed and signed in
- An Azure account with an active subscription — [create one for free](https://azure.microsoft.com/free/)

## Azure Resource Setup

You need **two** Azure resources. Follow each step carefully.

### Step 1 — Create an Azure Communication Services (ACS) resource

1. Go to the [Azure Portal](https://portal.azure.com/) → **Create a resource** → search **Communication Services**
2. Create the resource (any region; ACS is a global resource)
3. After creation, go to the resource and note:
   - **Connection string** — found under **Keys** in the left menu
4. Purchase a phone number:
   - Go to **Phone numbers** in the left menu → **Get** → choose a toll-free or geographic number
   - Note the phone number (E.164 format, e.g. `+18001234567`)
5. Enable **System-assigned managed identity**:
   - Go to **Identity** in the left menu → toggle **System assigned** to **On** → **Save**
   - Copy the **Object (principal) ID** — you'll need it in Step 2

### Step 2 — Create an Azure AI Services resource

> **Important:** The AI Services resource **must** be in the same region as your ACS resource's data location, or a supported region like `eastus`. It also **must** have a custom domain name set.

1. Go to the [Azure Portal](https://portal.azure.com/) → **Create a resource** → search **Azure AI services multi-service account**
2. Create with these settings:
   - **Region:** `East US` (recommended) or your preferred supported region
   - **Pricing tier:** S0
   - **Name:** Choose a unique name (e.g. `my-ai-services-eastus`) — this becomes your custom domain
3. After creation, **set a custom domain** (required for ACS integration):

   ```bash
   az cognitiveservices account update \
     --name <your-ai-services-name> \
     --resource-group <your-resource-group> \
     --custom-domain <your-ai-services-name>
   ```

   After this, your endpoint will be `https://<your-ai-services-name>.cognitiveservices.azure.com/`

4. **Grant the ACS managed identity access** to this AI Services resource:

   ```bash
   az role assignment create \
     --assignee <ACS-managed-identity-principal-id> \
     --role "Cognitive Services User" \
     --scope /subscriptions/<subscription-id>/resourceGroups/<resource-group>/providers/Microsoft.CognitiveServices/accounts/<ai-services-name>
   ```

   Replace the placeholders:
   - `<ACS-managed-identity-principal-id>` — the Object ID from Step 1.5
   - `<subscription-id>` — your Azure subscription ID
   - `<resource-group>` — resource group name
   - `<ai-services-name>` — the AI Services resource name

## Application Setup

### 1. Install dependencies

```bash
cd CallAutomation_OutboundCalling
npm install
```

### 2. Set up a dev tunnel

ACS sends call events (connected, speech recognized, etc.) via webhooks to your server. During local development, use Azure Dev Tunnels to expose your local server:

```bash
# Sign in (first time only)
devtunnel user login

# Host a tunnel on port 8080
devtunnel host -p 8080 --allow-anonymous
```

Copy the tunnel URL (e.g. `https://xxxxx-8080.use.devtunnels.ms`) — you'll need it for the `.env` file.

> **Note:** Keep this terminal open while developing. The tunnel URL changes each time you restart it.

### 3. Configure environment variables

Copy the template and fill in your values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
CONNECTION_STRING=endpoint=https://<acs-resource>.communication.azure.com/;accesskey=<key>
ACS_RESOURCE_PHONE_NUMBER=+1XXXXXXXXXX
CALLBACK_URI=https://<your-devtunnel-id>.devtunnels.ms
COGNITIVE_SERVICES_ENDPOINT=https://<ai-services-name>.cognitiveservices.azure.com/
NURSE_PHONE_NUMBER=+1XXXXXXXXXX
PORT=8080
```

| Variable | Where to find it |
|---|---|
| `CONNECTION_STRING` | Azure Portal → ACS resource → **Keys** |
| `ACS_RESOURCE_PHONE_NUMBER` | Azure Portal → ACS resource → **Phone numbers** |
| `CALLBACK_URI` | Dev tunnel URL from Step 2 (no trailing slash) |
| `COGNITIVE_SERVICES_ENDPOINT` | Azure Portal → AI Services resource → **Overview** → Endpoint |
| `NURSE_PHONE_NUMBER` | Phone number to transfer calls to when patient needs help |
| `PORT` | Local server port (default `8080`) |

### 4. Run the application

```bash
npm run dev
```

Open [http://localhost:8080](http://localhost:8080) in your browser.

## Usage

1. The dashboard loads with sample patient data from `data/patients.json`
2. Click a patient row to see their details in the sidebar
3. Optionally edit the phone number in the sidebar
4. Click **Place Follow-up Call** to initiate the automated call
5. The system calls the patient and walks through the 3 health-check questions
6. If the patient reports symptoms or medication difficulties → call transfers to the nurse line
7. Call status appears in the **Call Flow** panel on the right

## Customization

### Modify call questions

Edit the message template constants in [src/app.ts](src/app.ts):

- `greeting` — opening message with patient name
- `symptomQuestion` — first health-check question
- `medicationQuestion` — second health-check question
- `appointmentQuestion` — third health-check question
- `connectingToNurse` — message before nurse transfer
- `closingMessage` — goodbye message

### Modify patient data

Edit [data/patients.json](data/patients.json) to add, remove, or update sample patients. Each patient object:

```json
{
  "id": "P-10234",
  "name": "Maria Garcia",
  "age": 67,
  "phone": "+15551234567",
  "diagnosis": "Hip Replacement Surgery",
  "dischargeDate": "2026-04-28",
  "physician": "Dr. Sarah Chen",
  "ward": "Orthopedics",
  "status": "pending"
}
```

### Change the AI voice

The default voice is `en-US-JennyNeural`. Change the `voiceName` in the `handlePlay` and `startRecognizing` functions in `app.ts`. See [available voices](https://learn.microsoft.com/azure/ai-services/speech-service/language-support?tabs=tts#prebuilt-neural-voices).

## Troubleshooting

| Problem | Solution |
|---|---|
| **RecognizeFailed subCode 8565** | AI Services endpoint must use a custom domain (not the shared regional endpoint). Run `az cognitiveservices account update --custom-domain <name>`. Also verify the "Cognitive Services User" role is assigned. |
| **PlayFailed** | Same as above — check custom domain and role assignment. |
| **EADDRINUSE port 8080** | Another process is using port 8080. Kill it: `npx kill-port 8080` or change `PORT` in `.env`. |
| **Callbacks not received** | Ensure your dev tunnel is running and `CALLBACK_URI` matches the tunnel URL exactly. |
| **Call not connecting** | Verify `ACS_RESOURCE_PHONE_NUMBER` is a valid purchased number and `CONNECTION_STRING` is correct. |
| **"Cognitive Services User" role error** | The role assignment can take 1-2 minutes to propagate. Wait and retry. |

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Serves the web dashboard |
| `GET` | `/api/patients` | Returns sample patient data as JSON |
| `POST` | `/outboundCall` | Initiates a follow-up call (`patientName`, `patientPhone` in body) |
| `POST` | `/api/callbacks` | Webhook endpoint for ACS call events (automated) |

## Tech Stack

- **Runtime:** Node.js with TypeScript
- **Framework:** Express.js
- **Calling:** `@azure/communication-call-automation` v1.1.0+
- **AI Voice:** Azure AI Services (Speech-to-Text / Text-to-Speech)
- **Dev Tools:** nodemon, ts-node

## License

MIT — see [LICENSE.md](../LICENSE.md)