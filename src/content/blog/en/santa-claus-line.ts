import {
  SANTA_LINE_INTERNATIONAL,
  SANTA_LINE_INTERNATIONAL_NOWRAP,
  SANTA_LINE_KEYWORDS,
  SANTA_LINE_LOCAL,
  SANTA_LINE_LOCAL_NOWRAP,
  SANTA_LINE_PHONE,
  SANTA_LINE_PUBLISHED_AT,
  SANTA_LINE_SLUG,
  SANTA_LINE_UPDATED_AT,
} from "@/content/blog/santa-line";
import type { BlogPost } from "@/content/blog/types";

export const santaClausLinePost: BlogPost = {
  slug: SANTA_LINE_SLUG,
  category: "Holidays",
  readMinutes: 4,
  cover: {
    variant: "script",
    label: "Santa Claus hotline",
    big: `Hello, Santa? ${SANTA_LINE_LOCAL_NOWRAP}`,
  },
  title: "Santa Claus Hotline in Ukraine: Santa Is Just One Call Away",
  metaTitle: `Call Santa Claus in Ukraine: ${SANTA_LINE_INTERNATIONAL}`,
  excerpt: `Santa Claus phone number in Ukraine: ${SANTA_LINE_LOCAL} (${SANTA_LINE_INTERNATIONAL}). How to call Santa, what to tell him and how to ask for a Christmas gift.`,
  keywords: [
    "Santa Claus hotline",
    "Santa Claus phone number",
    "call Santa Claus",
    "Santa hotline Ukraine",
    "Santa Claus Ukraine",
    "talk to Santa on the phone",
    "Santa's phone number",
    "call Santa for Christmas",
    "letter to Santa",
    ...SANTA_LINE_KEYWORDS,
  ],
  publishedAt: SANTA_LINE_PUBLISHED_AT,
  updatedAt: SANTA_LINE_UPDATED_AT,
  blocks: [
    {
      type: "lead",
      text: `Forget the traditional letters to the North Pole. Now all you need to do is pick up the phone, dial Santa's number, ${SANTA_LINE_LOCAL_NOWRAP}, and start talking! The Santa Claus hotline is open to kids and grown-ups across Ukraine: say hello to Santa, tell him how your year went and ask for the gift you have been dreaming about.`,
    },
    {
      type: "call",
      label: "Santa Claus phone number",
      phone: SANTA_LINE_PHONE,
      display: SANTA_LINE_LOCAL,
      text: `Tap the number to call from your phone. Calling from outside Ukraine? Dial ${SANTA_LINE_INTERNATIONAL_NOWRAP}.`,
    },
    {
      type: "promo",
      text: "Santa is voiced by a Calls4U AI agent. The same kind of agent answers calls and books clients for salons, clinics and shops.",
      linkLabel: "Hear it on your own phone",
    },
    { type: "heading", text: "How to call Santa Claus" },
    {
      type: "paragraph",
      text: "A call to Santa is a regular phone call. There is nothing to install, no sign-up and no form to fill in:",
    },
    {
      type: "list",
      items: [
        `Dial ${SANTA_LINE_LOCAL_NOWRAP} from a mobile or landline phone in Ukraine, or ${SANTA_LINE_INTERNATIONAL_NOWRAP} from abroad.`,
        "Wait for Santa to pick up and say hello.",
        "Tell him your name so Santa knows who he is talking to.",
        "Say which gift you would like and ask Santa your questions.",
      ],
    },
    {
      type: "note",
      text: "A call lasts up to three minutes, and each phone number can call once a day. Decide in advance what matters most to tell Santa.",
    },
    { type: "heading", text: "What to tell Santa" },
    {
      type: "paragraph",
      text: "Santa loves a real conversation. To help your child feel confident, talk through what they want to say before the call. A few ideas:",
    },
    {
      type: "list",
      items: [
        "the gift they hope to find under the tree;",
        "the good deeds they did this year;",
        "what they learned: reading, swimming or riding a bike;",
        "what they wish for mom, dad, grandma or friends;",
        "what they want to know about the North Pole, the elves and the reindeer.",
      ],
    },
    { type: "heading", text: "A sample conversation with Santa" },
    {
      type: "dialog",
      speakers: { agent: "Santa Claus", client: "Sophie, age 6" },
      lines: [
        { speaker: "agent", text: "Ho-ho-ho! Hello there! This is Santa Claus. What's your name?" },
        { speaker: "client", text: "Sophie! Santa, I listened to my mom this year." },
        { speaker: "agent", text: "Well done, Sophie! And what gift are you dreaming of?" },
        { speaker: "client", text: "A doll with a dollhouse and a sled!" },
        {
          speaker: "agent",
          text: "What a great choice! I'll pass your wish on to the elves. And you promise to keep helping your mom.",
        },
      ],
    },
    { type: "heading", text: "How to ask Santa for a gift" },
    {
      type: "paragraph",
      text: "Most kids call the Santa Claus hotline to ask for a gift. Encourage your child to be specific: not just “a toy”, but “a red remote-control car”. One or two main wishes are easier to explain than a long list.",
    },
    {
      type: "note",
      text: "Tip for parents: stay close during the call or turn on the speakerphone. That way you will hear what your child is dreaming of and have time to get exactly the right gift.",
    },
    { type: "heading", text: "A call or a letter to Santa?" },
    {
      type: "paragraph",
      text: "A letter to the North Pole is a lovely tradition, but a reply can take weeks. A phone call works differently: your child hears Santa's voice, asks questions and gets an answer right away. It is also an easy way to bring some holiday magic to little ones who can't write yet.",
    },
    {
      type: "paragraph",
      text: "You don't have to choose: write a letter together, then call Santa and tell him what is in it.",
    },
    { type: "heading", text: "Tips for parents" },
    {
      type: "list",
      items: [
        "Call together. Help little ones dial the number and keep the phone nearby.",
        "Prepare. Talk through what your child wants to say so they feel less nervous.",
        "Keep personal details private. Santa only needs a first name: there is no need to share an address, surname or school.",
        "Save the memory. Film your child's reaction: it is a moment you will want to watch every year.",
        "Start a tradition. A call to Santa before Christmas or New Year can easily become a yearly family ritual.",
      ],
    },
    { type: "heading", text: "Who answers the Santa Claus hotline" },
    {
      type: "paragraph",
      text: "Santa's voice is a Calls4U voice AI agent. It holds a real conversation: it listens to your child, answers their questions and keeps the holiday spirit going.",
    },
    {
      type: "paragraph",
      text: "Calls4U is a voice AI agent platform for businesses. Agents like this one answer calls, book customers and send visit reminders for salons, clinics and shops every day. The Santa Claus hotline is our holiday gift and a chance to hear how natural modern voice AI sounds.",
    },
    { type: "heading", text: "Frequently asked questions" },
    {
      type: "faq",
      items: [
        {
          question: "What is Santa Claus's phone number in Ukraine?",
          answer: `The Santa Claus hotline number is ${SANTA_LINE_LOCAL_NOWRAP}. If you are calling from abroad, dial ${SANTA_LINE_INTERNATIONAL_NOWRAP}.`,
        },
        {
          question: "How much does it cost to call Santa?",
          answer:
            "There is no extra charge for talking to Santa. The call is billed as a regular call to a lifecell mobile number at your carrier's rates.",
        },
        {
          question: "When can I call Santa?",
          answer:
            "The line is open 24/7, so you can call whenever it suits you: in the morning, after school or in the evening before bed.",
        },
        {
          question: "How long can we talk to Santa?",
          answer: "Up to three minutes. Each phone number can call Santa once a day.",
        },
        {
          question: "Can I call Santa Claus from outside Ukraine?",
          answer: `Yes. Dial ${SANTA_LINE_INTERNATIONAL_NOWRAP}. The call is billed at your carrier's international rates.`,
        },
        {
          question: "How old should a child be to talk to Santa?",
          answer:
            "Any child who can hold a simple conversation, usually from age 3 or 4. Parents can help the youngest ones: turn on the speakerphone and stay close.",
        },
        {
          question: "Who answers calls on the Santa Claus hotline?",
          answer:
            "Santa is voiced by a Calls4U voice AI agent. It speaks in a natural voice, listens to your child and answers their questions in a live conversation.",
        },
        {
          question: "How is Santa Claus different from St. Nicholas in Ukraine?",
          answer:
            "In Ukraine, St. Nicholas brings children gifts on the night of December 6 and leaves them under the pillow. Santa Claus comes at Christmas and New Year and puts gifts under the tree.",
        },
      ],
    },
    {
      type: "call",
      label: "Call Santa right now",
      phone: SANTA_LINE_PHONE,
      display: SANTA_LINE_LOCAL,
      text: "A few minutes on the phone that your child will remember all year.",
    },
  ],
};
