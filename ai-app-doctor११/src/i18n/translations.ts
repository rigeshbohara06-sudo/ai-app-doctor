import type { Language } from '../../shared/types.ts';

export interface Translations {
  appName: string;
  tagline: string;
  stageLabel: string;
  languageName: string;
  switchToLight: string;
  switchToDark: string;
  signOut: string;
  loading: string;
  retry: string;
  close: string;
  auth: {
    setupTitle: string;
    setupSubtitle: string;
    signInTitle: string;
    signInSubtitle: string;
    signUpTitle: string;
    signUpSubtitle: string;
    signInTab: string;
    signUpTab: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordHint: string;
    confirmPasswordLabel: string;
    passwordMismatch: string;
    claimSubmit: string;
    signInSubmit: string;
    signUpSubmit: string;
    submitting: string;
    supabaseNotConnectedTitle: string;
    supabaseNotConnectedBody: string;
    supabaseActiveTitle: string;
    supabaseActiveBody: string;
    emailConfirmNotice: string;
    envPasscodeNotice: string;
  };
  nav: {
    foundationGroup: string;
    roadmapGroup: string;
    overview: string;
    integrations: string;
    security: string;
    account: string;
    projects: string;
    github: string;
    render: string;
    supabase: string;
    diagnostics: string;
    repairs: string;
    approvals: string;
    deployments: string;
    assistant: string;
  };
  overview: {
    title: string;
    subtitle: string;
    refreshStatus: string;
    serverStatusLabel: string;
    serverOnline: string;
    authProviderLabel: string;
    configuredIntegrationsLabel: string;
    currentStageLabel: string;
    stageValue: string;
    integrationsHeading: string;
    integrationsSubheading: string;
    configured: string;
    notConnected: string;
    missingVars: string;
    allVarsPresent: string;
    scopeLabel: string;
    viewSetupGuide: string;
    stageBuildProgressHeading: string;
    stageCompleted: string;
    stagePending: string;
  };
  guide: {
    titlePrefix: string;
    statusLabel: string;
    requiredEnvVars: string;
    leastPrivilege: string;
    stepsHeading: string;
    officialDocs: string;
    securityNote: string;
  };
  security: {
    title: string;
    subtitle: string;
    safeguardsHeading: string;
    auditLogHeading: string;
    auditEmpty: string;
    colTimestamp: string;
    colAction: string;
    colActor: string;
    colOutcome: string;
    colDetail: string;
    safeguards: Array<{ title: string; detail: string }>;
  };
  account: {
    title: string;
    subtitle: string;
    profileHeading: string;
    nameLabel: string;
    emailLabel: string;
    roleLabel: string;
    providerLabel: string;
    preferencesHeading: string;
    languageLabel: string;
    themeLabel: string;
    lightLabel: string;
    darkLabel: string;
    sessionHeading: string;
    sessionNote: string;
  };
  roadmap: {
    badgePrefix: string;
    headingPrefix: string;
    notBuiltYet: string;
    confirmPrompt: string;
    backToOverview: string;
    stages: Record<number, { name: string; summary: string; deliverables: string[] }>;
  };
}

export const translations: Record<Language, Translations> = {
  en: {
    appName: 'AI App Doctor',
    tagline: 'Independent software maintenance, diagnostics, and verified code repair.',
    stageLabel: 'Stage 1 Foundation',
    languageName: 'नेपाली',
    switchToLight: 'Light mode',
    switchToDark: 'Dark mode',
    signOut: 'Sign out',
    loading: 'Loading workspace...',
    retry: 'Retry',
    close: 'Close',
    auth: {
      setupTitle: 'Claim operator account',
      setupSubtitle: 'Create the primary owner credentials for this AI App Doctor instance.',
      signInTitle: 'Sign in to AI App Doctor',
      signInSubtitle: 'Authenticate to inspect integration health, security logs, and stage status.',
      signUpTitle: 'Create operator account',
      signUpSubtitle: 'Register a new user account via connected Supabase Auth.',
      signInTab: 'Sign in',
      signUpTab: 'Create account',
      fullNameLabel: 'Full name',
      fullNamePlaceholder: 'Aarav Sharma',
      emailLabel: 'Work email',
      emailPlaceholder: 'owner@company.com',
      passwordLabel: 'Password',
      passwordHint: 'Minimum 10 characters required.',
      confirmPasswordLabel: 'Confirm password',
      passwordMismatch: 'Passwords do not match.',
      claimSubmit: 'Complete first-run setup',
      signInSubmit: 'Sign in',
      signUpSubmit: 'Create account',
      submitting: 'Verifying...',
      supabaseNotConnectedTitle: 'Supabase Auth: Not Connected',
      supabaseNotConnectedBody:
        'SUPABASE_URL and SUPABASE_ANON_KEY are not configured yet. Using secure server-side scrypt operator authentication with in-memory session tokens until Supabase is connected.',
      supabaseActiveTitle: 'Supabase Auth: Configured',
      supabaseActiveBody:
        'Authentication is verified directly against your configured Supabase project.',
      emailConfirmNotice:
        'Account created. Check your email inbox to confirm your address before signing in.',
      envPasscodeNotice:
        'Environment passcode mode is active via APP_ADMIN_PASSCODE. Enter your email and the configured passcode.',
    },
    nav: {
      foundationGroup: 'Foundation',
      roadmapGroup: 'Upcoming Stages',
      overview: 'Overview & Health',
      integrations: 'Integrations',
      security: 'Security & Audit',
      account: 'Account & Session',
      projects: 'Projects',
      github: 'GitHub',
      render: 'Render',
      supabase: 'Supabase',
      diagnostics: 'AI Diagnostics',
      repairs: 'Code Repair',
      approvals: 'Approval Center',
      deployments: 'Deployments',
      assistant: 'AI Assistant',
    },
    overview: {
      title: 'System foundation & readiness',
      subtitle:
        'Real-time verification of backend authentication, database connectivity, and external API credentials. Missing credentials always report Not Connected.',
      refreshStatus: 'Refresh status',
      serverStatusLabel: 'Backend server',
      serverOnline: 'Online',
      authProviderLabel: 'Auth mode',
      configuredIntegrationsLabel: 'Connected APIs',
      currentStageLabel: 'Build stage',
      stageValue: 'Stage 1 of 10',
      integrationsHeading: 'Integration readiness',
      integrationsSubheading:
        'Credentials remain strictly on the server. Add keys in your environment secrets panel to activate each integration.',
      configured: 'Configured',
      notConnected: 'Not Connected',
      missingVars: 'Missing variables',
      allVarsPresent: 'All required variables detected',
      scopeLabel: 'Least-privilege scope',
      viewSetupGuide: 'Setup guide',
      stageBuildProgressHeading: '10-Stage rollout status',
      stageCompleted: 'Implemented',
      stagePending: 'Planned',
    },
    guide: {
      titlePrefix: 'Connection guide:',
      statusLabel: 'Current status',
      requiredEnvVars: 'Required server environment variables',
      leastPrivilege: 'Required least-privilege permissions',
      stepsHeading: 'Setup instructions',
      officialDocs: 'Official documentation',
      securityNote:
        'Never prefix private API keys or service-role keys with VITE_. Store them only in server environment secrets.',
    },
    security: {
      title: 'Security controls & audit trail',
      subtitle:
        'Active Stage 1 safeguards and live runtime authentication events recorded by the Express server.',
      safeguardsHeading: 'Verified Stage 1 safeguards',
      auditLogHeading: 'Runtime security audit log',
      auditEmpty: 'No security events recorded in this server session yet.',
      colTimestamp: 'Timestamp',
      colAction: 'Action',
      colActor: 'Actor',
      colOutcome: 'Outcome',
      colDetail: 'Detail',
      safeguards: [
        {
          title: 'Server-only credential isolation',
          detail:
            'API keys, service-role secrets, and signing keys stay exclusively inside server-side process.env and are never sent to the browser.',
        },
        {
          title: 'In-memory Bearer session tokens',
          detail:
            'Session tokens are held strictly in React application memory (never localStorage) and support immediate server-side revocation on sign-out.',
        },
        {
          title: 'Scrypt password hashing & rate limiting',
          detail:
            'Local operator passwords use per-user 16-byte salts with scrypt and timing-safe comparison, protected by sliding-window rate limits.',
        },
        {
          title: 'Row Level Security SQL migration',
          detail:
            'Stage 1 includes 0001_profiles_and_audit_logs.sql with strict RLS policies scoped to authenticated user IDs and owner/admin roles.',
        },
      ],
    },
    account: {
      title: 'Operator account & preferences',
      subtitle: 'Manage your authenticated session, interface language, and theme.',
      profileHeading: 'Authenticated profile',
      nameLabel: 'Full name',
      emailLabel: 'Email address',
      roleLabel: 'Assigned role',
      providerLabel: 'Authentication provider',
      preferencesHeading: 'Interface preferences',
      languageLabel: 'Display language',
      themeLabel: 'Color theme',
      lightLabel: 'Light',
      darkLabel: 'Dark',
      sessionHeading: 'Active session',
      sessionNote:
        'Your session token is stored only in memory for this browser tab and expires automatically.',
    },
    roadmap: {
      badgePrefix: 'Stage',
      headingPrefix: 'Module scheduled for Stage',
      notBuiltYet:
        'This module is part of the staged implementation plan and is intentionally not simulated before its backend integrations are built.',
      confirmPrompt:
        'Confirm completion of Stage 1 in chat when you are ready to proceed to the next stage.',
      backToOverview: 'Back to overview',
      stages: {
        1: {
          name: 'Project foundation and authentication',
          summary: 'Express + TypeScript server, bilingual React dashboard, Supabase/scrypt auth, security headers, rate limiting, and integration readiness checks.',
          deliverables: ['Express + Vite full-stack server', 'Authentication & session revocation', 'Bilingual EN/NE & Light/Dark UI', 'Profiles & audit logs SQL migration'],
        },
        2: {
          name: 'Dashboard and database',
          summary: 'Full Supabase PostgreSQL schema migrations, RLS policies, Project Manager CRUD, and live dashboard metrics.',
          deliverables: ['10-table PostgreSQL migrations', 'Project Manager module', 'Encrypted integration storage'],
        },
        3: {
          name: 'GitHub integration',
          summary: 'GitHub App authentication, repository inspection, commits, pull requests, branch creation, and webhook signature verification.',
          deliverables: ['GitHub App service', 'Webhook HMAC-SHA256 verification', 'Branch & diff viewer'],
        },
        4: {
          name: 'Render integration',
          summary: 'Render REST API service discovery, deployment history, build/runtime log streaming, and failed deploy detection.',
          deliverables: ['Render API service', 'Build & runtime log viewer', 'Deployment failure alerts'],
        },
        5: {
          name: 'Supabase integration',
          summary: 'Supabase Management API project health inspection, database error detection, and read-only diagnostics.',
          deliverables: ['Management API client', 'DB & Auth log analyzer', 'Read-only health checks'],
        },
        6: {
          name: 'Gemini diagnostic engine',
          summary: 'Server-side Gemini structured JSON diagnosis, root cause analysis, severity scoring, evidence mapping, and conversational assistant.',
          deliverables: ['Gemini structured diagnostics', 'Function calling tools', 'Bilingual AI Chat Assistant'],
        },
        7: {
          name: 'Code repair and testing',
          summary: 'Proposed file patches, original vs proposed diffs, isolated automated test execution, and fix branch preparation.',
          deliverables: ['AI patch generator', 'Isolated test runner', 'Side-by-side diff inspector'],
        },
        8: {
          name: 'Approval and pull requests',
          summary: 'Approval Center with explicit confirmation gates, risk assessments, draft PR creation, and audit logging.',
          deliverables: ['Approval Center UI', 'Approve / Reject / Revise workflow', 'Draft PR creation'],
        },
        9: {
          name: 'Deployment verification',
          summary: 'Deployment Center tracking CI checks, authorized merges, Render rollouts, health verification, and rollback records.',
          deliverables: ['Deployment Center', 'CI & health check verifier', 'Rollback history'],
        },
        10: {
          name: 'Security review and production readiness',
          summary: 'Comprehensive security audit, background monitoring worker configuration, Render deployment blueprint, and full test suite.',
          deliverables: ['Render web + worker blueprint', 'Full integration & security tests', 'Production readiness sign-off'],
        },
      },
    },
  },
  ne: {
    appName: 'AI App Doctor',
    tagline: 'स्वतन्त्र एआई सफ्टवेयर मर्मत, समस्या पहिचान र प्रमाणित कोड सुधार प्लेटफर्म।',
    stageLabel: 'चरण १ आधार',
    languageName: 'English',
    switchToLight: 'उज्यालो थिम',
    switchToDark: 'गाढा थिम',
    signOut: 'साइन आउट',
    loading: 'कार्यक्षेत्र लोड हुँदैछ...',
    retry: 'पुनः प्रयास गर्नुहोस्',
    close: 'बन्द गर्नुहोस्',
    auth: {
      setupTitle: 'अपरेटर खाता सेटअप गर्नुहोस्',
      setupSubtitle: 'यो AI App Doctor प्रणालीको लागि मुख्य मालिक (Owner) लगइन बनाउनुहोस्।',
      signInTitle: 'AI App Doctor मा साइन इन गर्नुहोस्',
      signInSubtitle: 'एकीकरण स्थिति, सुरक्षा लग र चरण प्रगति हेर्न प्रमाणित गर्नुहोस्।',
      signUpTitle: 'नयाँ अपरेटर खाता बनाउनुहोस्',
      signUpSubtitle: 'जडान गरिएको Supabase Auth मार्फत नयाँ खाता दर्ता गर्नुहोस्।',
      signInTab: 'साइन इन',
      signUpTab: 'खाता खोल्नुहोस्',
      fullNameLabel: 'पूरा नाम',
      fullNamePlaceholder: 'आरव शर्मा',
      emailLabel: 'इमेल ठेगाना',
      emailPlaceholder: 'owner@company.com',
      passwordLabel: 'पासवर्ड',
      passwordHint: 'कम्तीमा १० अक्षरको पासवर्ड आवश्यक छ।',
      confirmPasswordLabel: 'पासवर्ड पुष्टि गर्नुहोस्',
      passwordMismatch: 'पासवर्डहरू मेल खाएनन्।',
      claimSubmit: 'प्रारम्भिक सेटअप पूरा गर्नुहोस्',
      signInSubmit: 'साइन इन गर्नुहोस्',
      signUpSubmit: 'खाता बनाउनुहोस्',
      submitting: 'प्रमाणीकरण हुँदैछ...',
      supabaseNotConnectedTitle: 'Supabase Auth: जडान गरिएको छैन',
      supabaseNotConnectedBody:
        'SUPABASE_URL र SUPABASE_ANON_KEY सेट गरिएको छैन। Supabase जडान नभएसम्म सुरक्षित सर्भर-साइड scrypt प्रमाणीकरण र इन-मेमोरी सेसन टोकन प्रयोग भइरहेको छ।',
      supabaseActiveTitle: 'Supabase Auth: जडान भएको छ',
      supabaseActiveBody: 'प्रमाणीकरण तपाईंको Supabase प्रोजेक्टमार्फत सिधै जाँच गरिन्छ।',
      emailConfirmNotice: 'खाता बन्यो। साइन इन गर्नु अघि कृपया आफ्नो इमेल प्रमाणित गर्नुहोस्।',
      envPasscodeNotice:
        'APP_ADMIN_PASSCODE मार्फत पासकोड मोड सक्रिय छ। कृपया इमेल र पासकोड प्रविष्ट गर्नुहोस्।',
    },
    nav: {
      foundationGroup: 'आधारभूत प्रणाली',
      roadmapGroup: 'आगामी चरणहरू',
      overview: 'अवलोकन र स्वास्थ्य',
      integrations: 'एकीकरणहरू',
      security: 'सुरक्षा र अडिट',
      account: 'खाता र सेसन',
      projects: 'प्रोजेक्टहरू',
      github: 'GitHub',
      render: 'Render',
      supabase: 'Supabase',
      diagnostics: 'एआई निदान',
      repairs: 'कोड सुधार',
      approvals: 'स्वीकृति केन्द्र',
      deployments: 'डिप्लोयमेन्ट',
      assistant: 'एआई सहायक',
    },
    overview: {
      title: 'प्रणाली आधार र तयारी अवस्था',
      subtitle:
        'ब्याकएन्ड प्रमाणीकरण, डाटाबेस जडान र बाह्य API क्रेडेन्सियलहरूको वास्तविक अवस्था। क्रेडेन्सियल नभएमा जहिले पनि "जडान गरिएको छैन" देखाइन्छ।',
      refreshStatus: 'स्थिति ताजा पार्नुहोस्',
      serverStatusLabel: 'ब्याकएन्ड सर्भर',
      serverOnline: 'सक्रिय',
      authProviderLabel: 'प्रमाणीकरण मोड',
      configuredIntegrationsLabel: 'जडित API हरू',
      currentStageLabel: 'निर्माण चरण',
      stageValue: 'चरण १ / १०',
      integrationsHeading: 'एकीकरण तयारी अवस्था',
      integrationsSubheading:
        'सबै गोप्य कुञ्जीहरू सर्भरमा मात्र सुरक्षित रहन्छन्। प्रत्येक सेवा सक्रिय गर्न वातावरण रिएबल (Secrets) थप्नुहोस्।',
      configured: 'जडान तयार',
      notConnected: 'जडान गरिएको छैन',
      missingVars: 'बाँकी वातावरण रिएबलहरू',
      allVarsPresent: 'सबै आवश्यक रिएबलहरू उपलब्ध छन्',
      scopeLabel: 'न्यूनतम अनुमति क्षेत्र',
      viewSetupGuide: 'सेटअप गाइड',
      stageBuildProgressHeading: '१०-चरण निर्माण प्रगति',
      stageCompleted: 'सम्पन्न',
      stagePending: 'प्रतीक्षारत',
    },
    guide: {
      titlePrefix: 'जडान गाइड:',
      statusLabel: 'हालको अवस्था',
      requiredEnvVars: 'आवश्यक सर्भर वातावरण रिएबलहरू',
      leastPrivilege: 'आवश्यक न्यूनतम अनुमतिहरू',
      stepsHeading: 'सेटअप निर्देशनहरू',
      officialDocs: 'आधिकारिक कागजात',
      securityNote:
        'निजी API वा service-role कुञ्जीहरूमा कहिल्यै VITE_ उपसर्ग नराख्नुहोस्। ती केवल सर्भर वातावरणमा मात्र राख्नुहोस्।',
    },
    security: {
      title: 'सुरक्षा नियम र अडिट लग',
      subtitle: 'चरण १ मा सक्रिय सुरक्षा उपायहरू र सर्भरले रेकर्ड गरेका वास्तविक प्रमाणीकरण घटनाहरू।',
      safeguardsHeading: 'प्रमाणित चरण १ सुरक्षा उपायहरू',
      auditLogHeading: 'रनटाइम सुरक्षा अडिट लग',
      auditEmpty: 'यस सर्भर सेसनमा अहिलेसम्म कुनै सुरक्षा घटना रेकर्ड भएको छैन।',
      colTimestamp: 'समय',
      colAction: 'कार्य',
      colActor: 'प्रयोगकर्ता',
      colOutcome: 'नतिजा',
      colDetail: 'विवरण',
      safeguards: [
        {
          title: 'सर्भर-मात्र गोप्य कुञ्जी सुरक्षा',
          detail:
            'API कुञ्जी र service-role गोप्य जानकारीहरू सर्भरको process.env मा मात्र रहन्छन् र ब्राउजरमा पठाइँदैन।',
        },
        {
          title: 'इन-मेमोरी Bearer सेसन टोकन',
          detail:
            'सेसन टोकन केवल React मेमोरीमा राखिन्छ (localStorage मा होइन) र साइन आउट गर्दा तुरुन्तै रद्द हुन्छ।',
        },
        {
          title: 'Scrypt पासवर्ड ह्यास र दर सीमा',
          detail:
            'स्थानीय अपरेटर पासवर्डहरू १६-बाइट साल्टसहित scrypt द्वारा सुरक्षित गरिन्छ र rate limiting ले जोगाउँछ।',
        },
        {
          title: 'Row Level Security SQL माइग्रेसन',
          detail:
            'चरण १ मा कडा RLS नीतिहरूसहित 0001_profiles_and_audit_logs.sql माइग्रेसन समावेश गरिएको छ।',
        },
      ],
    },
    account: {
      title: 'अपरेटर खाता र प्राथमिकताहरू',
      subtitle: 'आफ्नो प्रमाणित सेसन, भाषा र थिम व्यवस्थापन गर्नुहोस्।',
      profileHeading: 'प्रमाणित प्रोफाइल',
      nameLabel: 'पूरा नाम',
      emailLabel: 'इमेल ठेगाना',
      roleLabel: 'भूमिका',
      providerLabel: 'प्रमाणीकरण माध्यम',
      preferencesHeading: 'इन्टरफेस प्राथमिकता',
      languageLabel: 'प्रदर्शन भाषा',
      themeLabel: 'रङ थिम',
      lightLabel: 'उज्यालो',
      darkLabel: 'गाढा',
      sessionHeading: 'सक्रिय सेसन',
      sessionNote: 'तपाईंको सेसन टोकन यस ब्राउजर ट्याबको मेमोरीमा मात्र सुरक्षित छ।',
    },
    roadmap: {
      badgePrefix: 'चरण',
      headingPrefix: 'यो मोड्युल निर्धारित चरण:',
      notBuiltYet:
        'यो मोड्युल चरणबद्ध योजनाको हिस्सा हो र वास्तविक ब्याकएन्ड एकीकरण निर्माण नगरी नक्कल गरिएको छैन।',
      confirmPrompt: 'अर्को चरणमा अघि बढ्न तयार हुँदा च्याटमा चरण १ को पुष्टि गर्नुहोस्।',
      backToOverview: 'अवलोकनमा फर्कनुहोस्',
      stages: {
        1: {
          name: 'प्रोजेक्ट आधार र प्रमाणीकरण',
          summary: 'Express + TypeScript सर्भर, द्विभाषी React ड्यासबोर्ड, Supabase/scrypt प्रमाणीकरण र सुरक्षा जाँच।',
          deliverables: ['Express + Vite सर्भर', 'प्रमाणीकरण र सेसन नियन्त्रण', 'नेपाली/English र उज्यालो/गाढा थिम', 'Profiles र Audit SQL माइग्रेसन'],
        },
        2: {
          name: 'ड्यासबोर्ड र डाटाबेस',
          summary: 'पूर्ण Supabase PostgreSQL माइग्रेसन, RLS नीति, प्रोजेक्ट प्रबन्धक र ड्यासबोर्ड तथ्याङ्क।',
          deliverables: ['१०-तालिका PostgreSQL माइग्रेसन', 'प्रोजेक्ट प्रबन्धक', 'सुरक्षित एकीकरण भण्डारण'],
        },
        3: {
          name: 'GitHub एकीकरण',
          summary: 'GitHub App जडान, रिपोजिटरी निरीक्षण, कमिट, PR, फिक्स ब्रान्च सिर्जना र वेबहुक जाँच।',
          deliverables: ['GitHub App सेवा', 'वेबहुक HMAC जाँच', 'कोड डिफ दर्शक'],
        },
        4: {
          name: 'Render एकीकरण',
          summary: 'Render REST API सेवा सूची, डिप्लोयमेन्ट इतिहास, बिल्ड/रनटाइम लग र त्रुटि पहिचान।',
          deliverables: ['Render API सेवा', 'लग निरीक्षक', 'डिप्लोय त्रुटि सतर्कता'],
        },
        5: {
          name: 'Supabase एकीकरण',
          summary: 'Supabase Management API स्वास्थ्य निरीक्षण, डाटाबेस लग जाँच र सुरक्षित पढ्ने मात्र निदान।',
          deliverables: ['Management API क्लाइन्ट', 'DB र Auth लग विश्लेषण', 'पढ्ने मात्र स्वास्थ्य जाँच'],
        },
        6: {
          name: 'Gemini निदान इन्जिन',
          summary: 'संरचित JSON समस्या निदान, मूल कारण विश्लेषण, गम्भीरता वर्गीकरण र द्विभाषी एआई सहायक।',
          deliverables: ['Gemini संरचित निदान', 'ब्याकएन्ड टुल कलिङ', 'द्विभाषी एआई च्याट सहायक'],
        },
        7: {
          name: 'कोड सुधार र परीक्षण',
          summary: 'प्रस्तावित कोड परिवर्तन, पुरानो र नयाँ तुलना (Diff) र स्वचालित परीक्षण।',
          deliverables: ['एआई कोड सुधार प्रस्ताव', 'स्वचालित परीक्षण प्रणाली', 'कोड डिफ तुलना'],
        },
        8: {
          name: 'स्वीकृति र पुल रिक्वेस्ट',
          summary: 'मानवीय स्वीकृति केन्द्र, जोखिम मूल्याङ्कन र ड्राफ्ट पुल रिक्वेस्ट निर्माण।',
          deliverables: ['स्वीकृति केन्द्र', 'स्वीकृत / अस्वीकृत कार्यप्रवाह', 'ड्राफ्ट PR सिर्जना'],
        },
        9: {
          name: 'डिप्लोयमेन्ट प्रमाणीकरण',
          summary: 'CI जाँच, मर्ज प्रमाणीकरण, Render डिप्लोय अनुगमन र रोलब्याक अभिलेख।',
          deliverables: ['डिप्लोयमेन्ट केन्द्र', 'स्वास्थ्य प्रमाणीकरण', 'रोलब्याक विवरण'],
        },
        10: {
          name: 'सुरक्षा समीक्षा र उत्पादन तयारी',
          summary: 'पूर्ण सुरक्षा अडिट, पृष्ठभूमि निगरानी वर्कर र Render डिप्लोयमेन्ट कन्फिगरेसन।',
          deliverables: ['Render Web + Worker कन्फिग', 'पूर्ण सुरक्षा परीक्षण', 'उत्पादन तयारी प्रमाणीकरण'],
        },
      },
    },
  },
};
