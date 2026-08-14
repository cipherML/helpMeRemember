import { AISynthesis, SearchResultItem } from '../types';

export class AISynthesisService {
  /**
   * Generates a structured AI Synthesis card object from search results
   */
  public generateSynthesis(query: string, results: SearchResultItem[]): AISynthesis | null {
    if (!query || results.length === 0) return null;

    const lowerQuery = query.toLowerCase().trim();

    // Custom synthesis for "Goa" or "Goa Trip" matching Stitch design specifications
    if (lowerQuery.includes('goa')) {
      return {
        query,
        title: 'AI Synthesis: Goa Trip',
        summary: 'We found information across 6 different sources regarding your upcoming Goa trip. Key details have been extracted below.',
        sourcesFoundCount: 6,
        keyPoints: [
          {
            icon: 'hotel',
            text: 'confirmed for Nov 12-16 (via Gmail).',
            titleBold: 'Taj Exotica Hotel Booking',
            source: 'gmail',
            sourceLabel: 'Gmail'
          },
          {
            icon: 'flight',
            text: 'departs Mumbai at 10:30 AM (via PDF Ticket).',
            titleBold: 'IndiGo Flight 6E-242',
            source: 'files',
            sourceLabel: 'PDF Ticket'
          },
          {
            icon: 'chat',
            text: 'confirms pool access & driver pickup (via WhatsApp).',
            titleBold: 'Villa discussion with Rahul',
            source: 'whatsapp',
            sourceLabel: 'WhatsApp'
          }
        ],
        detailedSynthesis: `Detailed AI Trip Overview for Goa:
• Flight: IndiGo 6E-242 departs Mumbai (BOM T2) at 10:30 AM on Nov 12, arriving at Goa Mopa (GOX) at 11:45 AM.
• Accommodation: 4 Nights at Taj Exotica Resort & Spa in Deluxe Plunge Pool Villa (Booking Ref: XJ92P).
• Group Coordination: WhatsApp chat with Rahul Sharma confirms private pool access, daily breakfast, and driver meeting at Mopa Airport.
• Photo Memory Album: 45 photos found from previous Goa 2022 trip in Google Photos.`
      };
    }

    // Custom synthesis for "Laptop" or "MacBook"
    if (lowerQuery.includes('laptop') || lowerQuery.includes('macbook') || lowerQuery.includes('invoice')) {
      return {
        query,
        title: `AI Synthesis: ${query.charAt(0).toUpperCase() + query.slice(1)} Purchase`,
        summary: 'We located purchase invoices, warranty documentation, and AppleCare details in your records.',
        sourcesFoundCount: results.length,
        keyPoints: [
          {
            icon: 'laptop',
            text: '16" Space Black M3 Max (36GB RAM, 1TB SSD) bought Sep 04 for ₹2,49,900 (via Gmail).',
            titleBold: 'MacBook Pro Order',
            source: 'gmail',
            sourceLabel: 'Gmail Invoice'
          },
          {
            icon: 'verified_user',
            text: 'AppleCare+ coverage valid until Sep 2029. Serial # C02G1938KL (via PDF File).',
            titleBold: 'Warranty Certificate',
            source: 'files',
            sourceLabel: 'Tax Invoice PDF'
          }
        ],
        detailedSynthesis: `Device Purchase Summary:
• Model: MacBook Pro 16-inch (M3 Max, 36GB Unified Memory, 1TB SSD)
• Purchase Date: September 04, 2026
• Total Paid: ₹2,49,900 via HDFC Credit Card
• AppleCare+ Status: Active through September 2029`
      };
    }

    // Dynamic AI synthesis for any other user query!
    const sourcesSet = new Set(results.map(r => r.source));
    const topResults = results.slice(0, 3);

    return {
      query,
      title: `AI Synthesis: ${query.charAt(0).toUpperCase() + query.slice(1)}`,
      summary: `Found ${results.length} item${results.length > 1 ? 's' : ''} across ${sourcesSet.size} source${sourcesSet.size > 1 ? 's' : ''} regarding "${query}".`,
      sourcesFoundCount: sourcesSet.size,
      keyPoints: topResults.map(item => ({
        icon: item.category === 'email' ? 'mail' : item.category === 'chats' ? 'chat' : item.category === 'photos' ? 'photo_library' : item.category === 'calendar' ? 'event' : 'description',
        text: `${item.preview.slice(0, 80)}... (via ${item.source.toUpperCase()})`,
        titleBold: item.title,
        source: item.source,
        sourceLabel: item.source.toUpperCase()
      })),
      detailedSynthesis: `Extracted Search Summary for "${query}":
${results.map((r, i) => `${i + 1}. [${r.source.toUpperCase()}] ${r.title} - ${r.date}\n   ${r.preview}`).join('\n\n')}`
    };
  }
}

export const aiSynthesisService = new AISynthesisService();
