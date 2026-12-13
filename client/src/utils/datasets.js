export const PRACTICE_DATASETS = {
  en: {
    random_letters: [
      'asdf jkl; fjdk slaf ghfj dksla asdf jkl; qwer uiop zxcv bnm, asdf jkl;',
      'fjgh dksla tyru eiwo qpal vmbn cnxz asdf jkl; fjdk slaf ghfj dksla',
    ],
    words: [
      'focus rhythm keyboard practice accuracy speed fluency progress balance master target energy clarity momentum steady agile nimble fluent skill growth daily',
      'academy typing challenge trophy streak vector matrix horizon precision system project engine design module record player winner sprint defender',
    ],
    sentences: [
      'Touch typing turns the keyboard into a seamless bridge between your thoughts and the screen. Keep your fingers anchored on the home row and focus on steady rhythm.',
      'Consistent daily practice builds lasting muscle memory. Accuracy always comes before speed—when your fingers stop hesitating, your WPM rises effortlessly.',
    ],
    paragraphs: [
      'TypeMaster combines structured ten-level lessons, interactive arcade games, and adaptive analytics to help learners build real-world typing mastery. Whether you are preparing for competitive exams, writing code, or drafting executive reports, disciplined finger placement and calm pacing deliver reliable velocity without fatigue.',
      'Great typists read two or three words ahead while maintaining relaxed wrists and light keystrokes. Tracking weak keys and error patterns lets you fix recurring habits in minutes rather than repeating the same mistakes across thousands of words.',
    ],
    numbers: [
      '1024 2026 365 404 5173 8080 99.5 14.8 2500 7890 12345 67890 42 100 2048 31415',
      '2026-12-10 09:45 18:30 5000 1947 88.9 75.2 300 450 9123 6400 1080 4096',
    ],
    symbols: [
      'user@typemaster.app #1 $49.99 98.5% (a + b) = c! [index] {key: value} && || != >= <=',
      'https://typemaster.app/api?lang=en&mode=pro #2026 $120.00 (15% off) *bold* _italic_',
    ],
  },
  hi: {
    random_letters: [
      'अ आ इ ई उ ऊ ए ऐ ओ औ क ख ग घ च छ ज झ त थ द ध न प फ ब भ म य र ल व श ष स ह',
      'क ल म न र स प त क ल म न आ इ ई उ ऊ ा ि ी ु ू े ै ो ौ ं ्',
    ],
    words: [
      'नमस्ते भारत शिक्षा अभ्यास सफलता प्रगति कंप्यूटर कीबोर्ड विकास समाज संस्कृति परिवार विद्यार्थी मेहनत संकल्प गौरव किताब सूरज संगीत विज्ञान परिश्रम',
      'शुद्धता गति एकाग्रता नियमित अनुभव भविष्य विश्वास शांति भाषा विशेष संदेश किसान सैनिक विद्यालय अध्ययन परीक्षा लेखन कौशल',
    ],
    sentences: [
      'नियमित अभ्यास से हिंदी टाइपिंग की गति और शुद्धता दोनों बढ़ती हैं। सही उंगली की स्थिति और एकाग्रता आपको तेज़ और सटीक टाइपिस्ट बनाती है।',
      'शिक्षा और विज्ञान के क्षेत्र में निरंतर परिश्रम से राष्ट्र की प्रगति होती है। मात्राओं और संयुक्ताक्षरों का धैर्यपूर्वक अभ्यास करें।',
    ],
    paragraphs: [
      'डिजिटल शिक्षा ने ज्ञान को प्रत्येक विद्यार्थी तक पहुँचाया है। हिंदी टाइपिंग सीखने के लिए अपने ऑपरेटिंग सिस्टम में इनस्क्रिप्ट या फोनेटिक कीबोर्ड का चयन करें और प्रतिदिन पंद्रह मिनट का केंद्रित अभ्यास करें। धीरे-धीरे आपकी शुद्धता और गति दोनों में उल्लेखनीय सुधार होगा।',
      'प्रतियोगी परीक्षाओं और आधुनिक कार्यालयों में शुद्ध और द्रुत हिंदी लेखन एक अत्यंत उपयोगी कौशल है। शांत मन, उचित विराम चिह्न और नियमित अभ्यास से आप किसी भी लक्ष्य को सरलता से प्राप्त कर सकते हैं।',
    ],
    numbers: [
      'दिनांक 10/12/2026 समय 10:30 कुल 100% लक्ष्य 40 शब्द प्रति मिनट क्रमांक 2048 5173 9876',
      'वर्ष 2026 अंक 95.5% दूरी 120 किमी संख्या 1234 5678 9012 450 750 1000',
    ],
    symbols: [
      'क्या आप तैयार हैं? हाँ! गति: 45 WPM, शुद्धता: 96% (स्तर-10)। सूचना: 24/7 सहायता उपलब्ध।',
      'विषय: हिंदी टाइपिंग अभ्यास—लक्ष्य (95% शुद्धता), समय: 15 मिनट; परिणाम: उत्कृष्ट!',
    ],
  },
};

export const GAME_WORD_POOLS = {
  en: {
    homeRow: ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';'],
    easy: ['cat', 'sun', 'key', 'run', 'top', 'red', 'win', 'fast', 'code', 'play', 'home', 'type', 'star', 'wave', 'glow'],
    medium: ['typing', 'rhythm', 'planet', 'shield', 'rocket', 'sprint', 'master', 'fluent', 'vector', 'energy', 'galaxy', 'arcade', 'steady', 'bright'],
    hard: ['keyboard', 'precision', 'velocity', 'champion', 'algorithm', 'endurance', 'bilingual', 'analytics', 'lightning', 'momentum', 'framework'],
    sentences: [
      'Practice daily to sharpen your typing speed.',
      'Accuracy builds effortless velocity over time.',
      'Keep your eyes on the screen and fingers relaxed.',
      'TypeMaster makes bilingual learning genuinely fun.',
      'Every clean keystroke strengthens muscle memory.',
    ],
    numbers: ['1024', '2026', '99.5%', '$49.99', '8080', '5173', '#404', '(12+8)', '24/7', '3.1415', '1947', '100%'],
  },
  hi: {
    homeRow: ['अ', 'आ', 'क', 'त', 'च', 'र', 'प', 'स', 'न', 'म'],
    easy: ['कल', 'जल', 'फल', 'घर', 'मन', 'वन', 'सब', 'कमल', 'नगर', 'सरल', 'नाम', 'काम', 'राम', 'दिन'],
    medium: ['भारत', 'शिक्षा', 'सूरज', 'किताब', 'मेहनत', 'सफलता', 'प्रगति', 'संगीत', 'कंप्यूटर', 'अभ्यास', 'किसान', 'सैनिक'],
    hard: ['विश्वविद्यालय', 'संयुक्ताक्षर', 'व्यावसायिक', 'प्रतियोगिता', 'आत्मविश्वास', 'तकनीकी', 'परिश्रम', 'पर्यावरण', 'अनुशासन'],
    sentences: [
      'नियमित अभ्यास से हिंदी टाइपिंग सरल बन जाती है।',
      'सही तकनीक समय बचाती है और आत्मविश्वास बढ़ाती है।',
      'धैर्य और शुद्धता ही सच्ची सफलता की कुंजी हैं।',
      'शिक्षा और विज्ञान से राष्ट्र की प्रगति होती है।',
    ],
    numbers: ['2026', '100%', '95.5%', '10/12', '40-WPM', '24/7', '#10', '5173', '8080', '1947'],
  },
};
