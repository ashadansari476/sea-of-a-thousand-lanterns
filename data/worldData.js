export const ISLANDS_DATA = {
  lantern_quay: {
    id: "lantern_quay",
    name: "Lantern Quay",
    x: 150, y: 310, color: "#f59e0b",
    official: "Magistrate Corvin Thorne",
    motive: "Fear of poverty",
    weakness: "Cowardice under public scrutiny; duplicate files",
    reform: "Open Courts",
    fare: 0,
    routes: [
      { label: "Evidence: Expose Thorne's duplicate forged files in public court", skill: "Business", heat: 4, support: 25, page: true },
      { label: "Persuasion: Rally the interfaith halls and harbor workers to petition", skill: "Charm", heat: 2, support: 30, page: true },
      { label: "Daring Rescue: Free Keeper Dov Maren at midnight", skill: "Stealth", heat: 8, support: 20, page: true },
    ],
  },
  saffron_reach: {
    id: "saffron_reach",
    name: "Saffron Reach",
    x: 290, y: 170, color: "#fb923c",
    official: "Lady Seraphina Gold",
    motive: "Believes the poor waste resources",
    weakness: "Vanity and love of admiration",
    reform: "Price Caps & Trading Guild",
    fare: 25,
    routes: [
      { label: "Business Competition: Undercut her spice monopoly with a cooperative market", skill: "Business", heat: 3, support: 28, page: true },
      { label: "Persuasion: Appeal to her vanity to endow a public grain hall", skill: "Charm", heat: 1, support: 25, page: true },
      { label: "Evidence: Leak her medicine-hoarding ledgers to the guild", skill: "Negotiation", heat: 6, support: 30, page: true },
    ],
  },
  ember_shoals: {
    id: "ember_shoals",
    name: "Ember Shoals",
    x: 270, y: 390, color: "#ef4444",
    official: "Admiral Dorian Kessler",
    motive: "Loyalty to fleet and hatred of disorder",
    weakness: "Easily provoked; respects courage",
    reform: "Shipyard Cooperatives",
    fare: 30,
    routes: [
      { label: "Duel of Honor: Challenge Kessler before his own captains", skill: "Combat", heat: 6, support: 32, page: true },
      { label: "Mutiny: Free the prison barge crews and seize the harbor chain", skill: "Leadership", heat: 10, support: 28, page: true },
      { label: "Negotiation: Win over his honest naval lieutenants", skill: "Negotiation", heat: 3, support: 25, page: true },
    ],
  },
  pearlwater: {
    id: "pearlwater",
    name: "Pearlwater",
    x: 440, y: 270, color: "#38bdf8",
    official: "Tax Collector Maribel Crane",
    motive: "Obsession with balanced books",
    weakness: "Auditable ledger; private guilt about her sister",
    reform: "Divers' Debt Amnesty",
    fare: 30,
    routes: [
      { label: "Audit Evidence: Prove her pearl quotas violate the original Accord", skill: "Business", heat: 4, support: 30, page: true },
      { label: "Persuasion: Deliver her estranged sister's letter and appeal to her conscience", skill: "Charm", heat: 1, support: 28, page: true },
      { label: "Divers' Strike: Organize a peaceful harbor-wide diving halt", skill: "Leadership", heat: 6, support: 32, page: true },
    ],
  },
  verdant_crown: {
    id: "verdant_crown",
    name: "Verdant Crown",
    x: 560, y: 140, color: "#4ade80",
    official: "Apothecary-General Lucan Roth",
    motive: "Lost family to plague; hoards control",
    weakness: "Shamed by the healers he trained",
    reform: "Public Clinic Network",
    fare: 35,
    routes: [
      { label: "Healers' Strike: Unite Kenji, Zainab, Sanjay, and Mei Lin to open a free clinic", skill: "Medicine", heat: 3, support: 35, page: true },
      { label: "Persuasion: Remind Roth of his healer's oath", skill: "Negotiation", heat: 2, support: 28, page: true },
      { label: "Infiltration: Unlock his hoarded grey-fever tonic vaults", skill: "Stealth", heat: 7, support: 30, page: true },
    ],
  },
  galehaven: {
    id: "galehaven",
    name: "Galehaven",
    x: 590, y: 370, color: "#a78bfa",
    official: "Warden Isolde Brandt",
    motive: "Promised a Throne seat",
    weakness: "Ambition; exposure to her superiors",
    reform: "Land Restitution",
    fare: 40,
    routes: [
      { label: "Farmers' Election: Organize a binding valley-wide agricultural vote", skill: "Leadership", heat: 4, support: 32, page: true },
      { label: "Grain Buyout: Purchase the quota grain at fair market prices", skill: "Business", heat: 2, support: 28, page: true },
      { label: "Expose Bribe: Reveal Vask's empty promise of a Throne seat", skill: "Stealth", heat: 6, support: 30, page: true },
    ],
  },
  frostveil: {
    id: "frostveil",
    name: "Frostveil",
    x: 730, y: 190, color: "#93c5fd",
    official: "High Inspector Ilse Varga",
    motive: "Believes Council prevents another Drowned War",
    weakness: "Reads true history; turns when shown Accord violations",
    reform: "Public Archives",
    fare: 50,
    requiresLiberated: 4,
    routes: [
      { label: "Persuasion with Evidence: Show Varga the True Ledger pages", skill: "Negotiation", heat: 2, support: 35, page: true },
      { label: "Heist: Steal the Watch Ledger from the ice citadel", skill: "Stealth", heat: 9, support: 28, page: true },
      { label: "Battle of Wits: Outmaneuver her spy network publicly", skill: "Performance", heat: 5, support: 30, page: true },
    ],
  },
  skyglass_isle: {
    id: "skyglass_isle",
    name: "Skyglass Isle",
    x: 840, y: 300, color: "#fde047",
    official: "Lord Chancellor Aurelian Vask",
    motive: "Legacy and reputation",
    weakness: "Cannot bear losing face publicly",
    reform: "Renewed Lantern Accord",
    fare: 55,
    requiresLiberated: 6,
    routes: [],
  },
};

export const SCENES = {
  act1_beat1_wake: {
    id: "act1_beat1_wake",
    speaker: "Narrator",
    text: "Salt wind rattles the shutters of your rented cot on Lantern Quay. Outside, bells toll for Old Keeper Dov Maren—arrested for refusing to douse the lighthouse before the banned Lantern Festival.",
    choices: [
      {
        label: "Hurry to Magistrate Thorne's dockside court to witness the hearing",
        nextScene: "act1_beat2_hearing",
        effects: { setFlag: { witnessed_hearing: true }, skillUp: { Stealth: 2 } },
      },
      {
        label: "Meet your childhood sweetheart Talia by the harbor stalls first",
        nextScene: "act1_beat2_hearing",
        effects: { harmony: 2, setFlag: { spoke_with_talia: true }, skillUp: { Charm: 2 } },
      },
    ],
  },
  act1_beat2_hearing: {
    id: "act1_beat2_hearing",
    speaker: "Magistrate Corvin Thorne",
    text: "'Keeper Maren's beacon invites smugglers!' Thorne barks, waving a freshly inked warrant. Beside the dock, Quiet Ledger clerk Samuel Adeyemi catches your eye—the seal on Thorne's warrant is forged.",
    choices: [
      {
        label: "Challenge the forged seal aloud in front of the harbor crowd (Risky)",
        nextScene: "act1_beat4_festival",
        effects: {
          heat: 6,
          island: { id: "lantern_quay", support: 15, trueLedgerPageFound: true },
          skillUp: { Leadership: 3 },
        },
      },
      {
        label: "Slip quietly to Keeper Maren's granddaughter and copy Thorne's duplicate ledger",
        nextScene: "act1_beat4_festival",
        effects: {
          heat: 2,
          island: { id: "lantern_quay", support: 12, trueLedgerPageFound: true },
          skillUp: { Stealth: 3, Business: 2 },
        },
      },
    ],
  },
  act1_beat4_festival: {
    id: "act1_beat4_festival",
    speaker: "High Inspector Ilse Varga (Sealed Dispatch)",
    text: "Seven lanterns blaze above Lantern Quay as the community unites! A courier presses a wax-sealed note into your hand: 'The Throne knows your name.' Use the 2D Sea Map above to sail between islands and liberate the archipelago.",
    choices: [
      {
        label: "Set sail across the Sea of a Thousand Lanterns (Enter Act 2 Open Sea)",
        nextScene: "act2_open_sea",
        effects: {
          setFlag: { act1_complete: true },
          island: { id: "lantern_quay", support: 25, officialRemoved: true, systemicReformDone: true, trueLedgerPageFound: true },
        },
      },
    ],
  },
  act2_open_sea: {
    id: "act2_open_sea",
    speaker: "Ship's Log & Sea Chart",
    text: "Click any island on the 2D Sea Canvas (or steer with WASD / Arrow Keys) to sail there and dock. Liberate at least 6 islands—including Frostveil—to unlock the Throne Assembly on Skyglass Isle.",
    choices: [
      {
        label: "Convene the Throne Assembly on Skyglass Isle (Requires 6+ Liberated Islands)",
        conditions: { minLiberated: 6 },
        nextScene: "act3_assembly",
        effects: {},
      },
    ],
  },
  act3_assembly: {
    id: "act3_assembly",
    speaker: "Lord Chancellor Aurelian Vask",
    text: "In the glass rotunda of Skyglass Isle, every island's delegate awaits the vote on emergency powers. How do you end the Gilded Council's rule?",
    choices: [
      {
        label: "[LANTERN ENDING] Fill the empty eighth seat and renew the original Lantern Accord (8 Pages)",
        conditions: { minPages: 8 },
        nextScene: "act4_building",
        effects: { finalStand: "LANTERN", ending: "LANTERN" },
      },
      {
        label: "[OPEN TRIAL] Convict Vask in open court with the True Ledger (6+ Pages)",
        conditions: { minPages: 6 },
        nextScene: "act4_building",
        effects: { finalStand: "OPEN_TRIAL", ending: "OPEN_TRIAL" },
      },
      {
        label: "[ELECTION] Call an archipelago-wide Charter vote",
        nextScene: "act4_building",
        effects: { finalStand: "ELECTION", ending: "ELECTION" },
      },
      {
        label: "[SIEGE] Break Admiral Kessler's blockade with allied ships",
        nextScene: "act4_building",
        effects: { finalStand: "SIEGE", ending: "SIEGE" },
      },
      {
        label: "[NEGOTIATED SURRENDER] Accept Varga's amnesty terms for Vask's resignation",
        nextScene: "act4_building",
        effects: { finalStand: "NEGOTIATED", ending: "NEGOTIATED" },
      },
    ],
  },
  act4_building: {
    id: "act4_building",
    speaker: "Council of Islands",
    text: "Over five seasons of rebuilding—enacting Debt Amnesty, Open Courts, Fair Sea Tax, and Free Press—you shepherd the archipelago through the Year 3 Grey Fever and Year 4 temptations to the Year 5 Handover.",
    choices: [
      {
        label: "Ratify all four National Reforms and complete the 5-Year Handover",
        nextScene: "epilogue",
        effects: {
          nationalReform: "debtAmnesty",
          setFlag: { act4_complete: true },
        },
      },
    ],
  },
  epilogue: {
    id: "epilogue",
    speaker: "Chronicle of the Sea",
    text: "Years later, eight lanterns burn across peaceful sea lanes. Every island keeps its customs, the Ledger is open to all, and your name is remembered beside the Seven Lamplighters.",
    choices: [],
  },
};

export const RANDOM_EVENTS = Array.from({ length: 40 }, (_, i) => ({
  id: `event_${i + 1}`,
  title: [
    "Squall off the Shoals", "Black Tide Toll", "Market Spice Surge", "Quiet Ledger Whisper",
    "Interfaith Bread-Breaking", "Council Inspector Sweep", "Harbor Soup Kitchen", "Stray Carrier Gull",
    "Smuggler's Map", "Healer's Supply Shortage", "Festival Lantern Repair", "Rival's Public Challenge",
    "Dockworker Strike", "Forged Tax Receipt", "Midnight Lighthouse Signal", "Gossip at the Tea House",
    "Merchant Guild Caravan", "Sunken Accord Relic", "Watch Ledger Leak", "Old Friend's Visit",
    "Monsoon Rainstorm", "Shipyard Timber Windfall", "Barge Prisoner Escape", "Pearl Diver's Song",
    "Apothecary Herb Trail", "Vineyard Harvest", "Frostveil Courier", "Skyglass Rumor",
    "Borrowed Shawl Clue", "Street Musician's Ballad", "Shrine Vandalism Investigation", "Joint Prayer Vigil",
    "Debt Collector Confrontation", "Apprentice Scribe's Tip", "Sea Turtle Nesting", "Harbor Fogbank",
    "Night Market Bargain", "Town Crier Proclamation", "Sailmaker's Gift", "Starlight Navigation"
  ][i],
  weight: 10 + (i % 5),
  effects: { coins: (i % 2 === 0 ? 5 : -3), harmony: (i % 3 === 0 ? 1 : 0) },
}));
