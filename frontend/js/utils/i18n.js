/**
 * AgriSense — Vernacular Farmer Multilingual System (i18n)
 *
 * Supports English, Hindi (हिन्दी), Punjabi (ਪੰਜਾਬੀ), and Marathi (मराठी).
 */

export const TRANSLATIONS = {
  en: {
    // Topnav & Brand
    searchPlaceholder: 'Search anything...',
    welcomeBack: 'Welcome back',
    farmerRole: 'Farmer & Landowner',
    verifiedFarmer: 'Verified Farmer',

    // Sidebar
    navDashboard: 'Dashboard',
    navDisease: 'Disease Detection',
    navMarket: 'Market Prices',
    navNews: 'News & Schemes',
    navChatbot: 'AI Chatbot',
    navSensors: 'My Sensors',
    navProfile: 'Profile',
    navSettings: 'Settings',
    navLogout: 'Logout',
    promoTitle: 'Smart Farming\nBetter Tomorrow',
    promoDesc: 'Empowering farmers with AI & Real-time insights',

    // Dashboard Hero & Stats
    heroDesc: 'Get AI-powered insights and real-time information for better farming.',
    activeSensor: 'Active Sensor',
    lastUpdated: 'Last Updated',

    // Crop Recommendation
    cropRecTitle: 'Crop Recommendation (Sensor Based)',
    cropRecDesc: 'Enter your sensor ID and get AI-powered crop recommendations based on real-time soil data.',
    enterSensorId: 'Enter Sensor ID',
    fetchData: 'Fetch Data',
    sensorConnected: 'Sensor Connected',
    recommendedCrop: 'Recommended Crop',
    confidenceScore: 'Confidence Score',
    viewFullRec: 'View Full Recommendation',
    highlySuitable: 'Highly Suitable',

    // Crop Compare Accordion
    wantDifferentCrop: 'Want to Grow a Different Crop?',
    wantDifferentDesc: 'Select any crop to see if your soil meets the requirements and what changes are needed.',
    selectCropToGrow: 'Select Crop You Want to Grow',
    analyze: 'Analyze',
    viewFullComp: 'View Full Comparison',
    fullySuitable: '• Fully Suitable',
    notFullySuitable: '• Not Fully Suitable',
    poorSuitability: '• Poor Suitability',
    soilMeetsReq: 'Your soil currently meets all requirements for',
    soilDoesNotMeetReq: 'Your soil does not currently meet all the requirements for',
    soilContentTh: 'Soil Content',
    yourSoilTh: 'Your Soil (Current)',
    requiredForTh: 'Required for Crop',
    statusTh: 'Status',
    actionTh: 'What to Change / Add',

    // Soil Content Grid
    soilContentTitle: 'Your Soil Content (Live Data)',
    metricPh: 'pH Level',
    metricMoisture: 'Moisture',
    metricNitrogen: 'Nitrogen (N)',
    metricPhosphorus: 'Phosphorus (P)',
    metricPotassium: 'Potassium (K)',
    metricOrganic: 'Organic Matter',
    metricEc: 'EC',
    metricSoilTemp: 'Soil Temperature',

    // Right Rail
    weatherForecast: 'Weather Forecast',
    viewFullForecast: 'View Full Forecast',
    marketPricesTitle: 'Market Prices',
    viewAll: 'View All',
    aiChatbotTitle: 'AI Chatbot',
    askChatbot: 'Ask me anything about farming...',
    goPremium: 'Go Premium',
    upgradeNow: 'Upgrade Now',
    recentActivity: 'Recent Activity',

    // Feedback
    feedbackTitle: 'Farmer Feedback',
    feedbackBtn: 'Feedback',
    feedbackDesc: 'Help us improve AgriSense for farmers across India.',
    feedbackRating: 'How was your experience?',
    feedbackCategory: 'Feedback Category',
    feedbackComments: 'Your Suggestions / Comments',
    feedbackSubmit: 'Submit Feedback',
    feedbackSuccess: 'Thank you! Your feedback has been received.',
  },

  hi: {
    // Topnav & Brand
    searchPlaceholder: 'कुछ भी खोजें...',
    welcomeBack: 'स्वागत है',
    farmerRole: 'किसान एवं भूमि स्वामी',
    verifiedFarmer: 'सत्यापित किसान',

    // Sidebar
    navDashboard: 'डैशबोर्ड',
    navDisease: 'फसल रोग पहचान',
    navMarket: 'मंडी भाव',
    navNews: 'योजनाएं एवं समाचार',
    navChatbot: 'एआई कृषि मित्र',
    navSensors: 'मेरे सेंसर',
    navProfile: 'प्रोफ़ाइल',
    navSettings: 'सेटिंग्स',
    navLogout: 'लॉगआउट',
    promoTitle: 'स्मार्ट खेती\nबेहतर कल',
    promoDesc: 'एआई और सटीक डेटा से किसानों का सशक्तिकरण',

    // Dashboard Hero & Stats
    heroDesc: 'बेहतर खेती के लिए एआई आधारित सुझाव और रियल-टाइम मिट्टी की जानकारी प्राप्त करें।',
    activeSensor: 'सक्रिय सेंसर',
    lastUpdated: 'अंतिम अपडेट',

    // Crop Recommendation
    cropRecTitle: 'सेंसर आधारित फसल सिफ़ारिश',
    cropRecDesc: 'अपना सेंसर आईडी दर्ज करें और लाइव मिट्टी डेटा के आधार पर सर्वश्रेष्ठ फसल सुझाव पाएं।',
    enterSensorId: 'सेंसर आईडी दर्ज करें',
    fetchData: 'डेटा लाएं',
    sensorConnected: 'सेंसर कनेक्टेड',
    recommendedCrop: 'सुझाई गई फसल',
    confidenceScore: 'सटीकता स्कोर',
    viewFullRec: 'पूर्ण सिफ़ारिश देखें',
    highlySuitable: 'अत्यधिक उपयुक्त',

    // Crop Compare Accordion
    wantDifferentCrop: 'क्या आप कोई दूसरी फसल उगाना चाहते हैं?',
    wantDifferentDesc: 'फसल चुनें और देखें कि क्या आपकी मिट्टी इसके अनुकूल है और क्या सुधार जरूरी हैं।',
    selectCropToGrow: 'उगाने के लिए फसल चुनें',
    analyze: 'जांच करें',
    viewFullComp: 'विस्तृत तुलना देखें',
    fullySuitable: '• पूर्ण रूप से उपयुक्त',
    notFullySuitable: '• आंशिक रूप से उपयुक्त',
    poorSuitability: '• अनुपयुक्त',
    soilMeetsReq: 'आपकी मिट्टी इस फसल के लिए पूर्ण उपयुक्त है:',
    soilDoesNotMeetReq: 'आपकी मिट्टी में इस फसल के लिए कुछ सुधार की आवश्यकता है:',
    soilContentTh: 'मिट्टी तत्व',
    yourSoilTh: 'आपकी मिट्टी (वर्तमान)',
    requiredForTh: 'फसल के लिए आवश्यक',
    statusTh: 'स्थिति',
    actionTh: 'क्या खाद / सुधार करें',

    // Soil Content Grid
    soilContentTitle: 'आपकी मिट्टी की स्थिति (लाइव डेटा)',
    metricPh: 'pH स्तर',
    metricMoisture: 'नमी (Moisture)',
    metricNitrogen: 'नाइट्रोजन (N)',
    metricPhosphorus: 'फास्फोरस (P)',
    metricPotassium: 'पोटाश (K)',
    metricOrganic: 'जैविक कार्बन',
    metricEc: 'ईसी (EC)',
    metricSoilTemp: 'मिट्टी तापमान',

    // Right Rail
    weatherForecast: 'मौसम पूर्वानुमान',
    viewFullForecast: 'पूरा मौसम देखें',
    marketPricesTitle: 'मंडी भाव',
    viewAll: 'सभी देखें',
    aiChatbotTitle: 'एआई कृषि मित्र',
    askChatbot: 'खेती से जुड़ा कोई भी सवाल पूछें...',
    goPremium: 'प्रीमियम प्लान',
    upgradeNow: 'अपग्रेड करें',
    recentActivity: 'हाल की गतिविधियां',

    // Feedback
    feedbackTitle: 'किसान सुझाव एवं प्रतिक्रिया',
    feedbackBtn: 'सुझाव दें',
    feedbackDesc: 'देशभर के किसान भाइयों के लिए एग्रीसेंस को और बेहतर बनाने में मदद करें।',
    feedbackRating: 'आपका अनुभव कैसा रहा?',
    feedbackCategory: 'सुझाव का प्रकार',
    feedbackComments: 'अपनी राय या समस्या यहाँ लिखें',
    feedbackSubmit: 'सुझाव भेजें',
    feedbackSuccess: 'धन्यवाद! आपका सुझाव सफलतापूर्वक दर्ज कर लिया गया है।',
  },

  pa: {
    // Topnav & Brand
    searchPlaceholder: 'ਕੁਝ ਵੀ ਖੋਜੋ...',
    welcomeBack: 'ਜੀ ਆਇਆਂ ਨੂੰ',
    farmerRole: 'ਕਿਸਾਨ ਅਤੇ ਜ਼ਮੀਨ ਮਾਲਕ',
    verifiedFarmer: 'ਪ੍ਰਮਾਣਿਤ ਕਿਸਾਨ',

    // Sidebar
    navDashboard: 'ਡੈਸ਼ਬੋਰਡ',
    navDisease: 'ਫਸਲ ਰੋਗ ਪਛਾਣ',
    navMarket: 'ਮੰਡੀ ਭਾਅ',
    navNews: 'ਸਕੀਮਾਂ ਤੇ ਖ਼ਬਰਾਂ',
    navChatbot: 'ਏਆਈ ਖੇਤੀ ਮਿੱਤਰ',
    navSensors: 'ਮੇਰੇ ਸੈਂਸਰ',
    navProfile: 'ਪ੍ਰੋਫਾਈਲ',
    navSettings: 'ਸੈਟਿੰਗਾਂ',
    navLogout: 'ਲਾਗਆਉਟ',
    promoTitle: 'ਸਮਾਰਟ ਖੇਤੀ\nਬਿਹਤਰ ਭਵਿੱਖ',
    promoDesc: 'ਏਆਈ ਅਤੇ ਲਾਈਵ ਡੇਟਾ ਨਾਲ ਕਿਸਾਨਾਂ ਦੀ ਤਰੱਕੀ',

    // Dashboard Hero & Stats
    heroDesc: 'ਬਿਹਤਰ ਝਾੜ ਲਈ ਏਆਈ ਸਲਾਹ ਅਤੇ ਮਿੱਟੀ ਦੀ ਲਾਈਵ ਰਿਪੋਰਟ ਪ੍ਰਾਪਤ ਕਰੋ।',
    activeSensor: 'ਐਕਟਿਵ ਸੈਂਸਰ',
    lastUpdated: 'ਆਖਰੀ ਅਪਡੇਟ',

    // Crop Recommendation
    cropRecTitle: 'ਸੈਂਸਰ ਆਧਾਰਿਤ ਫਸਲ ਸਿਫਾਰਸ਼',
    cropRecDesc: 'ਆਪਣਾ ਸੈਂਸਰ ਆਈਡੀ ਭਰੋ ਅਤੇ ਜ਼ਮੀਨ ਅਨੁਸਾਰ ਵਧੀਆ ਫਸਲ ਜਾਣੋ।',
    enterSensorId: 'ਸੈਂਸਰ ਆਈਡੀ ਭਰੋ',
    fetchData: 'ਡੇਟਾ ਲਵੋ',
    sensorConnected: 'ਸੈਂਸਰ ਜੁੜਿਆ ਹੋਇਆ ਹੈ',
    recommendedCrop: 'ਸਿਫਾਰਸ਼ ਕੀਤੀ ਫਸਲ',
    confidenceScore: 'ਸਹੀ ਹੋਣ ਦੀ ਦਰ',
    viewFullRec: 'ਪੂਰੀ ਸਿਫਾਰਸ਼ ਦੇਖੋ',
    highlySuitable: 'ਬਹੁਤ ਢੁਕਵਾਂ',

    // Crop Compare Accordion
    wantDifferentCrop: 'ਕੀ ਤੁਸੀਂ ਕੋਈ ਹੋਰ ਫਸਲ ਬੀਜਣਾ ਚਾਹੁੰਦੇ ਹੋ?',
    wantDifferentDesc: 'ਫਸਲ ਚੁਣੋ ਅਤੇ ਦੇਖੋ ਕਿ ਜ਼ਮੀਨ ਵਿਚ ਕਿਹੜੀ ਖਾਦ ਦੀ ਲੋੜ ਹੈ।',
    selectCropToGrow: 'ਬੀਜਣ ਲਈ ਫਸਲ ਚੁਣੋ',
    analyze: 'ਜਾਂਚ ਕਰੋ',
    viewFullComp: 'ਪੂਰੀ ਤੁਲਨਾ ਦੇਖੋ',
    notFullySuitable: '• ਅੰਸ਼ਕ ਤੌਰ ਤੇ ਢੁਕਵਾਂ',
    soilContentTh: 'ਮਿੱਟੀ ਤੱਤ',
    yourSoilTh: 'ਤੁਹਾਡੀ ਜ਼ਮੀਨ (ਮੌਜੂਦਾ)',
    requiredForTh: 'ਲੋੜੀਂਦੀ ਮਾਤਰਾ',
    statusTh: 'ਸਥਿਤੀ',
    actionTh: 'ਕੀ ਸੁਧਾਰ ਕਰੀਏ',

    // Soil Content Grid
    soilContentTitle: 'ਤੁਹਾਡੀ ਮਿੱਟੀ ਦੀ ਰਿਪੋਰਟ (ਲਾਈਵ)',
    metricPh: 'pH ਪੱਧਰ',
    metricMoisture: 'ਨਮੀ (Moisture)',
    metricNitrogen: 'ਨਾਈਟ੍ਰੋਜਨ (N)',
    metricPhosphorus: 'ਫਾਸਫੋਰਸ (P)',
    metricPotassium: 'ਪੋਟਾਸ਼ (K)',
    metricOrganic: 'ਜੈਵਿਕ ਮਾਦਾ',
    metricEc: 'ਈਸੀ (EC)',
    metricSoilTemp: 'ਮਿੱਟੀ ਦਾ ਤਾਪਮਾਨ',

    // Right Rail
    weatherForecast: 'ਮੌਸਮ ਜਾਣਕਾਰੀ',
    viewFullForecast: 'ਪੂਰਾ ਮੌਸਮ',
    marketPricesTitle: 'ਮੰਡੀ ਭਾਅ',
    viewAll: 'ਸਾਰੇ ਦੇਖੋ',
    aiChatbotTitle: 'ਏਆਈ ਖੇਤੀ ਮਿੱਤਰ',
    askChatbot: 'ਖੇਤੀਬਾੜੀ ਬਾਰੇ ਕੋਈ ਵੀ ਸਵਾਲ ਪੁੱਛੋ...',
    goPremium: 'ਪ੍ਰੀਮੀਅਮ ਪਲਾਨ',
    upgradeNow: 'ਅਪਗ੍ਰੇਡ ਕਰੋ',
    recentActivity: 'ਹਾਲੀਆ ਸਰਗਰਮੀਆਂ',

    // Feedback
    feedbackTitle: 'ਕਿਸਾਨ ਫੀਡਬੈਕ',
    feedbackBtn: 'ਫੀਡਬੈਕ',
    feedbackDesc: 'ਐਗਰੀਸੈਂਸ ਨੂੰ ਕਿਸਾਨਾਂ ਲਈ ਹੋਰ ਬਿਹਤਰ ਬਣਾਉਣ ਵਿੱਚ ਮਦਦ ਕਰੋ।',
    feedbackRating: 'ਤੁਹਾਡਾ ਤਜਰਬਾ ਕਿਹੋ ਜਿਹਾ ਰਿਹਾ?',
    feedbackCategory: 'ਵਿਸ਼ਾ',
    feedbackComments: 'ਆਪਣੀ ਰਾਇ ਇੱਥੇ ਲਿਖੋ',
    feedbackSubmit: 'ਫੀਡਬੈਕ ਭੇਜੋ',
    feedbackSuccess: 'ਧੰਨਵਾਦ! ਤੁਹਾਡੀ ਫੀਡਬੈਕ ਦਰਜ ਕਰ ਲਈ ਗਈ ਹੈ।',
  },

  mr: {
    // Topnav & Brand
    searchPlaceholder: 'काहीही शोधा...',
    welcomeBack: 'स्वागत आहे',
    farmerRole: 'शेतकरी आणि जमीन मालक',
    verifiedFarmer: 'प्रमाणित शेतकरी',

    // Sidebar
    navDashboard: 'डॅशबोर्ड',
    navDisease: 'पीक रोग ओळख',
    navMarket: 'बाजार भाव',
    navNews: 'योजना व बातम्या',
    navChatbot: 'एआय कृषी मित्र',
    navSensors: 'माझे सेन्सर',
    navProfile: 'प्रोफाइल',
    navSettings: 'सेटिंग्ज',
    navLogout: 'लॉगआउट',
    promoTitle: 'स्मार्ट शेती\nउज्ज्वल भविष्य',
    promoDesc: 'एआय आणि अचूक माहितीने शेतकऱ्यांचे सक्षमीकरण',

    // Dashboard Hero & Stats
    heroDesc: 'उत्तम शेतीसाठी एआय तंत्रज्ञानावर आधारित शिफारशी आणि जमिनीची थेट माहिती.',
    activeSensor: 'सक्रिय सेन्सर',
    lastUpdated: 'शेवटचे अपडेट',

    // Crop Recommendation
    cropRecTitle: 'सेन्सर आधारित पीक शिफारस',
    cropRecDesc: 'तुमचा सेन्सर आयडी टाका आणि जमिनीच्या स्थितीनुसार योग्य पीक निवडा.',
    enterSensorId: 'सेन्सर आयडी टाका',
    fetchData: 'माहिती मिळवा',
    sensorConnected: 'सेन्सर कनेक्ट झाला',
    recommendedCrop: 'शिफारस केलेले पीक',
    confidenceScore: 'अचूकता टक्केवारी',
    viewFullRec: 'पूर्ण शिफारस पहा',
    highlySuitable: 'अत्यंत योग्य',

    // Crop Compare Accordion
    wantDifferentCrop: 'तुम्हाला दुसरे पीक घ्यायचे आहे का?',
    wantDifferentDesc: 'पीक निवडा आणि जमिनीची सुसंगतता तपासा.',
    selectCropToGrow: 'घ्यायचे पीक निवडा',
    analyze: 'तपासा',
    viewFullComp: 'पूर्ण तुलना पहा',
    notFullySuitable: '• अंशतः योग्य',
    soilContentTh: 'मातीचे घटक',
    yourSoilTh: 'तुमची माती (सद्य)',
    requiredForTh: 'पिकासाठी आवश्यक',
    statusTh: 'स्थिती',
    actionTh: 'काय उपाय करावेत',

    // Soil Content Grid
    soilContentTitle: 'मातीची स्थिती (थेट डेटा)',
    metricPh: 'pH पातळी',
    metricMoisture: 'ओलावा (Moisture)',
    metricNitrogen: 'नायट्रोजन (N)',
    metricPhosphorus: 'फॉस्फरस (P)',
    metricPotassium: 'पोटॅश (K)',
    metricOrganic: 'सेंद्रिय कर्ब',
    metricEc: 'ईसी (EC)',
    metricSoilTemp: 'माती तापमान',

    // Right Rail
    weatherForecast: 'हवामान अंदाज',
    viewFullForecast: 'पूर्ण हवामान',
    marketPricesTitle: 'बाजार भाव',
    viewAll: 'सर्व पहा',
    aiChatbotTitle: 'एआय कृषी मित्र',
    askChatbot: 'शेतीविषयी काहीही विचारा...',
    goPremium: 'प्रीमियम योजना',
    upgradeNow: 'अपग्रेड करा',
    recentActivity: 'अलीकडील नोंदी',

    // Feedback
    feedbackTitle: 'शेतकरी अभिप्राय',
    feedbackBtn: 'अभिप्राय',
    feedbackDesc: 'अ‍ॅग्रीसेन्स अधिक उपयुक्त बनवण्यासाठी तुमची मदत आवश्यक आहे.',
    feedbackRating: 'तुमचा अनुभव कसा होता?',
    feedbackCategory: 'विषय',
    feedbackComments: 'तुमचा अभिप्राय येथे लिहा',
    feedbackSubmit: 'अभिप्राय पाठवा',
    feedbackSuccess: 'धन्यवाद! तुमचा अभिप्राय नोंदवला गेला आहे.',
  }
};

let _currentLang = localStorage.getItem('agrisense_lang') || 'en';

export function getLang() {
  return _currentLang;
}

export function t(key) {
  const dict = TRANSLATIONS[_currentLang] || TRANSLATIONS.en;
  return dict[key] || TRANSLATIONS.en[key] || key;
}

export function setLang(lang) {
  if (TRANSLATIONS[lang]) {
    _currentLang = lang;
    localStorage.setItem('agrisense_lang', lang);
    document.documentElement.setAttribute('lang', lang);
    window.dispatchEvent(new CustomEvent('agrisense:langchange', { detail: { lang } }));
  }
}
