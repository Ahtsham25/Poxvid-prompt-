import { AppConfig } from '../types';

export const APP_ICON_URL = '/src/assets/images/pixvid_app_icon_1796366532480.jpg';

export const DEFAULT_APP_CONFIG: AppConfig = {
  version: 2,
  updatedAt: '2026-12-03T00:00:00.000Z',
  remoteConfigUrl: '',
  categories: [
    'Cinematic',
    'Architecture',
    'Product',
    'Sci-Fi',
    '3D & Clay',
    'Editorial'
  ],
  prompts: [
    {
      id: 'p-cyber-samurai',
      title: 'Midnight Kyoto Ronin',
      category: 'Cinematic',
      imageUrl: '/src/assets/images/prompt_cyber_samurai_1796366534912.jpg',
      prompt:
        'Cinematic 35mm editorial portrait of a futuristic samurai standing in misty midnight rain in Kyoto, warm amber paper lanterns reflecting off obsidian carbon-fiber armor plates, subtle glowing kanji reflections, shallow depth of field f/1.4, moody chiaroscuro lighting, rich Kodak Portra film grain, hyper-detailed 8k photography.',
      featured: true,
      aspectRatio: '3:4',
      createdAt: '2026-12-01T10:00:00.000Z',
      modelTag: 'Midjourney v6 / Flux'
    },
    {
      id: 'p-desert-villa',
      title: 'Red Canyon Brutalist Villa',
      category: 'Architecture',
      imageUrl: '/src/assets/images/prompt_desert_villa_1796366535004.jpg',
      prompt:
        'Architectural Digest editorial photograph of a monolithic brutalist concrete and warm travertine villa carved into a dramatic red sandstone canyon at golden hour, mirror-still infinity pool reflecting twilight pastel clouds, warm architectural interior glow, 24mm tilt-shift lens, crisp shadows.',
      featured: true,
      aspectRatio: '4:3',
      createdAt: '2026-12-01T11:30:00.000Z',
      modelTag: 'Flux Pro / Imagen 3'
    },
    {
      id: 'p-botanical-perfume',
      title: 'Aurelia Amber Flacon',
      category: 'Product',
      imageUrl: '/src/assets/images/prompt_botanical_perfume_1796366534180.jpg',
      prompt:
        'Luxury commercial studio product photography of a faceted amber glass perfume flacon resting on wet dark volcanic basalt stone, delicate evening mist and golden sunset rim lighting catching refracted liquid, dried botanical reeds in creamy bokeh background, 85mm macro lens, tactile editorial finish.',
      featured: true,
      aspectRatio: '3:4',
      createdAt: '2026-12-01T12:15:00.000Z',
      modelTag: 'Midjourney v6'
    },
    {
      id: 'p-astral-astronaut',
      title: 'Bioluminescent Cavern Explorer',
      category: 'Sci-Fi',
      imageUrl: '/src/assets/images/prompt_astral_astronaut_1796366535400.jpg',
      prompt:
        'Epic cinematic sci-fi film still of an astronaut in a weathered ivory space suit exploring a colossal cavern filled with bioluminescent amber and deep indigo quartz crystals on an exoplanet, dramatic volumetric god rays piercing atmospheric dust, anamorphic 40mm lens aesthetic, awe-inspiring scale.',
      featured: true,
      aspectRatio: '3:4',
      createdAt: '2026-12-02T09:00:00.000Z',
      modelTag: 'Flux Dev / Sora'
    },
    {
      id: 'p-clay-owl',
      title: 'Clockwork Inventor Owl',
      category: '3D & Clay',
      imageUrl: '/src/assets/images/prompt_clay_character_1796366536613.jpg',
      prompt:
        'Hand-crafted tactile 3D claymation character portrait of a charming steampunk owl inventor wearing miniature brass spectacles and a stitched leather apron inside a warm candlelit clockwork workshop, visible sculpted clay fingerprints, soft tungsten rim light, stop-motion miniature photography.',
      featured: true,
      aspectRatio: '1:1',
      createdAt: '2026-12-02T14:20:00.000Z',
      modelTag: 'Midjourney Niji / 3D'
    }
  ],
  videoConfig: {
    categories: ['Documentary', 'Sci-Fi Film', '3D Cartoon', 'Commercial', 'Architecture'],
    prompts: [
      {
        id: 'vp-kyoto-ronin',
        title: 'Midnight Kyoto Rain Sequence',
        category: 'Documentary',
        imageUrl: '/src/assets/images/prompt_cyber_samurai_1796366534912.jpg',
        featured: true,
        aspectRatio: '9:16',
        createdAt: '2026-12-01T10:00:00.000Z',
        modelTag: 'Veo / Kling / Sora',
        step1Prompt:
          'Step 1 (Opening Shot 0-5s): Slow-motion low-angle dolly push toward a lone cyber-samurai standing in misty midnight rain on Kyoto cobblestones, glowing amber paper lanterns swaying gently in the wind, raindrops splashing off obsidian armor, 24fps cinematic film look.',
        step2Prompt:
          'Step 2 (Mid Sequence 5-10s): Smooth orbital camera arc around the samurai as he slightly turns his head toward an illuminated alleyway, neon steam rising from street grates, shallow depth of field f/1.4, dramatic chiaroscuro rim light.',
        step3Prompt:
          'Step 3 (Final Shot 10-15s): Wide pullback shot revealing the entire lantern-lit rain-soaked street receding into mist as the silhouette walks forward away from camera, rich film grain and subtle anamorphic flare.'
      },
      {
        id: 'vp-crystal-expedition',
        title: 'Exoplanet Cavern Descent',
        category: 'Sci-Fi Film',
        imageUrl: '/src/assets/images/prompt_astral_astronaut_1796366535400.jpg',
        featured: true,
        aspectRatio: '16:9',
        createdAt: '2026-12-01T12:00:00.000Z',
        modelTag: 'Sora / Runway Gen-3',
        step1Prompt:
          'Step 1 (Arrival 0-5s): Sweeping drone-style tracking shot following an astronaut stepping down a rocky ledge into an immense subterranean cavern glowing with amber and indigo crystals, floating luminous dust motes, volumetric god rays.',
        step2Prompt:
          'Step 2 (Discovery 5-10s): Medium close-up shot of the astronaut raising a handheld light beacon toward a towering pulsing crystal cluster, golden reflections shimmering across the helmet visor, steady handheld breathing motion.',
        step3Prompt:
          'Step 3 (Grand Reveal 10-15s): Dramatic crane shot rising rapidly upward into the vast vaulted ceiling revealing an underground crystal cathedral stretching into darkness, epic cinematic scale.'
      },
      {
        id: 'vp-owl-workshop',
        title: 'Clockwork Owl Stop-Motion',
        category: '3D Cartoon',
        imageUrl: '/src/assets/images/prompt_clay_character_1796366536613.jpg',
        featured: true,
        aspectRatio: '1:1',
        createdAt: '2026-12-02T09:00:00.000Z',
        modelTag: 'Kling / Hailuo',
        step1Prompt:
          'Step 1 (Workshop Intro 0-5s): Cozy tactile 3D claymation zoom-in onto a wooden workbench cluttered with spinning brass gears and flickering warm candles as an inventor owl adjusts tiny round spectacles.',
        step2Prompt:
          'Step 2 (Action Beat 5-10s): The clay owl carefully tightens a miniature clockwork spring with a tiny wrench, gears clicking into motion with soft golden sparks, expressive blinking eyes, charming stop-motion cadence.',
        step3Prompt:
          'Step 3 (Finale 10-15s): The miniature brass contraption whirs softly and lights up the cozy candlelit studio as the owl nods proudly toward the camera, warm depth of field.'
      },
      {
        id: 'vp-perfume-ad',
        title: 'Aurelia Luxury Commercial',
        category: 'Commercial',
        imageUrl: '/src/assets/images/prompt_botanical_perfume_1796366534180.jpg',
        featured: true,
        aspectRatio: '9:16',
        createdAt: '2026-12-02T14:00:00.000Z',
        modelTag: 'Veo / Runway',
        step1Prompt:
          'Step 1 (Macro Tease 0-5s): Ultra-slow 120fps macro glide across wet dark volcanic basalt stone as warm sunset rim light ignites amber mist swirling behind a faceted luxury perfume bottle.',
        step2Prompt:
          'Step 2 (Hero Reveal 5-10s): Smooth vertical tilt upward revealing the full amber glass Aurelia flacon with golden liquid refracting sunbeams and dried botanical reeds swaying gently in soft bokeh.',
        step3Prompt:
          'Step 3 (Closing Frame 10-15s): Crisp static hero lock-off with delicate mist drifting across the foreground and soft golden shimmer across the bottle cap.'
      }
    ],
    niches: [
      {
        id: 'doc-mystery',
        name: 'Documentary & Mystery',
        subtitle: 'Atmospheric voiceover, archival pacing, dramatic reveals',
        defaultTone: 'Cinematic & Dramatic',
        promptStructure: 'Hook Question -> Historical/Visual Tension -> Deep Dive Scenes -> Cliffhanger Outro'
      },
      {
        id: 'finance-explainer',
        name: 'Finance & Wealth Story',
        subtitle: 'Clean motion graphics, macro money visuals, sharp hooks',
        defaultTone: 'Authoritative & Crisp',
        promptStructure: 'Bold Stat Hook -> Problem Breakdown -> 3 Actionable Principles -> Summary CTA'
      }
    ],
    tones: ['Cinematic & Dramatic', 'Fast-Paced Viral', 'Calm & Meditative'],
    visualStyles: ['Hyper-Realistic 4K Film', '3D Claymation & Miniature', 'Moody Neo-Noir'],
    durations: ['15s 3-Part Clip', '30s Short / Reel', '60s YouTube Short']
  },
  ads: {
    masterEnabled: true,
    banner: {
      enabled: true,
      provider: 'custom_link',
      adLink: 'https://pixvid.example.com/sponsor',
      admobUnitId: 'ca-app-pub-3940256099942544/6300978111',
      bannerTitle: 'Creator Studio Pro Pack',
      bannerSubtitle: 'Unlock 4K RAW LUTs & seamless AI video workflows',
      bannerCta: 'Explore',
      bannerImageUrl: ''
    },
    rewarded: {
      enabled: true,
      alternateClick: true,
      provider: 'custom_link',
      adLink: 'https://pixvid.example.com/rewarded-offer',
      admobUnitId: 'ca-app-pub-3940256099942544/5224354917',
      rewardDurationSec: 5,
      headline: 'Sponsor Preview — Unlocking High-Precision Prompt'
    },
    interstitial: {
      enabled: true,
      onBackAfterGenerate: true,
      onAlternateCopy: true,
      provider: 'custom_link',
      adLink: 'https://pixvid.example.com/interstitial-offer',
      admobUnitId: 'ca-app-pub-3940256099942544/1033173712',
      headline: 'Featured Partner Spotlight'
    },
    native: {
      enabled: true,
      provider: 'custom_link',
      adLink: 'https://pixvid.example.com/native-partner',
      admobUnitId: 'ca-app-pub-3940256099942544/2247696110',
      title: 'Render AI Video in 60 Seconds',
      description: 'Turn your copied Pixvid prompts into fluid 1080p cinema clips.',
      ctaLabel: 'Try Partner'
    }
  },
  privacyPolicy: {
    mode: 'in_app',
    externalUrl: '',
    appName: 'Pixvid Prompt',
    effectiveDate: 'December 3, 2026',
    contactEmail: 'Princeshami365@gmail.com',
    intro:
      'Pixvid Prompt respects your privacy and is committed to protecting personal information while delivering AI image and video prompt tools. This policy explains what limited data is processed and how advertising partners operate.',
    sections: [
      {
        id: 'sec-data',
        title: '1. Information We Collect & Store Locally',
        body:
          'Pixvid Prompt does not require account registration to browse or copy prompts. Your bookmarked Favorites are stored locally on your device so they remain private and accessible offline.'
      },
      {
        id: 'sec-ads',
        title: '2. Advertising & Third-Party Partners',
        body:
          'To keep Pixvid Prompt free for creators, we may display banner, interstitial, native, or rewarded advertisements. Advertising SDKs or linked sponsor pages may collect non-personally identifiable device identifiers or ad interaction metrics in accordance with Google Play Families & Ads policies.'
      },
      {
        id: 'sec-content',
        title: '3. AI Prompt Usage & Intellectual Property',
        body:
          'All text prompts and curated visual previews inside Pixvid Prompt are provided as creative inspiration for external AI generation tools. Users are responsible for complying with the terms of the third-party AI platform they use.'
      },
      {
        id: 'sec-changes',
        title: '4. Policy Updates & Contact',
        body:
          'We may update this Privacy Policy periodically to comply with Google Play guidelines or app improvements. Updated terms take effect immediately upon publication inside the app.'
      }
    ]
  }
};
