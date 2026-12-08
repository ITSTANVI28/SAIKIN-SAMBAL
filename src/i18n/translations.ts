import type { BeneficiaryRole, SchemeCategory, ServiceBranch, SupportedLanguage } from '../../shared/types.js';

export interface UiTranslations {
  readonly brandTitle: string;
  readonly brandSubtitle: string;
  readonly brandTagline: string;
  readonly skipToMain: string;
  readonly opsecBannerTitle: string;
  readonly opsecBannerBody: string;
  readonly navTabs: {
    readonly assistant: string;
    readonly schemes: string;
    readonly eligibility: string;
    readonly documents: string;
  };
  readonly a11y: {
    readonly languageLabel: string;
    readonly textSizeLabel: string;
    readonly highContrast: string;
    readonly simpleLanguage: string;
  };
  readonly assistant: {
    readonly heading: string;
    readonly subheading: string;
    readonly inputLabel: string;
    readonly inputPlaceholder: string;
    readonly askButton: string;
    readonly askingButton: string;
    readonly quickPromptsLabel: string;
    readonly listenButton: string;
    readonly stopAudioButton: string;
    readonly voiceInputButton: string;
    readonly voiceListening: string;
    readonly summaryTitle: string;
    readonly eligibilityTitle: string;
    readonly documentsTitle: string;
    readonly nextStepsTitle: string;
    readonly sourcesTitle: string;
    readonly relatedSchemesTitle: string;
    readonly modeGemini: string;
    readonly modeGrounded: string;
    readonly modeSafety: string;
  };
  readonly schemes: {
    readonly heading: string;
    readonly searchLabel: string;
    readonly searchPlaceholder: string;
    readonly categoryLabel: string;
    readonly roleLabel: string;
    readonly countText: string;
    readonly noResults: string;
    readonly viewDetails: string;
    readonly closeDetails: string;
    readonly officialPortal: string;
    readonly helplineLabel: string;
  };
  readonly eligibility: {
    readonly heading: string;
    readonly subheading: string;
    readonly roleQuestion: string;
    readonly branchQuestion: string;
    readonly categoryQuestion: string;
    readonly incomeQuestion: string;
    readonly esmCardQuestion: string;
    readonly checkButton: string;
    readonly resultsHeading: string;
    readonly privacyNote: string;
  };
  readonly documents: {
    readonly heading: string;
    readonly subheading: string;
    readonly progressLabel: string;
    readonly resetProgress: string;
    readonly requiredDocsLabel: string;
    readonly openPortal: string;
  };
  readonly categories: Record<SchemeCategory | 'all', string>;
  readonly roles: Record<BeneficiaryRole | 'all', string>;
  readonly branches: Record<ServiceBranch, string>;
  readonly quickPrompts: readonly string[];
  readonly footerDisclaimer: string;
}

export const TRANSLATIONS: Record<SupportedLanguage, UiTranslations> = {
  en: {
    brandTitle: 'SAINIK SAMBAL',
    brandSubtitle: 'AI-Powered Support for Military Families',
    brandTagline: 'Strengthening Those Who Stand Together',
    skipToMain: 'Skip to main content',
    opsecBannerTitle: 'Civilian Family Welfare Only — Privacy & OPSEC Protected',
    opsecBannerBody:
      'Do not share service numbers, Aadhaar/PAN, unit locations, deployment schedules, or operational details. Guidance here supplements—never replaces—official defence portals.',
    navTabs: {
      assistant: 'AI Assistant',
      schemes: 'Welfare Schemes',
      eligibility: 'Eligibility Check',
      documents: 'Document Guides',
    },
    a11y: {
      languageLabel: 'Language',
      textSizeLabel: 'Text Size',
      highContrast: 'High Contrast',
      simpleLanguage: 'Simple Language',
    },
    assistant: {
      heading: 'Ask Sainik Sambal AI Welfare Assistant',
      subheading:
        'Describe your family welfare need—scholarships, ECHS healthcare, SPARSH pension, Veer Nari support, or legal aid—and receive structured, source-cited steps.',
      inputLabel: 'Your welfare question',
      inputPlaceholder:
        'Example: How can an Ex-Serviceman daughter apply for the PMSS college scholarship?',
      askButton: 'Get Guidance',
      askingButton: 'Finding Verified Guidance...',
      quickPromptsLabel: 'Common family questions',
      listenButton: 'Read Aloud',
      stopAudioButton: 'Stop Reading',
      voiceInputButton: 'Speak Question',
      voiceListening: 'Listening...',
      summaryTitle: 'Answer Summary',
      eligibilityTitle: 'Eligibility Guidance',
      documentsTitle: 'Required Documents',
      nextStepsTitle: 'Recommended Next Steps',
      sourcesTitle: 'Verified Official Sources',
      relatedSchemesTitle: 'Matched Welfare Schemes',
      modeGemini: 'Gemini AI Grounded',
      modeGrounded: 'Verified Knowledge Mode',
      modeSafety: 'Safety Guardrail Triggered',
    },
    schemes: {
      heading: 'Centralized Welfare Scheme Directory',
      searchLabel: 'Search schemes by keyword',
      searchPlaceholder: 'Search PMSS, ECHS, SPARSH, Veer Nari, marriage grant, Tele-MANAS...',
      categoryLabel: 'Category',
      roleLabel: 'Beneficiary Profile',
      countText: 'schemes available',
      noResults: 'No schemes match your current filters. Try clearing the search or switching category.',
      viewDetails: 'View Eligibility & Steps',
      closeDetails: 'Close Details',
      officialPortal: 'Open Official Portal',
      helplineLabel: 'Helpline',
    },
    eligibility: {
      heading: 'Non-PII Eligibility & Readiness Checker',
      subheading:
        'Answer 4 quick non-identifying questions to discover relevant schemes and required documents.',
      roleQuestion: 'Who is seeking support?',
      branchQuestion: 'Service Branch',
      categoryQuestion: 'Primary Need Area',
      incomeQuestion: 'Household Income Tier',
      esmCardQuestion: 'Do you already have a Zila Sainik Board ESM / Widow ID Card?',
      checkButton: 'Find Eligible Schemes',
      resultsHeading: 'Recommended Schemes for Your Profile',
      privacyNote: 'Zero personal data is stored or sent to third parties.',
    },
    documents: {
      heading: 'Step-by-Step Document & Application Checklists',
      subheading:
        'Track your preparation steps locally on this device before visiting Zila Sainik Board or official portals.',
      progressLabel: 'Completed steps',
      resetProgress: 'Reset Checklist',
      requiredDocsLabel: 'Documents to keep ready',
      openPortal: 'Go to Official Portal',
    },
    categories: {
      all: 'All Categories',
      education: 'Education & Scholarships',
      healthcare: 'Healthcare & Well-being',
      financial: 'Financial Grants',
      documentation: 'SPARSH & Documents',
      housing_legal: 'Housing & Legal Aid',
      emergency: 'Veer Nari Support',
    },
    roles: {
      all: 'All Beneficiaries',
      serving_family: 'Serving Personnel Family',
      esm: 'Ex-Serviceman (ESM)',
      veer_nari: 'Veer Nari / Widow',
      dependent_child: 'Dependent Child / Student',
      dependent_parent: 'Dependent Parents',
    },
    branches: {
      all: 'All Armed Forces',
      army: 'Indian Army',
      navy: 'Indian Navy',
      air_force: 'Indian Air Force',
    },
    quickPrompts: [
      'How to apply for PMSS scholarship for engineering degree?',
      'How do I get an ECHS 64KB medical smart card for parents?',
      'What financial grants exist for Veer Nari and daughter marriage?',
      'How to submit annual Life Certificate (DLC) on SPARSH?',
      'Where can military families get free 24x7 mental health counselling?',
    ],
    footerDisclaimer:
      'Sainik Sambal is an informational prototype for civilian military-family welfare. It does not replace official authorities or provide legal, financial, or medical advice. Always verify current norms on official portals.',
  },
  hi: {
    brandTitle: 'सैनिक संबल',
    brandSubtitle: 'सैन्य परिवारों के लिए AI-सहायता मंच',
    brandTagline: 'साथ खड़े रहने वालों को सशक्त बनाना',
    skipToMain: 'मुख्य सामग्री पर जाएँ',
    opsecBannerTitle: 'केवल नागरिक परिवार कल्याण — गोपनीयता और सुरक्षा सुरक्षित',
    opsecBannerBody:
      'कृपया सर्विस नंबर, आधार/पैन, यूनिट स्थान, तैनाती या संचालन संबंधी विवरण न लिखें। यह मंच केवल जानकारी देता है, आधिकारिक पोर्टल का विकल्प नहीं है।',
    navTabs: {
      assistant: 'AI सहायक',
      schemes: 'कल्याण योजनाएँ',
      eligibility: 'पात्रता जाँच',
      documents: 'दस्तावेज़ गाइड',
    },
    a11y: {
      languageLabel: 'भाषा',
      textSizeLabel: 'फ़ॉन्ट आकार',
      highContrast: 'उच्च कंट्रास्ट',
      simpleLanguage: 'सरल भाषा',
    },
    assistant: {
      heading: 'सैनिक संबल AI कल्याण सहायक से पूछें',
      subheading:
        'छात्रवृत्ति, ECHS स्वास्थ्य सेवा, SPARSH पेंशन, वीर नारी सहायता या कानूनी मदद के बारे में पूछें और प्रमाणित चरण प्राप्त करें।',
      inputLabel: 'आपका कल्याण संबंधी प्रश्न',
      inputPlaceholder: 'उदाहरण: पूर्व सैनिक की बेटी PMSS छात्रवृत्ति के लिए आवेदन कैसे करे?',
      askButton: 'मार्गदर्शन प्राप्त करें',
      askingButton: 'प्रमाणित जानकारी खोज रहे हैं...',
      quickPromptsLabel: 'सामान्य पारिवारिक प्रश्न',
      listenButton: 'सुनें (Read Aloud)',
      stopAudioButton: 'पढ़ना रोकें',
      voiceInputButton: 'बोलकर पूछें',
      voiceListening: 'सुन रहे हैं...',
      summaryTitle: 'संक्षिप्त उत्तर',
      eligibilityTitle: 'पात्रता मार्गदर्शन',
      documentsTitle: 'आवश्यक दस्तावेज़',
      nextStepsTitle: 'अगले कदम',
      sourcesTitle: 'सत्यापित आधिकारिक स्रोत',
      relatedSchemesTitle: 'संबंधित कल्याण योजनाएँ',
      modeGemini: 'Gemini AI आधारित',
      modeGrounded: 'प्रमाणित ज्ञान मोड',
      modeSafety: 'सुरक्षा नियम सक्रिय',
    },
    schemes: {
      heading: 'केंद्रीय कल्याण योजना निर्देशिका',
      searchLabel: 'योजना खोजें',
      searchPlaceholder: 'PMSS, ECHS, SPARSH, वीर नारी, विवाह अनुदान खोजें...',
      categoryLabel: 'श्रेणी',
      roleLabel: 'लाभार्थी श्रेणी',
      countText: 'योजनाएँ उपलब्ध',
      noResults: 'कोई योजना नहीं मिली। कृपया खोज शब्द या फ़िल्टर बदलें।',
      viewDetails: 'पात्रता व चरण देखें',
      closeDetails: 'बंद करें',
      officialPortal: 'आधिकारिक पोर्टल खोलें',
      helplineLabel: 'हेल्पलाइन',
    },
    eligibility: {
      heading: 'गोपनीयता-सुरक्षित पात्रता जाँच',
      subheading: 'बिना व्यक्तिगत पहचान बताए अपनी उपयुक्त योजनाएँ और आवश्यक दस्तावेज़ जानें।',
      roleQuestion: 'सहायता किसे चाहिए?',
      branchQuestion: 'सैन्य सेवा शाखा',
      categoryQuestion: 'मुख्य आवश्यकता क्षेत्र',
      incomeQuestion: 'पारिवारिक आय वर्ग',
      esmCardQuestion: 'क्या आपके पास जिला सैनिक बोर्ड (ZSB) का ESM / विधवा पहचान पत्र है?',
      checkButton: 'उपयुक्त योजनाएँ देखें',
      resultsHeading: 'आपकी प्रोफ़ाइल के लिए अनुशंसित योजनाएँ',
      privacyNote: 'कोई भी व्यक्तिगत पहचान डेटा संग्रहीत नहीं किया जाता है।',
    },
    documents: {
      heading: 'चरणबद्ध दस्तावेज़ और आवेदन चेकलिस्ट',
      subheading: 'आधिकारिक पोर्टल पर आवेदन से पहले अपने तैयार चरण इस डिवाइस पर ट्रैक करें।',
      progressLabel: 'पूर्ण चरण',
      resetProgress: 'चेकलिस्ट रीसेट करें',
      requiredDocsLabel: 'तैयार रखने योग्य दस्तावेज़',
      openPortal: 'आधिकारिक पोर्टल पर जाएँ',
    },
    categories: {
      all: 'सभी श्रेणियाँ',
      education: 'शिक्षा और छात्रवृत्ति',
      healthcare: 'स्वास्थ्य एवं मानसिक कल्याण',
      financial: 'आर्थिक अनुदान',
      documentation: 'SPARSH एवं दस्तावेज़',
      housing_legal: 'आवास एवं कानूनी सहायता',
      emergency: 'वीर नारी सहायता',
    },
    roles: {
      all: 'सभी लाभार्थी',
      serving_family: 'सेवारत सैनिक परिवार',
      esm: 'पूर्व सैनिक (ESM)',
      veer_nari: 'वीर नारी / विधवा',
      dependent_child: 'आश्रित बच्चे / छात्र',
      dependent_parent: 'आश्रित माता-पिता',
    },
    branches: {
      all: 'सभी सशस्त्र बल',
      army: 'भारतीय थल सेना',
      navy: 'भारतीय नौसेना',
      air_force: 'भारतीय वायु सेना',
    },
    quickPrompts: [
      'इंजीनियरिंग डिग्री के लिए PMSS छात्रवृत्ति का आवेदन कैसे करें?',
      'माता-पिता के लिए ECHS 64KB मेडिकल कार्ड कैसे बनवाएँ?',
      'वीर नारी और बेटी के विवाह के लिए कौन-से अनुदान उपलब्ध हैं?',
      'SPARSH पर वार्षिक जीवन प्रमाण पत्र (DLC) कैसे जमा करें?',
      'सैन्य परिवार 24x7 निःशुल्क मानसिक स्वास्थ्य परामर्श कहाँ पा सकते हैं?',
    ],
    footerDisclaimer:
      'सैनिक संबल सैन्य परिवार कल्याण के लिए एक सूचनात्मक मंच है। यह आधिकारिक प्राधिकरणों या चिकित्सा/कानूनी सलाह का विकल्प नहीं है।',
  },
  mr: {
    brandTitle: 'सैनिक संबळ',
    brandSubtitle: 'सैन्य कुटुंबांसाठी AI-सहाय्य व्यासपीठ',
    brandTagline: 'साथ देणाऱ्यांना अधिक सक्षम बनवणे',
    skipToMain: 'मुख्य मजकुराकडे जा',
    opsecBannerTitle: 'केवळ नागरी कुटुंब कल्याण — गोपनीयता व सुरक्षा संरक्षित',
    opsecBannerBody:
      'कृपया सर्व्हिस नंबर, आधार/पॅन, युनिट ठिकाण किंवा तैनातीची माहिती लिहू नका. ही मार्गदर्शिका अधिकृत पोर्टलला पूरक आहे.',
    navTabs: {
      assistant: 'AI सहाय्यक',
      schemes: 'कल्याण योजना',
      eligibility: 'पात्रता तपासणी',
      documents: 'कागदपत्र मार्गदर्शक',
    },
    a11y: {
      languageLabel: 'भाषा',
      textSizeLabel: 'अक्षर आकार',
      highContrast: 'उच्च कॉन्ट्रास्ट',
      simpleLanguage: 'सोपी भाषा',
    },
    assistant: {
      heading: 'सैनिक संबळ AI सहाय्यकाला विचारा',
      subheading:
        'शिष्यवृत्ती, ECHS आरोग्य सेवा, SPARSH पेन्शन, वीर नारी सहाय्य किंवा कायदेशीर मदतीबद्दल विचारा.',
      inputLabel: 'तुमचा कल्याणविषयक प्रश्न',
      inputPlaceholder: 'उदा. माजी सैनिकाच्या मुलीसाठी PMSS शिष्यवृत्ती अर्ज कसा करावा?',
      askButton: 'मार्गदर्शन मिळवा',
      askingButton: 'माहिती शोधत आहे...',
      quickPromptsLabel: 'नेहमीचे प्रश्न',
      listenButton: 'ऐका (Read Aloud)',
      stopAudioButton: 'वाचन थांबवा',
      voiceInputButton: 'बोलून विचारा',
      voiceListening: 'ऐकत आहे...',
      summaryTitle: 'थोडक्यात उत्तर',
      eligibilityTitle: 'पात्रता माहिती',
      documentsTitle: 'आवश्यक कागदपत्रे',
      nextStepsTitle: 'पुढील पावले',
      sourcesTitle: 'अधिकृत सरकारी स्रोत',
      relatedSchemesTitle: 'संबंधित कल्याण योजना',
      modeGemini: 'Gemini AI आधारित',
      modeGrounded: 'सत्यापित माहिती मोड',
      modeSafety: 'सुरक्षा नियम लागू',
    },
    schemes: {
      heading: 'केंद्रीय कल्याण योजना सूची',
      searchLabel: 'योजना शोधा',
      searchPlaceholder: 'PMSS, ECHS, SPARSH, वीर नारी, अनुदान शोधा...',
      categoryLabel: 'प्रकार',
      roleLabel: 'लाभार्थी गट',
      countText: 'योजना उपलब्ध',
      noResults: 'कोणतीही योजना सापडली नाही. कृपया शोध बदला.',
      viewDetails: 'तपशील आणि पायऱ्या पहा',
      closeDetails: 'बंद करा',
      officialPortal: 'अधिकृत पोर्टल उघडा',
      helplineLabel: 'हेल्पलाइन',
    },
    eligibility: {
      heading: 'गोपनीयता-सुरक्षित पात्रता तपासणी',
      subheading: 'वैयक्तिक माहिती न देता तुमच्यासाठी योग्य योजना शोधा.',
      roleQuestion: 'मदत कोणासाठी हवी आहे?',
      branchQuestion: 'सैन्य दल',
      categoryQuestion: 'मुख्य गरज',
      incomeQuestion: 'कुटुंब उत्पन्न गट',
      esmCardQuestion: 'जिल्हा सैनिक बोर्डाचे (ZSB) ESM / विधवा ओळखपत्र आहे का?',
      checkButton: 'पात्र योजना शोधा',
      resultsHeading: 'तुमच्यासाठी योग्य योजना',
      privacyNote: 'कोणताही वैयक्तिक डेटा साठवला जात नाही.',
    },
    documents: {
      heading: 'कागदपत्रे व अर्ज प्रक्रिया चेकलिस्ट',
      subheading: 'अर्जापूर्वी तुमची तयारी या डिव्हाइसवर तपासा.',
      progressLabel: 'पूर्ण पायऱ्या',
      resetProgress: 'चेकलिस्ट रीसेट करा',
      requiredDocsLabel: 'तयार ठेवायची कागदपत्रे',
      openPortal: 'अधिकृत पोर्टलवर जा',
    },
    categories: {
      all: 'सर्व प्रकार',
      education: 'शिक्षण व शिष्यवृत्ती',
      healthcare: 'आरोग्य व मानसिक आधार',
      financial: 'आर्थिक अनुदान',
      documentation: 'SPARSH व कागदपत्रे',
      housing_legal: 'निवास व कायदेशीर मदत',
      emergency: 'वीर नारी सहाय्य',
    },
    roles: {
      all: 'सर्व लाभार्थी',
      serving_family: 'सेवारत सैनिक कुटुंब',
      esm: 'माजी सैनिक (ESM)',
      veer_nari: 'वीर नारी / विधवा',
      dependent_child: 'अवलंबित मुले',
      dependent_parent: 'अवलंबित आई-वडील',
    },
    branches: {
      all: 'सर्व सैन्य दल',
      army: 'भारतीय लष्कर',
      navy: 'भारतीय नौदल',
      air_force: 'भारतीय वायुसेना',
    },
    quickPrompts: [
      'इंजिनिअरिंगसाठी PMSS शिष्यवृत्ती अर्ज कसा करावा?',
      'आई-वडिलांसाठी ECHS 64KB स्मार्ट कार्ड कसे काढावे?',
      'वीर नारी आणि मुलीच्या विवाहासाठी कोणते अनुदान मिळते?',
      'SPARSH वर वार्षिक जीवन प्रमाणपत्र (DLC) कसे भरावे?',
      'मानसिक आरोग्यासाठी मोफत 24x7 समुपदेशन कुठे मिळते?',
    ],
    footerDisclaimer:
      'सैनिक संबळ ही केवळ माहितीपर प्रणाली आहे. ती अधिकृत प्राधिकरण किंवा वैद्यकीय/कायदेशीर सल्ल्याची जागा घेत नाही.',
  },
  ta: {
    brandTitle: 'சைனிக் சம்பல்',
    brandSubtitle: 'இராணுவ குடும்பங்களுக்கான AI உதவித் தளம்',
    brandTagline: 'துணை நிற்பவர்களை வலுப்படுத்துதல்',
    skipToMain: 'முக்கிய உள்ளடக்கத்திற்குச் செல்லவும்',
    opsecBannerTitle: 'குடும்ப நல உதவி மட்டும் — தனியுரிமை மற்றும் பாதுகாப்பு உறுதி',
    opsecBannerBody:
      'சர்வீஸ் எண், ஆதார்/பான், படை நிலைகள் அல்லது செயல்பாட்டுத் தகவல்களை உள்ளிட வேண்டாம். இது அதிகாரப்பூர்வ இணையதளங்களுக்கு மாற்றல்ல.',
    navTabs: {
      assistant: 'AI உதவியாளர்',
      schemes: 'நலத் திட்டங்கள்',
      eligibility: 'தகுதி சரிபார்ப்பு',
      documents: 'ஆவண வழிகாட்டி',
    },
    a11y: {
      languageLabel: 'மொழி',
      textSizeLabel: 'எழுத்து அளவு',
      highContrast: 'அதிக மாறுபாடு',
      simpleLanguage: 'எளிய மொழி',
    },
    assistant: {
      heading: 'சைனிக் சம்பல் AI உதவியாளரிடம் கேளுங்கள்',
      subheading:
        'கல்வி உதவித்தொகை, ECHS மருத்துவம், SPARSH ஓய்வூதியம், வீர நாரி உதவி அல்லது சட்ட உதவி குறித்துக் கேளுங்கள்.',
      inputLabel: 'உங்கள் நலத் தேவை கேள்வி',
      inputPlaceholder: 'எ.கா: முன்னாள் படைவீரர் மகளுக்கு PMSS உதவித்தொகை விண்ணப்பிப்பது எப்படி?',
      askButton: 'வழிகாட்டுதல் பெறுக',
      askingButton: 'தகவல் தேடுகிறது...',
      quickPromptsLabel: 'பொதுவான கேள்விகள்',
      listenButton: 'ஒலிக்கச் செய்',
      stopAudioButton: 'நிறுத்து',
      voiceInputButton: 'பேசி கேளுங்கள்',
      voiceListening: 'கேட்கிறது...',
      summaryTitle: 'சுருக்கமான பதில்',
      eligibilityTitle: 'தகுதி வழிகாட்டுதல்',
      documentsTitle: 'தேவையான ஆவணங்கள்',
      nextStepsTitle: 'அடுத்த படிகள்',
      sourcesTitle: 'அதிகாரப்பூர்வ ஆதாரங்கள்',
      relatedSchemesTitle: 'தொடர்புடைய திட்டங்கள்',
      modeGemini: 'Gemini AI வழிகாட்டல்',
      modeGrounded: 'சரிபார்க்கப்பட்ட தகவல் முறை',
      modeSafety: 'பாதுகாப்பு விதி செயல்பட்டது',
    },
    schemes: {
      heading: 'மையப்படுத்தப்பட்ட நலத் திட்டப் பட்டியல்',
      searchLabel: 'திட்டங்களைத் தேடுங்கள்',
      searchPlaceholder: 'PMSS, ECHS, SPARSH, வீர நாரி எனத் தேடவும்...',
      categoryLabel: 'வகை',
      roleLabel: 'பயனாளர் வகை',
      countText: 'திட்டங்கள் உள்ளன',
      noResults: 'பொருத்தமான திட்டங்கள் இல்லை. தேடலை மாற்றவும்.',
      viewDetails: 'தகுதி மற்றும் படிகளைப் பார்',
      closeDetails: 'மூடு',
      officialPortal: 'அதிகாரப்பூர்வ தளம்',
      helplineLabel: 'உதவி எண்',
    },
    eligibility: {
      heading: 'தனியுரிமை பாதுகாக்கப்பட்ட தகுதி சரிபார்ப்பு',
      subheading: 'தனிப்பட்ட அடையாளம் இன்றி உங்களுக்கான திட்டங்களைக் கண்டறியுங்கள்.',
      roleQuestion: 'யாருக்கு உதவி தேவை?',
      branchQuestion: 'படைப் பிரிவு',
      categoryQuestion: 'முக்கியத் தேவை',
      incomeQuestion: 'குடும்ப வருமான நிலை',
      esmCardQuestion: 'மாவட்ட சைனிக் வாரியத்தின் ESM / விதவை அட்டை உள்ளதா?',
      checkButton: 'தகுதியான திட்டங்களைக் காட்டு',
      resultsHeading: 'உங்கள் சுயவிவரத்திற்கான திட்டங்கள்',
      privacyNote: 'எந்த தனிப்பட்ட தகவலும் சேமிக்கப்படாது.',
    },
    documents: {
      heading: 'படிப்படியான ஆவண சரிபார்ப்புப் பட்டியல்',
      subheading: 'விண்ணப்பிப்பதற்கு முன் உங்கள் தயாரிப்பை இங்கே கண்காணிக்கவும்.',
      progressLabel: 'முடிந்த படிகள்',
      resetProgress: 'மீட்டமை',
      requiredDocsLabel: 'தயாராக வைக்க வேண்டிய ஆவணங்கள்',
      openPortal: 'அதிகாரப்பூர்வ தளத்திற்குச் செல்லவும்',
    },
    categories: {
      all: 'அனைத்து வகைகள்',
      education: 'கல்வி & உதவித்தொகை',
      healthcare: 'மருத்துவம் & மனநலன்',
      financial: 'நிதியுதவி',
      documentation: 'SPARSH & ஆவணங்கள்',
      housing_legal: 'வீட்டுவசதி & சட்ட உதவி',
      emergency: 'வீர நாரி உதவி',
    },
    roles: {
      all: 'அனைத்து பயனாளர்கள்',
      serving_family: 'பணியிலுள்ள வீரர் குடும்பம்',
      esm: 'முன்னாள் படைவீரர் (ESM)',
      veer_nari: 'வீர நாரி / விதவை',
      dependent_child: 'சார்ந்திருக்கும் குழந்தைகள்',
      dependent_parent: 'சார்ந்திருக்கும் பெற்றோர்',
    },
    branches: {
      all: 'அனைத்து படைகளும்',
      army: 'இந்திய இராணுவம்',
      navy: 'இந்திய கடற்படை',
      air_force: 'இந்திய விமானப்படை',
    },
    quickPrompts: [
      'பொறியியல் படிப்புக்கு PMSS உதவித்தொகை விண்ணப்பிப்பது எப்படி?',
      'பெற்றோருக்கு ECHS 64KB மருத்துவ அட்டை பெறுவது எப்படி?',
      'வீர நாரி மற்றும் மகள் திருமண நிதியுதவி திட்டங்கள் என்ன?',
      'SPARSH-ல் வருடாந்திர உயிர்வாழ் சான்றிதழ் (DLC) சமர்ப்பிப்பது எப்படி?',
      '24x7 இலவச மனநல ஆலோசனை எங்கு கிடைக்கும்?',
    ],
    footerDisclaimer:
      'சைனிக் சம்பல் தகவல் வழிகாட்டல் மட்டுமே. இது அதிகாரப்பூர்வ அமைப்புகள் அல்லது மருத்துவ/சட்ட ஆலோசனைக்கு மாற்றல்ல.',
  },
};
