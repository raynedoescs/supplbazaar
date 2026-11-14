// OWNER: Supl Wellness. Everything on the Care, Yoga, 60+ (Sathi), Trainers and Membership pages comes from
// this file. Nothing here is live until you add real people and links:
//   - a professional appears only when you add them to a `providers`, `teachers` or `trainers` list
//   - a class shows a Join button only when it has a `joinUrl`
//   - a plan shows a price only when you set `price`
// Until then each page says "launching soon" and offers an email button so people can register interest.
//
// RULES (the validator enforces the first two):
//   1. Every doctor, psychologist, AYUSH practitioner, yoga teacher and trainer needs a registration or
//      certificate number and the body that issued it. It is shown on their card.
//   2. Booking and join links must be https.
//   3. Never describe a service as treating or curing anything. Keep the helplines.
(function (S) {
  "use strict";
  S.services = {
    // Sections shown on the Wellness hub and the home page, in this order.
    sections: [
      { id: "care", route: "#/care", name: "Care", icon: "stethoscope", blurb: "Talk to a verified professional.", accent: "#91bafa", tint: "#f1f6ff", onAccent: "#111111" },
      { id: "yoga", route: "#/yoga", name: "Yoga", icon: "lotus", blurb: "Live classes and weekly workshops.", accent: "#b5e6a2", tint: "#f3faef", onAccent: "#111111" },
      { id: "sathi", route: "#/sathi", name: "Sathi 60+", icon: "people", blurb: "Company, movement and purpose.", accent: "#ffe34b", tint: "#fffced", onAccent: "#111111" },
      { id: "trainers", route: "#/trainers", name: "Trainers", icon: "dumbbell", blurb: "Online coaches, checked by us.", accent: "#fa7465", tint: "#fff4f1", onAccent: "#111111" },
      { id: "membership", route: "#/membership", name: "Membership", icon: "star", blurb: "One plan for all of it.", accent: "#c9b8f5", tint: "#f7f4fe", onAccent: "#111111" }
    ],

    // Shown wherever a service has not launched yet.
    soon: "We are onboarding verified professionals now. Tell us you are interested and we will email you when this opens.",

    helplines: [
      { name: "Emergency", number: "112", note: "Any medical emergency" },
      { name: "Tele-MANAS", number: "14416", note: "Free mental-health support, 24 hours" },
      { name: "Elderline", number: "14567", note: "National helpline for senior citizens" }
    ],

    // ---- Care: consultations ----
    care: [
      {
        id: "doctor", name: "Doctor consultation", icon: "stethoscope",
        tagline: "A video call with a registered doctor.",
        about: "Talk through a check-in result, your diet or a supplement question with a general physician. The doctor decides whether any test is useful and explains the result.",
        expect: ["A 15 to 20 minute video call at a time you choose", "A doctor who can order tests and, where appropriate, prescribe", "A written summary after the call"],
        verify: "Only doctors registered with the National Medical Commission or a State Medical Council, as India’s Telemedicine Practice Guidelines (2020) require. Each doctor’s registration number is shown on their profile.",
        note: "A video consultation is not suitable for emergencies. Call 112.",
        helplines: ["Emergency"],
        // { name, qualification, registration: "DMC 12345", council: "Delhi Medical Council", languages: ["Hindi", "English"], fee: 499, bookUrl: "https://..." }
        providers: []
      },
      {
        id: "mind", name: "Counselling and psychology", icon: "chat",
        tagline: "Someone qualified to talk to.",
        about: "Private sessions for stress, sleep, low mood, loneliness or life changes, plus small group sessions led by a professional.",
        expect: ["A 45 to 50 minute private video session", "The same counsellor each time, where possible", "Weekly group sessions on stress, sleep and loneliness"],
        verify: "Clinical psychologists registered with the Rehabilitation Council of India (RCI), and counsellors with a recognised postgraduate qualification. Registration details are shown on each profile.",
        note: "Supl is not a crisis service. If you or someone else is in danger, call 112. For free support at any hour, call Tele-MANAS on 14416.",
        helplines: ["Emergency", "Tele-MANAS"],
        providers: []
      },
      {
        id: "ayush", name: "AYUSH and homeopathy", icon: "leaf",
        tagline: "Traditional systems, clearly labelled.",
        about: "Consultations with registered practitioners of homeopathy and other AYUSH systems (Ayurveda, Unani, Siddha), for people who choose them.",
        expect: ["A video consultation with a registered practitioner", "A clear explanation of what the approach is and is not", "Advice to stay in touch with your regular doctor"],
        verify: "Homeopaths registered with the National Commission for Homoeopathy, and Ayurveda, Unani and Siddha practitioners registered with the National Commission for Indian System of Medicine. Registration numbers are shown.",
        note: "AYUSH consultations are a separate, optional service. They are not a substitute for medical treatment, and Supl’s check-ins and Learn guides are based on conventional nutrition science. Do not stop a prescribed medicine without asking your doctor.",
        helplines: ["Emergency"],
        providers: []
      }
    ],

    // Shown on test-first results. Add a partner to turn the line into a booking button.
    lab: { partner: "", bookUrl: "" },

    // ---- Yoga ----
    yoga: {
      intro: "Live online classes every day and a master workshop every week, taught by certified teachers.",
      verify: "Every teacher holds a Yoga Certification Board (YCB) certificate, issued under the Ministry of AYUSH. The certificate level and number are shown on their profile.",
      safety: "Yoga should never hurt. Tell your teacher about any injury, surgery, pregnancy or health condition before class, and check with your doctor first if you have heart, blood-pressure, eye or joint problems.",
      // Planned weekly timetable. Add a joinUrl (https) to a class when it is really running.
      // { day, slot: "Morning" | "Evening", name, level, minutes, teacher: "", joinUrl: "" }
      classes: [
        { day: "Monday to Saturday", slot: "Morning", name: "Wake-up flow", level: "All levels", minutes: 45, teacher: "", joinUrl: "" },
        { day: "Monday to Saturday", slot: "Evening", name: "Unwind and stretch", level: "Gentle", minutes: 40, teacher: "", joinUrl: "" },
        { day: "Tuesday, Thursday", slot: "Morning", name: "Chair yoga", level: "Seated, 60+ friendly", minutes: 30, teacher: "", joinUrl: "" },
        { day: "Wednesday, Friday", slot: "Evening", name: "Pranayama and relaxation", level: "All levels", minutes: 30, teacher: "", joinUrl: "" }
      ],
      // Weekly master workshops (a different topic each week).
      workshops: [
        { name: "Yoga for a stiff back", about: "Gentle movements for people who sit most of the day." },
        { name: "Breathing for better sleep", about: "Pranayama and relaxation to wind down at night." },
        { name: "Balance and steady feet", about: "Simple standing work, with a chair for support." },
        { name: "Desk yoga", about: "Ten-minute routines you can do at work." }
      ],
      // { name, certificate: "YCB Level 2, No. 12345", languages: ["Hindi"], about }
      teachers: [],
      mode: "Classes run online first. In-person classes at partner studios will follow, city by city."
    },

    // ---- Sathi: the 60+ programme ----
    sathi: {
      intro: "A friendly weekly rhythm for people aged 60 and over: gentle movement, good company, something to look forward to, and something to give.",
      promise: "Sathi means companion. The aim is simple: to feel capable, connected and needed.",
      week: [
        { name: "Chair yoga and balance", when: "Twice a week", about: "Seated and supported movement for strength, joints and steadier feet.", icon: "lotus" },
        { name: "Memory and brain games", when: "Once a week", about: "Word, number and memory games in a small, cheerful group.", icon: "grid" },
        { name: "Story circle", when: "Once a week", about: "Share a memory, a recipe or a skill. Grandchildren are welcome to join.", icon: "chat" },
        { name: "Ask a doctor", when: "Once a month", about: "A registered doctor answers general questions for the whole group.", icon: "stethoscope" }
      ],
      belonging: ["Small groups of 20 to 30 people, each with a named host who knows everyone", "Birthday greetings and a member of the week", "Teach-a-skill sessions where members lead: recipes, crafts, music, languages", "Gentle 30-day walking challenges, with a certificate at the end", "Family sign-up: children can enrol a parent and, if the parent agrees, get a monthly note on what they joined"],
      easy: ["A larger-text button on every page (try it below)", "Classes on a video call link: no app to learn", "Hindi and regional languages, starting with Hindi"],
      safety: "Every Sathi activity is gentle and can be done seated. Please check with your doctor before starting any exercise, especially after a fall, surgery or a heart problem. Sathi is company and movement, not medical care.",
      helplines: ["Emergency", "Elderline"]
    },

    // ---- Trainers ----
    trainers: {
      intro: "Book a trial session with an online trainer whose certificates we have checked.",
      verify: "Every trainer shows a recognised fitness certification and its number on their profile, and we check it before listing them.",
      specialities: ["Getting started", "Weight management", "Strength", "Adults 60+", "After pregnancy", "Flexibility and mobility"],
      safety: "A trainer is not a doctor. Check with your doctor before starting if you have a health condition, are pregnant or have been inactive for a long time.",
      // { name, certificate: "ACE CPT, No. 12345", specialities: ["Strength"], languages: ["Hindi"], fee: 399, bookUrl: "https://..." }
      trainers: []
    },

    // ---- Membership ----
    // price: a number in rupees per month, or null to show "Price announced at launch".
    membership: {
      intro: "One simple plan for classes, workshops, community and consultations. Online first; in-person follows.",
      plans: [
        { id: "free", name: "Free", price: 0, forWhom: "Everyone", features: ["All 19 check-ins and Learn guides", "The Supl shop", "One community yoga class a month"] },
        { id: "wellness", name: "Wellness", price: null, forWhom: "Regular classes", features: ["Every live yoga class", "Weekly master workshops and recordings", "The Sathi 60+ programme and community"] },
        { id: "complete", name: "Complete", price: null, forWhom: "Classes plus care", highlight: true, features: ["Everything in Wellness", "One doctor consultation a month", "One counselling session a month", "A monthly check-in with a trainer"] },
        { id: "family", name: "Family", price: null, forWhom: "You and your parents", features: ["Complete for 2 to 4 people", "Enrol a parent in Sathi 60+", "A monthly family summary, shared only with each member’s agreement"] }
      ],
      physical: "In-person membership (classes at partner studios and community halls) will be added city by city, starting in Delhi.",
      note: "Prices will be announced at launch. Joining the waitlist is free and commits you to nothing."
    },

    // ---- Next steps shown on a check-in result ----
    // The first rule that matches the result wins. `classes`: "test-first" (in summaryRules.testFirst),
    // "no-test" (the nutrient has its own testContext), "high" or "standard" (the nutrient's cautionLevel).
    // `steps` name entries in `steps` below. A clinical reviewer can edit this table without touching code.
    routing: {
      rules: [
        { bands: ["moderate", "high"], classes: ["test-first"], steps: ["lab", "doctor"] },
        { bands: ["high"], classes: ["no-test", "high", "standard"], steps: ["doctor"] },
        { bands: ["moderate"], classes: ["high", "no-test"], steps: ["doctor"] }
      ],
      // Added for people aged 60 or over (from About you), whatever the score.
      seniorSteps: ["sathi"],
      steps: {
        lab: { icon: "flask", title: "Get a blood test", text: "For this nutrient, a test comes before any supplement. Your doctor or any accredited laboratory can arrange one.", route: "" },
        doctor: { icon: "stethoscope", title: "Talk to a doctor", text: "A registered doctor can look at your answers, diet and medicines together.", route: "#/care/doctor" },
        sathi: { icon: "people", title: "Sathi 60+", text: "Gentle movement, good company and a weekly rhythm for people aged 60 and over.", route: "#/sathi" }
      }
    }
  };
}(window.SUPL));
