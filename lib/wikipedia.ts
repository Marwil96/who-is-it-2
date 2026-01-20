// lib/wikipedia.ts

interface WikiSummary {
  extract: string;
  fetchedAt: number;
}

// In-memory cache for Wikipedia summaries
const wikiCache = new Map<string, WikiSummary>();

// Cache for 1 hour (in milliseconds)
const CACHE_TTL = 60 * 60 * 1000;

export async function getWikipediaSummary(personName: string): Promise<string | null> {
  // Check cache first
  const cached = wikiCache.get(personName);
  if (cached && Date.now() - cached.fetchedAt < CACHE_TTL) {
    return cached.extract;
  }

  try {
    // Wikipedia API expects underscores for spaces
    const encodedName = encodeURIComponent(personName.replace(/ /g, '_'));
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodedName}`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'WhoIsItGame/1.0 (educational game)',
      },
    });

    if (!response.ok) {
      console.error(`Wikipedia fetch failed for ${personName}: ${response.status}`);
      return null;
    }

    const data = await response.json();
    const extract = data.extract || null;

    if (extract) {
      // Truncate if too long (keep under ~500 words)
      const truncated = truncateToWordLimit(extract, 500);

      // Cache the result
      wikiCache.set(personName, {
        extract: truncated,
        fetchedAt: Date.now(),
      });

      return truncated;
    }

    return null;
  } catch (error) {
    console.error(`Wikipedia fetch error for ${personName}:`, error);
    return null;
  }
}

function truncateToWordLimit(text: string, maxWords: number): string {
  const words = text.split(/\s+/);
  if (words.length <= maxWords) {
    return text;
  }
  return words.slice(0, maxWords).join(' ') + '...';
}
