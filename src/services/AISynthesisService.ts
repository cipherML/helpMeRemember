import { AISynthesis, SearchResultItem } from '../types';

export class AISynthesisService {
  /**
   * Generates a structured AI Synthesis card object from search results
   */
  public generateSynthesis(query: string, results: SearchResultItem[]): AISynthesis | null {
    if (!query || results.length === 0) return null;

    const lowerQuery = query.toLowerCase().trim();
    const hasRealResults = results.some((r) => r.id.startsWith('gmail-real-') || r.source === 'drive');

    // Only use hardcoded mock templates if all results are from offline demo mock data
    if (!hasRealResults) {
      // Custom synthesis for "Goa" or "Goa Trip"
      if (lowerQuery.includes('goa')) {
        return {
          query,
          title: 'AI Synthesis: Goa Trip',
          summary: 'We found information across different sources regarding your upcoming Goa trip. Key details have been extracted below.',
          sourcesFoundCount: 4,
          keyPoints: [
            {
              icon: 'hotel',
              text: 'confirmed for Nov 12-16 (via Hotel Booking).',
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
• Group Coordination: WhatsApp chat with Rahul Sharma confirms private pool access, daily breakfast, and driver meeting at Mopa Airport.`
        };
      }
    }

    // Dynamic AI synthesis for user's actual search results
    const sourcesSet = new Set(results.map(r => r.source));
    const topResults = results.slice(0, 4);

    return {
      query,
      title: `AI Synthesis: ${query.charAt(0).toUpperCase() + query.slice(1)}`,
      summary: `Found ${results.length} relevant record${results.length > 1 ? 's' : ''} across ${sourcesSet.size} source${sourcesSet.size > 1 ? 's' : ''} matching "${query}".`,
      sourcesFoundCount: sourcesSet.size,
      keyPoints: topResults.map(item => {
        let icon = 'description';
        if (item.category === 'email' || item.source === 'gmail') icon = 'mail';
        else if (item.category === 'chats' || item.source === 'whatsapp') icon = 'chat';
        else if (item.category === 'photos' || item.source === 'photos') icon = 'photo_library';
        else if (item.category === 'calendar' || item.source === 'calendar') icon = 'event';

        const senderSnippet = item.metadata?.sender ? `from ${item.metadata.sender.split('<')[0].trim()}` : '';
        const dateSnippet = item.date ? `on ${item.date}` : '';
        const contextStr = [senderSnippet, dateSnippet].filter(Boolean).join(' ');

        return {
          icon,
          text: contextStr ? `${contextStr} - ${item.preview.slice(0, 100)}` : item.preview.slice(0, 120),
          titleBold: item.title,
          source: item.source,
          sourceLabel: item.source.toUpperCase()
        };
      }),
      detailedSynthesis: `Search Summary for "${query}":\n` +
        results.slice(0, 8).map((r, i) => `${i + 1}. [${r.source.toUpperCase()}] ${r.title} (${r.date})\n   ${r.preview}`).join('\n\n')
    };
  }
}

export const aiSynthesisService = new AISynthesisService();
