import { SearchResultItem, CollectionInfo, ConnectedApp, AppPermission, TimelineGroup } from '../types';

export const MOCK_SEARCH_RESULTS: SearchResultItem[] = [
  // --- GOA TRIP ITEMS ---
  {
    id: 'gmail-101',
    title: 'Booking Confirmation: Taj Exotica Resort & Spa',
    preview: 'Your reservation at Taj Exotica Resort & Spa, Goa is confirmed. Check-in: Nov 12, Check-out: Nov 16. Booking Ref: XJ92P. Pool villa facing Benaulim beach.',
    source: 'gmail',
    category: 'email',
    date: 'Yesterday',
    timestamp: Date.now() - 86400000,
    collection: 'travel',
    metadata: {
      sender: 'reservations@tajhotels.com',
      bookingRef: 'XJ92P',
      price: '₹48,500',
      status: 'Confirmed',
      location: 'Taj Exotica Resort & Spa, Goa',
      contentFull: `Dear Mayur,

Thank you for choosing Taj Exotica Resort & Spa, Goa.
Your booking is confirmed for 4 Nights from Nov 12 to Nov 16.

Guest Name: Mayur Pawar
Room Type: Deluxe Villa with Private Plunge Pool
Booking Reference: XJ92P
Total Amount Paid: ₹48,500

Check-in time: 2:00 PM
Check-out time: 11:00 AM

We look forward to welcoming you to sunny Goa!`
    }
  },
  {
    id: 'whatsapp-201',
    title: 'Chat: Rahul Sharma (Goa Villa & Pool)',
    preview: '"Bro, I checked with the villa manager. We have private pool access and breakfast is included. Sending the map pin now."',
    source: 'whatsapp',
    category: 'chats',
    date: 'Oct 15',
    timestamp: Date.now() - 86400000 * 18,
    collection: 'travel',
    metadata: {
      sender: 'Rahul Sharma',
      participants: ['Rahul Sharma', 'Mayur Pawar', 'Ankit Patel'],
      location: 'Benaulim, South Goa',
      contentFull: `Rahul: Hey! Bro, I checked with the villa manager.
Rahul: We have private pool access and breakfast is included for all 4 days!
Mayur: Awesome! Did you confirm the airport pickup?
Rahul: Yeah, driver will meet us at Mopa airport at 12:30 PM.
Rahul: Sending the map pin now.`
    }
  },
  {
    id: 'photos-301',
    title: 'Goa Memories 2022 Beach & Sunsets',
    preview: 'Album • 45 items • Benaulim Beach, Anjuna, Fort Aguada photos',
    source: 'photos',
    category: 'photos',
    date: 'Nov 2022',
    timestamp: Date.now() - 86400000 * 600,
    collection: 'travel',
    metadata: {
      albumCount: 45,
      imageUrl: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=1000&auto=format&fit=crop',
      location: 'Goa, India',
      tags: ['beach', 'sunset', 'vacation', 'palm trees', 'ocean']
    }
  },
  {
    id: 'files-401',
    title: 'IndiGo_Tickets_BOM_GOI.pdf',
    preview: '1.2 MB • Flight Itinerary • Flight 6E-242 Mumbai (BOM) to Goa (GOI). Departs 10:30 AM.',
    source: 'files',
    category: 'files',
    date: 'Oct 10',
    timestamp: Date.now() - 86400000 * 22,
    collection: 'travel',
    metadata: {
      fileSize: '1.2 MB',
      fileType: 'PDF Document',
      bookingRef: 'PNR: K89ZP',
      price: '₹14,200',
      contentFull: `IndiGo Flight Itinerary
PNR: K89ZP
Passenger: Mayur Pawar

Flight: 6E-242
From: Mumbai (BOM) Terminal 2
To: Goa Mopa (GOX)
Date: Nov 12, 2026
Departure: 10:30 AM
Arrival: 11:45 AM
Baggage Allowance: 15kg Check-in, 7kg Hand`
    }
  },
  {
    id: 'calendar-501',
    title: 'Goa Vacation & Out of Office',
    preview: 'Nov 12, 2026 - Nov 16, 2026 • All Day Event • Blocked in Google Calendar',
    source: 'calendar',
    category: 'calendar',
    date: 'Nov 12 - 16',
    timestamp: Date.now() - 86400000 * 5,
    collection: 'travel',
    metadata: {
      location: 'Goa, India',
      participants: ['mayurpawar.ml@gmail.com'],
      status: 'Busy'
    }
  },
  {
    id: 'notes-601',
    title: 'Goa Packing & Places to Visit.md',
    preview: 'Sunscreen, Beach shorts, Swimwear, DSLR camera charger, Driver license, Panjim spice plantation tour, Thalassa restaurant reservation.',
    source: 'notes',
    category: 'notes',
    date: 'Oct 12',
    timestamp: Date.now() - 86400000 * 20,
    collection: 'travel',
    metadata: {
      tags: ['packing', 'itinerary', 'travel-notes'],
      contentFull: `# Goa Trip Checklist
- [x] Flight tickets downloaded
- [x] Hotel booking confirmed
- [ ] Pack sunscreen & sunglasses
- [ ] Camera battery charger
- [ ] DL & Aadhaar physical copies

## Restaurant Wishlist
1. Thalassa (Vagator) - Sunset reservation at 6 PM
2. Martin's Corner (Betalbatim) - Seafood thali
3. Fishermans Wharf (Cavelossim)`
    }
  },

  // --- IDENTITY & DOCUMENTS ---
  {
    id: 'files-402',
    title: 'PAN_Card_Mayur_Pawar.pdf',
    preview: '850 KB • Government Identity • Permanent Account Number: ABCDE1234F. Verified Govt Document.',
    source: 'files',
    category: 'files',
    date: 'Aug 14',
    timestamp: Date.now() - 86400000 * 100,
    collection: 'identity',
    metadata: {
      fileSize: '850 KB',
      fileType: 'PDF Document',
      tags: ['identity', 'tax', 'pan', 'government'],
      contentFull: `INCOME TAX DEPARTMENT - GOVT OF INDIA
Name: MAYUR PAWAR
Father's Name: SURESH PAWAR
DOB: 15/08/1996
PAN: ABCDE1234F`
    }
  },
  {
    id: 'files-403',
    title: 'Aadhaar_Card_Digital_Copy.pdf',
    preview: '1.4 MB • Unique Identification Authority of India • Number: XXXX XXXX 4829',
    source: 'files',
    category: 'files',
    date: 'Jul 20',
    timestamp: Date.now() - 86400000 * 120,
    collection: 'identity',
    metadata: {
      fileSize: '1.4 MB',
      fileType: 'PDF Document',
      tags: ['identity', 'aadhaar', 'government'],
      contentFull: `UNIQUE IDENTIFICATION AUTHORITY OF INDIA
Aadhaar No: XXXX XXXX 4829
Name: Mayur Pawar
Address: 402 Blue Ridge Towers, Powai, Mumbai - 400076`
    }
  },

  // --- BILLS & PURCHASES / LAPTOP INVOICE ---
  {
    id: 'gmail-102',
    title: 'Apple Store Order Invoice: MacBook Pro M3 Max',
    preview: 'Order #W109283741. Tax Invoice for MacBook Pro 16" Space Black 36GB RAM. Total: ₹2,49,900. AppleCare+ included.',
    source: 'gmail',
    category: 'email',
    date: 'Sep 04',
    timestamp: Date.now() - 86400000 * 80,
    collection: 'bills',
    metadata: {
      sender: 'orders@apple.com',
      price: '₹2,49,900',
      bookingRef: 'W109283741',
      tags: ['invoice', 'apple', 'macbook', 'electronics'],
      contentFull: `Apple Store Online Tax Invoice
Order Number: W109283741
Date: Sep 04, 2026

Item: MacBook Pro 16-inch M3 Max (36GB Unified Memory, 1TB SSD)
Color: Space Black
AppleCare+ Coverage: 3 Years
Total Amount: ₹2,49,900`
    }
  },
  {
    id: 'files-404',
    title: 'Laptop_Invoice_AppleCare_Receipt.pdf',
    preview: '2.1 MB • Official Warranty & Serial # C02G1938KL. Valid warranty until Sep 2029.',
    source: 'files',
    category: 'files',
    date: 'Sep 04',
    timestamp: Date.now() - 86400000 * 80,
    collection: 'receipts',
    metadata: {
      fileSize: '2.1 MB',
      fileType: 'PDF Document',
      tags: ['receipt', 'laptop', 'warranty'],
      contentFull: `APPLE INDIA PRIVATE LIMITED - TAX INVOICE
GSTIN: 27AAAAA0000A1Z5
Serial No: C02G1938KL
MacBook Pro 16" Space Black
Paid via HDFC Credit Card Ending 4910`
    }
  },

  // --- HEALTH & INSURANCE ---
  {
    id: 'gmail-103',
    title: 'Health Insurance Policy Renewal: Star Health Comprehensive',
    preview: 'Policy #SH-90182736. Sum Insured ₹10,00,000. Cashless network hospital list attached. Valid thru Oct 2027.',
    source: 'gmail',
    category: 'email',
    date: 'Aug 28',
    timestamp: Date.now() - 86400000 * 90,
    collection: 'health',
    metadata: {
      sender: 'policy@starhealth.in',
      bookingRef: 'SH-90182736',
      price: '₹18,400',
      tags: ['health', 'insurance', 'medical'],
      contentFull: `Star Health & Allied Insurance
Policy Certificate #SH-90182736
Insured Person: Mayur Pawar & Family
Sum Insured: ₹10,00,000
Coverage Period: Oct 01, 2026 to Sep 30, 2027`
    }
  },

  // --- PROJECTS & DESIGN WORK ---
  {
    id: 'notes-602',
    title: 'Design Review Sync Notes.md',
    preview: 'Reviewed the new component library updates with the core team. Finalized spacing tokens and typography scale.',
    source: 'notes',
    category: 'notes',
    date: 'Today',
    timestamp: Date.now() - 3600000 * 3,
    collection: 'projects',
    metadata: {
      tags: ['design', 'sync', 'remember-app', 'tokens'],
      contentFull: `# Design Review Sync - Remember App
Attendees: Mayur, Sarah, Alex
Time: 10:00 AM Today

Key Takeaways:
1. Material Design 3 surface container color scale adopted.
2. Search input height set to 56px with extra-rounded corners.
3. Clean Architecture providers setup for multi-source search.
4. Voice and Camera search modals polish complete.`
    }
  },
  {
    id: 'calendar-502',
    title: 'Design Review Sync Meeting',
    preview: 'Today, 10:00 AM - 11:00 AM • Google Meet • Attendees: Mayur Pawar, Sarah Jenkins, Alex Rivera',
    source: 'calendar',
    category: 'calendar',
    date: 'Today',
    timestamp: Date.now() - 3600000 * 3,
    collection: 'projects',
    metadata: {
      participants: ['mayur@remember.ai', 'sarah@design.co', 'alex@dev.io'],
      location: 'Google Meet'
    }
  },

  // --- COFFEE WITH SARAH / TIMELINE ---
  {
    id: 'whatsapp-202',
    title: 'Chat: Sarah Jenkins (Blue Bottle Coffee)',
    preview: '"Hey, let us catch up for coffee tomorrow at 3:30 PM at Blue Bottle Cafe near downtown."',
    source: 'whatsapp',
    category: 'chats',
    date: 'Yesterday',
    timestamp: Date.now() - 86400000,
    collection: 'personal',
    metadata: {
      sender: 'Sarah Jenkins',
      location: 'Blue Bottle Cafe, Downtown',
      price: '$12.50'
    }
  },
  {
    id: 'photos-302',
    title: 'Blue Bottle Cafe & Latte Receipt Photo',
    preview: 'Photo taken at Blue Bottle Cafe • San Francisco Downtown • Spent $12.50',
    source: 'photos',
    category: 'photos',
    date: 'Yesterday',
    timestamp: Date.now() - 86400000,
    collection: 'receipts',
    metadata: {
      imageUrl: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=1000&auto=format&fit=crop',
      location: 'Blue Bottle Cafe',
      price: '$12.50'
    }
  }
];

export const MOCK_COLLECTIONS: CollectionInfo[] = [
  {
    id: 'travel',
    title: 'Travel',
    count: 24,
    iconName: 'flight',
    gradient: 'from-blue-500/10 to-indigo-500/5',
    accentColor: '#24389c',
    description: 'Flights, hotel bookings, itineraries, and vacation photos.'
  },
  {
    id: 'bills',
    title: 'Bills',
    count: 12,
    iconName: 'receipt_long',
    gradient: 'from-amber-500/10 to-orange-500/5',
    accentColor: '#6c3400',
    description: 'Electricity, credit card statements, and utility bills.'
  },
  {
    id: 'receipts',
    title: 'Receipts',
    count: 64,
    iconName: 'payments',
    gradient: 'from-emerald-500/10 to-teal-500/5',
    accentColor: '#1b5e20',
    description: 'Store invoices, gadget purchases, and tax proofs.'
  },
  {
    id: 'identity',
    title: 'Identity Documents',
    count: 5,
    iconName: 'badge',
    gradient: 'from-purple-500/10 to-indigo-500/5',
    accentColor: '#4a148c',
    description: 'PAN Card, Aadhaar, Passport, and Driver License scans.'
  },
  {
    id: 'shopping',
    title: 'Shopping',
    count: 45,
    iconName: 'shopping_cart',
    gradient: 'from-rose-500/10 to-pink-500/5',
    accentColor: '#880e4f',
    description: 'E-commerce order updates, wishlists, and delivery tracking.'
  },
  {
    id: 'projects',
    title: 'Projects',
    count: 3,
    iconName: 'architecture',
    gradient: 'from-cyan-500/10 to-sky-500/5',
    accentColor: '#006064',
    description: 'Code snippets, design specs, and meeting sync notes.'
  },
  {
    id: 'health',
    title: 'Health',
    count: 8,
    iconName: 'favorite',
    gradient: 'from-red-500/10 to-rose-500/5',
    accentColor: '#ba1a1a',
    description: 'Medical prescriptions, blood test reports, and policy details.'
  },
  {
    id: 'personal',
    title: 'Personal',
    count: 156,
    iconName: 'person',
    gradient: 'from-slate-500/10 to-gray-500/5',
    accentColor: '#37474f',
    description: 'General chats, family bookmarks, and random notes.'
  }
];

export const MOCK_CONNECTED_APPS: ConnectedApp[] = [
  {
    id: 'gmail',
    name: 'Gmail',
    iconName: 'mail',
    connected: true,
    itemsCount: 1420,
    lastSync: '10 mins ago',
    category: 'Email & Invoices'
  },
  {
    id: 'drive',
    name: 'Google Drive',
    iconName: 'folder_open',
    connected: true,
    itemsCount: 380,
    lastSync: '25 mins ago',
    category: 'Cloud Storage & Documents'
  },
  {
    id: 'photos',
    name: 'Google Photos',
    iconName: 'photo_library',
    connected: true,
    itemsCount: 4890,
    lastSync: '1 hour ago',
    category: 'Media & Memories'
  },
  {
    id: 'calendar',
    name: 'Google Calendar',
    iconName: 'calendar_month',
    connected: true,
    itemsCount: 210,
    lastSync: '5 mins ago',
    category: 'Events & Schedules'
  },
  {
    id: 'files',
    name: 'Local Files & Downloads',
    iconName: 'description',
    connected: true,
    itemsCount: 115,
    lastSync: 'Real-time',
    category: 'Device Storage'
  },
  {
    id: 'notes',
    name: 'Keep & Notes',
    iconName: 'edit_note',
    connected: true,
    itemsCount: 94,
    lastSync: '15 mins ago',
    category: 'Notes & Lists'
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    iconName: 'chat',
    connected: true,
    itemsCount: 820,
    lastSync: '2 mins ago',
    category: 'Messenger'
  },
  // Future integrations
  {
    id: 'slack',
    name: 'Slack',
    iconName: 'forum',
    connected: false,
    itemsCount: 0,
    lastSync: 'Never',
    category: 'Workplace Workspace',
    isFuture: true
  },
  {
    id: 'onedrive',
    name: 'OneDrive',
    iconName: 'cloud',
    connected: false,
    itemsCount: 0,
    lastSync: 'Never',
    category: 'Microsoft Cloud',
    isFuture: true
  },
  {
    id: 'notion',
    name: 'Notion',
    iconName: 'article',
    connected: false,
    itemsCount: 0,
    lastSync: 'Never',
    category: 'Knowledge Base',
    isFuture: true
  },
  {
    id: 'outlook',
    name: 'Outlook',
    iconName: 'email',
    connected: false,
    itemsCount: 0,
    lastSync: 'Never',
    category: 'Microsoft Mail',
    isFuture: true
  }
];

export const MOCK_PERMISSIONS: AppPermission[] = [
  {
    id: 'storage',
    name: 'Storage & Local Files Access',
    description: 'Allows Remember to index local PDFs, receipts, and downloaded documents.',
    iconName: 'folder_zip',
    granted: true,
    required: true
  },
  {
    id: 'google',
    name: 'Google Workspace Account Access',
    description: 'Grant read access to Gmail, Drive, and Photos for unified search.',
    iconName: 'account_tree',
    granted: true,
    required: true
  },
  {
    id: 'calendar',
    name: 'Calendar & Event Sync',
    description: 'Allows cross-referencing events with emails and travel itineraries.',
    iconName: 'event',
    granted: true,
    required: false
  },
  {
    id: 'camera',
    name: 'Camera & Document Scanner',
    description: 'Required to take pictures of receipts or search using your camera.',
    iconName: 'photo_camera',
    granted: false,
    required: false
  },
  {
    id: 'notifications',
    name: 'Smart Memories & Alerts',
    description: 'Get notified when important trip details or bill reminders surface.',
    iconName: 'notifications',
    granted: true,
    required: false
  }
];

export const MOCK_TIMELINE_GROUPS: TimelineGroup[] = [
  {
    timeframe: 'Today',
    dateLabel: 'Aug 07',
    events: [
      {
        id: 'timeline-1',
        title: 'Design Review Sync',
        time: '10:00 AM',
        description: 'Reviewed the new component library updates with the core team. Finalized spacing tokens and typography scale.',
        timestamp: Date.now() - 3600000 * 2,
        items: [
          {
            id: 'calendar-502',
            type: 'calendar',
            label: 'Meeting Invite',
            subtext: '10:00 AM - 11:00 AM',
            icon: 'calendar_month',
            colorClass: 'text-primary'
          },
          {
            id: 'notes-602',
            type: 'note',
            label: 'Sync Notes.md',
            subtext: 'Markdown spec',
            icon: 'description',
            colorClass: 'text-secondary'
          }
        ]
      }
    ]
  },
  {
    timeframe: 'Yesterday',
    dateLabel: 'Aug 06',
    events: [
      {
        id: 'timeline-2',
        title: 'Coffee with Sarah',
        time: '3:30 PM',
        description: 'Met Sarah at Blue Bottle Cafe to discuss design roadmap and review app prototypes.',
        timestamp: Date.now() - 86400000,
        locationName: 'Blue Bottle Cafe',
        locationImage: 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=800&auto=format&fit=crop',
        items: [
          {
            id: 'whatsapp-202',
            type: 'email',
            label: 'Blue Bottle Cafe',
            subtext: 'Location pin',
            icon: 'location_on',
            colorClass: 'text-primary'
          },
          {
            id: 'photos-302',
            type: 'receipt',
            label: '$12.50',
            subtext: 'Digital Receipt',
            icon: 'receipt_long',
            colorClass: 'text-amber-700 dark:text-amber-400'
          }
        ]
      }
    ]
  },
  {
    timeframe: 'Last Week',
    dateLabel: 'Nov 12 - 14',
    events: [
      {
        id: 'timeline-3',
        title: 'Goa Trip Planning',
        time: 'Aggregated',
        description: 'Aggregated research, flight tickets, hotel reservations, and WhatsApp discussions for the upcoming vacation.',
        timestamp: Date.now() - 86400000 * 7,
        locationImage: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?q=80&w=800&auto=format&fit=crop',
        items: [
          {
            id: 'files-401',
            type: 'file',
            label: 'Flight_Itinerary.pdf',
            subtext: '1.2 MB',
            icon: 'picture_as_pdf',
            colorClass: 'text-red-600'
          },
          {
            id: 'gmail-101',
            type: 'email',
            label: 'Taj Exotica Resort',
            subtext: 'Confirmed',
            icon: 'hotel',
            colorClass: 'text-blue-600'
          },
          {
            id: 'calendar-501',
            type: 'calendar',
            label: 'Blocked Dates',
            subtext: 'Nov 12 - Dec 18',
            icon: 'calendar_clock',
            colorClass: 'text-purple-600'
          }
        ]
      }
    ]
  }
];

export const MOCK_RECENT_SEARCHES = [
  'Goa hotel',
  'PAN Card',
  'Laptop Invoice',
  'Health Insurance',
  'Aadhaar'
];

export const MOCK_SUGGESTIONS = [
  { label: 'Receipts', icon: 'receipt_long', filter: 'files' },
  { label: 'Photos', icon: 'photo_library', filter: 'photos' },
  { label: 'Travel', icon: 'flight', filter: 'all' },
  { label: 'Documents', icon: 'description', filter: 'files' },
  { label: 'Bills', icon: 'payments', filter: 'email' },
  { label: 'Passwords', icon: 'password', filter: 'notes' },
  { label: 'Contacts', icon: 'contacts', filter: 'chats' },
  { label: 'Calendar', icon: 'calendar_month', filter: 'calendar' }
];
