export const feature13 = {
  goal: "Recommend similar outfits intelligently based on catalogue attributes",
  requirements: [
    "Suggest similar outfits using attribute comparison (fabric, color, region, occasion, style, tags)",
    "Rank candidates by weighted similarity score",
    "Dedicated recommendation section with match percentages",
  ],
  steps: [
    "Create weighted similarity logic over normalized attributes and tag overlap",
    "Compare each candidate to the selected outfit and compute a 0–100 score",
    "Sort by score and surface the top results",
    "Render recommendation cards in the outfit suggestions demo page",
  ],
  output: [
    "Relevant ranked suggestions with visible match scores",
    "Live demo at Launch Feature → outfit suggestions",
  ],
}
