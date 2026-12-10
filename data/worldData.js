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
  "act1_beat1_wake": {
    "id": "act1_beat1_wake",
    "act": 1,
    "speaker": "Narrator",
    "text": "Day 1 on Lantern Quay. Salt wind rattles the shutters of your rented cot (6c/day). Outside, harbor bells toll: Magistrate Corvin Thorne has banned the Festival of the First Lantern and arrested Old Keeper Dov Maren for refusing to douse the lighthouse.",
    "choices": [
      {
        "label": "Rush to the dockside court to witness Keeper Maren's hearing",
        "nextScene": "act1_beat2_hearing",
        "effects": {
          "setFlag": {
            "witnessed_hearing": true
          },
          "skillUp": {
            "Stealth": 2
          }
        }
      },
      {
        "label": "Meet your childhood sweetheart Talia at the harbor stalls first",
        "nextScene": "act1_beat2_hearing",
        "effects": {
          "harmony": 3,
          "setFlag": {
            "met_talia_early": true
          },
          "skillUp": {
            "Charm": 2
          }
        }
      },
      {
        "label": "Check the harbor noticeboard and earn quick coin before the hearing (+15c)",
        "nextScene": "act1_beat2_hearing",
        "effects": {
          "coins": 15,
          "skillUp": {
            "Business": 2
          }
        }
      }
    ]
  },
  "act1_beat2_hearing": {
    "id": "act1_beat2_hearing",
    "act": 1,
    "speaker": "Magistrate Corvin Thorne",
    "text": "'Keeper Maren's beacon guides smugglers!' Thorne barks, waving a warrant. Beside the dock, Quiet Ledger agent Samuel Adeyemi whispers to you: the Magistrate's seal is forged, and Maren's granddaughter is hiding near the pier.",
    "choices": [
      {
        "label": "Speak out publicly against the forged warrant (Brave • +6 Heat, +12 Support)",
        "nextScene": "act1_beat3_gather",
        "effects": {
          "heat": 6,
          "island": {
            "id": "lantern_quay",
            "support": 12
          },
          "skillUp": {
            "Leadership": 4
          },
          "delayed": {
            "inDays": 2,
            "effects": {
              "harmony": 4
            },
            "text": "Dockworkers praise your courage across the Quay."
          }
        }
      },
      {
        "label": "Slip quietly to Maren's granddaughter and copy Thorne's duplicate files (Stealth)",
        "nextScene": "act1_beat3_gather",
        "effects": {
          "heat": 2,
          "island": {
            "id": "lantern_quay",
            "support": 10,
            "trueLedgerPageFound": true
          },
          "skillUp": {
            "Stealth": 4,
            "Business": 2
          }
        }
      },
      {
        "label": "Keep your head down to stay off Thorne's radar (-2 Heat, Secret logged)",
        "nextScene": "act1_beat3_gather",
        "effects": {
          "heat": -2,
          "setFlag": {
            "hid_at_hearing": true
          },
          "skillUp": {
            "Stealth": 2
          }
        }
      }
    ]
  },
  "act1_beat3_gather": {
    "id": "act1_beat3_gather",
    "act": 1,
    "speaker": "Samuel Adeyemi (Quiet Ledger)",
    "text": "'To relight the lighthouse on Festival night, we need the harbor workers, the interfaith halls, and proof of Thorne's forgery. How do you rally Lantern Quay?'",
    "choices": [
      {
        "label": "Unite the Faith Halls and present the duplicate ledger to the townsfolk",
        "nextScene": "act1_beat4_festival",
        "effects": {
          "harmony": 8,
          "island": {
            "id": "lantern_quay",
            "support": 15,
            "trueLedgerPageFound": true
          },
          "skillUp": {
            "Negotiation": 3,
            "Charm": 2
          }
        }
      },
      {
        "label": "Lead a midnight dockworker rescue to free Keeper Maren from the watchhouse",
        "nextScene": "act1_beat4_festival",
        "effects": {
          "heat": 8,
          "island": {
            "id": "lantern_quay",
            "support": 14,
            "trueLedgerPageFound": true
          },
          "skillUp": {
            "Combat": 3,
            "Seamanship": 2
          }
        }
      }
    ]
  },
  "act1_beat4_festival": {
    "id": "act1_beat4_festival",
    "act": 1,
    "speaker": "High Inspector Ilse Varga (Sealed Dispatch)",
    "text": "Seven lanterns blaze atop the lighthouse as thousands cheer! Magistrate Thorne flees in disgrace, and the first Page of the True Ledger is yours. A courier hands you a black-wax letter: 'The Throne knows your name.' The Sea Chart of all 8 islands opens.",
    "choices": [
      {
        "label": "Set sail into Act 2: The Archipelago & Factions",
        "nextScene": "act2_open_sea",
        "effects": {
          "setFlag": {
            "act1_complete": true
          },
          "island": {
            "id": "lantern_quay",
            "support": 20,
            "officialRemoved": true,
            "systemicReformDone": true,
            "trueLedgerPageFound": true
          }
        }
      }
    ]
  },
  "act2_open_sea": {
    "id": "act2_open_sea",
    "act": 2,
    "speaker": "Ship's Log & Faction Envoy",
    "text": "Your sloop rides the swell between the eight islands. Sail on the 2D Sea Chart (or explore any 2D Town) to remove corrupt officials, enact systemic reforms, and recover all 8 True Ledger pages—or engage the archipelago's major factions below.",
    "choices": [
      {
        "label": "[Faction] Parley with Red Ines Calloway of the Black Tide fleet",
        "nextScene": "faction_black_tide",
        "effects": {}
      },
      {
        "label": "[Faction] Mediating a Council divide-and-rule shrine incident (+Harmony)",
        "nextScene": "faction_interfaith_crisis",
        "effects": {}
      },
      {
        "label": "[Faction] Meet Mother Anwen & Jorin Vale of the Lantern Keepers",
        "nextScene": "faction_lantern_keepers",
        "effects": {}
      },
      {
        "label": "[Act 3] Sail to Skyglass Isle for the Throne Assembly (Requires 6+ Liberated Islands)",
        "conditions": {
          "minLiberated": 6
        },
        "nextScene": "act3_assembly",
        "effects": {}
      }
    ]
  },
  "faction_black_tide": {
    "id": "faction_black_tide",
    "act": 2,
    "speaker": "Red Ines Calloway (Black Tide Captain)",
    "text": "'The Gilded Council calls us pirates because we refuse their Sea Tax. Strike a bargain with me: safe harbor for my crews, and the Black Tide will break Kessler's blockade when you march on Skyglass.'",
    "choices": [
      {
        "label": "Accept her bargain honestly and keep your word (Unlocks Siege & Naval support)",
        "nextScene": "act2_open_sea",
        "effects": {
          "setFlag": {
            "black_tide_ally": true
          },
          "heat": 4,
          "skillUp": {
            "Seamanship": 3
          }
        }
      },
      {
        "label": "Decline politely—you won't trade tolls for protection",
        "nextScene": "act2_open_sea",
        "effects": {
          "harmony": 3,
          "skillUp": {
            "Negotiation": 2
          }
        }
      }
    ]
  },
  "faction_interfaith_crisis": {
    "id": "faction_interfaith_crisis",
    "act": 2,
    "speaker": "Council Agent Provocateur",
    "text": "A forged insult has been nailed to a shrine door to turn neighbors against one another while tax collectors seize unguarded shops. How do you intervene?",
    "choices": [
      {
        "label": "Expose the forged handwriting publicly and host a shared meal across all faiths",
        "nextScene": "act2_open_sea",
        "effects": {
          "harmony": 10,
          "coins": -15,
          "skillUp": {
            "Charm": 3,
            "Leadership": 2
          }
        }
      },
      {
        "label": "Quietly track the agent who planted the forgery (-Heat, +Stealth)",
        "nextScene": "act2_open_sea",
        "effects": {
          "harmony": 6,
          "heat": -4,
          "skillUp": {
            "Stealth": 4
          }
        }
      }
    ]
  },
  "faction_lantern_keepers": {
    "id": "faction_lantern_keepers",
    "act": 2,
    "speaker": "Mother Anwen & Jorin Vale",
    "text": "The old reformers are split: Mother Anwen urges petitions and open courts, while young firebrand Jorin Vale demands burning every Council customs house.",
    "choices": [
      {
        "label": "Back Mother Anwen's rule-of-law petitions (+Harmony, lowers Heat)",
        "nextScene": "act2_open_sea",
        "effects": {
          "setFlag": {
            "keepers_moderate": true
          },
          "harmony": 6,
          "heat": -5,
          "skillUp": {
            "Negotiation": 3
          }
        }
      },
      {
        "label": "Back Jorin Vale's militant harbor strike (+Combat, +Heat)",
        "nextScene": "act2_open_sea",
        "effects": {
          "setFlag": {
            "keepers_militant": true
          },
          "heat": 7,
          "skillUp": {
            "Combat": 3,
            "Leadership": 2
          }
        }
      }
    ]
  },
  "act3_assembly": {
    "id": "act3_assembly",
    "act": 3,
    "speaker": "Lord Chancellor Aurelian Vask",
    "text": "The Throne Assembly convenes beneath the glass dome of Skyglass Isle. Vask demands emergency powers to crush the 'rebellion.' Every island's delegate looks to you.",
    "choices": [
      {
        "label": "[THE LANTERN ENDING] Fill the empty 8th seat, relight the Great Lantern, and renew the Accord (8 Pages)",
        "conditions": {
          "minPages": 8
        },
        "nextScene": "act4_year1_charter",
        "effects": {
          "finalStand": "LANTERN",
          "ending": "LANTERN",
          "harmony": 12
        }
      },
      {
        "label": "[OPEN TRIAL ENDING] Present the True Ledger pages and convict Vask in open court (6+ Pages)",
        "conditions": {
          "minPages": 6
        },
        "nextScene": "act4_year1_charter",
        "effects": {
          "finalStand": "OPEN_TRIAL",
          "ending": "OPEN_TRIAL"
        }
      },
      {
        "label": "[THE ELECTION ENDING] Call an archipelago-wide Charter vote across all eight islands",
        "nextScene": "act4_year1_charter",
        "effects": {
          "finalStand": "ELECTION",
          "ending": "ELECTION"
        }
      },
      {
        "label": "[THE SIEGE ENDING] Signal the allied fleets to shatter Admiral Kessler's blockade",
        "nextScene": "act4_year1_charter",
        "effects": {
          "finalStand": "SIEGE",
          "ending": "SIEGE",
          "heat": 10
        }
      },
      {
        "label": "[NEGOTIATED SURRENDER] Accept High Inspector Varga's terms for Vask's quiet resignation",
        "nextScene": "act4_year1_charter",
        "effects": {
          "finalStand": "NEGOTIATED",
          "ending": "NEGOTIATED"
        }
      }
    ]
  },
  "act4_year1_charter": {
    "id": "act4_year1_charter",
    "act": 4,
    "speaker": "Year 1 of 5 — The Constitutional Convention",
    "text": "The Gilded Council has fallen. Now you must design the new government and ratify the Charter of Rights, blessed by every faith community across the sea.",
    "choices": [
      {
        "label": "Establish an elected Council of Islands with Open Courts & Freedom of Faith",
        "nextScene": "act4_year2_ledger",
        "effects": {
          "nationalReform": "openCourts",
          "harmony": 8,
          "skillUp": {
            "Leadership": 3
          }
        }
      },
      {
        "label": "Establish an elected Steward system with Free Press protections",
        "nextScene": "act4_year2_ledger",
        "effects": {
          "nationalReform": "freePress",
          "harmony": 6,
          "skillUp": {
            "Negotiation": 3
          }
        }
      }
    ]
  },
  "act4_year2_ledger": {
    "id": "act4_year2_ledger",
    "act": 4,
    "speaker": "Year 2 of 5 — The Ledger Crisis",
    "text": "Merchants panic as the falsified Ledger of Debts is opened. What do you decree for generations of inherited family debts?",
    "choices": [
      {
        "label": "Full Debt Amnesty & Fair Sea Tax (Wipes out predatory debts; temporary market shock)",
        "nextScene": "act4_year3_fever",
        "effects": {
          "nationalReform": "debtAmnesty",
          "coins": -40,
          "harmony": 10
        }
      },
      {
        "label": "Partial Restitution Fund backed by seized Council treasuries",
        "nextScene": "act4_year3_fever",
        "effects": {
          "nationalReform": "fairSeaTax",
          "coins": 30,
          "harmony": 5
        }
      }
    ]
  },
  "act4_year3_fever": {
    "id": "act4_year3_fever",
    "act": 4,
    "speaker": "Year 3 of 5 — The Grey Fever Outbreak",
    "text": "A virulent wave of Grey Fever sweeps the outer harbors, testing the clinics, schools, and medicine stores you built.",
    "choices": [
      {
        "label": "Mobilize Verdant Crown healers and fund emergency quarantine clinics (-50c, saves lives)",
        "nextScene": "act4_year4_temptation",
        "effects": {
          "coins": -50,
          "harmony": 8,
          "skillUp": {
            "Medicine": 4
          }
        }
      },
      {
        "label": "Organize neighborhood mutual-aid brigades across the faith halls",
        "nextScene": "act4_year4_temptation",
        "effects": {
          "harmony": 6,
          "skillUp": {
            "Leadership": 3
          }
        }
      }
    ]
  },
  "act4_year4_temptation": {
    "id": "act4_year4_temptation",
    "act": 4,
    "speaker": "Year 4 of 5 — The New Ledger Temptation",
    "text": "Former Council merchants offer you a private 'advisor's share' of harbor tolls—250 coins—if you quietly exempt their shipping guild from audits.",
    "choices": [
      {
        "label": "Refuse the bribe and publish their offer in the Free Press (Keep your integrity)",
        "nextScene": "act4_year5_handover",
        "effects": {
          "nationalReform": "freePress",
          "harmony": 10,
          "setFlag": {
            "kept_integrity": true
          }
        }
      },
      {
        "label": "Accept the 250c quietly (+250c, logs a Secret in the Ledger)",
        "nextScene": "act4_year5_handover",
        "effects": {
          "coins": 250,
          "setFlag": {
            "took_year4_bribe": true
          }
        }
      }
    ]
  },
  "act4_year5_handover": {
    "id": "act4_year5_handover",
    "act": 4,
    "speaker": "Year 5 of 5 — The Handover",
    "text": "Five years after the Lantern Quay spark, the archipelago stands on its own feet. How do you conclude your service?",
    "choices": [
      {
        "label": "Step back gracefully and hand leadership to the elected representatives",
        "nextScene": "epilogue",
        "effects": {
          "nationalReform": "fairSeaTax",
          "setFlag": {
            "stepped_back": true
          }
        }
      },
      {
        "label": "Remain as Keeper of the Lantern Quay lighthouse and mentor to new navigators",
        "nextScene": "epilogue",
        "effects": {
          "nationalReform": "openCourts",
          "setFlag": {
            "became_keeper": true
          }
        }
      }
    ]
  },
  "epilogue": {
    "id": "epilogue",
    "act": 5,
    "speaker": "Chronicle of the Sea",
    "text": "A generation later, eight lanterns burn bright across peaceful sea lanes.",
    "choices": []
  }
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
