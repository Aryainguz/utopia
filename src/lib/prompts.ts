/**
 * Evening questions, sent as local notifications a few nights a week.
 * One idea per line. Tapping a "write" prompt opens the composer with the question;
 * a "read" prompt opens the feed. Never claim things we can't know (no fake counts).
 */
export type Prompt = { title: string; body: string; action: "write" | "read" };

export const PROMPTS: Prompt[] = [
  { title: "What do you believe that almost no one around you does?", body: "Say it here. No name attached.", action: "write" },
  { title: "The thought you keep almost saying out loud.", body: "Tonight is a good night for it.", action: "write" },
  { title: "What are you pretending not to care about?", body: "Nobody here knows it's you.", action: "write" },
  { title: "Something you learned the hard way this year?", body: "Someone younger needs to read it.", action: "write" },
  { title: "An unpopular opinion you'd defend calmly.", body: "Utopia is listening.", action: "write" },
  { title: "What would you tell your 15-year-old self?", body: "One line is enough.", action: "write" },
  { title: "What's quietly worrying you?", body: "Writing it down helps. Anonymously, even more.", action: "write" },
  { title: "What made you feel alive this week?", body: "Small things count.", action: "write" },
  { title: "Who do you miss but won't text?", body: "You don't have to name them.", action: "write" },
  { title: "A question you're scared to ask in person.", body: "Ask it here instead.", action: "write" },
  { title: "If it could never be traced back to you, what would you say?", body: "That's what this place is for.", action: "write" },
  { title: "Be honest: what are you proud of right now?", body: "No humility required.", action: "write" },
  { title: "Something you changed your mind about.", body: "Changing your mind is underrated.", action: "write" },
  { title: "One sentence about today.", body: "That's the whole assignment.", action: "write" },
  { title: "What's overrated? What's underrated?", body: "Pick one. Defend it.", action: "write" },
  { title: "What would you do if you weren't afraid of being judged?", body: "Start by writing it.", action: "write" },
  { title: "Read something honest tonight.", body: "No ads, no likes. Just people.", action: "read" },
  { title: "Real thoughts. No faces.", body: "A few minutes of honesty before bed?", action: "read" },
];

/** Questions only members of an organisation get, to bring its feed to life. */
export const orgPrompts = (org: string): Prompt[] => [
  { title: `What does nobody at ${org} talk about?`, body: `Only verified ${org} people will see it, if you choose.`, action: "write" },
  { title: `One thing you'd change about ${org} tomorrow.`, body: "Say it without a name.", action: "write" },
  { title: `What's ${org} like at night?`, body: "Tell the people who get it.", action: "write" },
];
