/*
  EVERYTHING YOU MIGHT WANT TO CHANGE IS IN THIS FILE:
  names, looks, jokes, dialogue and the link.

  - Each "..." is one text box. Add or remove boxes freely, just keep the commas.
  - {sister} and {brother} are replaced by the names below.
  - To use a " inside a text, write \" instead.
*/
window.CONTENT = {
  sister: "Lau",
  brother: "Aaron",

  spotifyUrl: "https://www.spotify.com/dk-da/duo/join/invite/x7yyYb4XC61Xb05/",

  // ---------- LOOKS ----------
  brotherLook: {
    hair: "#1f1b26",       // almost black. Any colour code works
    mess: 0.75,            // 0.6 = a bit messy, 1 = very messy, 1.3 = out of control
    longHair: true,        // true or false
    skin: "#f2c29b",
    eyes: "#3b2a24",
    shirt: "#f58220",      // orange, with a ninja swirl on the front
    shirtSwirl: true,      // true or false
    glasses: false,        // true or false
    beard: "light"         // "none", "light" or "full"
  },
  sisterLook: {
    hair: "#33222b",
    longHair: true,        // true or false
    skin: "#f2c29b",
    jacket: "#c9584a",
    scarf: "#ffd166",
    trousers: "#4a6fa8",
    glasses: true          // true or false
  },

  beanieColor: "#3fae9a",

  // ---------- TITLE SCREEN AND BUTTONS ----------
  title: "{sister}'s World",
  subtitle: "Somewhere in the snow, there's a chest.",
  start: "Start exploring",
  resume: "Continue",
  restart: "Start over",
  helpKeys: "Walk with the arrow keys or WASD. Press Space to look, talk and open.",
  helpTouch: "Drag anywhere to walk. Tap to look, talk and open.",
  next: "[space]",               // the button in every text box
  look: "Look",
  talk: "Talk",
  open: "Open",
  gotSock: "You got one old sock",
  gotBeanie: "You got a beanie",
  gotKey: "You got the key",

  // ---------- SIGNS AND HOUSES ----------
  signs: {
    welcome: ["Welcome, {sister}!",
              "There's a gift hidden in this world. It's in the last chest, at the very top of the hill.",
              "West: the forest.\nEast: the frozen lake.\nNorth: the hilltop."],
    forest: ["The Forest.", "If you get lost: you're not lost. You're exploring."],
    lake: ["The Frozen Lake.", "The ice is slippery. Please don't disturb the dog, he's fishing."],
    hill: ["The Hilltop.", "One chest. It's been making noises."],
    deadEnd: ["Dead end.", "But a really nice one, right?"],
    lastChest: ["THE LAST CHEST.", "Fragile. Slightly confused. This side up."]
  },
  houses: {
    sister: ["It's your house. The door is locked, because the adventure is out here."],
    brother: ["There's a game running on the computer.",
              "But the chair is empty.",
              "He's probably stuck on the toilet, like always."],
    other: ["Nobody answers. It smells like cinnamon in there."]
  },
  tree: ["A very big tree. Somebody spent a whole day on those lights."],

  // ---------- CHARACTERS ----------
  // The cat says ONE line per visit, in this order. The last line repeats forever.
  // After every visit Lau sneezes a few times.
  cat: {
    name: "Cat",
    visits: ["Miaooww",
             "Miaooww",
             "...",
             "If you don't have food, stop petting me, Human"]
  },
  sneeze: "ACHOO!",
  sneezeTimes: 3,
  turtle: {
    name: "Turtle",
    thought: "hmm, reminds me of someone",   // Lau's thought bubble, the first time
    // Repeats until Lau has heard the joke AND talked to the dog after that:
    joke: ["I came in here for a quick look.", "That was in spring."],
    // Then the turtle has knitted something:
    beanie: ["Looks cold out here, Stranger.",
             "Luckily, I have my own natural shelter.",
             "Where I'm from, I used to knit a lot.",
             "I made you a beanie!"],
    // Repeats while Lau is wearing the beanie:
    wearing: ["That beanie looks good on you, Stranger."],
    // Repeats once she has given it away:
    gaveAway: ["Want another beanie, Stranger?"]
  },
  dog: {
    name: "Dog",
    thought: "omg a dog!",        // Lau's thought bubble, the first time
    // The first conversation:
    hello: ["Hey there, friend. Tough times, huh?",
            "I'm trying to find some food in the lake.",
            "I have a friend who's been starving for quite a while.",
            "A beanie would be nice though. My brain is freezing."],
    // Repeats until she has the beanie:
    waiting: ["Hey friend! You can join if you'd like. There aren't many fish though..."],
    // When she shows up wearing the beanie. She gets the choice after the last line:
    beanie: ["Hey again, friend, you can join me if you...",
             "Wait, you look different.",
             "Omg, it's a beanie! Looks so nice on you!"],
    give: "Give the beanie",
    keep: "Keep the beanie",
    // If she keeps it (placeholder), and when she comes back still wearing it (placeholder):
    kept: ["Fair enough. My brain will just stay frozen."],
    askAgain: ["Still a really nice beanie..."],
    // If she gives it away:
    given: ["I don't have any fish to share, but I found this key at the bottom of the lake."],
    // Repeats forever after that:
    after: ["Thanks for the beanie, friend! It's so nice and warm."]
  },
  // The snowman on the hill gives a hint about what to do next (placeholders).
  snowman: {
    name: "Snowman",
    start: ["That chest up there is locked. It also sneezed this morning.", "The dog on the lake finds all sorts of things down there."],
    findTurtle: ["A cold dog, you say? There's a turtle in the forest who's good with yarn."],
    visitDog: ["The turtle told you the joke too? Go tell the dog. He needs a laugh."],
    turtleReady: ["I saw the turtle in the forest with a ball of yarn. Something's going on in there."],
    hasBeanie: ["Nice beanie! I know a dog who would love that."],
    hasKey: ["Oh, you've got the key!", "Be gentle. It's not been a good hair day in there."]
  },

  // ---------- JOKE CHESTS ----------
  forestChest: ["You open the chest...", "It's one old sock.", "Not a pair. Just the one. You take it anyway."],
  lakeChest: ["You open the chest...", "There's a note inside:", "\"I owe you one treasure. {brother}\""],
  emptyChest: ["Empty. You already took the good part."],

  // ---------- THE LAST CHEST ----------
  lastChestLocked: ["It's locked.", "...Did it just sneeze?"],
  lastChestKey: ["The key fits!", "The chest is starting to shake..."],

  // ---------- THE CONVERSATION WITH AARON ----------
  // The last line is the question she answers with the buttons.
  hello: ["Took you long enough to find me, {sister}!",
          "Yes, I am the gift! Your beautiful brother.",
          "So handsome and wise.",
          "I can climb and program and write.",
          "I even write songs. Oh wait, that reminds me...",
          "Of all the people in the world...",
          "...it was your Spotify Wrapped I wanted to see.",
          "So I was surprised when you said you didn't have one.",
          "Want to join me on Spotify?"],
  yes: "Yes!",
  no: "No",
  // One answer for each time she says no. After the last one it starts again.
  afterNo: ["I sat in a chest for you. Want to join me on Spotify?",
            "Is it the hair? It's the hair. I can fix the hair. Spotify?",
            "I can do this all day. I live in a chest now. Spotify?"],
  afterYes: ["YES! Okay. Be cool, {brother}. Be cool.",
             "Just press the button, and you're in!"],
  again: ["You came back! My hair has not improved.", "Want to join me on Spotify?"],

  cardTitle: "{brother} invited you to Spotify",
  cardButton: "Join {brother} on Spotify",
  cardBack: "Back to the world"
};
