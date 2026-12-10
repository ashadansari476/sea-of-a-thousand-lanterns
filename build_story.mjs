import fs from "node:fs";

const FULL_SCENES = {
  // ================= ACT 1: A NOBODY WITH A SPARK =================
  act1_beat1_wake: {
    id: "act1_beat1_wake",
    act: 1,
    speaker: "Narrator",
    text: "Day 1 on Lantern Quay. Salt wind rattles the shutters of your rented cot (6c/day). Outside, harbor bells toll: Magistrate Corvin Thorne has banned the Festival of the First Lantern and arrested Old Keeper Dov Maren for refusing to douse the lighthouse.",
    choices: [
      {
        label: "Rush to the dockside court to witness Keeper Maren's hearing",
        nextScene: "act1_beat2_hearing",
        effects: { setFlag: { witnessed_hearing: true }, skillUp: { Stealth: 2 } },
      },
      {
        label: "Meet your childhood sweetheart Talia at the harbor stalls first",
        nextScene: "act1_beat2_hearing",
        effects: { harmony: 3, setFlag: { met_talia_early: true }, skillUp: { Charm: 2 } },
      },
      {
        label: "Check the harbor noticeboard and earn quick coin before the hearing (+15c)",
        nextScene: "act1_beat2_hearing",
        effects: { coins: 15, skillUp: { Business: 2 } },
      },
    ],
  },
  act1_beat2_hearing: {
    id: "act1_beat2_hearing",
    act: 1,
    speaker: "Magistrate Corvin Thorne",
    text: "'Keeper Maren's beacon guides smugglers!' Thorne barks, waving a warrant. Beside the dock, Quiet Ledger agent Samuel Adeyemi whispers to you: the Magistrate's seal is forged, and Maren's granddaughter is hiding near the pier.",
    choices: [
      {
        label: "Speak out publicly against the forged warrant (Brave • +6 Heat, +12 Support)",
        nextScene: "act1_beat3_gather",
        effects: {
          heat: 6,
          island: { id: "lantern_quay", support: 12 },
          skillUp: { Leadership: 4 },
          delayed: { inDays: 2, effects: { harmony: 4 }, text: "Dockworkers praise your courage across the Quay." },
        },
      },
      {
        label: "Slip quietly to Maren's granddaughter and copy Thorne's duplicate files (Stealth)",
        nextScene: "act1_beat3_gather",
        effects: {
          heat: 2,
          island: { id: "lantern_quay", support: 10, trueLedgerPageFound: true },
          skillUp: { Stealth: 4, Business: 2 },
        },
      },
      {
        label: "Keep your head down to stay off Thorne's radar (-2 Heat, Secret logged)",
        nextScene: "act1_beat3_gather",
        effects: {
          heat: -2,
          setFlag: { hid_at_hearing: true },
          skillUp: { Stealth: 2 },
        },
      },
    ],
  },
  act1_beat3_gather: {
    id: "act1_beat3_gather",
    act: 1,
    speaker: "Samuel Adeyemi (Quiet Ledger)",
    text: "'To relight the lighthouse on Festival night, we need the harbor workers, the interfaith halls, and proof of Thorne's forgery. How do you rally Lantern Quay?'",
    choices: [
      {
        label: "Unite the Faith Halls and present the duplicate ledger to the townsfolk",
        nextScene: "act1_beat4_festival",
        effects: {
          harmony: 8,
          island: { id: "lantern_quay", support: 15, trueLedgerPageFound: true },
          skillUp: { Negotiation: 3, Charm: 2 },
        },
      },
      {
        label: "Lead a midnight dockworker rescue to free Keeper Maren from the watchhouse",
        nextScene: "act1_beat4_festival",
        effects: {
          heat: 8,
          island: { id: "lantern_quay", support: 14, trueLedgerPageFound: true },
          skillUp: { Combat: 3, Seamanship: 2 },
        },
      },
    ],
  },
  act1_beat4_festival: {
    id: "act1_beat4_festival",
    act: 1,
    speaker: "High Inspector Ilse Varga (Sealed Dispatch)",
    text: "Seven lanterns blaze atop the lighthouse as thousands cheer! Magistrate Thorne flees in disgrace, and the first Page of the True Ledger is yours. A courier hands you a black-wax letter: 'The Throne knows your name.' The Sea Chart of all 8 islands opens.",
    choices: [
      {
        label: "Set sail into Act 2: The Archipelago & Factions",
        nextScene: "act2_open_sea",
        effects: {
          setFlag: { act1_complete: true },
          island: { id: "lantern_quay", support: 20, officialRemoved: true, systemicReformDone: true, trueLedgerPageFound: true },
        },
      },
    ],
  },

  // ================= ACT 2: THE ISLANDS & FACTIONS =================
  act2_open_sea: {
    id: "act2_open_sea",
    act: 2,
    speaker: "Ship's Log & Faction Envoy",
    text: "Your sloop rides the swell between the eight islands. Sail on the 2D Sea Chart (or explore any 2D Town) to remove corrupt officials, enact systemic reforms, and recover all 8 True Ledger pages—or engage the archipelago's major factions below.",
    choices: [
      {
        label: "[Faction] Parley with Red Ines Calloway of the Black Tide fleet",
        nextScene: "faction_black_tide",
        effects: {},
      },
      {
        label: "[Faction] Mediating a Council divide-and-rule shrine incident (+Harmony)",
        nextScene: "faction_interfaith_crisis",
        effects: {},
      },
      {
        label: "[Faction] Meet Mother Anwen & Jorin Vale of the Lantern Keepers",
        nextScene: "faction_lantern_keepers",
        effects: {},
      },
      {
        label: "[Act 3] Sail to Skyglass Isle for the Throne Assembly (Requires 6+ Liberated Islands)",
        conditions: { minLiberated: 6 },
        nextScene: "act3_assembly",
        effects: {},
      },
    ],
  },
  faction_black_tide: {
    id: "faction_black_tide",
    act: 2,
    speaker: "Red Ines Calloway (Black Tide Captain)",
    text: "'The Gilded Council calls us pirates because we refuse their Sea Tax. Strike a bargain with me: safe harbor for my crews, and the Black Tide will break Kessler's blockade when you march on Skyglass.'",
    choices: [
      {
        label: "Accept her bargain honestly and keep your word (Unlocks Siege & Naval support)",
        nextScene: "act2_open_sea",
        effects: { setFlag: { black_tide_ally: true }, heat: 4, skillUp: { Seamanship: 3 } },
      },
      {
        label: "Decline politely—you won't trade tolls for protection",
        nextScene: "act2_open_sea",
        effects: { harmony: 3, skillUp: { Negotiation: 2 } },
      },
    ],
  },
  faction_interfaith_crisis: {
    id: "faction_interfaith_crisis",
    act: 2,
    speaker: "Council Agent Provocateur",
    text: "A forged insult has been nailed to a shrine door to turn neighbors against one another while tax collectors seize unguarded shops. How do you intervene?",
    choices: [
      {
        label: "Expose the forged handwriting publicly and host a shared meal across all faiths",
        nextScene: "act2_open_sea",
        effects: { harmony: 10, coins: -15, skillUp: { Charm: 3, Leadership: 2 } },
      },
      {
        label: "Quietly track the agent who planted the forgery (-Heat, +Stealth)",
        nextScene: "act2_open_sea",
        effects: { harmony: 6, heat: -4, skillUp: { Stealth: 4 } },
      },
    ],
  },
  faction_lantern_keepers: {
    id: "faction_lantern_keepers",
    act: 2,
    speaker: "Mother Anwen & Jorin Vale",
    text: "The old reformers are split: Mother Anwen urges petitions and open courts, while young firebrand Jorin Vale demands burning every Council customs house.",
    choices: [
      {
        label: "Back Mother Anwen's rule-of-law petitions (+Harmony, lowers Heat)",
        nextScene: "act2_open_sea",
        effects: { setFlag: { keepers_moderate: true }, harmony: 6, heat: -5, skillUp: { Negotiation: 3 } },
      },
      {
        label: "Back Jorin Vale's militant harbor strike (+Combat, +Heat)",
        nextScene: "act2_open_sea",
        effects: { setFlag: { keepers_militant: true }, heat: 7, skillUp: { Combat: 3, Leadership: 2 } },
      },
    ],
  },

  // ================= ACT 3: THE FALL OF THE THRONE =================
  act3_assembly: {
    id: "act3_assembly",
    act: 3,
    speaker: "Lord Chancellor Aurelian Vask",
    text: "The Throne Assembly convenes beneath the glass dome of Skyglass Isle. Vask demands emergency powers to crush the 'rebellion.' Every island's delegate looks to you.",
    choices: [
      {
        label: "[THE LANTERN ENDING] Fill the empty 8th seat, relight the Great Lantern, and renew the Accord (8 Pages)",
        conditions: { minPages: 8 },
        nextScene: "act4_year1_charter",
        effects: { finalStand: "LANTERN", ending: "LANTERN", harmony: 12 },
      },
      {
        label: "[OPEN TRIAL ENDING] Present the True Ledger pages and convict Vask in open court (6+ Pages)",
        conditions: { minPages: 6 },
        nextScene: "act4_year1_charter",
        effects: { finalStand: "OPEN_TRIAL", ending: "OPEN_TRIAL" },
      },
      {
        label: "[THE ELECTION ENDING] Call an archipelago-wide Charter vote across all eight islands",
        nextScene: "act4_year1_charter",
        effects: { finalStand: "ELECTION", ending: "ELECTION" },
      },
      {
        label: "[THE SIEGE ENDING] Signal the allied fleets to shatter Admiral Kessler's blockade",
        nextScene: "act4_year1_charter",
        effects: { finalStand: "SIEGE", ending: "SIEGE", heat: 10 },
      },
      {
        label: "[NEGOTIATED SURRENDER] Accept High Inspector Varga's terms for Vask's quiet resignation",
        nextScene: "act4_year1_charter",
        effects: { finalStand: "NEGOTIATED", ending: "NEGOTIATED" },
      },
    ],
  },

  // ================= ACT 4: BUILDING THE SEA (5 SEASONS) =================
  act4_year1_charter: {
    id: "act4_year1_charter",
    act: 4,
    speaker: "Year 1 of 5 — The Constitutional Convention",
    text: "The Gilded Council has fallen. Now you must design the new government and ratify the Charter of Rights, blessed by every faith community across the sea.",
    choices: [
      {
        label: "Establish an elected Council of Islands with Open Courts & Freedom of Faith",
        nextScene: "act4_year2_ledger",
        effects: { nationalReform: "openCourts", harmony: 8, skillUp: { Leadership: 3 } },
      },
      {
        label: "Establish an elected Steward system with Free Press protections",
        nextScene: "act4_year2_ledger",
        effects: { nationalReform: "freePress", harmony: 6, skillUp: { Negotiation: 3 } },
      },
    ],
  },
  act4_year2_ledger: {
    id: "act4_year2_ledger",
    act: 4,
    speaker: "Year 2 of 5 — The Ledger Crisis",
    text: "Merchants panic as the falsified Ledger of Debts is opened. What do you decree for generations of inherited family debts?",
    choices: [
      {
        label: "Full Debt Amnesty & Fair Sea Tax (Wipes out predatory debts; temporary market shock)",
        nextScene: "act4_year3_fever",
        effects: { nationalReform: "debtAmnesty", coins: -40, harmony: 10 },
      },
      {
        label: "Partial Restitution Fund backed by seized Council treasuries",
        nextScene: "act4_year3_fever",
        effects: { nationalReform: "fairSeaTax", coins: 30, harmony: 5 },
      },
    ],
  },
  act4_year3_fever: {
    id: "act4_year3_fever",
    act: 4,
    speaker: "Year 3 of 5 — The Grey Fever Outbreak",
    text: "A virulent wave of Grey Fever sweeps the outer harbors, testing the clinics, schools, and medicine stores you built.",
    choices: [
      {
        label: "Mobilize Verdant Crown healers and fund emergency quarantine clinics (-50c, saves lives)",
        nextScene: "act4_year4_temptation",
        effects: { coins: -50, harmony: 8, skillUp: { Medicine: 4 } },
      },
      {
        label: "Organize neighborhood mutual-aid brigades across the faith halls",
        nextScene: "act4_year4_temptation",
        effects: { harmony: 6, skillUp: { Leadership: 3 } },
      },
    ],
  },
  act4_year4_temptation: {
    id: "act4_year4_temptation",
    act: 4,
    speaker: "Year 4 of 5 — The New Ledger Temptation",
    text: "Former Council merchants offer you a private 'advisor's share' of harbor tolls—250 coins—if you quietly exempt their shipping guild from audits.",
    choices: [
      {
        label: "Refuse the bribe and publish their offer in the Free Press (Keep your integrity)",
        nextScene: "act4_year5_handover",
        effects: { nationalReform: "freePress", harmony: 10, setFlag: { kept_integrity: true } },
      },
      {
        label: "Accept the 250c quietly (+250c, logs a Secret in the Ledger)",
        nextScene: "act4_year5_handover",
        effects: { coins: 250, setFlag: { took_year4_bribe: true } },
      },
    ],
  },
  act4_year5_handover: {
    id: "act4_year5_handover",
    act: 4,
    speaker: "Year 5 of 5 — The Handover",
    text: "Five years after the Lantern Quay spark, the archipelago stands on its own feet. How do you conclude your service?",
    choices: [
      {
        label: "Step back gracefully and hand leadership to the elected representatives",
        nextScene: "epilogue",
        effects: { nationalReform: "fairSeaTax", setFlag: { stepped_back: true } },
      },
      {
        label: "Remain as Keeper of the Lantern Quay lighthouse and mentor to new navigators",
        nextScene: "epilogue",
        effects: { nationalReform: "openCourts", setFlag: { became_keeper: true } },
      },
    ],
  },
  epilogue: {
    id: "epilogue",
    act: 5,
    speaker: "Chronicle of the Sea",
    text: "A generation later, eight lanterns burn bright across peaceful sea lanes.",
    choices: [],
  },
};

// Merge FULL_SCENES cleanly into data/worldData.js
let wd = fs.readFileSync("data/worldData.js", "utf8");
const startIdx = wd.indexOf("export const SCENES =");
const endIdx = wd.indexOf("export const RANDOM_EVENTS =");
const updated = wd.slice(0, startIdx) + "export const SCENES = " + JSON.stringify(FULL_SCENES, null, 2) + ";\n\n" + wd.slice(endIdx);
fs.writeFileSync("data/worldData.js", updated);
console.log("Merged", Object.keys(FULL_SCENES).length, "multi-act story scenes into data/worldData.js!");
