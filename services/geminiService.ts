

import { GoogleGenAI } from "@google/genai";
// FIX: Import NewLeadData type.
import { Lead, LeadStatus, NewLeadData, EmailTone } from '../types';

if (!process.env.API_KEY) {
  console.warn("API_KEY environment variable not set. Using a mock service.");
}

const getAIClient = () => new GoogleGenAI({ apiKey: process.env.API_KEY! });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedData = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: {
      data: base64EncodedData,
      mimeType: file.type,
    },
  };
};

const mockGeneratedLeads = [
    {
        name: "Marcus Holloway",
        email: "m.holloway@cybersec.co",
        company: "CyberSec Solutions",
        role: "Chief Information Security Officer",
        location: "San Francisco, CA",
        industry: "Cybersecurity",
        linkedinUrl: "https://linkedin.com/in/marcus-holloway-fictional",
        score: 98,
        rationale: "CyberSec Solutions just announced a new funding round to expand their threat intelligence division (Source: TechCrunch). As CISO, Marcus is the key decision-maker for new security platforms, making him a prime, timely target.",
        sources: [
            {
                uri: 'https://techcrunch.com/fictional-cybersec-funding',
                title: 'CyberSec Solutions Raises $50M Series B for Threat Intelligence Platform'
            }
        ]
    },
    {
        name: "Anya Sharma",
        email: "anya.s@logistech.com",
        company: "LogiTech Dynamics",
        role: "Supply Chain Director",
        location: "Chicago, IL",
        industry: "Logistics",
        linkedinUrl: "https://linkedin.com/in/anya-sharma-fictional",
        score: 92,
        rationale: "LogiTech is actively hiring for 'Logistics Optimization Analysts', indicating a push for efficiency. Anya's role as Supply Chain Director means she is leading this initiative and would be receptive to our predictive analytics software.",
        sources: [
            {
                uri: 'https://www.linkedin.com/jobs/search/?f_C=12345&keywords=logistics%20optimization%20analyst',
                title: 'Logistics Optimization Analyst Jobs at LogiTech Dynamics'
            }
        ]
    }
];


export const generateLeadsFromInput = async ({ topic, file }: { topic?: string; file?: File }): Promise<Lead[]> => {
    if (!process.env.API_KEY) {
        console.log("Using mock lead generation service.");
        await new Promise(resolve => setTimeout(resolve, 2500));
        return mockGeneratedLeads.map(lead => ({
            ...lead,
            id: Math.random().toString(36).substring(2, 9),
            status: LeadStatus.New,
            createdAt: new Date().toISOString(),
        }));
    }

    const ai = getAIClient();

    const prompt = `
        You are an expert B2B market researcher and lead generator specializing in the technology sector, equipped with Google Search. Your task is to analyze the provided business context and generate a list of 5 ideal customer leads based on real, up-to-date information from the web.

        1.  **Analyze Context:** Deeply understand the tech product/service described.
        2.  **Search for Signals:** Use your search tool to scour the entire internet for potential leads. Find tech companies or key individuals showing buying signals. Look for information across diverse sources including:
            *   **News & Press Releases:** Recent company news (funding, expansions, product launches).
            *   **Professional Networks:** LinkedIn profiles and posts indicating role changes or project focuses.
            *   **Social Media:** Discussions on platforms like X (formerly Twitter) about industry challenges.
            *   **Company Websites:** "Careers" pages with relevant job postings or "Blog" sections detailing new initiatives.
            *   **Industry Forums & Blogs:** Key employees discussing relevant challenges or seeking solutions.
            *   **Financial News:** Reports on company growth and investment areas.
        3.  **Generate Leads:** Based on your search findings, create 5 realistic B2B leads. These should be real companies and plausible contact persons (you can generate a realistic name and role if a specific person isn't found).
        4.  **Score and Justify:** For each lead, provide a "score" (1-100) and a "rationale" (2-3 sentences). The rationale MUST explain *why* they are a good lead based on the real-world signals you found and **cite the primary web source(s) used**.

        **Output Format:**
        Return ONLY a valid JSON array of objects. Do not include any other text, explanations, or markdown formatting like \`\`\`json. Each object in the array must have the following keys: "name", "email", "company", "role", "location", "industry", "linkedinUrl", "score", "rationale".

        Business Context:
    `;

    const contents = file 
      ? [{ text: prompt }, await fileToGenerativePart(file)]
      : [{ text: `${prompt}\nTopic: "${topic}"` }];

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: contents },
            config: {
                tools: [{googleSearch: {}}],
            },
        });
        
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
        const sources = groundingChunks
            .map(chunk => chunk.web)
            .filter((web): web is { uri: string; title: string } => !!(web?.uri && web.title));

        const textResponse = response.text.trim();
        const jsonMatch = textResponse.match(/```json\n([\s\S]*?)\n```/);
        const jsonString = jsonMatch ? jsonMatch[1] : textResponse;
        
        const generatedLeads = JSON.parse(jsonString);

        return generatedLeads.map((lead: any) => ({
            ...lead,
            id: Math.random().toString(36).substring(2, 9),
            status: LeadStatus.New,
            createdAt: new Date().toISOString(),
            sources: sources.length > 0 ? sources : undefined,
        }));

    } catch (error) {
        console.error("Error generating leads:", error);
        throw new Error("Failed to generate leads from AI. Please check the console for details.");
    }
};

// FIX: Add and export the `enrichLead` function to resolve the module export error.
export const enrichLead = async (leadData: NewLeadData): Promise<Partial<Lead>> => {
    if (!process.env.API_KEY) {
        console.log("Using mock lead enrichment service.");
        await new Promise(resolve => setTimeout(resolve, 1000));
        return {
            role: "Senior Product Manager",
            companySize: "201-500 employees",
            location: "New York, NY",
            industry: "Technology",
        };
    }

    const ai = getAIClient();

    const prompt = `
        You are a B2B data enrichment specialist with access to Google Search.
        Given the following partial information about a business prospect, use your search tool to find the most accurate, up-to-date details.
        
        Partial Data:
        - Name: ${leadData.name}
        - Company: ${leadData.company}
        - LinkedIn URL: ${leadData.linkedinUrl}
        - Notes: ${leadData.notes || 'N/A'}

        Based on your search, provide a JSON object with the most accurate:
        - role (e.g., 'VP of Marketing')
        - companySize (e.g., '501-1000 employees')
        - location (e.g., 'San Francisco, CA')
        - industry (e.g., 'SaaS')

        Return ONLY a valid JSON object. Do not include markdown formatting like \`\`\`json.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{googleSearch: {}}],
            },
        });
        
        const textResponse = response.text.trim();
        const jsonMatch = textResponse.match(/```json\n([\s\S]*?)\n```/);
        const jsonString = jsonMatch ? jsonMatch[1] : textResponse;

        const result = JSON.parse(jsonString);
        return result;
    } catch (error) {
        console.error("Error enriching lead:", error);
        throw new Error("Failed to enrich lead data from AI.");
    }
};

export const generateEmail = async (lead: Lead, tone: EmailTone): Promise<string> => {
    if (!process.env.API_KEY) {
        console.log(`Using mock email generation service with tone: ${tone}`);
        await new Promise(resolve => setTimeout(resolve, 1500));
        const intro = {
            Friendly: `Hey ${lead.name.split(' ')[0]},`,
            Formal: `Dear ${lead.name},`,
            Direct: `${lead.name},`,
        }[tone];

        return `Subject: Idea for ${lead.company}\n\n${intro}\n\nI saw you're the ${lead.role} at ${lead.company} and thought you might be interested in how we're helping other ${lead.industry} companies. Would you be open to a quick chat next week?\n\nBest,\n[Your Name]`;
    }
    
    const ai = getAIClient();

    const prompt = `
        You are an expert B2B sales development representative with access to Google Search. Your goal is to write a compelling email to get a meeting.

        1.  **Research:** First, perform a quick search for the latest news, announcements, or activities related to the prospect's company: "${lead.company}".
        2.  **Write:** Based on your research and the prospect's details below, write a hyper-personalized, concise, and compelling cold outreach email.
            *   **Hook:** If you find a relevant piece of recent news (like a funding announcement, product launch, new partnership, or a relevant article they published), **you must use it as a hook in the first sentence.** This is critical.
            *   **Connect:** Leverage the provided 'AI Rationale' to connect their company's potential needs to my product's value.
            *   **Tone:** The email must be written in a **${tone}** tone.
                *   Friendly: Casual, approachable, use contractions.
                *   Formal: Professional, structured, no slang.
                *   Direct: To the point, concise, focus on the call to action.
        
        Keep the email under 120 words. Do not include a subject line, just the email body.

        **Prospect Details:**
        - Name: ${lead.name}
        - Role: ${lead.role}
        - Company: ${lead.company}
        - Industry: ${lead.industry}
        - AI's Rationale for this lead: ${lead.rationale}
        - Notes: ${lead.notes || 'No specific notes provided.'}

        **My Product/Service:** A cutting-edge AI-powered platform that helps businesses increase operational efficiency and solve key industry challenges.

        Generate the email body now.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{googleSearch: {}}],
            }
        });
        return `Subject: Idea for ${lead.company}\n\n${response.text}`;
    } catch (error) {
        console.error("Error generating email:", error);
        throw error;
    }
};