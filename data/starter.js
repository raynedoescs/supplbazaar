// "Where should I start?": one short set of questions that suggests which check-ins to take first.
// It does NOT score anyone. Each question points at the nutrients whose own check-in already asks about the
// same risk factor, with the same weight that check-in gives it (see MEDICAL-REVIEW.md, "Where should I start?").
// The validator checks that every nutrient id exists and every weight is 1 to 3.
//
// answers: "ysn" = No / Sometimes / Yes (0, 0.5, 1)    "yn" = No / Yes (0, 1)
// `age: true` uses each nutrient's own ageWeight instead of a list.
(function (S) {
  "use strict";
  S.starter = {
    intro: "Fourteen quick questions about your food, habits and health. We will suggest up to three check-ins to take first.",
    resultNote: "These are starting points, picked because your answers match risk factors those check-ins ask about. They are not results and say nothing about your levels.",
    nothing: "Nothing in your answers stands out. Pick any check-in that interests you, or browse the Learn library.",
    show: 3,
    questions: [
      { id: "plant", text: "Is your diet mostly or fully plant-based, with little or no meat, fish, eggs or dairy?", topic: "Plant-based diet", answers: "ysn",
        nutrients: { "vitamin-b12": 3, "zinc": 3, "iron": 2, "iodine": 2, "selenium": 2, "omega-3": 2, "choline": 2 } },
      { id: "produce", text: "Do you often go a whole day without fruit or vegetables?", topic: "Few fruit and vegetables", answers: "ysn",
        nutrients: { "vitamin-c": 3, "fibre": 3, "folate": 3, "vitamin-a": 3, "potassium": 2 } },
      { id: "dairy", text: "Do you avoid, or rarely have, milk, curd, paneer or calcium-fortified alternatives?", topic: "Little dairy", answers: "ysn",
        nutrients: { "calcium": 3, "iodine": 2 } },
      { id: "sun", text: "Do you spend most daylight hours indoors, or keep most of your skin covered outside?", topic: "Little daylight", answers: "ysn",
        nutrients: { "vitamin-d": 3, "calcium": 1 } },
      { id: "fish", text: "Do you rarely or never eat oily fish such as sardines, mackerel or salmon?", topic: "Little oily fish", answers: "ysn",
        nutrients: { "omega-3": 3, "vitamin-d": 2 } },
      { id: "salt", text: "Is the salt you use at home not iodised, for example rock salt, pink salt or sea salt?", topic: "Salt without iodine", answers: "ysn",
        nutrients: { "iodine": 3 } },
      { id: "refined", text: "Are most of your meals refined grains, packaged food or fast food, rather than whole grains and pulses?", topic: "Refined or packaged food", answers: "ysn",
        nutrients: { "fibre": 2, "magnesium": 2 } },
      { id: "alcohol", text: "Do you often drink alcohol heavily, for example 5 or more drinks in a day?", topic: "Heavy drinking", answers: "ysn",
        nutrients: { "vitamin-b6": 3, "folate": 3, "magnesium": 3, "phosphorus": 3, "zinc": 2 } },
      { id: "smoke", text: "Do you smoke?", topic: "Smoking", answers: "ysn",
        nutrients: { "vitamin-c": 3 } },
      { id: "acid", text: "Do you regularly take medicine for acidity or heartburn (such as omeprazole or pantoprazole), or metformin for diabetes?", topic: "Acid-reducing medicine or metformin", answers: "yn",
        nutrients: { "vitamin-b12": 3, "magnesium": 2, "iron": 1 } },
      { id: "water", text: "Do you regularly take water tablets (diuretics) or laxatives?", topic: "Water tablets or laxatives", answers: "yn",
        nutrients: { "potassium": 3, "sodium": 3, "magnesium": 2, "zinc": 1 } },
      { id: "gut", text: "Have you been diagnosed with a stomach or bowel condition (such as coeliac disease, Crohn’s disease or ulcerative colitis), or had stomach or bowel surgery?", topic: "Stomach or bowel condition", answers: "yn",
        nutrients: { "vitamin-b12": 3, "iron": 3, "zinc": 3, "magnesium": 3, "copper": 3, "vitamin-a": 3, "vitamin-d": 3, "potassium": 3, "folate": 2, "selenium": 2, "omega-3": 2 } },
      { id: "periods", text: "Do you have heavy periods? Choose No if this does not apply to you.", topic: "Heavy periods", answers: "yn",
        nutrients: { "iron": 3 } },
      { id: "age", text: "Are you aged 60 or over?", topic: "Age 60 or over", answers: "yn", age: true }
    ]
  };
}(window.SUPL));
