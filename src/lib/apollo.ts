import type { ApolloEnrichment } from "@/types";

const APOLLO_BASE = "https://api.apollo.io/v1";

export function isApolloConfigured(): boolean {
  return !!process.env.APOLLO_API_KEY;
}

export async function enrichLead(params: {
  email?: string | null;
  linkedin_url?: string | null;
  company_domain?: string | null;
  full_name?: string | null;
}): Promise<ApolloEnrichment | null> {
  const apiKey = process.env.APOLLO_API_KEY;
  if (!apiKey) {
    return null;
  }

  try {
    if (params.email) {
      const result = await apolloMatchPerson({ email: params.email }, apiKey);
      if (result) return result;
    }

    if (params.linkedin_url) {
      const result = await apolloMatchPerson(
        { linkedin_url: params.linkedin_url },
        apiKey
      );
      if (result) return result;
    }

    if (params.company_domain && params.full_name) {
      const result = await apolloMatchPerson(
        {
          q_organization_domains: params.company_domain,
          name: params.full_name,
        },
        apiKey
      );
      if (result) return result;
    }

    return null;
  } catch (error) {
    console.error("Apollo enrichment failed:", error);
    return null;
  }
}

async function apolloMatchPerson(
  query: Record<string, string>,
  apiKey: string
): Promise<ApolloEnrichment | null> {
  const response = await fetch(`${APOLLO_BASE}/people/match`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-cache",
      "X-Api-Key": apiKey,
    },
    body: JSON.stringify(query),
  });

  if (!response.ok) {
    console.error("Apollo API error:", response.status, await response.text());
    return null;
  }

  const data = await response.json();
  const person = data.person;
  if (!person) return null;

  return {
    full_name: person.name,
    title: person.title,
    company_name: person.organization?.name,
    company_domain: person.organization?.primary_domain,
    email: person.email,
    linkedin_url: person.linkedin_url,
    raw: person,
  };
}

export async function enrichCompany(domain: string): Promise<Record<string, unknown> | null> {
  const apiKey = process.env.APOLLO_API_KEY;
  if (!apiKey || !domain) return null;

  try {
    const response = await fetch(`${APOLLO_BASE}/organizations/enrich`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache",
        "X-Api-Key": apiKey,
      },
    });

    if (!response.ok) return null;

    const data = await response.json();
    return data.organization ?? null;
  } catch {
    return null;
  }
}
