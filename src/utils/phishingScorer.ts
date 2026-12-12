export interface PhishingFeature {
  name: string;
  description: string;
  points: number;
  maxPoints: number;
  triggered: boolean;
}

export interface PhishingAnalysisResult {
  url: string;
  score: number; // 0 to 100
  verdict: 'Likely Safe' | 'Suspicious' | 'Phishing';
  color: string;
  features: PhishingFeature[];
  mitreTactic: string;
  mitreId: string;
  recommendedAction: string;
  timestamp: string;
}

export function analyzePhishingUrl(rawUrl: string): PhishingAnalysisResult {
  const trimmed = rawUrl.trim();
  const lower = trimmed.toLowerCase();

  // Safety rule: Text-only parsing, do not network request
  let hasIpAsHost = false;
  let hasAtSymbol = false;
  let subdomainDepth = 0;
  let hyphenCount = 0;
  let isNotHttps = false;
  let hasSuspiciousKeywords = false;
  let hasPunycode = false;
  let isUrlShortener = false;
  let hasRiskyTld = false;
  let hasBrandImpersonation = false;
  let isExcessiveLength = trimmed.length > 75;

  // 1. Check IP as Host
  const ipRegex = /(?:https?:\/\/)?(\d{1,3}\.){3}\d{1,3}/i;
  hasIpAsHost = ipRegex.test(lower);

  // 2. Check @ in URL
  hasAtSymbol = lower.includes('@');

  // 3. Subdomain Depth
  let hostname = lower.replace(/^https?:\/\//, '').split('/')[0];
  const parts = hostname.split('.');
  if (parts.length > 3) {
    subdomainDepth = parts.length - 2;
  }

  // 4. Hyphens in domain
  const domainPart = parts.slice(-2).join('.');
  hyphenCount = (hostname.match(/-/g) || []).length;

  // 5. No HTTPS
  isNotHttps = lower.startsWith('http://') || (!lower.startsWith('https://') && !lower.includes('localhost'));

  // 6. Suspicious Keywords
  const keywords = ['login', 'verify', 'update', 'banking', 'secure', 'account', 'auth', 'signin', 'wallet', 'crypto', 'support', 'token'];
  const matchedKeywords = keywords.filter((k) => lower.includes(k));
  hasSuspiciousKeywords = matchedKeywords.length > 0;

  // 7. Punycode
  hasPunycode = lower.includes('xn--');

  // 8. URL Shorteners
  const shorteners = ['bit.ly', 'tinyurl.com', 't.co', 'goo.gl', 'is.gd', 'cutt.ly', 'ow.ly'];
  isUrlShortener = shorteners.some((s) => hostname.includes(s));

  // 9. Risky TLDs
  const riskyTlds = ['.xyz', '.top', '.tk', '.ml', '.ga', '.cf', '.gq', '.work', '.click', '.loan', '.buzz'];
  hasRiskyTld = riskyTlds.some((tld) => hostname.endsWith(tld));

  // 10. Brand Impersonation
  const brands = ['paypal', 'microsoft', 'apple', 'google', 'netflix', 'amazon', 'chase', 'wellsfargo', 'meta'];
  const impersonated = brands.some((b) => lower.includes(b) && !hostname.endsWith(`${b}.com`));
  hasBrandImpersonation = impersonated;

  // Calculate points
  const features: PhishingFeature[] = [
    {
      name: 'IP Address as Hostname',
      description: 'URL uses raw numeric IP address instead of registered domain name',
      points: hasIpAsHost ? 20 : 0,
      maxPoints: 20,
      triggered: hasIpAsHost,
    },
    {
      name: 'Brand Impersonation Heuristic',
      description: 'Recognized corporate brand keyword inside an unverified third-party domain',
      points: hasBrandImpersonation ? 25 : 0,
      maxPoints: 25,
      triggered: hasBrandImpersonation,
    },
    {
      name: 'Risky / Abuse-Prone TLD',
      description: 'Domain registered under high-fraud free or cheap top-level domain (.xyz, .tk, .top)',
      points: hasRiskyTld ? 15 : 0,
      maxPoints: 15,
      triggered: hasRiskyTld,
    },
    {
      name: 'Insecure Protocol (No HTTPS)',
      description: 'Unencrypted HTTP transmission or missing TLS certificate structure',
      points: isNotHttps ? 10 : 0,
      maxPoints: 10,
      triggered: isNotHttps,
    },
    {
      name: 'Authentication Phishing Keywords',
      description: `Contains high-risk credential-harvesting keywords (${matchedKeywords.join(', ') || 'login/auth'})`,
      points: hasSuspiciousKeywords ? 12 : 0,
      maxPoints: 12,
      triggered: hasSuspiciousKeywords,
    },
    {
      name: 'Excessive Subdomain Stacking',
      description: `Deep subdomain chaining (${subdomainDepth} levels) designed to obscure true host`,
      points: subdomainDepth >= 2 ? 10 : 0,
      maxPoints: 10,
      triggered: subdomainDepth >= 2,
    },
    {
      name: 'URL Shortener Redirection',
      description: 'Obfuscates destination using public redirect shortening proxy',
      points: isUrlShortener ? 12 : 0,
      maxPoints: 12,
      triggered: isUrlShortener,
    },
    {
      name: 'Hyphen Domain Confusion',
      description: `Contains ${hyphenCount} hyphens commonly used to mimic official brand names`,
      points: hyphenCount >= 2 ? 8 : 0,
      maxPoints: 8,
      triggered: hyphenCount >= 2,
    },
    {
      name: '@ Symbol Redirection Trick',
      description: 'Uses @ symbol to trick browsers into discarding preceding host authority',
      points: hasAtSymbol ? 15 : 0,
      maxPoints: 15,
      triggered: hasAtSymbol,
    },
    {
      name: 'IDN / Punycode Homograph',
      description: 'Internationalized Cyrillic/Greek character spoofing (xn-- prefix)',
      points: hasPunycode ? 20 : 0,
      maxPoints: 20,
      triggered: hasPunycode,
    },
    {
      name: 'Excessive URL Length',
      description: `Length ${trimmed.length} exceeds standard 75 char safe baseline`,
      points: isExcessiveLength ? 6 : 0,
      maxPoints: 6,
      triggered: isExcessiveLength,
    },
  ];

  const totalPoints = features.reduce((acc, f) => acc + f.points, 0);
  const score = Math.min(100, Math.max(0, totalPoints));

  let verdict: 'Likely Safe' | 'Suspicious' | 'Phishing' = 'Likely Safe';
  let color = '#22d98a';
  let recommendedAction = 'No immediate action required. URL conforms to safe enterprise patterns.';

  if (score >= 60) {
    verdict = 'Phishing';
    color = '#ff3b5c';
    recommendedAction = 'Quarantine URL immediately. Add to DNS Sinkhole and invalidate open employee sessions.';
  } else if (score >= 30) {
    verdict = 'Suspicious';
    color = '#ff9f1c';
    recommendedAction = 'Deliver to browser sandbox or execute isolated browser rendering (RBI).';
  }

  return {
    url: trimmed,
    score,
    verdict,
    color,
    features,
    mitreTactic: 'Initial Access',
    mitreId: 'T1566',
    recommendedAction,
    timestamp: new Date().toLocaleTimeString(),
  };
}
