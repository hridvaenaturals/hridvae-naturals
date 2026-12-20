
import { useEffect, useState } from 'react'
import './App.css'
import { getProducts, getSellingPrice, type Product } from './lib/products'

type Language = 'en' | 'hi' | 'gu'
type Dosha = 'Vata' | 'Pitta' | 'Kapha'
type AssessmentType = 'body' | 'hair'
type CartItem = { productId: string; quantity: number }

type CustomerDetails = {
  name: string
  email: string
  phone: string
  emailMarketing: boolean
  whatsappMarketing: boolean
}

type Question = {
  q: Record<Language, string>
  options: {
    text: Record<Language, string>
    dosha: Dosha
  }[]
}

const translations = {
  en: {
    home: 'Back to Hridvaé',
    body: 'Body Prakriti',
    hair: 'Hair Prakriti',
    chooseLanguage: 'Choose Your Language',
    languageDescription: 'Select your preferred language to begin your personalized assessment.',
    english: 'English',
    hindi: 'हिंदी',
    gujarati: 'ગુજરાતી',
    start: 'Begin Assessment',
    question: 'Question',
    of: 'of',
    previous: '← Previous',
    next: 'Next Question →',
    finish: 'View My Result →',
    result: 'Your Assessment Result',
    dominant: 'Your dominant characteristic is',
    restart: 'Retake Assessment',
    disclaimer: 'This assessment is inspired by traditional Ayurvedic concepts and is intended for educational and personal-care guidance. It is not a medical diagnosis.',
    bodyIntro: 'Explore your traditional Ayurvedic body constitution.',
    hairIntro: 'Explore your hair and scalp characteristics.',
    chooseAssessment: 'Choose Your Assessment',
    bodyDescription: 'Explore your traditional body constitution through lifestyle and physical characteristics.',
    hairDescription: 'Understand your hair texture, scalp characteristics and hair-care preferences.',
    bodyStart: 'Start Body Assessment →',
    hairStart: 'Start Hair Assessment →',
    results: {
      Vata: 'Vata characteristics are traditionally associated with dryness, lightness and variability. You may prefer warmth, nourishment and a consistent self-care routine.',
      Pitta: 'Pitta characteristics are traditionally associated with warmth and sensitivity. You may prefer soothing, cooling and balanced self-care rituals.',
      Kapha: 'Kapha characteristics are traditionally associated with stability, softness and nourishment. You may prefer light, refreshing and regular self-care rituals.'
    },
    hairResults: {
      Vata: 'Your answers show more Vata-associated hair characteristics. Dryness, roughness or frizz may be relevant to your hair-care preferences. Consider gentle cleansing and nourishing care.',
      Pitta: 'Your answers show more Pitta-associated hair characteristics. Scalp sensitivity or excess warmth may be relevant to your hair-care preferences. Consider gentle and soothing care.',
      Kapha: 'Your answers show more Kapha-associated hair characteristics. Heaviness or oiliness may be relevant to your hair-care preferences. Consider balanced cleansing and lightweight care.'
    }
  },
  hi: {
    home: 'हृद्वै होम पर वापस जाएँ',
    body: 'शरीर प्रकृति',
    hair: 'बालों की प्रकृति',
    chooseLanguage: 'अपनी भाषा चुनें',
    languageDescription: 'अपना व्यक्तिगत मूल्यांकन शुरू करने के लिए अपनी पसंदीदा भाषा चुनें।',
    english: 'English',
    hindi: 'हिंदी',
    gujarati: 'ગુજરાતી',
    start: 'मूल्यांकन शुरू करें',
    question: 'प्रश्न',
    of: 'में से',
    previous: '← पिछला प्रश्न',
    next: 'अगला प्रश्न →',
    finish: 'मेरा परिणाम देखें →',
    result: 'आपके मूल्यांकन का परिणाम',
    dominant: 'आपकी प्रमुख विशेषता है',
    restart: 'दोबारा मूल्यांकन करें',
    disclaimer: 'यह मूल्यांकन पारंपरिक आयुर्वेदिक अवधारणाओं पर आधारित है और केवल सामान्य जानकारी एवं व्यक्तिगत देखभाल के मार्गदर्शन के लिए है। यह चिकित्सकीय निदान नहीं है।',
    bodyIntro: 'अपनी पारंपरिक आयुर्वेदिक शरीर प्रकृति को समझें।',
    hairIntro: 'अपने बालों और स्कैल्प की विशेषताओं को समझें।',
    chooseAssessment: 'अपना मूल्यांकन चुनें',
    bodyDescription: 'जीवनशैली और शारीरिक विशेषताओं के माध्यम से अपनी पारंपरिक शरीर प्रकृति को समझें।',
    hairDescription: 'बालों की बनावट, स्कैल्प और बालों की देखभाल की आवश्यकताओं को समझें।',
    bodyStart: 'शरीर मूल्यांकन शुरू करें →',
    hairStart: 'बाल मूल्यांकन शुरू करें →',
    results: {
      Vata: 'वात के गुण पारंपरिक रूप से रूखापन, हल्केपन और परिवर्तनशीलता से जुड़े हैं। आपको पौष्टिक देखभाल और नियमित दिनचर्या पसंद आ सकती है।',
      Pitta: 'पित्त के गुण पारंपरिक रूप से गर्मी और संवेदनशीलता से जुड़े हैं। आपको शांतिदायक और संतुलित देखभाल पसंद आ सकती है।',
      Kapha: 'कफ के गुण पारंपरिक रूप से स्थिरता, कोमलता और पोषण से जुड़े हैं। आपको हल्की और नियमित देखभाल पसंद आ सकती है।'
    },
    hairResults: {
      Vata: 'आपके उत्तरों में वात से जुड़े बालों के गुण अधिक दिखाई देते हैं। रूखापन, खुरदरापन या फ्रिज़ आपके बालों की देखभाल में महत्वपूर्ण हो सकते हैं।',
      Pitta: 'आपके उत्तरों में पित्त से जुड़े बालों के गुण अधिक दिखाई देते हैं। स्कैल्प की संवेदनशीलता या गर्माहट आपकी देखभाल में महत्वपूर्ण हो सकती है।',
      Kapha: 'आपके उत्तरों में कफ से जुड़े बालों के गुण अधिक दिखाई देते हैं। बालों का भारीपन या तैलीयपन आपकी देखभाल में महत्वपूर्ण हो सकता है।'
    }
  },
  gu: {
    home: 'હૃદ્વૈ હોમ પર પાછા જાઓ',
    body: 'શરીર પ્રકૃતિ',
    hair: 'વાળની પ્રકૃતિ',
    chooseLanguage: 'તમારી ભાષા પસંદ કરો',
    languageDescription: 'તમારું વ્યક્તિગત મૂલ્યાંકન શરૂ કરવા માટે તમારી પસંદગીની ભાષા પસંદ કરો.',
    english: 'English',
    hindi: 'हिंदी',
    gujarati: 'ગુજરાતી',
    start: 'મૂલ્યાંકન શરૂ કરો',
    question: 'પ્રશ્ન',
    of: 'માંથી',
    previous: '← પાછલો પ્રશ્ન',
    next: 'આગળનો પ્રશ્ન →',
    finish: 'મારું પરિણામ જુઓ →',
    result: 'તમારા મૂલ્યાંકનનું પરિણામ',
    dominant: 'તમારી મુખ્ય વિશેષતા છે',
    restart: 'ફરીથી મૂલ્યાંકન કરો',
    disclaimer: 'આ મૂલ્યાંકન પરંપરાગત આયુર્વેદિક સિદ્ધાંતો પર આધારિત છે અને સામાન્ય માહિતી તથા વ્યક્તિગત સંભાળના માર્ગદર્શન માટે છે. આ તબીબી નિદાન નથી.',
    bodyIntro: 'તમારી પરંપરાગત આયુર્વેદિક શરીર પ્રકૃતિ સમજો.',
    hairIntro: 'તમારા વાળ અને માથાની ત્વચાની વિશેષતાઓ સમજો.',
    chooseAssessment: 'તમારું મૂલ્યાંકન પસંદ કરો',
    bodyDescription: 'જીવનશૈલી અને શારીરિક લક્ષણો દ્વારા તમારી પરંપરાગત શરીર પ્રકૃતિ સમજો.',
    hairDescription: 'વાળની બનાવટ, માથાની ત્વચા અને વાળની સંભાળની જરૂરિયાતો સમજો.',
    bodyStart: 'શરીરનું મૂલ્યાંકન શરૂ કરો →',
    hairStart: 'વાળનું મૂલ્યાંકન શરૂ કરો →',
    results: {
      Vata: 'વાતના ગુણ પરંપરાગત રીતે શુષ્કતા, હળવાશ અને પરિવર્તનશીલતા સાથે જોડાયેલા છે. તમને પોષણ અને નિયમિત સંભાળ પસંદ આવી શકે છે.',
      Pitta: 'પિત્તના ગુણ પરંપરાગત રીતે ગરમી અને સંવેદનશીલતા સાથે જોડાયેલા છે. તમને શાંત અને સંતુલિત સંભાળ પસંદ આવી શકે છે.',
      Kapha: 'કફના ગુણ પરંપરાગત રીતે સ્થિરતા, કોમળતા અને પોષણ સાથે જોડાયેલા છે. તમને હળવી અને નિયમિત સંભાળ પસંદ આવી શકે છે.'
    },
    hairResults: {
      Vata: 'તમારા જવાબોમાં વાત સાથે જોડાયેલી વાળની વિશેષતાઓ વધુ જોવા મળે છે. શુષ્કતા, ખરબચડાપણું અથવા ફ્રિઝ તમારી વાળની સંભાળ માટે મહત્વપૂર્ણ હોઈ શકે છે.',
      Pitta: 'તમારા જવાબોમાં પિત્ત સાથે જોડાયેલી વાળની વિશેષતાઓ વધુ જોવા મળે છે. માથાની ત્વચાની સંવેદનશીલતા અથવા ગરમાશ મહત્વપૂર્ણ હોઈ શકે છે.',
      Kapha: 'તમારા જવાબોમાં કફ સાથે જોડાયેલી વાળની વિશેષતાઓ વધુ જોવા મળે છે. વાળનું ભારેપણું અથવા ચીકાશ તમારી સંભાળ માટે મહત્વપૂર્ણ હોઈ શકે છે.'
    }
  }
}



const indianStates = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
]


const makeQuestion = (
  en: string,
  hi: string,
  gu: string,
  options: [string, string, string, Dosha][]
): Question => ({
  q: { en, hi, gu },
  options: options.map(([e, h, g, dosha]) => ({
    text: { en: e, hi: h, gu: g },
    dosha
  }))
})

const bodyQuestions: Question[] = [
  makeQuestion(
    'How would you describe your body frame?',
    'आप अपने शरीर की बनावट का वर्णन कैसे करेंगे?',
    'તમે તમારા શરીરની બનાવટનું વર્ણન કેવી રીતે કરશો?',
    [
      ['Thin or slender', 'पतला या दुबला', 'પાતળું અથવા નાજુક', 'Vata'],
      ['Medium and proportionate', 'मध्यम और संतुलित', 'મધ્યમ અને પ્રમાણસર', 'Pitta'],
      ['Broad or well-built', 'चौड़ा या मजबूत', 'પહોળું અથવા મજબૂત', 'Kapha']
    ]
  ),
  makeQuestion(
    'How is your usual appetite?',
    'आपकी सामान्य भूख कैसी रहती है?',
    'તમારી સામાન્ય ભૂખ કેવી હોય છે?',
    [
      ['Irregular; sometimes low', 'अनियमित; कभी कम', 'અનિયમિત; ક્યારેક ઓછી', 'Vata'],
      ['Strong; I get hungry regularly', 'तेज; नियमित भूख लगती है', 'વધુ; નિયમિત ભૂખ લાગે છે', 'Pitta'],
      ['Steady; I can skip meals', 'स्थिर; कभी भोजन छोड़ सकता हूँ', 'સ્થિર; ક્યારેક ભોજન છોડી શકું છું', 'Kapha']
    ]
  ),
  makeQuestion(
    'How would you describe your digestion?',
    'आपका पाचन कैसा रहता है?',
    'તમારું પાચન કેવું રહે છે?',
    [
      ['Variable; sometimes gas or bloating', 'बदलता रहता है; कभी गैस या पेट फूलना', 'બદલાતું રહે છે; ક્યારેક ગેસ અથવા પેટ ફૂલવું', 'Vata'],
      ['Usually quick; I feel hungry soon', 'आमतौर पर तेज; जल्दी भूख लगती है', 'સામાન્ય રીતે ઝડપી; જલદી ભૂખ લાગે છે', 'Pitta'],
      ['Slow or heavy after meals', 'भोजन के बाद धीमा या भारी', 'ભોજન પછી ધીમું અથવા ભારે', 'Kapha']
    ]
  ),
  makeQuestion(
    'How does your skin usually feel?',
    'आपकी त्वचा सामान्यतः कैसी महसूस होती है?',
    'તમારી ત્વચા સામાન્ય રીતે કેવી લાગે છે?',
    [
      ['Dry or rough', 'रूखी या खुरदरी', 'સૂકી અથવા ખરબચડી', 'Vata'],
      ['Warm or sensitive', 'गर्म या संवेदनशील', 'ગરમ અથવા સંવેદનશીલ', 'Pitta'],
      ['Soft, smooth or oily', 'कोमल, मुलायम या तैलीय', 'કોમળ, મુલાયમ અથવા તૈલી', 'Kapha']
    ]
  ),
  makeQuestion(
    'How do you usually respond to cold weather?',
    'ठंडे मौसम में आपको कैसा महसूस होता है?',
    'ઠંડા વાતાવરણમાં તમને કેવું લાગે છે?',
    [
      ['I feel cold easily', 'मुझे जल्दी ठंड लगती है', 'મને જલદી ઠંડી લાગે છે', 'Vata'],
      ['I generally prefer cooler weather', 'मुझे ठंडा मौसम पसंद है', 'મને ઠંડું વાતાવરણ ગમે છે', 'Pitta'],
      ['I tolerate cold reasonably well', 'मैं ठंड को ठीक से सहन कर लेता हूँ', 'હું ઠંડી સહન કરી શકું છું', 'Kapha']
    ]
  ),
  makeQuestion(
    'How is your sleep pattern?',
    'आपकी नींद का पैटर्न कैसा है?',
    'તમારી ઊંઘની રીત કેવી છે?',
    [
      ['Light or interrupted', 'हल्की या बीच-बीच में टूटती है', 'હળવી અથવા વારંવાર તૂટે છે', 'Vata'],
      ['Moderate and fairly regular', 'मध्यम और नियमित', 'મધ્યમ અને નિયમિત', 'Pitta'],
      ['Deep and long', 'गहरी और लंबी', 'ઊંડી અને લાંબી', 'Kapha']
    ]
  ),
  makeQuestion(
    'How would you describe your energy?',
    'आपकी ऊर्जा कैसी रहती है?',
    'તમારી ઊર્જા કેવી રહે છે?',
    [
      ['Comes in bursts and changes often', 'कभी अधिक, कभी कम', 'ક્યારેક વધુ, ક્યારેક ઓછી', 'Vata'],
      ['Focused and driven', 'एकाग्र और सक्रिय', 'એકાગ્ર અને સક્રિય', 'Pitta'],
      ['Steady but slow to build', 'स्थिर लेकिन धीरे बढ़ती है', 'સ્થિર પરંતુ ધીમે વધે છે', 'Kapha']
    ]
  ),
  makeQuestion(
    'How do you usually speak?',
    'आप आमतौर पर कैसे बोलते हैं?',
    'તમે સામાન્ય રીતે કેવી રીતે બોલો છો?',
    [
      ['Quickly and enthusiastically', 'तेजी से और उत्साह से', 'ઝડપથી અને ઉત્સાહથી', 'Vata'],
      ['Clearly and directly', 'स्पष्ट और सीधे', 'સ્પષ્ટ અને સીધું', 'Pitta'],
      ['Slowly and calmly', 'धीरे और शांतिपूर्वक', 'ધીમે અને શાંતિથી', 'Kapha']
    ]
  ),
  makeQuestion(
    'How do you react under stress?',
    'तनाव में आपकी प्रतिक्रिया कैसी होती है?',
    'તણાવમાં તમારી પ્રતિક્રિયા કેવી હોય છે?',
    [
      ['Worry or restlessness', 'चिंता या बेचैनी', 'ચિંતા અથવા બેચેની', 'Vata'],
      ['Irritation or frustration', 'चिड़चिड़ापन या गुस्सा', 'ચીડ અથવા ગુસ્સો', 'Pitta'],
      ['I withdraw or become quiet', 'मैं शांत या अलग हो जाता हूँ', 'હું શાંત અથવા અલગ થઈ જાઉં છું', 'Kapha']
    ]
  ),
  makeQuestion(
    'How is your memory?',
    'आपकी याददाश्त कैसी है?',
    'તમારી યાદશક્તિ કેવી છે?',
    [
      ['Quick to learn but may forget', 'जल्दी सीखता हूँ लेकिन भूल सकता हूँ', 'ઝડપથી શીખું છું પણ ભૂલી શકું છું', 'Vata'],
      ['Sharp and precise', 'तेज और स्पष्ट', 'તીક્ષ્ણ અને સ્પષ્ટ', 'Pitta'],
      ['Takes time to learn but remembers well', 'सीखने में समय लगता है लेकिन याद रहता है', 'શીખવામાં સમય લાગે છે પરંતુ યાદ રહે છે', 'Kapha']
    ]
  ),
  makeQuestion(
    'How would you describe your activity level?',
    'आपकी सक्रियता का स्तर कैसा है?',
    'તમારી સક્રિયતાનું સ્તર કેવું છે?',
    [
      ['I enjoy variety and frequent movement', 'मुझे विविधता और लगातार गतिविधि पसंद है', 'મને વિવિધતા અને સતત પ્રવૃત્તિ ગમે છે', 'Vata'],
      ['I enjoy challenging and goal-oriented activity', 'मुझे चुनौतीपूर्ण गतिविधियाँ पसंद हैं', 'મને પડકારજનક પ્રવૃત્તિઓ ગમે છે', 'Pitta'],
      ['I prefer a steady and relaxed pace', 'मुझे स्थिर और आरामदायक गति पसंद है', 'મને સ્થિર અને આરામદાયક ગતિ ગમે છે', 'Kapha']
    ]
  ),
  makeQuestion(
    'How would you describe your general temperament?',
    'आपका सामान्य स्वभाव कैसा है?',
    'તમારો સામાન્ય સ્વભાવ કેવો છે?',
    [
      ['Creative and adaptable', 'रचनात्मक और अनुकूलनशील', 'સર્જનાત્મક અને અનુકૂલનશીલ', 'Vata'],
      ['Determined and organised', 'दृढ़ और व्यवस्थित', 'દૃઢ અને વ્યવસ્થિત', 'Pitta'],
      ['Patient and calm', 'धैर्यवान और शांत', 'ધીરજવાન અને શાંત', 'Kapha']
    ]
  )
]

const hairQuestions: Question[] = [
  makeQuestion(
    'What is your natural hair texture?',
    'आपके बालों की प्राकृतिक बनावट कैसी है?',
    'તમારા વાળની કુદરતી બનાવટ કેવી છે?',
    [
      ['Dry, rough or frizzy', 'रूखे, खुरदरे या फ्रिज़ी', 'સૂકા, ખરબચડા અથવા ફ્રિઝી', 'Vata'],
      ['Fine, soft or relatively straight', 'बारीक, मुलायम या सीधे', 'ઝીણા, મુલાયમ અથવા સીધા', 'Pitta'],
      ['Thick, heavy or dense', 'घने, भारी या मोटे', 'ઘાટા, ભારે અથવા જાડા', 'Kapha']
    ]
  ),
  makeQuestion(
    'How does your scalp usually feel?',
    'आपकी स्कैल्प सामान्यतः कैसी रहती है?',
    'તમારી માથાની ત્વચા સામાન્ય રીતે કેવી રહે છે?',
    [
      ['Dry or tight', 'रूखी या खिंची हुई', 'સૂકી અથવા ખેંચાયેલી', 'Vata'],
      ['Sensitive or warm', 'संवेदनशील या गर्म', 'સંવેદનશીલ અથવા ગરમ', 'Pitta'],
      ['Oily or heavy', 'तैलीय या भारी', 'તૈલી અથવા ભારે', 'Kapha']
    ]
  ),
  makeQuestion(
    'How quickly does your scalp become oily?',
    'आपकी स्कैल्प कितनी जल्दी तैलीय होती है?',
    'તમારી માથાની ત્વચા કેટલી ઝડપથી તૈલી બને છે?',
    [
      ['It rarely becomes oily', 'बहुत कम तैलीय होती है', 'ભાગ્યે જ તૈલી બને છે', 'Vata'],
      ['After a day or two', 'एक या दो दिन में', 'એક કે બે દિવસમાં', 'Pitta'],
      ['Quite quickly, often within a day', 'काफी जल्दी, अक्सर एक दिन में', 'ખૂબ ઝડપથી, ઘણીવાર એક દિવસમાં', 'Kapha']
    ]
  ),
  makeQuestion(
    'How would you describe your hair thickness?',
    'आपके बालों की मोटाई कैसी है?',
    'તમારા વાળની જાડાઈ કેવી છે?',
    [
      ['Fine and delicate', 'बारीक और नाजुक', 'ઝીણા અને નાજુક', 'Vata'],
      ['Medium or moderate', 'मध्यम', 'મધ્યમ', 'Pitta'],
      ['Thick and dense', 'घने और मोटे', 'ઘાટા અને જાડા', 'Kapha']
    ]
  ),
  makeQuestion(
    'How much frizz do you usually experience?',
    'आपके बालों में फ्रिज़ कितना होता है?',
    'તમારા વાળમાં ફ્રિઝ કેટલો થાય છે?',
    [
      ['A lot of frizz', 'बहुत अधिक फ्रिज़', 'ખૂબ વધુ ફ્રિઝ', 'Vata'],
      ['Some frizz, especially in heat', 'कुछ फ्रिज़, खासकर गर्मी में', 'થોડો ફ્રિઝ, ખાસ કરીને ગરમીમાં', 'Pitta'],
      ['Usually smooth with little frizz', 'आमतौर पर कम फ्रिज़ और मुलायम', 'સામાન્ય રીતે ઓછો ફ્રિઝ અને મુલાયમ', 'Kapha']
    ]
  ),
  makeQuestion(
    'How does your scalp react to heat?',
    'गर्मी में आपकी स्कैल्प कैसी प्रतिक्रिया देती है?',
    'ગરમીમાં તમારી માથાની ત્વચા કેવી પ્રતિક્રિયા આપે છે?',
    [
      ['It feels dry or uncomfortable', 'रूखी या असहज महसूस होती है', 'સૂકી અથવા અસ્વસ્થ લાગે છે', 'Vata'],
      ['It feels warm, itchy or sensitive', 'गर्म, खुजलीदार या संवेदनशील लगती है', 'ગરમ, ખંજવાળવાળી અથવા સંવેદનશીલ લાગે છે', 'Pitta'],
      ['It becomes oily or sweaty', 'तैलीय या पसीने वाली हो जाती है', 'તૈલી અથવા પરસેવાવાળી બને છે', 'Kapha']
    ]
  ),
  makeQuestion(
    'How would you describe your hair fall pattern?',
    'आपके बाल झड़ने का पैटर्न कैसा है?',
    'તમારા વાળ ખરવાનો પ્રકાર કેવો છે?',
    [
      ['Hair feels fragile and breaks easily', 'बाल कमजोर लगते हैं और आसानी से टूटते हैं', 'વાળ નબળા લાગે છે અને સરળતાથી તૂટે છે', 'Vata'],
      ['Hair fall seems linked with scalp sensitivity', 'बाल झड़ना स्कैल्प की संवेदनशीलता से जुड़ा लगता है', 'વાળ ખરવા માથાની ત્વચાની સંવેદનશીલતા સાથે જોડાયેલા લાગે છે', 'Pitta'],
      ['Hair feels heavy and dense despite some shedding', 'कुछ बाल झड़ने के बावजूद बाल घने और भारी लगते हैं', 'થોડા વાળ ખરવા છતાં વાળ ઘાટા અને ભારે લાગે છે', 'Kapha']
    ]
  ),
  makeQuestion(
    'How does your hair feel after washing?',
    'धोने के बाद आपके बाल कैसे महसूस होते हैं?',
    'ધોયા પછી તમારા વાળ કેવા લાગે છે?',
    [
      ['Dry or tangled', 'रूखे या उलझे हुए', 'સૂકા અથવા ગૂંચવાયેલા', 'Vata'],
      ['Soft but sometimes sensitive at the scalp', 'मुलायम लेकिन स्कैल्प संवेदनशील हो सकती है', 'મુલાયમ પરંતુ માથાની ત્વચા સંવેદનશીલ હોઈ શકે છે', 'Pitta'],
      ['Smooth but may become oily again', 'मुलायम लेकिन फिर तैलीय हो सकते हैं', 'મુલાયમ પરંતુ ફરીથી તૈલી બની શકે છે', 'Kapha']
    ]
  ),
  makeQuestion(
    'How often do you feel you need to wash your hair?',
    'आपको कितनी बार बाल धोने की जरूरत महसूस होती है?',
    'તમને કેટલી વાર વાળ ધોવાની જરૂર લાગે છે?',
    [
      ['Less often; my hair stays dry', 'कम बार; मेरे बाल रूखे रहते हैं', 'ઓછી વાર; મારા વાળ સૂકા રહે છે', 'Vata'],
      ['Every few days', 'हर कुछ दिनों में', 'દર થોડા દિવસે', 'Pitta'],
      ['Frequently; my scalp gets oily', 'अक्सर; मेरी स्कैल्प तैलीय हो जाती है', 'વારંવાર; મારી માથાની ત્વચા તૈલી બને છે', 'Kapha']
    ]
  ),
  makeQuestion(
    'How would you describe your natural hair shine?',
    'आपके बालों की प्राकृतिक चमक कैसी है?',
    'તમારા વાળની કુદરતી ચમક કેવી છે?',
    [
      ['Dull or low shine', 'कम चमक या बेजान', 'ઓછી ચમક અથવા નિસ્તેજ', 'Vata'],
      ['Moderate shine', 'मध्यम चमक', 'મધ્યમ ચમક', 'Pitta'],
      ['Naturally glossy or shiny', 'प्राकृतिक रूप से चमकदार', 'કુદરતી રીતે ચમકદાર', 'Kapha']
    ]
  ),
  makeQuestion(
    'What is your most common hair-care concern?',
    'आपकी सबसे आम बालों की समस्या क्या है?',
    'તમારી સૌથી સામાન્ય વાળની સમસ્યા કઈ છે?',
    [
      ['Dryness, roughness or tangling', 'रूखापन, खुरदरापन या उलझना', 'સૂકાપણું, ખરબચડાપણું અથવા ગૂંચવાવું', 'Vata'],
      ['Scalp sensitivity or excess warmth', 'स्कैल्प की संवेदनशीलता या अधिक गर्माहट', 'માથાની ત્વચાની સંવેદનશીલતા અથવા વધુ ગરમાશ', 'Pitta'],
      ['Oiliness, heaviness or buildup', 'तैलीयपन, भारीपन या जमाव', 'ચીકાશ, ભારેપણું અથવા જમાવ', 'Kapha']
    ]
  ),
  makeQuestion(
    'How does your hair behave in humid weather?',
    'नमी वाले मौसम में आपके बाल कैसे रहते हैं?',
    'ભેજવાળા વાતાવરણમાં તમારા વાળ કેવા રહે છે?',
    [
      ['They become frizzy or tangled', 'फ्रिज़ी या उलझे हुए हो जाते हैं', 'ફ્રિઝી અથવા ગૂંચવાયેલા બને છે', 'Vata'],
      ['My scalp feels warmer or more sensitive', 'स्कैल्प अधिक गर्म या संवेदनशील लगती है', 'માથાની ત્વચા વધુ ગરમ અથવા સંવેદનશીલ લાગે છે', 'Pitta'],
      ['They feel heavier or oilier', 'भारी या अधिक तैलीय महसूस होते हैं', 'વધુ ભારે અથવા તૈલી લાગે છે', 'Kapha']
    ]
  )
]

function App() {
  const [assessment, setAssessment] = useState<AssessmentType | null>(null)
  const [language, setLanguage] = useState<Language>('en')
  const [started, setStarted] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<number[]>([])
  const [finished, setFinished] = useState(false)
  const [registered, setRegistered] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [registrationError, setRegistrationError] = useState('')
  const [customer, setCustomer] = useState<CustomerDetails>({
    name: '',
    email: '',
    phone: '',
    emailMarketing: false,
    whatsappMarketing: false
  })
  const [products, setProducts] = useState<Product[]>([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsError, setProductsError] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [showCart, setShowCart] = useState(false)
  const [showCheckout, setShowCheckout] = useState(false)
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const [districtsByState, setDistrictsByState] = useState<Record<string, string[]>>({})
  const [districtsLoading, setDistrictsLoading] = useState(true)
  const [districtsLoadError, setDistrictsLoadError] = useState('')
  const [districtSelection, setDistrictSelection] = useState('')
  const [checkoutDetails, setCheckoutDetails] = useState({
    name: '',
    email: '',
    phone: '',
    house_street: '',
    locality: '',
    city: '',
    district: '',
    state: '',
    pincode: ''
  })
  const [createdOrder, setCreatedOrder] = useState<{
    order_number: number
    total_amount: number
    payment_token: string
  } | null>(null)
  const [paymentReference, setPaymentReference] = useState('')
  const [referenceSubmitting, setReferenceSubmitting] = useState(false)
  const [referenceError, setReferenceError] = useState('')
  const [referenceSubmitted, setReferenceSubmitted] = useState(false)
  const [upiCopied, setUpiCopied] = useState(false)
  const [upiCopyError, setUpiCopyError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadDistricts() {
      try {
        const response = await fetch('https://raw.githubusercontent.com/CodingMation/indian-states-districts/main/data/india_states_districts.min.json')
        if (!response.ok) throw new Error('District directory could not be loaded.')
        const data = await response.json()
        if (!Array.isArray(data)) throw new Error('District directory format is invalid.')

        const mapped: Record<string, string[]> = {}
        for (const entry of data) {
          if (entry && typeof entry.name === 'string' && Array.isArray(entry.districts)) {
            mapped[entry.name] = entry.districts
              .map((district: { name?: string } | string) => typeof district === 'string' ? district : district?.name)
              .filter((name: unknown): name is string => typeof name === 'string' && name.trim().length > 0)
              .sort((a: string, b: string) => a.localeCompare(b))
          }
        }
        if (isMounted) setDistrictsByState(mapped)
      } catch (error) {
        if (isMounted) setDistrictsLoadError(error instanceof Error ? error.message : 'District list is temporarily unavailable.')
      } finally {
        if (isMounted) setDistrictsLoading(false)
      }
    }

    loadDistricts()
    return () => { isMounted = false }
  }, [])

  useEffect(() => {
    let isMounted = true

    async function loadProducts() {
      try {
        const data = await getProducts()
        if (isMounted) setProducts(data)
      } catch {
        if (isMounted) {
          setProductsError('Products could not be loaded. Please try again later.')
        }
      } finally {
        if (isMounted) setProductsLoading(false)
      }
    }

    loadProducts()

    return () => {
      isMounted = false
    }
  }, [])

  const addToCart = (product: Product) => {
    setCart((current) => {
      const existing = current.find((item) => item.productId === product.id)
      if (existing) {
        return current.map((item) =>
          item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      }
      return [...current, { productId: product.id, quantity: 1 }]
    })
  }

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity < 1) {
      setCart((current) => current.filter((item) => item.productId !== productId))
      return
    }
    setCart((current) =>
      current.map((item) => item.productId === productId ? { ...item, quantity } : item)
    )
  }

  const cartProducts = cart
    .map((item) => {
      const product = products.find((entry) => entry.id === item.productId)
      return product ? { ...item, product } : null
    })
    .filter((item): item is CartItem & { product: Product } => item !== null)

  const cartTotal = cartProducts.reduce(
    (total, item) => total + getSellingPrice(item.product) * item.quantity,
    0
  )

  const t = translations[language]
  const questions = assessment === 'body' ? bodyQuestions : hairQuestions

  const beginAssessment = (type: AssessmentType) => {
    setAssessment(type)
    setLanguage('en')
    setStarted(false)
    setCurrentQuestion(0)
    setAnswers([])
    setFinished(false)
    setRegistered(false)
    window.scrollTo(0, 0)
  }

  const goHome = () => {
    setAssessment(null)
    setStarted(false)
    setFinished(false)
    window.scrollTo(0, 0)
  }

  const chooseAnswer = (index: number) => {
    const updated = [...answers]
    updated[currentQuestion] = index
    setAnswers(updated)
  }

  const nextQuestion = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1)
    } else {
      setFinished(true)
    }
  }

  const previousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
    }
  }

  const scores: Record<Dosha, number> = {
    Vata: 0,
    Pitta: 0,
    Kapha: 0
  }

  answers.forEach((answer, index) => {
    const question = questions[index]
    if (question && question.options[answer]) {
      scores[question.options[answer].dosha] += 1
    }
  })

  const maxScore = Math.max(...Object.values(scores))
  const topDoshas = (Object.keys(scores) as Dosha[]).filter(
    (dosha) => scores[dosha] === maxScore
  )
  const result = topDoshas[0]

  const resultDescription = topDoshas.length > 1
    ? 'Your answers are shared across more than one dosha pattern. Review the score breakdown below rather than treating one dosha as your only result.'
    : assessment === 'hair'
      ? t.hairResults[result]
      : t.results[result]

  const resultLabel = topDoshas.length > 1
    ? `Mixed: ${topDoshas.join(' + ')}`
    : result

  const totalAnswers = answers.length || 1
  const scorePercentages: Record<Dosha, number> = {
    Vata: Math.round((scores.Vata / totalAnswers) * 100),
    Pitta: Math.round((scores.Pitta / totalAnswers) * 100),
    Kapha: Math.round((scores.Kapha / totalAnswers) * 100)
  }

  const resultGuidance: Record<Dosha, { focus: string; routine: string }> = {
    Vata: {
      focus: 'Your answers lean toward dryness and variability.',
      routine: 'Keep your routine gentle and consistent. For hair care, focus on conditioning, reducing friction and avoiding excessive heat styling.'
    },
    Pitta: {
      focus: 'Your answers lean toward sensitivity and warmth.',
      routine: 'Choose a gentle routine and avoid products or practices that irritate your scalp or skin. Stop using any product that causes burning, redness or itching.'
    },
    Kapha: {
      focus: 'Your answers lean toward oiliness and heaviness.',
      routine: 'Use a cleansing routine suited to your actual scalp or skin needs. Avoid applying heavy products more often than needed.'
    }
  }

  if (assessment) {
    return (
      <div className="assessment-page">
        <header className="assessment-page-header">
          <a href="#" className="assessment-page-logo" onClick={(e) => {
            e.preventDefault()
            goHome()
          }}>
            HRIDVAÉ
            <span>NATURALS</span>
          </a>

          <button className="assessment-exit" onClick={goHome}>
            {t.home}
          </button>
        </header>

        <main className="assessment-main">
          {!registered && (
            <form
              className="registration-panel"
              onSubmit={async (event) => {
                event.preventDefault()
                setIsSubmitting(true)
                setRegistrationError('')

                try {
                  const response = await fetch('/.netlify/functions/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(customer)
                  })

                  const data = await response.json().catch(() => ({}))

                  if (!response.ok || !data.success) {
                    throw new Error(data.error || 'Registration could not be completed. Please try again.')
                  }

                  setRegistered(true)
                } catch (error) {
                  setRegistrationError(
                    error instanceof Error
                      ? error.message
                      : 'Something went wrong. Please try again.'
                  )
                } finally {
                  setIsSubmitting(false)
                }
              }}
            >
              <p className="eyebrow">WELCOME TO HRIDVAÉ NATURALS</p>
              <h1>Begin Your Prakriti Journey</h1>
              <p className="registration-intro">Please share your details to continue to the assessment.</p>

              <label className="registration-field">
                <span>Full name *</span>
                <input
                  type="text"
                  autoComplete="name"
                  value={customer.name}
                  onChange={(event) => setCustomer({ ...customer, name: event.target.value })}
                  placeholder="Enter your full name"
                  required
                />
              </label>

              <label className="registration-field">
                <span>Email address *</span>
                <input
                  type="email"
                  autoComplete="email"
                  value={customer.email}
                  onChange={(event) => setCustomer({ ...customer, email: event.target.value })}
                  placeholder="you@example.com"
                  required
                />
              </label>

              <label className="registration-field">
                <span>WhatsApp / mobile number *</span>
                <input
                  type="tel"
                  autoComplete="tel"
                  value={customer.phone}
                  onChange={(event) => setCustomer({ ...customer, phone: event.target.value })}
                  placeholder="Enter your mobile number"
                  minLength={8}
                  maxLength={20}
                  pattern="[0-9+() -]{8,20}"
                  title="Enter a valid phone number using digits, spaces, +, brackets or hyphens."
                  required
                />
              </label>

              <div className="marketing-consents">
                <p className="consent-heading">Stay connected with Hridvaé (optional)</p>
                <label className="consent-option">
                  <input
                    type="checkbox"
                    checked={customer.emailMarketing}
                    onChange={(event) => setCustomer({ ...customer, emailMarketing: event.target.checked })}
                  />
                  <span>I agree to receive Hridvaé product updates, offers and promotional emails.</span>
                </label>
                <label className="consent-option">
                  <input
                    type="checkbox"
                    checked={customer.whatsappMarketing}
                    onChange={(event) => setCustomer({ ...customer, whatsappMarketing: event.target.checked })}
                  />
                  <span>I agree to receive Hridvaé product updates, offers and promotional messages on WhatsApp.</span>
                </label>
                <p className="consent-note">You can leave either box unchecked and can withdraw your marketing consent later.</p>
              </div>

              {registrationError && (
                <p role="alert" style={{ color: '#a12626', marginTop: '12px' }}>
                  {registrationError}
                </p>
              )}
              <button
                className="primary-button registration-submit"
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Continue to Assessment →'}
              </button>
              <p className="registration-privacy">Your details are requested to proceed with this assessment. Marketing messages require your separate permission.</p>
            </form>
          )}

          {registered && !started && (
            <div className="assessment-language">
              <p className="eyebrow">
                {assessment === 'body' ? 'BODY PRAKRITI' : 'HAIR PRAKRITI'}
              </p>

              <h1>{t.chooseLanguage}</h1>

              <p>{t.languageDescription}</p>

              <div className="language-options">
                <button className="language-option" onClick={() => setLanguage('en')}>
                  <strong>English</strong>
                  <span>Continue in English</span>
                </button>

                <button className="language-option" onClick={() => setLanguage('hi')}>
                  <strong>हिंदी</strong>
                  <span>हिंदी में जारी रखें</span>
                </button>

                <button className="language-option" onClick={() => setLanguage('gu')}>
                  <strong>ગુજરાતી</strong>
                  <span>ગુજરાતીમાં આગળ વધો</span>
                </button>
              </div>

              <button
                className="primary-button"
                style={{ marginTop: 30 }}
                onClick={() => {
                  setStarted(true)
                  setCurrentQuestion(0)
                  setAnswers([])
                }}
              >
                {t.start} →
              </button>
            </div>
          )}

          {started && !finished && (
            <div className="assessment-question-panel">
              <div className="assessment-topline">
                <p>
                  {assessment === 'body' ? t.body : t.hair}
                </p>
                <span className="assessment-count">
                  {t.question} {currentQuestion + 1} {t.of} {questions.length}
                </span>
              </div>

              <div className="assessment-progress">
                <div
                  className="assessment-progress-fill"
                  style={{
                    width: `${((currentQuestion + 1) / questions.length) * 100}%`
                  }}
                />
              </div>

              <h1>{questions[currentQuestion].q[language]}</h1>

              <div className="assessment-options">
                {questions[currentQuestion].options.map((option, index) => (
                  <button
                    key={index}
                    className={`assessment-option ${
                      answers[currentQuestion] === index ? 'selected' : ''
                    }`}
                    onClick={() => chooseAnswer(index)}
                  >
                    {option.text[language]}
                    {answers[currentQuestion] === index ? '  ✓' : ''}
                  </button>
                ))}
              </div>

              <div className="assessment-navigation">
                <button
                  className="assessment-prev"
                  onClick={previousQuestion}
                  disabled={currentQuestion === 0}
                >
                  {t.previous}
                </button>

                <button
                  className="primary-button assessment-next"
                  onClick={nextQuestion}
                  disabled={answers[currentQuestion] === undefined}
                >
                  {currentQuestion === questions.length - 1 ? t.finish : t.next}
                </button>
              </div>
            </div>
          )}

          {started && finished && (
            <div className="assessment-result-panel">
              <p className="eyebrow">{t.result}</p>
              <h1>{t.dominant}</h1>

              <div className="result-dosha">{resultLabel}</div>

              <p className="result-description">{resultDescription}</p>

              <section className="result-breakdown" aria-label="Dosha score breakdown">
                <h2>Your answer breakdown</h2>
                {(Object.keys(scores) as Dosha[]).map((dosha) => (
                  <div className="result-score" key={dosha}>
                    <div className="result-score-heading">
                      <span>{dosha}</span>
                      <strong>{scorePercentages[dosha]}%</strong>
                    </div>
                    <div
                      className="result-score-track"
                      role="progressbar"
                      aria-label={`${dosha} score`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={scorePercentages[dosha]}
                    >
                      <div
                        className={`result-score-fill ${dosha.toLowerCase()}`}
                        style={{ width: `${scorePercentages[dosha]}%` }}
                      />
                    </div>
                  </div>
                ))}
              </section>

              <section className="result-guidance">
                <h2>{assessment === 'hair' ? 'Care direction' : 'General self-care direction'}</h2>
                <p><strong>{topDoshas.length > 1
                  ? 'Your answers do not point to one clear leading pattern.'
                  : resultGuidance[result].focus}</strong></p>
                <p>{topDoshas.length > 1
                  ? 'Review the individual scores and choose care based on your real concerns and tolerance. This questionnaire cannot determine a clinical constitution.'
                  : assessment === 'hair'
                    ? resultGuidance[result].routine
                    : 'Use these traditional characteristics as a reflection tool, not as a fixed description of your health or personality. Build habits around your actual needs, comfort and routine.'}</p>
              </section>

              <div className="result-disclaimer">
                {t.disclaimer} The percentages show how your answers were distributed across this questionnaire; they are not clinical measurements or validated diagnostic scores. A tie or close score can indicate a mixed pattern in these answers.
              </div>

              <button
                className="primary-button"
                onClick={() => {
                  setStarted(false)
                  setFinished(false)
                  setCurrentQuestion(0)
                  setAnswers([])
                }}
              >
                {t.restart}
              </button>

              <br />

              <button className="assessment-home-link" onClick={goHome}>
                {t.home}
              </button>
            </div>
          )}
        </main>
      </div>
    )
  }

  if (selectedProduct) {
    const sellingPrice = getSellingPrice(selectedProduct)
    return (
      <div className="shop-page">
        <div className="announcement">Discover Your Natural Beauty | Welcome to Hridvaé Naturals</div>
        <header className="shop-header">
          <button className="text-button" onClick={() => setSelectedProduct(null)}>← Back to collection</button>
          <button className="cart-nav-button" onClick={() => { setSelectedProduct(null); setShowCart(true) }}>
            Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
          </button>
        </header>
        <main className="product-detail">
          <div className={`product-detail-visual ${selectedProduct.slug}-visual`}>
            <span className="product-detail-symbol">❧</span>
            <span>HRIDVAÉ NATURALS</span>
          </div>
          <div className="product-detail-content">
            <p className="eyebrow">THE HRIDVAÉ COLLECTION</p>
            <h1>{selectedProduct.name}</h1>
            {selectedProduct.net_quantity && <p className="detail-quantity">{selectedProduct.net_quantity}</p>}
            {selectedProduct.description && <p className="detail-description">{selectedProduct.description}</p>}
            <div className="product-pricing detail-pricing">
              {selectedProduct.discount_active && selectedProduct.discount_percent > 0 && (
                <span className="product-old-price">₹{selectedProduct.mrp.toFixed(2)}</span>
              )}
              <strong>₹{sellingPrice.toFixed(2)}</strong>
              {selectedProduct.discount_active && selectedProduct.discount_percent > 0 && (
                <span className="product-discount">{selectedProduct.discount_percent}% OFF</span>
              )}
            </div>
            <button className="primary-button add-cart-button" onClick={() => addToCart(selectedProduct)}>Add to Cart</button>
            <section className="detail-section">
              <h2>Key Benefits</h2>
              {selectedProduct.benefits?.length ? <ul>{selectedProduct.benefits.map((benefit, index) => <li key={index}>{benefit}</li>)}</ul> : <p>Product benefits will be updated soon.</p>}
            </section>
            <section className="detail-section">
              <h2>Ingredients</h2>
              {selectedProduct.ingredients?.length ? <p>{selectedProduct.ingredients.join(' · ')}</p> : <p>Ingredient details will be updated soon.</p>}
            </section>
            <section className="detail-section">
              <h2>How to Use</h2>
              <p>{selectedProduct.how_to_use || 'Usage instructions will be updated soon.'}</p>
            </section>
          </div>
        </main>
      </div>
    )
  }

  if (showCheckout) {
    const upiId = 'sangitaprajapati1122-3@oksbi'
    const paymentAmount = createdOrder?.total_amount ?? cartTotal
    const paymentNote = createdOrder
      ? `Hridvae Order ${createdOrder.order_number}`
      : 'Hridvae Naturals Order'
    const upiPaymentUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent('Hridvae Naturals')}&am=${paymentAmount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(paymentNote)}`

    return (
      <div className="shop-page">
        <div className="announcement">Discover Your Natural Beauty | Welcome to Hridvaé Naturals</div>
        <header className="shop-header">
          <button
            className="text-button"
            onClick={() => {
              if (createdOrder) {
                setShowCheckout(false)
                setShowCart(false)
              } else {
                setShowCheckout(false)
                setShowCart(true)
              }
            }}
          >
            ← {createdOrder ? 'Back to shopping' : 'Back to cart'}
          </button>
          <span className="shop-header-brand">HRIDVAÉ NATURALS</span>
        </header>

        <main className="cart-page">
          {createdOrder ? (
            <section className="checkout-panel">
              <p className="eyebrow">ORDER CREATED</p>
              <h1>Complete Your UPI Payment</h1>
              <p>Your order number is <strong>#{createdOrder.order_number}</strong>.</p>

              <div className="cart-total">
                <span>Amount to pay</span>
                <strong>₹{createdOrder.total_amount.toFixed(2)}</strong>
              </div>

              <p className="checkout-help">
                Pay using any UPI app. Check the amount and recipient name in your UPI app before approving the payment.
              </p>

              <div className="checkout-upi-details">
                <p><strong>UPI ID</strong></p>
                <p>{upiId}</p>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={async () => {
                    setUpiCopied(false)
                    setUpiCopyError('')

                    try {
                      if (navigator.clipboard?.writeText) {
                        await navigator.clipboard.writeText(upiId)
                      } else {
                        const temporaryInput = document.createElement('textarea')
                        temporaryInput.value = upiId
                        temporaryInput.setAttribute('readonly', '')
                        temporaryInput.style.position = 'fixed'
                        temporaryInput.style.opacity = '0'
                        document.body.appendChild(temporaryInput)
                        temporaryInput.select()
                        const copied = document.execCommand('copy')
                        document.body.removeChild(temporaryInput)
                        if (!copied) throw new Error('Clipboard copy was blocked.')
                      }
                      setUpiCopied(true)
                    } catch {
                      setUpiCopyError('Copy was blocked by your browser. Select and copy the UPI ID above manually.')
                    }
                  }}
                >
                  {upiCopied ? 'UPI ID Copied' : 'Copy UPI ID'}
                </button>
                {upiCopyError && <p className="checkout-error" role="alert">{upiCopyError}</p>}
                {upiCopied && <p className="checkout-help" role="status">UPI ID copied. Open your UPI app and paste it into the recipient field.</p>}
              </div>

              <a className="primary-button" href={upiPaymentUrl}>
                Open UPI App to Pay ₹{createdOrder.total_amount.toFixed(2)}
              </a>
              <p className="checkout-help">
                If you are viewing this website on a computer and the button does not open an app, use your phone: copy the UPI ID, open Google Pay, PhonePe or Paytm, and pay the exact amount shown above. You can also open this order page on your phone.
              </p>

              <p className="checkout-help">
                After completing payment, enter the transaction reference/UTR below.
                Your payment remains pending until we verify it.
              </p>

              {referenceSubmitted ? (
                <div className="checkout-upi-details" role="status">
                  <h3>Payment reference submitted</h3>
                  <p>We will verify your payment and update your order.</p>
                </div>
              ) : (
                <form
                  className="checkout-form"
                  onSubmit={async (event) => {
                    event.preventDefault()
                    setReferenceSubmitting(true)
                    setReferenceError('')

                    try {
                      const response = await fetch(
                        '/.netlify/functions/submit-payment-reference',
                        {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            order_number: createdOrder.order_number,
                            payment_token: createdOrder.payment_token,
                            payment_reference: paymentReference.trim(),
                          }),
                        }
                      )

                      const data = await response.json().catch(() => ({}))

                      if (!response.ok || !data.success) {
                        throw new Error(
                          data.error || 'Could not submit payment reference. Please try again.'
                        )
                      }

                      setReferenceSubmitted(true)
                    } catch (error) {
                      setReferenceError(
                        error instanceof Error
                          ? error.message
                          : 'Something went wrong. Please try again.'
                      )
                    } finally {
                      setReferenceSubmitting(false)
                    }
                  }}
                >
                  <h3>Submit payment reference</h3>
                  <label className="registration-field">
                    <span>UPI transaction reference / UTR *</span>
                    <input
                      type="text"
                      value={paymentReference}
                      onChange={(event) => setPaymentReference(event.target.value)}
                      placeholder="Enter your UPI transaction reference / UTR"
                      minLength={8}
                      maxLength={30}
                      pattern="[A-Za-z0-9-]{8,30}"
                      title="Enter 8 to 30 letters, numbers or hyphens."
                      required
                    />
                  </label>

                  {referenceError && (
                    <p role="alert" style={{ color: '#a12626' }}>
                      {referenceError}
                    </p>
                  )}

                  <button
                    className="primary-button"
                    type="submit"
                    disabled={referenceSubmitting}
                  >
                    {referenceSubmitting ? 'Submitting...' : 'Submit Payment Reference'}
                  </button>
                </form>
              )}

              <button
                type="button"
                className="text-button"
                onClick={() => {
                  setCreatedOrder(null)
                  setPaymentReference('')
                  setReferenceError('')
                  setReferenceSubmitted(false)
                  setShowCheckout(false)
                  setShowCart(false)
                }}
              >
                Continue shopping
              </button>
            </section>
          ) : (
            <section className="checkout-panel">
              <p className="eyebrow">DELIVERY DETAILS</p>
              <h1>Checkout</h1>
              <p className="checkout-help">Enter your contact and delivery details. Your order total is calculated from the current prices saved on our website.</p>
              <div className="cart-total">
                <span>Order total</span>
                <strong>₹{cartTotal.toFixed(2)}</strong>
              </div>
              <form
                className="checkout-form"
                onSubmit={async (event) => {
                  event.preventDefault()
                  setCheckoutSubmitting(true)
                  setCheckoutError('')
                  try {
                    const response = await fetch('/.netlify/functions/create-order', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        name: checkoutDetails.name.trim(),
                        email: checkoutDetails.email.trim() || null,
                        phone: `+91${checkoutDetails.phone.trim()}`,
                        delivery_address: [checkoutDetails.house_street, checkoutDetails.locality, checkoutDetails.city, checkoutDetails.district, checkoutDetails.state, checkoutDetails.pincode].map((part) => part.trim()).join(', '),
                        items: cart.map((item) => ({
                          product_id: item.productId,
                          quantity: item.quantity
                        }))
                      })
                    })
                    const data = await response.json().catch(() => ({}))
                    if (!response.ok || !data.success || !data.order) {
                      throw new Error(data.error || 'We could not create your order. Please check your details and try again.')
                    }
                    if (
                      typeof data.order.payment_token !== 'string' ||
                      data.order.payment_token.length !== 64
                    ) {
                      throw new Error('Secure payment session could not be created. Please contact us before paying.')
                    }
                    setCreatedOrder({
                      order_number: Number(data.order.order_number),
                      total_amount: Number(data.order.total_amount),
                      payment_token: data.order.payment_token
                    })
                    setPaymentReference('')
                    setReferenceError('')
                    setReferenceSubmitted(false)
                    setCart([])
                    window.scrollTo(0, 0)
                  } catch (error) {
                    setCheckoutError(
                      error instanceof Error
                        ? error.message
                        : 'Something went wrong while creating your order. Please try again.'
                    )
                  } finally {
                    setCheckoutSubmitting(false)
                  }
                }}
              >
                <label className="registration-field">
                  <span>Full name *</span>
                  <input
                    type="text"
                    autoComplete="name"
                    value={checkoutDetails.name}
                    onChange={(event) => setCheckoutDetails({ ...checkoutDetails, name: event.target.value })}
                    required
                    maxLength={120}
                  />
                </label>
                <label className="registration-field">
                  <span>Mobile number *</span>
                  <div className="phone-input-wrap">
                    <span className="phone-prefix">+91</span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      value={checkoutDetails.phone}
                      onChange={(event) => setCheckoutDetails({
                        ...checkoutDetails,
                        phone: event.target.value.replace(/\\D/g, '').slice(0, 10)
                      })}
                      required
                      minLength={10}
                      maxLength={10}
                      pattern="[0-9]{10}"
                      placeholder="10-digit mobile number"
                      title="Enter a valid 10-digit Indian mobile number."
                    />
                  </div>
                </label>
                <label className="registration-field">
                  <span>Email address (optional)</span>
                  <input
                    type="email"
                    autoComplete="email"
                    value={checkoutDetails.email}
                    onChange={(event) => setCheckoutDetails({ ...checkoutDetails, email: event.target.value })}
                    maxLength={254}
                  />
                </label>
                <div className="checkout-address-fields">
                  <label className="registration-field">
                    <span>House / Flat No. and Street *</span>
                    <input
                      type="text"
                      autoComplete="address-line1"
                      value={checkoutDetails.house_street}
                      onChange={(event) => setCheckoutDetails({ ...checkoutDetails, house_street: event.target.value })}
                      required
                      maxLength={180}
                      placeholder="House number, building, street name"
                    />
                  </label>
                  <label className="registration-field">
                    <span>Locality / Area *</span>
                    <input
                      type="text"
                      autoComplete="address-level3"
                      value={checkoutDetails.locality}
                      onChange={(event) => setCheckoutDetails({ ...checkoutDetails, locality: event.target.value })}
                      required
                      maxLength={120}
                      placeholder="Locality or area"
                    />
                  </label>
                  <div className="checkout-address-row">
                    <label className="registration-field">
                      <span>State / Union Territory *</span>
                      <select
                        value={checkoutDetails.state}
                        onChange={(event) => {
                          setCheckoutDetails({ ...checkoutDetails, state: event.target.value, district: '' })
                          setDistrictSelection('')
                        }}
                        required
                        style={{ width: '100%', minHeight: 48, padding: '12px 14px', border: '1px solid #d8d2c4', borderRadius: 8, background: '#fff', color: '#344638', font: 'inherit' }}
                      >
                        <option value="">Select state / union territory</option>
                        {indianStates.map((stateName) => (
                          <option key={stateName} value={stateName}>{stateName}</option>
                        ))}
                      </select>
                    </label>
                    <label className="registration-field">
                      <span>District *</span>
                      <select
                        value={districtSelection}
                        onChange={(event) => {
                          const value = event.target.value
                          setDistrictSelection(value)
                          setCheckoutDetails({ ...checkoutDetails, district: value === '__other__' ? '' : value })
                        }}
                        required
                        disabled={!checkoutDetails.state || districtsLoading || !(districtsByState[checkoutDetails.state]?.length)}
                        style={{ width: '100%', minHeight: 48, padding: '12px 14px', border: '1px solid #d8d2c4', borderRadius: 8, background: '#fff', color: '#344638', font: 'inherit', opacity: checkoutDetails.state ? 1 : 0.65 }}
                      >
                        <option value="">{!checkoutDetails.state ? 'Select state first' : districtsLoading ? 'Loading districts...' : districtsByState[checkoutDetails.state]?.length ? 'Select district' : 'District list unavailable'}</option>
                        {(districtsByState[checkoutDetails.state] || []).map((districtName) => (
                          <option key={districtName} value={districtName}>{districtName}</option>
                        ))}
                        {checkoutDetails.state && <option value="__other__">My district is not listed</option>}
                      </select>
                      {(districtSelection === '__other__' || (checkoutDetails.state && !districtsLoading && !districtsByState[checkoutDetails.state]?.length)) && (
                        <input
                          type="text"
                          value={checkoutDetails.district}
                          onChange={(event) => setCheckoutDetails({ ...checkoutDetails, district: event.target.value })}
                          required
                          maxLength={100}
                          placeholder="Enter your district"
                          style={{ marginTop: 10 }}
                        />
                      )}
                      {districtsLoadError && <small style={{ color: '#8a5b20' }}>District list could not load. You can enter your district manually.</small>}
                    </label>
                  </div>
                  <label className="registration-field">
                    <span>City / Town / Village *</span>
                    <input
                      type="text"
                      autoComplete="address-level2"
                      value={checkoutDetails.city}
                      onChange={(event) => setCheckoutDetails({ ...checkoutDetails, city: event.target.value })}
                      required
                      maxLength={100}
                      placeholder="Enter your city, town or village"
                    />
                  </label>
                  <label className="registration-field">
                    <span>PIN Code *</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      value={checkoutDetails.pincode}
                      onChange={(event) => setCheckoutDetails({
                        ...checkoutDetails,
                        pincode: event.target.value.replace(/\\D/g, '').slice(0, 6)
                      })}
                      required
                      minLength={6}
                      maxLength={6}
                      pattern="[0-9]{6}"
                      placeholder="6-digit PIN code"
                      title="Enter a valid 6-digit PIN code."
                    />
                  </label>
                </div>
                {checkoutError && <p role="alert" style={{ color: '#a12626' }}>{checkoutError}</p>}
                <button className="primary-button" type="submit" disabled={checkoutSubmitting || cart.length === 0}>
                  {checkoutSubmitting ? 'Creating order...' : 'Place Order & Continue to UPI Payment'}
                </button>
              </form>
              <p className="checkout-help">Payment is not automatically confirmed. Hridvaé Naturals will verify the UPI payment before confirming the order.</p>
            </section>
          )}
        </main>
      </div>
    )
  }

  if (showCart) {
    return (
      <div className="shop-page">
        <div className="announcement">Discover Your Natural Beauty | Welcome to Hridvaé Naturals</div>
        <header className="shop-header">
          <button className="text-button" onClick={() => setShowCart(false)}>← Continue shopping</button>
          <span className="shop-header-brand">HRIDVAÉ NATURALS</span>
        </header>
        <main className="cart-page">
          <p className="eyebrow">YOUR SELECTION</p>
          <h1>Your Shopping Cart</h1>
          {cartProducts.length === 0 ? (
            <div className="empty-cart"><p>Your cart is currently empty.</p><button className="primary-button" onClick={() => setShowCart(false)}>Explore Products</button></div>
          ) : (
            <>
              <div className="cart-list">
                {cartProducts.map(({ product, quantity }) => (
                  <div className="cart-item" key={product.id}>
                    <div><h2>{product.name}</h2><p>{product.net_quantity}</p><strong>₹{getSellingPrice(product).toFixed(2)}</strong></div>
                    <div className="cart-item-actions">
                      <button onClick={() => updateCartQuantity(product.id, quantity - 1)} aria-label={`Decrease ${product.name} quantity`}>−</button>
                      <span>{quantity}</span>
                      <button onClick={() => updateCartQuantity(product.id, quantity + 1)} aria-label={`Increase ${product.name} quantity`}>+</button>
                      <button className="remove-cart-item" onClick={() => updateCartQuantity(product.id, 0)}>Remove</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="cart-total"><span>Subtotal</span><strong>₹{cartTotal.toFixed(2)}</strong></div>
              <p className="cart-note">Delivery charges, if applicable, will be confirmed before payment.</p>
              <button
                className="primary-button checkout-placeholder"
                onClick={() => {
                  setShowCart(false)
                  setShowCheckout(true)
                  setCheckoutError('')
                  setCreatedOrder(null)
                  setPaymentReference('')
                  setReferenceError('')
                  setReferenceSubmitted(false)
                  window.scrollTo(0, 0)
                }}
              >
                Proceed to Checkout
              </button>
            </>
          )}
        </main>
      </div>
    )
  }

  return (
    <div className="website">
      <div className="announcement">
        Discover Your Natural Beauty | Welcome to Hridvaé Naturals
      </div>

      <header className="navbar">
        <a href="#" className="logo">
          HRIDVAÉ
          <span>NATURALS</span>
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#story">Our Story</a>
          <a href="#prakriti">Prakriti</a>
          <a href="#products">Products</a>
          <a href="#contact">Contact</a>
        </nav>

        <div className="navbar-actions">
          <button className="cart-nav-button" onClick={() => setShowCart(true)}>
            Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})
          </button>
          <a href="#products" className="nav-button">Explore Products</a>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="eyebrow">THE ART OF NATURAL CARE</p>

            <h1>
              Embrace Your
              <br />
              Natural <i>Radiance.</i>
            </h1>

            <p className="hero-description">
              Discover a thoughtful approach to personal care,
              inspired by traditional Ayurvedic wisdom and
              the beauty of nature.
            </p>

            <div className="hero-buttons">
              <a href="#products" className="primary-button">
                Explore Collection
              </a>

              <a href="#prakriti" className="secondary-button">
                Discover Your Prakriti
              </a>
            </div>
          </div>

          <div className="hero-decoration">
            <div className="hero-art">
              <div className="art-ring" />
              <div className="art-inner">
                <span className="art-symbol">❧</span>
                <span className="art-brand">HRIDVAÉ</span>
                <span className="art-subtitle">NATURAL RITUALS</span>
                <span className="art-line" />
                <span className="art-caption">Rooted in Nature</span>
              </div>
            </div>
          </div>
        </section>

        <section className="intro" id="story">
          <p className="eyebrow">THE ESSENCE OF HRIDVAÉ</p>

          <h2>
            Beauty begins with understanding.
            <br />
            Care begins with <i>nature.</i>
          </h2>

          <p>
            Inspired by the timeless wisdom of Ayurveda,
            Hridvaé Naturals brings a thoughtful approach
            to personal care. We believe every individual
            is unique, and their self-care rituals should
            reflect that individuality.
          </p>

          <p>
            Our philosophy is simple: combine nature-inspired
            ingredients, mindful formulations and modern
            understanding to make everyday care meaningful.
          </p>

          <a href="#prakriti" className="text-link">
            Discover Your Prakriti →
          </a>
        </section>

        <section className="prakriti-section" id="prakriti">
          <div className="prakriti-content">
            <p className="eyebrow">YOUR PERSONALIZED AYURVEDIC JOURNEY</p>

            <h2>
              Discover Your
              <br />
              <i>Prakriti.</i>
            </h2>

            <p>
              Every individual is unique. Explore your Ayurvedic
              body constitution and understand your hair and
              scalp characteristics through two separate assessments.
            </p>
          </div>

          <div className="assessment-grid">
            <div className="assessment-card">
              <span className="assessment-number">01 / BODY</span>
              <div className="assessment-symbol">❋</div>
              <h3>Body Prakriti</h3>
              <p>
                Explore your traditional Ayurvedic constitution
                through lifestyle and physical characteristics.
              </p>
              <button
                className="assessment-link"
                onClick={() => beginAssessment('body')}
              >
                Start Body Assessment →
              </button>
            </div>

            <div className="assessment-card">
              <span className="assessment-number">02 / HAIR</span>
              <div className="assessment-symbol">❧</div>
              <h3>Hair Prakriti</h3>
              <p>
                Explore your hair texture, scalp characteristics
                and individual hair-care needs.
              </p>
              <button
                className="assessment-link"
                onClick={() => beginAssessment('hair')}
              >
                Start Hair Assessment →
              </button>
            </div>
          </div>
        </section>

        <section className="products" id="products">
          <p className="eyebrow">THE HRIDVAÉ COLLECTION</p>

          <h2>Rituals Inspired by Nature</h2>

          <p className="section-description">
            Thoughtfully created products for your everyday
            personal-care rituals.
          </p>

          {productsLoading ? (
            <p className="section-description">Loading our collection...</p>
          ) : productsError ? (
            <p className="section-description" role="alert">{productsError}</p>
          ) : products.length === 0 ? (
            <p className="section-description">Our collection is temporarily unavailable.</p>
          ) : (
            <div className="product-grid">
              {products.map((product, index) => {
                const sellingPrice = getSellingPrice(product)
                const visualClass =
                  product.slug === 'hair-oil' ? 'hair-oil-visual' :
                  product.slug === 'hair-mask' ? 'hair-mask-visual' :
                  product.slug === 'face-mask' ? 'face-mask-visual' :
                  product.slug === 'lip-balm' ? 'lip-balm-visual' : 'hair-oil-visual'
                const category =
                  product.slug === 'face-mask' ? 'SKIN CARE' :
                  product.slug === 'lip-balm' ? 'LIP CARE' : 'HAIR CARE'
                const symbol =
                  product.slug === 'hair-mask' ? '✿' :
                  product.slug === 'face-mask' ? '❋' :
                  product.slug === 'lip-balm' ? '❀' : '❧'

                return (
                  <div className="product-card" key={product.id}>
                    <button
                      className={`product-visual ${visualClass} product-visual-button`}
                      onClick={() => { setSelectedProduct(product); window.scrollTo(0, 0) }}
                      aria-label={`View ${product.name} details`}
                    >
                      <span className="product-number">{String(index + 1).padStart(2, '0')}</span>
                      <span className="product-icon">{symbol}</span>
                      <span className="visual-label">{category}</span>
                    </button>
                    <div className="product-info">
                      <button className="product-title-button" onClick={() => { setSelectedProduct(product); window.scrollTo(0, 0) }}>
                        <h3>{product.name}</h3>
                      </button>
                      {product.description && <p>{product.description}</p>}
                      {product.net_quantity && <p>{product.net_quantity}</p>}
                      <div className="product-pricing">
                        {product.discount_active && product.discount_percent > 0 ? (
                          <>
                            <span className="product-old-price">₹{product.mrp.toFixed(2)}</span>
                            <strong>₹{sellingPrice.toFixed(2)}</strong>
                            <span className="product-discount">{product.discount_percent}% OFF</span>
                          </>
                        ) : (
                          <strong>₹{product.mrp.toFixed(2)}</strong>
                        )}
                      </div>
                      <div className="product-card-actions">
                        <button className="product-link" onClick={() => { setSelectedProduct(product); window.scrollTo(0, 0) }}>Discover Product ↗</button>
                        <button className="add-cart-small" onClick={() => addToCart(product)}>Add to Cart</button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        <section className="closing">
          <p className="eyebrow">YOUR NATURAL CARE JOURNEY</p>
          <h2>Make self-care a beautiful ritual.</h2>
          <a href="#products" className="primary-button">
            Explore Hridvaé
          </a>
        </section>
      </main>

      <footer id="contact">
        <div className="footer-logo">HRIDVAÉ NATURALS</div>

        <p>Embrace Your Natural Radiance.</p>

        <div className="footer-links">
          <a href="#home">Home</a>
          <a href="#story">Our Story</a>
          <a href="#products">Products</a>
          <a href="https://www.instagram.com/hridvae_naturals/">
            Instagram
          </a>
        </div>

        <p className="copyright">
          © 2026 Hridvaé Naturals. All rights reserved.
        </p>
      </footer>
    </div>
  )
}

export default App
