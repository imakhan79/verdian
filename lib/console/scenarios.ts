import type { Disposition, TranscriptLine } from "@/lib/workspace/types";

/** A scripted line plays `delay` seconds after the previous one. `mood` nudges caller sentiment (-2..+2). */
export type ScriptLine = { speaker: TranscriptLine["speaker"]; text: string; delay: number; mood?: number };

export type Scenario = {
  id: string;
  callerName: string;
  callerPhone: string;
  accountName: string | null;
  queueName: string;
  ivr: string;
  intent: string;
  suggested: Disposition;
  script: ScriptLine[];
};

/** Inbound calls used by "Simulate Incoming Call". Phone numbers match the seeded deals so screen-pops resolve. */
export const INBOUND_SCENARIOS: Scenario[] = [
  {
    id: "billing-dispute",
    callerName: "Owen Hart",
    callerPhone: "+1 (206) 555-0135",
    accountName: "Quarry Labs",
    queueName: "Billing",
    ivr: "Press 3",
    intent: "Overdue invoice & late fee",
    suggested: "Resolved",
    script: [
      { speaker: "AI", text: "Thanks for calling Veridian billing. I can see an overdue balance on the Quarry Labs account — connecting you to a specialist.", delay: 1 },
      { speaker: "Caller", text: "Hi, I'm calling about invoice 0502. We never received it and now it shows as overdue with a late fee.", delay: 3, mood: -1 },
      { speaker: "Caller", text: "Honestly this is the second time this year. I need this sorted today.", delay: 4, mood: -2 },
      { speaker: "Agent", text: "I'm sorry about that, Owen. I can see the invoice here and I'll make this right.", delay: 4, mood: 1 },
      { speaker: "Caller", text: "Can you send me a payment link? Our AP team can pay it this afternoon.", delay: 4, mood: 1 },
      { speaker: "Agent", text: "Absolutely — I'm waiving the late fee and texting you a secure payment link now.", delay: 4, mood: 2 },
      { speaker: "Caller", text: "Great, got it. Thanks for the quick help.", delay: 4, mood: 2 },
    ],
  },
  {
    id: "sso-outage",
    callerName: "Priya Raman",
    callerPhone: "+1 (212) 555-0188",
    accountName: "Arclight Bank",
    queueName: "Technical Support",
    ivr: "Press 2",
    intent: "SSO login loop · outage",
    suggested: "Escalated",
    script: [
      { speaker: "AI", text: "Welcome back to Veridian support. I see an open Critical ticket for Arclight Bank — routing you to a senior engineer.", delay: 1 },
      { speaker: "Caller", text: "Our advisors still can't log in. The SSO login keeps looping after the certificate change.", delay: 3, mood: -1 },
      { speaker: "Caller", text: "This is urgent — we have clients waiting and the whole branch is down.", delay: 4, mood: -2 },
      { speaker: "Agent", text: "Understood, Priya. I'm re-uploading your IdP metadata and invalidating the stale sessions right now.", delay: 4, mood: 1 },
      { speaker: "Caller", text: "Some people are in, but half the team is still locked out.", delay: 5, mood: -1 },
      { speaker: "Agent", text: "I'm escalating to our on-call engineer and opening a Critical ticket so you get updates every 15 minutes.", delay: 4, mood: 1 },
      { speaker: "Caller", text: "Okay. Please keep me posted.", delay: 3 },
    ],
  },
  {
    id: "expansion",
    callerName: "Amara Okafor",
    callerPhone: "+1 (415) 555-0142",
    accountName: "Corvane Systems",
    queueName: "Sales",
    ivr: "Press 1",
    intent: "Seat expansion · 400 seats",
    suggested: "Sale Closed",
    script: [
      { speaker: "AI", text: "Hi Amara, connecting you to your account team about your seat usage.", delay: 1 },
      { speaker: "Caller", text: "Hi! Finance approved the expansion — we want to add the 400 seats for EMEA.", delay: 3, mood: 1 },
      { speaker: "Agent", text: "Fantastic. That qualifies for the 10% volume discount, co-termed with your renewal.", delay: 4, mood: 1 },
      { speaker: "Caller", text: "Perfect. Can we also add the AI voice add-on for the support team?", delay: 4, mood: 1 },
      { speaker: "Agent", text: "Yes — I'll bundle it into the same order form so there's one signature.", delay: 4, mood: 1 },
      { speaker: "Caller", text: "Send it over and I'll sign today.", delay: 3, mood: 2 },
    ],
  },
  {
    id: "dealer-parts",
    callerName: "Lukas Brenner",
    callerPhone: "+49 89 555 0177",
    accountName: "Teraform Industrial",
    queueName: "Technical Support",
    ivr: "Press 2",
    intent: "Dealer portal stock",
    suggested: "Resolved",
    script: [
      { speaker: "AI", text: "Guten Tag, Lukas. Routing you to dealer portal support.", delay: 1 },
      { speaker: "Caller", text: "The dealer portal isn't showing updated parts stock since this morning.", delay: 3, mood: -1 },
      { speaker: "Agent", text: "Let me check the inventory connector. I see the last sync stalled at 06:10.", delay: 4 },
      { speaker: "Agent", text: "I've triggered a resync — parts availability should refresh within five minutes.", delay: 5, mood: 1 },
      { speaker: "Caller", text: "Refreshed now, I can see stock again. Danke!", delay: 5, mood: 2 },
    ],
  },
  {
    id: "new-lead",
    callerName: "Jordan Blake",
    callerPhone: "+1 (305) 555-0101",
    accountName: null,
    queueName: "Sales",
    ivr: "Press 1",
    intent: "New 120-seat contact center evaluation",
    suggested: "Callback Scheduled",
    script: [
      { speaker: "AI", text: "Thanks for calling Veridian sales. May I have your name and company?", delay: 1 },
      { speaker: "Caller", text: "Jordan Blake, Brightline Health. We're replacing our contact center platform for 120 agents.", delay: 3, mood: 1 },
      { speaker: "Agent", text: "Great timing — we can run a pilot with AI voice agents and your existing numbers.", delay: 4, mood: 1 },
      { speaker: "Caller", text: "Can you send pricing and set up a demo with our CX director next week?", delay: 4 },
      { speaker: "Agent", text: "Absolutely. I'll schedule a callback for Tuesday and send the pricing today.", delay: 4, mood: 1 },
    ],
  },
];

export function outboundScript(firstName: string, topic: string): ScriptLine[] {
  return [
    { speaker: "Caller", text: `Hello, this is ${firstName}.`, delay: 2 },
    { speaker: "Agent", text: `Hi ${firstName}, it's your account team at Veridian calling about ${topic}. Is now a good time?`, delay: 3, mood: 1 },
    { speaker: "Caller", text: "Sure, I have a few minutes.", delay: 3, mood: 1 },
    { speaker: "Agent", text: "Great — I wanted to walk you through the next step and answer any questions.", delay: 4 },
    { speaker: "Caller", text: "Sounds good. Send me the details by email and let's follow up later this week.", delay: 4, mood: 1 },
  ];
}

export const VOICEMAIL_SCRIPT: ScriptLine[] = [{ speaker: "AI", text: "No answer — the call went to voicemail. Drop a pre-recorded message or hang up.", delay: 3 }];
