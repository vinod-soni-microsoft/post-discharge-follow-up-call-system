import { config } from 'dotenv';
import express, { Application } from 'express';
import { readFileSync } from 'fs';
import { join } from 'path';
import { PhoneNumberIdentifier } from "@azure/communication-common";
import {
CallAutomationClient,
CallConnection,
CallMediaRecognizeChoiceOptions,
RecognitionChoice,
TextSource,
CallInvite,
CreateCallOptions,
CallMedia,
DtmfTone } from "@azure/communication-call-automation";

config();

const PORT = process.env.PORT;
const app: Application = express();
app.use(express.static('webpage'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

let callConnectionId: string;
let callConnection: CallConnection;
let serverCallId: string;
let callee: PhoneNumberIdentifier;
let acsClient: CallAutomationClient;
let patientName: string = "Patient";
let pendingNurseTransfer: boolean = false;

// --- Message Templates ---
const greeting = (name: string) =>
`Hello ${name}, this is an automated follow-up call from your hospital care team. ` +
`We are calling to check on your recovery following your recent discharge. This will only take a few minutes.`;

const symptomQuestion =
`Our first question: Are you currently experiencing any concerning symptoms such as fever, ` +
`shortness of breath, chest pain, or severe pain? Please say Yes or press 1, or say No or press 2.`;

const medicationQuestion =
`Thank you. Next question: Are you having any difficulty taking your medications, ` +
`or do you need help understanding your prescription instructions? Please say Yes or press 1, or say No or press 2.`;

const appointmentQuestion =
`Thank you. Final question: Have you scheduled a follow-up appointment with your doctor or care provider? ` +
`Please say Yes or press 1, or say No or press 2.`;

const connectingToNurse =
`We understand you may need some assistance. Please hold while we connect you to a member of our care team. ` +
`Thank you for your patience.`;

const appointmentReminder =
`We strongly recommend scheduling a follow-up appointment with your doctor within the next few days. ` +
`Please call your provider's office at your earliest convenience.`;

const closingMessage =
`Thank you for speaking with us today. Your health and recovery are our top priority. ` +
`If you experience any worsening symptoms, please call 9-1-1 or visit your nearest emergency room immediately. ` +
`Take care and we wish you a smooth recovery. Goodbye.`;

const noResponse =
`We were unable to receive a response. If you need assistance, please call your care team directly. Goodbye.`;

const invalidAudio = `I'm sorry, I did not understand your response. Please say Yes or No.`;
const customerQueryTimeout = `I'm sorry, I did not receive a response. Let me repeat the question.`;

// --- Choice Labels ---
const yesLabel = "Yes";
const noLabel = "No";

// --- Operation Contexts ---
const SYMPTOM_CHECK = "symptom_check";
const MEDICATION_CHECK = "medication_check";
const APPOINTMENT_CHECK = "appointment_check";
const RETRY_SYMPTOM = "retry_symptom";
const RETRY_MEDICATION = "retry_medication";
const RETRY_APPOINTMENT = "retry_appointment";

async function createAcsClient() {
const connectionString = process.env.CONNECTION_STRING || "";
acsClient = new CallAutomationClient(connectionString);
console.log("Initialized ACS Client.");
}

async function createOutboundCall() {
const callInvite: CallInvite = {
targetParticipant: callee,
sourceCallIdNumber: {
phoneNumber: process.env.ACS_RESOURCE_PHONE_NUMBER || "",
},
};

const options: CreateCallOptions = {
callIntelligenceOptions: { cognitiveServicesEndpoint: process.env.COGNITIVE_SERVICES_ENDPOINT }
};
console.log(`Placing post-discharge follow-up call to ${patientName}...`);
acsClient.createCall(callInvite, process.env.CALLBACK_URI + "/api/callbacks", options);
}

async function handlePlay(callConnectionMedia: CallMedia, textContent: string) {
const play: TextSource = { text: textContent, voiceName: "en-US-JennyNeural", kind: "textSource" };
await callConnectionMedia.playToAll([play]);
}

function getYesNoChoices(): RecognitionChoice[] {
return [
{
label: yesLabel,
phrases: ["Yes", "Yeah", "Yep", "Correct", "Affirmative", "One"],
tone: DtmfTone.One
},
{
label: noLabel,
phrases: ["No", "Nope", "Negative", "Two"],
tone: DtmfTone.Two
}
];
}

async function startRecognizing(callMedia: CallMedia, textToPlay: string, context: string) {
const playSource: TextSource = { text: textToPlay, voiceName: "en-US-JennyNeural", kind: "textSource" };

const recognizeOptions: CallMediaRecognizeChoiceOptions = {
choices: getYesNoChoices(),
interruptPrompt: false,
initialSilenceTimeoutInSeconds: 10,
playPrompt: playSource,
operationContext: context,
kind: "callMediaRecognizeChoiceOptions"
};

await callMedia.startRecognizing(callee, recognizeOptions);
}

async function routeToNurse(callConnectionMedia: CallMedia) {
pendingNurseTransfer = true;
await handlePlay(callConnectionMedia, connectingToNurse);
}

async function hangUpCall() {
callConnection.hangUp(true);
}

// POST endpoint to handle ongoing call events
app.post("/api/callbacks", async (req: any, res: any) => {
const event = req.body[0];
const eventData = event.data;
callConnectionId = eventData.callConnectionId;
serverCallId = eventData.serverCallId;
console.log("Callback: callConnectionId=%s, serverCallId=%s, eventType=%s", callConnectionId, serverCallId, event.type);
callConnection = acsClient.getCallConnection(callConnectionId);
const callMedia = callConnection.getCallMedia();

if (event.type === "Microsoft.Communication.CallConnected") {
console.log("Call connected - starting post-discharge follow-up.");
await startRecognizing(callMedia, greeting(patientName) + " " + symptomQuestion, SYMPTOM_CHECK);
}
else if (event.type === "Microsoft.Communication.RecognizeCompleted") {
if (eventData.recognitionType === "choices") {
const context: string = eventData.operationContext;
const labelDetected: string = eventData.choiceResult.label;
const phraseDetected: string = eventData.choiceResult.recognizedPhrase;
console.log("Recognition: context=%s, label=%s, phrase=%s", context, labelDetected, phraseDetected);

if (context === SYMPTOM_CHECK || context === RETRY_SYMPTOM) {
if (labelDetected === yesLabel) {
console.log("Patient reports concerning symptoms - routing to care team.");
await routeToNurse(callMedia);
} else {
await startRecognizing(callMedia, medicationQuestion, MEDICATION_CHECK);
}
}
else if (context === MEDICATION_CHECK || context === RETRY_MEDICATION) {
if (labelDetected === yesLabel) {
console.log("Patient needs medication assistance - routing to care team.");
await routeToNurse(callMedia);
} else {
await startRecognizing(callMedia, appointmentQuestion, APPOINTMENT_CHECK);
}
}
else if (context === APPOINTMENT_CHECK || context === RETRY_APPOINTMENT) {
if (labelDetected === noLabel) {
await handlePlay(callMedia, appointmentReminder + " " + closingMessage);
} else {
await handlePlay(callMedia, closingMessage);
}
}
}
}
else if (event.type === "Microsoft.Communication.RecognizeFailed") {
const context: string = eventData.operationContext;
const code = eventData.resultInformation?.subCode;
console.log("Recognize failed: context=%s, subCode=%s", context, code);

const isRetry = [RETRY_SYMPTOM, RETRY_MEDICATION, RETRY_APPOINTMENT].includes(context);
if (isRetry) {
await handlePlay(callMedia, noResponse);
} else {
const replyText = (code === 8534 || code === 8547) ? invalidAudio : customerQueryTimeout;
const questionMap: Record<string, { text: string; retryCtx: string }> = {
[SYMPTOM_CHECK]:     { text: symptomQuestion,    retryCtx: RETRY_SYMPTOM },
[MEDICATION_CHECK]:  { text: medicationQuestion, retryCtx: RETRY_MEDICATION },
[APPOINTMENT_CHECK]: { text: appointmentQuestion,retryCtx: RETRY_APPOINTMENT },
};
const next = questionMap[context] || { text: symptomQuestion, retryCtx: RETRY_SYMPTOM };
await startRecognizing(callMedia, replyText + " " + next.text, next.retryCtx);
}
}
else if (event.type === "Microsoft.Communication.PlayCompleted") {
if (pendingNurseTransfer) {
pendingNurseTransfer = false;
const nursePhoneNumber = process.env.NURSE_PHONE_NUMBER || "";
if (nursePhoneNumber) {
const nurseTarget: PhoneNumberIdentifier = { phoneNumber: nursePhoneNumber };
try {
await callConnection.transferCallToParticipant(nurseTarget);
console.log("Call transferred to nurse/care team at %s.", nursePhoneNumber);
} catch (err) {
console.error("Transfer to nurse failed, ending call:", err);
hangUpCall();
}
} else {
console.warn("NURSE_PHONE_NUMBER not configured. Ending call after routing message.");
hangUpCall();
}
} else {
console.log("Play completed. Ending call.");
hangUpCall();
}
}
else if (event.type === "Microsoft.Communication.PlayFailed") {
console.log("Play failed. Terminating call.");
hangUpCall();
}

res.sendStatus(200);
});

// Load sample patient data
const patientsData = JSON.parse(readFileSync(join(__dirname, '..', 'data', 'patients.json'), 'utf-8'));

// GET endpoint to serve patient data
app.get('/api/patients', (req, res) => {
  res.json(patientsData);
});

// GET endpoint to serve the webpage
app.get('/', (req, res) => {
res.sendFile('index.html', { root: 'src/webpage' });
});

// POST endpoint to initiate a post-discharge follow-up call
app.post('/outboundCall', async (req: any, res: any) => {
const phoneNumber: string = req.body.patientPhone;
patientName = req.body.patientName || "Patient";
pendingNurseTransfer = false;

if (!phoneNumber) {
return res.status(400).json({ error: "Patient phone number is required." });
}

callee = { phoneNumber };
console.log(`Initiating follow-up call to ${patientName} at ${phoneNumber}`);
await createOutboundCall();
res.redirect('/');
});

// Start the server
app.listen(PORT, async () => {
console.log(`Post-Discharge Follow-up Call Server listening on port ${PORT}`);
await createAcsClient();
});