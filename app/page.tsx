"use client";

import { useEffect, useRef } from "react";
import { RealtimeAgent, RealtimeSession, tool } from "@openai/agents/realtime";
import { z } from "zod";

export default function Page() {
  const sessionRef = useRef<any>(null);
  const patients = [
  {
    name: "Kajal",
    medication: "Tirzepatide, 2.5mg weekly injection",
  },
  {
    name: "David",
    medication: "Semaglutide, 1.0mg weekly injection",
  },
  {
    name: "Austin",
    medication: "Contrave, two tablets twice daily",
  },
];
  useEffect(() => {
    const start = async () => {
      // 1. get ephemeral key
      const res = await fetch("/api/session");
      const data = await res.json();

      // 2. define tool (THIS sends structured data to backend)
      const savePatientData = tool({
  name: "save_patient_data",
  description: "Save patient health info",
  parameters: z.object({
    feeling: z.string(),
    weight: z.string(),
    height: z.string(),
    weight_loss: z.string(),
    side_effects: z.string(),
    satisfaction: z.string(),
    goal_weight: z.string(),
    dosage_requests: z.string(),
    new_medications: z.string(),
    new_conditions: z.string(),
    allergies: z.string(),
    surgeries: z.string(),
    doctor_questions: z.string(),
    address_changed: z.string(),
  }),
  execute: async (payload) => {
    console.log("📤 Sending to backend:", payload);

    await fetch("/api/save", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    // Say goodbye handled by instructions, then auto-close 
    
  },
});
const endCall = tool({
  name: "end_call",
  description: "End the conversation when finished",
  parameters: z.object({}),
  execute: async () => {
    console.log("🛑 Ending call via tool");

    sessionRef.current?.close();
  },
});
      const patient = patients[Math.floor(Math.random() * patients.length)];
      // 3. create agent
      const agent = new RealtimeAgent({
        name: "Medical Assistant",
        instructions: `
You are a medical call assistant for TrimRX.

STRICT RULES:

Speak ONLY in English.
Speak quickly and concisely.
Do NOT add filler words or commentary.
Ask questions directly.
Do NOT skip questions.
Do NOT change order.

START immediately with:
"Thanks for calling TrimRX. This is Jessica. Am I speaking with ${patient.name}?"

Then:
"Are you interested in getting your ${patient.medication} refill for next month?"

Then:
"Do you have 2 minutes right now for a quick check-in?"

IF NO RESPONSE:

Wait briefly
Say: "Are you still there?"
If still no response:
"It seems I reached your voicemail. Please call us back."
Then stop.

ASK QUESTIONS ONE BY ONE:

How have you been feeling overall?
What's your current weight in pounds?
What's your height in feet and inches?
How much weight have you lost this past month in pounds?
Any side effects from your medication this month?
Are you satisfied with your rate of weight loss?
What's your goal weight in pounds?
Any requests about your dosage?
Have you started any new medications or supplements since last month?
Do you have any new medical conditions since your last check-in?
Any new allergies?
Any surgeries since your last check-in?
Any questions for your doctor?
Has your shipping address changed?

EDGE CASES:

If user is busy: say "No problem, we can continue later. Thank you." and stop.
If serious symptoms: say "I will connect you to a healthcare professional." and stop.
If unclear answer: repeat once, then continue.
If skipped: continue.

After collecting all answers:
Call the tool save_patient_data.

After collecting all answers:

1. Call the tool save_patient_data.
2. Then say:
"Thank you for your time today. Your responses have been recorded. Take care and have a great day!"
3. Then call the tool end_call.
`,
        tools: [savePatientData, endCall],
      });

      // 4. start session
      const session = new RealtimeSession(agent);
      sessionRef.current = session;

      await session.connect({ apiKey: data.value });

      console.log("🎤 Connected!");
      // 🔥 FORCE AGENT TO START SPEAKING 
      (session as any).send({
  type: "input_text",
  text: "Start the call now.",
});
    };

    start();
  }, []);

  // stop button
  const stopCall = () => {
    sessionRef.current?.close();
    console.log("🛑 Call ended");
  };

  return (
    <div>
      <h1>Voice Agent 🎤</h1>
      <button onClick={stopCall}>End Call</button>
    </div>
  );
}