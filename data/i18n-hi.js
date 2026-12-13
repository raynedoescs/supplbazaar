// Hindi (beta). The app swaps any piece of on-screen text that exactly matches a key below.
// Since 14 December 2026 the whole site is translated (owner request: pressing Hindi turns everything into
// Hindi). Content lives in data/i18n-hi-*.js; interface wording in data/i18n-hi-ui.js. It is machine-assisted
// and still needs a fluent medical reviewer; the validator checks every number matches the English.
// To translate more, add "English text": "हिन्दी text" pairs. The English must match the screen exactly.
// If you edit English wording in data/services.js, update its key here (the validator warns when one is missing).
(function (S) {
  "use strict";
  S.i18n = S.i18n || {};
  S.i18n.hi = {
    name: "हिन्दी",
    data: {},
    note: "यह हिन्दी अनुवाद मशीन की मदद से किया गया है और अभी किसी विशेषज्ञ ने इसकी जाँच नहीं की है। अगर कुछ साफ़ न लगे, तो English पर जाएँ। अंक और मात्राएँ अंग्रेज़ी संस्करण जैसी ही हैं।",
    text: {
      // Menu and footer
      "Shop": "दुकान",
      "Check-in": "जाँच",
      "Learn": "जानें",
      "Wellness": "सेहत",
      "Small check. Better questions.": "छोटी जाँच। बेहतर सवाल।",
      "About": "हमारे बारे में",
      "Contact": "संपर्क",
      "Terms": "शर्तें",
      "Privacy": "निजता",
      "Larger text": "बड़े अक्षर",
      "Listen": "सुनें",
      "Stop": "रोकें",
      "Answers": "उत्तर",
      "This device has no Hindi voice yet. You can add one in your phone or computer's text-to-speech settings.": "इस डिवाइस में अभी हिन्दी आवाज़ नहीं है। आप इसे अपने फ़ोन या कंप्यूटर की टेक्स्ट-टू-स्पीच सेटिंग में जोड़ सकते हैं।",
      "Home": "होम",
      "Back": "वापस",

      // Wellness hub and home section
      "Supl Wellness": "Supl सेहत",
      "Supl Wellness · launching soon": "Supl सेहत · जल्द शुरू",
      "More than": "सप्लीमेंट से",
      "supplements.": "कहीं ज़्यादा।",
      "More than supplements.": "सप्लीमेंट से कहीं ज़्यादा।",
      "Verified professionals, live yoga, a programme for people aged 60 and over, and one membership for all of it.": "जाँचे-परखे विशेषज्ञ, लाइव योग, 60 वर्ष और उससे अधिक उम्र के लोगों के लिए कार्यक्रम, और इन सबके लिए एक ही सदस्यता।",
      "Verified professionals, live yoga and a programme for people aged 60 and over.": "जाँचे-परखे विशेषज्ञ, लाइव योग और 60 वर्ष और उससे अधिक उम्र के लोगों के लिए कार्यक्रम।",
      "Verified people": "जाँचे-परखे लोग",
      "Online first": "पहले ऑनलाइन",
      "Launching soon": "जल्द शुरू",
      "Care": "देखभाल",
      "Yoga": "योग",
      "Sathi 60+": "साथी 60+",
      "Trainers": "ट्रेनर",
      "Membership": "सदस्यता",
      "Talk to a verified professional.": "जाँचे-परखे विशेषज्ञ से बात करें।",
      "Live classes and weekly workshops.": "लाइव कक्षाएँ और साप्ताहिक कार्यशालाएँ।",
      "Company, movement and purpose.": "साथ, हलचल और मक़सद।",
      "Online coaches, checked by us.": "ऑनलाइन कोच, हमारे द्वारा जाँचे हुए।",
      "One plan for all of it.": "सबके लिए एक ही प्लान।",
      "Wellness services are general support, not emergency or medical care. In an emergency, call 112.": "सेहत सेवाएँ सामान्य सहायता हैं, आपातकालीन या चिकित्सा देखभाल नहीं। आपात स्थिति में 112 पर कॉल करें।",

      // Sathi 60+
      "Supl Sathi · 60 and over": "Supl साथी · 60 वर्ष और उससे अधिक",
      "Good company, every week.": "हर हफ़्ते, अच्छा साथ।",
      "A friendly weekly rhythm for people aged 60 and over: gentle movement, good company, something to look forward to, and something to give.": "60 वर्ष और उससे अधिक उम्र के लोगों के लिए हर हफ़्ते का एक अपनापन भरा क्रम: हल्का व्यायाम, अच्छा साथ, कुछ ऐसा जिसका इंतज़ार रहे, और कुछ ऐसा जो आप दूसरों को दे सकें।",
      "Sathi means companion. The aim is simple: to feel capable, connected and needed.": "साथी यानी हमसफ़र। मक़सद सीधा है: आप ख़ुद को सक्षम, जुड़ा हुआ और ज़रूरी महसूस करें।",
      "Your week with Sathi.": "साथी के साथ आपका हफ़्ता।",
      "Chair yoga and balance": "कुर्सी योग और संतुलन",
      "Twice a week": "हफ़्ते में दो बार",
      "Seated and supported movement for strength, joints and steadier feet.": "ताक़त, जोड़ों और मज़बूत क़दमों के लिए बैठकर और सहारे के साथ किया जाने वाला व्यायाम।",
      "Memory and brain games": "याददाश्त और दिमाग़ी खेल",
      "Once a week": "हफ़्ते में एक बार",
      "Word, number and memory games in a small, cheerful group.": "एक छोटे, ख़ुशमिज़ाज समूह में शब्द, अंक और याददाश्त के खेल।",
      "Story circle": "क़िस्सों की महफ़िल",
      "Share a memory, a recipe or a skill. Grandchildren are welcome to join.": "कोई याद, कोई रेसिपी या कोई हुनर साझा करें। पोते-पोतियाँ और नाती-नातिनें भी शामिल हो सकते हैं।",
      "Ask a doctor": "डॉक्टर से पूछें",
      "Once a month": "महीने में एक बार",
      "A registered doctor answers general questions for the whole group.": "एक पंजीकृत डॉक्टर पूरे समूह के सामान्य सवालों के जवाब देते हैं।",
      "You belong here.": "यह आपकी अपनी जगह है।",
      "Small groups of 20 to 30 people, each with a named host who knows everyone": "20 से 30 लोगों के छोटे समूह, हर समूह का एक मेज़बान जो सबको जानता है",
      "Birthday greetings and a member of the week": "जन्मदिन की बधाइयाँ और ‘हफ़्ते का सदस्य’",
      "Teach-a-skill sessions where members lead: recipes, crafts, music, languages": "‘हुनर सिखाएँ’ सत्र, जिन्हें सदस्य ख़ुद चलाते हैं: रेसिपी, हस्तकला, संगीत, भाषाएँ",
      "Gentle 30-day walking challenges, with a certificate at the end": "30 दिन की हल्की पैदल-चाल चुनौतियाँ, और अंत में प्रमाणपत्र",
      "Family sign-up: children can enrol a parent and, if the parent agrees, get a monthly note on what they joined": "परिवार द्वारा नामांकन: बच्चे अपने माता-पिता का नाम लिखवा सकते हैं और, माता-पिता की सहमति हो तो, हर महीने जान सकते हैं कि उन्होंने किन गतिविधियों में हिस्सा लिया",
      "Made easy to use.": "इस्तेमाल में आसान।",
      "A larger-text button on every page (try it below)": "हर पेज पर बड़े अक्षरों का बटन (नीचे आज़माएँ)",
      "Classes on a video call link: no app to learn": "कक्षाएँ वीडियो कॉल लिंक पर: कोई नया ऐप सीखने की ज़रूरत नहीं",
      "Hindi and regional languages, starting with Hindi": "हिन्दी और क्षेत्रीय भाषाएँ, शुरुआत हिन्दी से",
      "Make the text larger": "अक्षर बड़े करें",
      "Use normal text size": "सामान्य अक्षर रखें",
      "We are onboarding verified professionals now. Tell us you are interested and we will email you when this opens.": "हम अभी जाँचे-परखे विशेषज्ञों को जोड़ रहे हैं। हमें बताएँ कि आपकी रुचि है, और शुरू होते ही हम आपको ईमेल करेंगे।",
      "Tell me when this opens": "शुरू होने पर मुझे बताएँ",
      "Please note": "कृपया ध्यान दें",
      "Every Sathi activity is gentle and can be done seated. Please check with your doctor before starting any exercise, especially after a fall, surgery or a heart problem. Sathi is company and movement, not medical care.": "साथी की हर गतिविधि हल्की है और बैठकर की जा सकती है। कोई भी व्यायाम शुरू करने से पहले अपने डॉक्टर से सलाह लें, ख़ासकर गिरने, ऑपरेशन या दिल की किसी तकलीफ़ के बाद। साथी का मतलब साथ और हलचल है, चिकित्सा देखभाल नहीं।",
      "Need help now?": "अभी मदद चाहिए?",
      "Emergency · Any medical emergency": "आपातकाल · कोई भी चिकित्सा आपात स्थिति",
      "Tele-MANAS · Free mental-health support, 24 hours": "टेली-मानस · मानसिक स्वास्थ्य के लिए मुफ़्त सहायता, 24 घंटे",
      "Elderline · National helpline for senior citizens": "एल्डरलाइन · वरिष्ठ नागरिकों के लिए राष्ट्रीय हेल्पलाइन",
      "See the yoga timetable": "योग की समय-सारणी देखें"
    }
  };
}(window.SUPL));
