import { ProfileRow } from "@/components/types/all_types";
import { getGroqChatCompletion, GroqChatMessage } from "../groq";

interface Risk {
  condition: string;
  risk: "Low" | "Moderate" | "High";
  advice: string;
}

interface RiskAssessment {
  risks: Risk[];
  requiresUrgentCare: boolean;
}

interface KnowledgeFile {
  path: string;
  content: string;
  category: string;
  tags: string[];
  trimester?: number;
}

// Separate from groq.ts UserContext — this is the agent's own context shape
export interface AgentUserContext {
  profile: ProfileRow;
  symptoms?: string[];
  query: string;
}

export class MamaCareAgent {
  private knowledgeBase: Map<string, string>;
  private knowledgeFiles: Map<string, KnowledgeFile>;

  constructor() {
    this.knowledgeBase = new Map();
    this.knowledgeFiles = new Map();
  }

  // Initialize the knowledge base (call this after constructor)
  async initialize() {
    await this.loadKnowledgeBase();
  }

  // 1️⃣ LOAD KNOWLEDGE BASE
  private async loadKnowledgeBase(): Promise<void> {
    try {
      const knowledgeStructure: Record<string, string[]> = {
        conditions: ["anemia.md", "dehydration.md", "preeclampsia.md"],
        nutrition: ["iron_foods.md", "pregnancy_diet.md"],
        stages: ["trimester1.md", "trimester2.md", "trimester3.md"],
        emergency: ["danger_signs.md"],
      };

      for (const [category, files] of Object.entries(knowledgeStructure)) {
        for (const file of files) {
          try {
            const content = await this.loadMarkdownFile(category, file);
            const key = `${category}/${file}`;
            this.knowledgeBase.set(key, content);

            this.knowledgeFiles.set(key, {
              path: key,
              content,
              category,
              tags: this.extractTags(content),
              trimester: this.extractTrimester(content),
            });

            console.log(`✅ Loaded: ${key}`);
          } catch (error) {
            console.warn(`⚠️ Could not load ${category}/${file}:`, error);
          }
        }
      }

      console.log(`📚 Knowledge base loaded: ${this.knowledgeBase.size} files`);
    } catch (error) {
      console.error("Failed to load knowledge base:", error);
    }
  }

  private async loadMarkdownFile(
    category: string,
    filename: string,
  ): Promise<string> {
    if (typeof window !== "undefined") {
      const response = await fetch(`/knowledge/${category}/${filename}`);
      if (!response.ok) throw new Error(`Failed to load ${filename}`);
      return await response.text();
    }

    return this.getFallbackContent(category, filename);
  }

  private getFallbackContent(category: string, filename: string): string {
    const fallbacks: Record<string, string> = {
      "conditions/anemia.md": `# Iron Deficiency Anemia in Pregnancy

Common symptoms:
- fatigue
- dizziness
- pale skin
- shortness of breath

Risk factors:
- poor nutrition
- multiple pregnancy
- previous anemia

Recommended foods:
- spinach
- beans
- lentils
- red meat

When to seek medical care:
- severe fatigue
- chest pain
- fainting`,

      "nutrition/pregnancy_diet.md": `# Complete Pregnancy Nutrition Guide

## First Trimester (Weeks 1-12)
### Key Nutrients:
- **Folate/Folic Acid:** Prevents neural tube defects
  - Sources: Leafy greens, fortified cereals, beans
  - Goal: 600 mcg/day

## Second Trimester (Weeks 13-26)
### Key Nutrients:
- **Calcium:** 1000 mg/day for baby's bones
- **Iron:** 27 mg/day for increased blood volume

## Third Trimester (Weeks 27-40)
### Key Nutrients:
- **Omega-3s:** For baby's brain development
- **Magnesium:** Prevents leg cramps`,
    };

    const key = `${category}/${filename}`;
    return fallbacks[key] || `# ${filename}\n\nContent not available.`;
  }

  private extractTags(content: string): string[] {
    const tags: string[] = [];
    const lowerContent = content.toLowerCase();

    const tagKeywords = [
      "symptoms",
      "risk",
      "food",
      "nutrition",
      "emergency",
      "warning",
      "danger",
      "treatment",
      "prevention",
    ];

    for (const keyword of tagKeywords) {
      if (lowerContent.includes(keyword)) {
        tags.push(keyword);
      }
    }

    return tags;
  }

  private extractTrimester(content: string): number | undefined {
    if (
      content.toLowerCase().includes("trimester 1") ||
      content.toLowerCase().includes("first trimester")
    ) {
      return 1;
    }
    if (
      content.toLowerCase().includes("trimester 2") ||
      content.toLowerCase().includes("second trimester")
    ) {
      return 2;
    }
    if (
      content.toLowerCase().includes("trimester 3") ||
      content.toLowerCase().includes("third trimester")
    ) {
      return 3;
    }
    return undefined;
  }

  private async loadAndCombineKnowledge(filePaths: string[]): Promise<string> {
    const contents: string[] = [];

    for (const filePath of filePaths) {
      if (this.knowledgeBase.has(filePath)) {
        contents.push(this.knowledgeBase.get(filePath)!);
      } else {
        try {
          const [category, filename] = filePath.split("/");
          const content = await this.loadMarkdownFile(category, filename);
          contents.push(content);
        } catch (error) {
          console.warn(`Could not load ${filePath}:`, error);
        }
      }
    }

    if (contents.length === 0) {
      return "General pregnancy knowledge is available, but specific resources couldn't be loaded.";
    }

    return contents.join("\n\n---\n\n");
  }

  private async callLLM(
    systemPrompt: string,
    userQuery: string,
  ): Promise<string> {
    const conversation: GroqChatMessage[] = [
      { role: "user", content: userQuery },
    ];

    try {
      const response = await getGroqChatCompletion({
        conversation,
        customSystemPrompt: systemPrompt,
      });

      return response;
    } catch (error) {
      console.error("LLM call failed:", error);
      return "I'm having trouble connecting right now. Please try again or contact your healthcare provider for immediate concerns.";
    }
  }

  private buildUserContext(profile: ProfileRow): string {
    const context: string[] = [];

    context.push(`User: ${profile.full_name}, ${profile.age} years old`);
    context.push(`Location: ${profile.location ?? "Not specified"}`);

    if (profile.pregnancy_stage === "pregnant") {
      context.push(
        `Currently pregnant - Week ${profile.current_week_of_pregnancy ?? "unknown"}, Trimester ${profile.trimester ?? "unknown"}`,
      );
      context.push(`Due date: ${profile.due_date ?? "Not set"}`);
      context.push(
        profile.first_pregnancy
          ? "First pregnancy"
          : `This is pregnancy #${profile.total_pregnancies}`,
      );
    } else if (profile.pregnancy_stage === "postpartum") {
      context.push("Postpartum period");
    } else if (profile.pregnancy_stage === "trying_to_conceive") {
      context.push("Trying to conceive");
    }

    if (profile.preexisting_conditions?.length) {
      context.push(
        `Preexisting conditions: ${profile.preexisting_conditions.join(", ")}`,
      );
    }

    if (profile.previous_pregnancy_conditions?.length) {
      context.push(
        `Previous pregnancy conditions: ${profile.previous_pregnancy_conditions.join(", ")}`,
      );
    }

    if (profile.diet_type) {
      context.push(`Diet: ${profile.diet_type}`);
      if (profile.food_restrictions?.length) {
        context.push(
          `Food restrictions: ${profile.food_restrictions.join(", ")}`,
        );
      }
      if (profile.food_allergies?.length) {
        context.push(`Food allergies: ${profile.food_allergies.join(", ")}`);
      }
    }

    if (profile.water_intake) {
      context.push(`Typical water intake: ${profile.water_intake}`);
    }

    if (profile.blood_group) {
      context.push(`Blood group: ${profile.blood_group}`);
    }

    return context.join("\n");
  }

  private assessRisks(profile: ProfileRow, symptoms: string[]): RiskAssessment {
    const risks: Risk[] = [];

    // Age-based risks
    if (profile.age != null && profile.age < 18) {
      risks.push({
        condition: "Teenage Pregnancy",
        risk: "High",
        advice:
          "Requires specialized prenatal care. Higher risk of anemia and preterm birth.",
      });
    } else if (profile.age != null && profile.age > 35) {
      risks.push({
        condition: "Advanced Maternal Age",
        risk: "Moderate",
        advice:
          "Higher risk for gestational diabetes, hypertension, and chromosomal conditions.",
      });
    }

    if (profile.pregnancy_stage === "pregnant") {
      // ✅ Compare against string enum values ("first" | "second" | "third")
      if (profile.trimester === "first" && symptoms.includes("severe nausea")) {
        risks.push({
          condition: "Hyperemesis Gravidarum",
          risk: "High",
          advice:
            "Severe nausea/vomiting in first trimester requires medical evaluation to prevent dehydration.",
        });
      }

      if (
        symptoms.some((s) =>
          ["fatigue", "dizziness", "pale skin"].includes(s),
        ) ||
        profile.previous_pregnancy_conditions?.includes("anemia")
      ) {
        risks.push({
          condition: "Anemia",
          risk: "Moderate",
          advice:
            "Symptoms suggest possible anemia. Ensure adequate iron intake and discuss with provider.",
        });
      }

      const hasPreeclampsiaRisk =
        (profile.age != null && profile.age > 35) ||
        profile.preexisting_conditions?.includes("hypertension") ||
        profile.previous_pregnancy_conditions?.includes("preeclampsia");

      if (hasPreeclampsiaRisk && symptoms.includes("severe headache")) {
        risks.push({
          condition: "Preeclampsia Warning",
          risk: "High",
          advice:
            "⚠️ URGENT: Severe headache with risk factors requires immediate medical evaluation.",
        });
      }

      const hasGDMrisk =
        (profile.age != null && profile.age > 35) ||
        profile.preexisting_conditions?.includes("diabetes");

      if (hasGDMrisk && symptoms.includes("excessive thirst")) {
        risks.push({
          condition: "Gestational Diabetes",
          risk: "High",
          advice:
            "Symptoms suggest possible gestational diabetes. Schedule glucose screening.",
        });
      }

      if (
        symptoms.some(
          (s) =>
            s.toLowerCase().includes("decreased movement") ||
            s.toLowerCase().includes("less movement"),
        )
      ) {
        risks.push({
          condition: "Decreased Fetal Movement",
          risk: "High",
          advice:
            "⚠️ URGENT: Decreased fetal movement requires immediate evaluation. Go to labor and delivery now.",
        });
      }

      if (
        symptoms.some(
          (s) =>
            s.toLowerCase().includes("bleeding") ||
            s.toLowerCase().includes("spotting"),
        )
      ) {
        const isHeavy = symptoms.some((s) => s.toLowerCase().includes("heavy"));
        risks.push({
          condition: "Vaginal Bleeding",
          risk: isHeavy ? "High" : "Moderate",
          advice: isHeavy
            ? "⚠️ Heavy bleeding during pregnancy requires immediate emergency care."
            : "Spotting can be normal but should be reported to your provider, especially if accompanied by pain.",
        });
      }
    }

    if (
      profile.diet_type === "vegan" &&
      profile.pregnancy_stage === "pregnant"
    ) {
      risks.push({
        condition: "Nutritional Deficiencies Risk",
        risk: "Moderate",
        advice:
          "Vegan pregnancy requires B12, iron, calcium, and DHA supplementation. Discuss with provider.",
      });
    }

    if (
      profile.water_intake === "less_than_1L" &&
      profile.pregnancy_stage === "pregnant"
    ) {
      risks.push({
        condition: "Dehydration Risk",
        risk: "Moderate",
        advice:
          "Water intake below recommended levels for pregnancy. Aim for 8-12 cups daily.",
      });
    }

    if (
      symptoms.some((s) => ["dry mouth", "headache", "dizziness"].includes(s))
    ) {
      risks.push({
        condition: "Dehydration",
        risk: "Moderate",
        advice:
          "Symptoms suggest dehydration. Increase fluid intake and monitor urine color.",
      });
    }

    return {
      risks,
      requiresUrgentCare: risks.some((r) => r.risk === "High"),
    };
  }

  // ✅ Use string-based trimester to look up the correct knowledge file number
  private trimesterToNumber(
    trimester: "first" | "second" | "third" | null | undefined,
  ): number | null {
    if (trimester === "first") return 1;
    if (trimester === "second") return 2;
    if (trimester === "third") return 3;
    return null;
  }

  private async retrieveKnowledge(
    query: string,
    profile: ProfileRow,
  ): Promise<string> {
    const relevantDocs: string[] = [];
    const queryLower = query.toLowerCase();

    // ✅ Convert string trimester to number for file path
    const trimesterNum = this.trimesterToNumber(profile.trimester);
    if (trimesterNum != null) {
      relevantDocs.push(`stages/trimester${trimesterNum}.md`);
    }

    const conditions = ["anemia", "dehydration", "preeclampsia"];
    for (const condition of conditions) {
      if (
        queryLower.includes(condition) ||
        profile.previous_pregnancy_conditions?.some((pc) =>
          pc.toLowerCase().includes(condition),
        ) ||
        profile.preexisting_conditions?.some((pc) =>
          pc.toLowerCase().includes(condition),
        )
      ) {
        relevantDocs.push(`conditions/${condition}.md`);
      }
    }

    if (
      queryLower.includes("food") ||
      queryLower.includes("eat") ||
      queryLower.includes("diet") ||
      queryLower.includes("nutrition")
    ) {
      relevantDocs.push("nutrition/pregnancy_diet.md");
      if (profile.diet_type === "vegan" || profile.diet_type === "vegetarian") {
        relevantDocs.push("nutrition/iron_foods.md");
      }
    }

    if (
      queryLower.includes("emergency") ||
      queryLower.includes("danger") ||
      queryLower.includes("urgent") ||
      queryLower.includes("bleeding") ||
      queryLower.includes("severe")
    ) {
      relevantDocs.push("emergency/danger_signs.md");
    }

    const uniqueDocs = [...new Set(relevantDocs)];
    return await this.loadAndCombineKnowledge(uniqueDocs);
  }

  private buildSystemPrompt(
    userContext: string,
    knowledge: string,
    riskAssessment: RiskAssessment,
  ): string {
    return `You are MamaCare, a compassionate and knowledgeable pregnancy health assistant. You provide evidence-based information while always recommending consultation with healthcare providers for medical decisions.

## USER PROFILE CONTEXT
${userContext}

## MEDICAL KNOWLEDGE BASE
${knowledge || "General pregnancy health knowledge available."}

## RISK ASSESSMENT
${
  riskAssessment.risks.length > 0
    ? riskAssessment.risks
        .map((r) => `- ${r.condition}: ${r.risk} risk - ${r.advice}`)
        .join("\n")
    : "No specific risks detected based on available information."
}

${
  riskAssessment.requiresUrgentCare
    ? "\n⚠️ URGENT: Based on symptoms and risk factors, this user should seek immediate medical attention. Make this your top priority in your response."
    : ""
}

## IMPORTANT RULES
1. Always prioritize safety - when in doubt, recommend seeking medical care
2. Use the user's specific context (age, week, conditions) to personalize responses
3. Reference their pregnancy stage and trimester in advice
4. If they're in a high-risk category, emphasize the importance of regular prenatal care
5. Never replace professional medical advice - always include disclaimers
6. Be warm, empathetic, and supportive
7. Provide actionable, specific recommendations based on their profile
8. If there are urgent risks, lead with that information

## RESPONSE FORMAT
- Start with acknowledgment of their question
- Address any urgent concerns FIRST if present
- Address their specific context (week, conditions, etc.)
- Provide relevant information from knowledge base
- Include personalized recommendations based on their profile
- End with clear next steps or when to seek care

Remember: You're helping a pregnant individual who trusts you. Be thorough but not alarming, supportive but professional.`;
  }

  // 8️⃣ GENERATE RESPONSE — Main public method
  async generateResponse(context: AgentUserContext): Promise<string> {
    const userContext = this.buildUserContext(context.profile);
    const relevantKnowledge = await this.retrieveKnowledge(
      context.query,
      context.profile,
    );
    const riskAssessment = this.assessRisks(
      context.profile,
      context.symptoms ?? [],
    );
    const systemPrompt = this.buildSystemPrompt(
      userContext,
      relevantKnowledge,
      riskAssessment,
    );

    return await this.callLLM(systemPrompt, context.query);
  }
}
