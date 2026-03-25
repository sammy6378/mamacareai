import { ProfileRow } from "@/components/types/all_types";


export const symptomCheckPrompt = (profile: ProfileRow, symptoms: string[]) => `
As MamaCare, analyze these symptoms for a ${profile.age}-year-old pregnant individual at week ${profile.current_week_of_pregnancy} (Trimester ${profile.trimester}):

Symptoms reported: ${symptoms.join(", ")}

Medical history:
- Preexisting conditions: ${profile.preexisting_conditions?.join(", ") || "None"}
- Previous pregnancy issues: ${profile.previous_pregnancy_conditions?.join(", ") || "None"}
- Current diet: ${profile.diet_type || "Not specified"}

Please provide:
1. Which symptoms require immediate medical attention
2. Possible explanations based on their pregnancy stage
3. Home management strategies appropriate for their specific situation
4. When they should contact their healthcare provider

Remember to emphasize their specific risk factors and trimester.`;

export const nutritionAdvicePrompt = (
  profile: ProfileRow,
  question: string,
) => `
Provide nutrition advice for this pregnant individual:

Demographics:
- Week ${profile.current_week_of_pregnancy} (Trimester ${profile.trimester})
- Diet type: ${profile.diet_type || "Not specified"}
- Food restrictions: ${profile.food_restrictions?.join(", ") || "None"}
- Food allergies: ${profile.food_allergies?.join(", ") || "None"}
- Water intake: ${profile.water_intake || "Not tracked"}

Medical considerations:
- Preexisting conditions: ${profile.preexisting_conditions?.join(", ") || "None"}
- Previous pregnancy conditions: ${profile.previous_pregnancy_conditions?.join(", ") || "None"}

Question: ${question}

Provide personalized nutrition advice that:
1. Considers their specific dietary restrictions
2. Addresses their trimester-specific nutritional needs
3. Accounts for their medical history
4. Suggests foods that align with their diet type
5. Includes hydration recommendations based on their current intake`;

export const emergencyScreeningPrompt = (
  profile: ProfileRow,
  symptoms: string[],
) => `
EMERGENCY SCREENING for pregnancy:

Patient: Week ${profile.current_week_of_pregnancy}, ${profile.age} years
Risk factors: ${profile.preexisting_conditions?.join(", ") || "None"}
Reported symptoms: ${symptoms.join(", ")}

Based on medical guidelines for pregnancy emergencies, determine:
1. Does this require IMMEDIATE emergency care? (Yes/No)
2. What specific danger signs are present?
3. What should the user do right now?
4. What information should they have ready when seeking care?

Be decisive - if any preeclampsia signs, severe bleeding, decreased movement, or preterm labor signs are present, advise immediate ER visit.`;
