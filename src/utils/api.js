const OPENROUTER_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama3-8b-8192";

export async function callOpenRouter(messages, apiKey, jsonMode = false) {
  const response = await fetch(OPENROUTER_API_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: 0.3,
      max_tokens: 800,
    })
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || "OpenRouter API error");
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || "";
}

export async function parseSearchQuery(query, apiKey) {
  const systemPrompt = `You are a real estate search parser for Indian properties. 
Parse the user's natural language property query and return ONLY a valid JSON object with these fields:
{
  "bhk": number or null (e.g. 2 for 2BHK),
  "minPrice": number or null (in rupees),
  "maxPrice": number or null (in rupees),
  "sectors": array of strings (e.g. ["Sector 50", "Sector 57"]),
  "sunlight": "high" or "medium" or "low" or null,
  "nearSchool": boolean,
  "nearMetro": boolean,
  "furnished": "fully" or "semi" or "unfurnished" or null,
  "propertyType": string or null (apartment/villa/studio/penthouse/builder floor),
  "amenities": array of strings,
  "keywords": array of strings (other key preferences),
  "summary": string (1 sentence: what the user is looking for)
}

Rules:
- "under 80 lakhs" = maxPrice: 8000000
- "1 cr" = 10000000
- "good sunlight" or "sunny" = sunlight: "high"  
- "near school" or "school nearby" = nearSchool: true
- "near metro" = nearMetro: true
- For price, always convert to rupees as a plain number
- Return ONLY JSON, no explanation, no markdown`;

  const content = await callOpenRouter([
    { role: "system", content: systemPrompt },
    { role: "user", content: query }
  ], apiKey);

  try {
    const cleaned = content.replace(/```json|```/g, "").trim();
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

export async function generatePropertySummary(property, userQuery, apiKey) {
  const systemPrompt = `You are a helpful real estate assistant for 360 Ghar, India's AI-powered property platform.
Write a warm, personalized 2-3 line summary explaining why a specific property is a great match for the user's query.
Be specific — mention actual details from the property. Sound like a knowledgeable friend, not a salesperson.
Keep it under 60 words.`;

  const userMessage = `User searched for: "${userQuery}"

Property details:
- ${property.bhk}BHK, ${property.area} sq ft in ${property.sector}, ${property.locality}
- Price: ${property.priceDisplay}
- Facing: ${property.facing}, Floor: ${property.floor}
- Amenities: ${property.amenities.join(", ")}
- Nearby: ${property.nearby.join(", ")}
- Sunlight: ${property.sunlight}
- Furnished: ${property.furnished}

Write 2-3 lines explaining why this is a great match.`;

  return await callOpenRouter([
    { role: "system", content: systemPrompt },
    { role: "user", content: userMessage }
  ], apiKey);
}

export async function generateFollowUpQuestion(query, parsedFilters, apiKey) {
  const systemPrompt = `You are a smart real estate assistant. Based on a user's property search query and the parsed filters, 
generate ONE helpful clarifying follow-up question to refine their search.
The question should address ambiguity in their query (e.g., sector confusion, price clarification, preference priority).
Return ONLY the question as plain text, no explanation.`;

  const userMessage = `User query: "${query}"
Parsed filters: ${JSON.stringify(parsedFilters, null, 2)}
Generate one smart follow-up question.`;

  return await callOpenRouter([
    { role: "system", content: systemPrompt },
    { role: "user", content: userMessage }
  ], apiKey);
}

export function filterAndRankProperties(properties, filters) {
  if (!filters) return properties;

  let scored = properties.map(p => {
    let score = 0;
    let matchReasons = [];

    // BHK match
    if (filters.bhk && p.bhk === filters.bhk) {
      score += 30;
      matchReasons.push(`${p.bhk}BHK match`);
    }

    // Price match
    if (filters.maxPrice && p.price <= filters.maxPrice) {
      score += 25;
      matchReasons.push(`Within ₹${(filters.maxPrice / 100000).toFixed(0)}L budget`);
    }
    if (filters.minPrice && p.price >= filters.minPrice) score += 5;

    // Sector match
    if (filters.sectors?.length > 0) {
      const sectorMatch = filters.sectors.some(s =>
        p.sector.toLowerCase().includes(s.toLowerCase()) ||
        p.locality.toLowerCase().includes(s.toLowerCase())
      );
      if (sectorMatch) {
        score += 20;
        matchReasons.push(`In ${p.sector}`);
      }
    }

    // Sunlight
    if (filters.sunlight === "high" && p.sunlight === "high") {
      score += 15;
      matchReasons.push("Great natural light");
    }

    // Near school
    if (filters.nearSchool) {
      const hasSchool = p.nearby.some(n => n.toLowerCase().includes("school"));
      if (hasSchool) {
        score += 15;
        const school = p.nearby.find(n => n.toLowerCase().includes("school"));
        matchReasons.push(`Near ${school?.split(" — ")[0]}`);
      }
    }

    // Near metro
    if (filters.nearMetro) {
      const hasMetro = p.nearby.some(n => n.toLowerCase().includes("metro"));
      if (hasMetro) {
        score += 10;
        matchReasons.push("Metro nearby");
      }
    }

    // Furnished
    if (filters.furnished) {
      if (
        (filters.furnished === "fully" && p.furnished === "Fully Furnished") ||
        (filters.furnished === "semi" && p.furnished === "Semi-Furnished") ||
        (filters.furnished === "unfurnished" && p.furnished === "Unfurnished")
      ) {
        score += 10;
        matchReasons.push(p.furnished);
      }
    }

    // Property type
    if (filters.propertyType && p.type.toLowerCase().includes(filters.propertyType.toLowerCase())) {
      score += 10;
    }

    // Keyword matches in tags
    if (filters.keywords?.length > 0) {
      filters.keywords.forEach(kw => {
        if (p.tags.some(t => t.toLowerCase().includes(kw.toLowerCase()))) {
          score += 5;
        }
      });
    }

    return { ...p, score, matchReasons };
  });

  // Filter out zero-score if we have filters
  const hasFilters = filters.bhk || filters.maxPrice || filters.sectors?.length || filters.sunlight || filters.nearSchool || filters.nearMetro;
  if (hasFilters) {
    scored = scored.filter(p => p.score > 0);
  }

  return scored.sort((a, b) => b.score - a.score);
}
