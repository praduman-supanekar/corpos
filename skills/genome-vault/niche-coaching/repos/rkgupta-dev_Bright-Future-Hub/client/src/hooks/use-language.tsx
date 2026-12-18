import { createContext, useContext, useState, ReactNode } from "react";

type Language = "en" | "hi";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations = {
  en: {
    // Navbar
    home: "Home",
    about: "About",
    courses: "Courses",
    director: "Director",
    contact: "Contact",
    callNow: "Call Now",
    tagline: "Join For Bright Future",
    navigation: "Navigation",

    // Hero
    classes: "Classes 6th to 10th (JAC & CBSE)",
    heroTitle: "Empowering Students For A Bright Future",
    heroDesc: "MI Coaching Center provides high-quality education in Math, Science, and English to help village students excel in their board exams.",
    enrollNow: "Enroll Now",
    exploreCourses: "Explore Courses",
    chatWithUs: "Chat with us!",

    // Features
    expertFaculty: "Expert Faculty",
    expertFacultyDesc: "Learn from highly qualified and experienced teachers.",
    boardFocus: "Board Focus",
    boardFocusDesc: "Specialized preparation for JAC & CBSE board exams.",
    smallBatches: "Small Batches",
    smallBatchesDesc: "Personalized attention for every single student.",
    
    // About
    aboutUs: "About Us",
    aboutHeading: "Empowering Minds at MI Coaching",
    welcome: "Welcome to MI Coaching Center",
    aboutDesc: "Located in the heart of Deori, Giridih, MI Coaching Center is dedicated to providing quality education to village students. Our mission is to bridge the educational gap and guide students towards a brighter future.",
    feature1: "Comprehensive study material and regular mock tests",
    feature2: "Doubt clearing sessions and individual mentoring",
    feature3: "Focus on conceptual clarity rather than rote learning",
    feature4: "Motivating and encouraging environment",
    joinToday: "Join Us Today",
    yearsExcellence: "Years of Excellence",
    
    // Courses
    ourPrograms: "Our Programs",
    subjectsCovered: "Subjects We Cover",
    programsDesc: "We offer specialized coaching for students from class 6th to 10th following JAC and CBSE curriculums.",
    math: "Mathematics",
    mathDesc: "Building strong analytical and problem-solving skills with practical examples.",
    science: "Science",
    scienceDesc: "Exploring Physics, Chemistry, and Biology through conceptual understanding.",
    english: "English",
    englishDesc: "Improving grammar, vocabulary, reading, and writing skills for board exams.",
    class9: "Class 9th",
    class10: "Class 10th",

    // Director
    directorsMessage: "Director's Message",
    directorName: "Sudhir Kumar",
    directorQual: "B.Sc, M.Sc, B.Ed, STET Qualified",
    directorQuote: "Our goal at MI Coaching Center is not just to teach, but to inspire. We believe every student from our village has the potential to achieve greatness. Through dedicated mentorship and a focused approach to the JAC & CBSE curriculum, we strive to build a strong foundation for their bright future. Education is the most powerful tool to change the world.",
    
    // Testimonials
    testimonialsTitle: "What Our Students Say",
    t1Name: "Rahul Verma",
    t1Class: "Class 10th (JAC)",
    t1Text: "Sudhir Sir's teaching method for Math is excellent. I used to be scared of Algebra, but now it's my favorite topic. Highly recommended for board prep!",
    t2Name: "Priya Kumari",
    t2Class: "Class 9th (CBSE)",
    t2Text: "The environment here is very supportive. Science concepts are explained very clearly. The regular tests helped me build confidence.",
    t3Name: "Amit Yadav",
    t3Class: "Class 10th (CBSE)",
    t3Text: "Best coaching in Deori! The notes provided are concise and very helpful for revision. Thanks to MI Coaching, I scored 92% in my boards.",
    
    // Contact
    getInTouch: "Get In Touch",
    admissionEnquiry: "Admission Enquiry",
    contactDesc: "Have questions about our batches or fee structure? Fill out the form or visit us at our center in Deori.",
    ourLocation: "Our Location",
    phoneNumber: "Phone Number",
    emailAddress: "Email Address",
    sendMessage: "Send us a message",
    studentName: "Student Name",
    enterName: "Enter student name",
    enterPhone: "Enter mobile number",
    selectClass: "Select Class",
    selectBoard: "Select Board",
    query: "Message / Query",
    writeQuery: "Write your question here...",
    submitEnquiry: "Submit Enquiry",
    enquirySuccess: "Enquiry Sent Successfully!",
    contactSoon: "We will contact you shortly.",
    
    // Footer
    quickLinks: "Quick Links",
    contactInfo: "Contact Info",
    rightsReserved: "All Rights Reserved.",
    footerDesc2: "Empowering students to achieve academic excellence through dedicated mentorship.",
    footerSubject1: "Mathematics",
    footerSubject2: "Science (Phy/Chem/Bio)",
    footerSubject3: "English Literature",
    footerSubject4: "Social Studies",
    privacyPolicy: "Privacy Policy",
    termsOfService: "Terms of Service",

    // 404 Page
    notFoundTitle: "Classroom Not Found",
    notFoundDesc: "It looks like this page took an unscheduled recess. Let's get you back to the main campus.",
    goBack: "Go Back",
    notFoundFooter: "MI Coaching Center • Quality Education"
  },
  hi: {
    // Navbar
    home: "होम",
    about: "हमारे बारे में",
    courses: "कोर्स",
    director: "निदेशक",
    contact: "संपर्क",
    callNow: "अभी कॉल करें",
    tagline: "उज्ज्वल भविष्य के लिए जुड़ें",
    navigation: "नेविगेशन",

    // Hero
    classes: "कक्षा 6वीं से 10वीं (JAC और CBSE)",
    heroTitle: "उज्ज्वल भविष्य के लिए छात्रों को सशक्त बनाना",
    heroDesc: "MI कोचिंग सेंटर ग्रामीण छात्रों को उनकी बोर्ड परीक्षाओं में उत्कृष्टता प्राप्त करने में मदद करने के लिए गणित, विज्ञान और अंग्रेजी में उच्च गुणवत्ता वाली शिक्षा प्रदान करता है।",
    enrollNow: "अभी नामांकन करें",
    exploreCourses: "कोर्स देखें",
    chatWithUs: "हमसे चैट करें!",

    // Features
    expertFaculty: "विशेषज्ञ शिक्षक",
    expertFacultyDesc: "अत्यधिक योग्य और अनुभवी शिक्षकों से सीखें।",
    boardFocus: "बोर्ड पर ध्यान",
    boardFocusDesc: "JAC और CBSE बोर्ड परीक्षाओं के लिए विशेष तैयारी।",
    smallBatches: "छोटे बैच",
    smallBatchesDesc: "हर एक छात्र पर व्यक्तिगत ध्यान।",
    
    // About
    aboutUs: "हमारे बारे में",
    aboutHeading: "MI कोचिंग में दिमाग को सशक्त बनाना",
    welcome: "MI कोचिंग सेंटर में आपका स्वागत है",
    aboutDesc: "देवरी, गिरिडीह के केंद्र में स्थित, MI कोचिंग सेंटर ग्रामीण छात्रों को गुणवत्तापूर्ण शिक्षा प्रदान करने के लिए समर्पित है। हमारा मिशन शैक्षिक अंतर को पाटना और छात्रों को उज्ज्वल भविष्य की ओर ले जाना है।",
    feature1: "व्यापक अध्ययन सामग्री और नियमित मॉक टेस्ट",
    feature2: "शंका समाधान सत्र और व्यक्तिगत मार्गदर्शन",
    feature3: "रटने के बजाय वैचारिक स्पष्टता पर ध्यान",
    feature4: "प्रेरक और उत्साहजनक वातावरण",
    joinToday: "आज ही जुड़ें",
    yearsExcellence: "वर्षों की उत्कृष्टता",
    
    // Courses
    ourPrograms: "हमारे कार्यक्रम",
    subjectsCovered: "विषय जो हम कवर करते हैं",
    programsDesc: "हम JAC और CBSE पाठ्यक्रम के अनुसार कक्षा 6वीं से 10वीं तक के छात्रों के लिए विशेष कोचिंग प्रदान करते हैं।",
    math: "गणित",
    mathDesc: "व्यावहारिक उदाहरणों के साथ मजबूत विश्लेषणात्मक और समस्या-समाधान कौशल का निर्माण।",
    science: "विज्ञान",
    scienceDesc: "वैचारिक समझ के माध्यम से भौतिकी, रसायन विज्ञान और जीव विज्ञान की खोज।",
    english: "अंग्रेजी",
    englishDesc: "बोर्ड परीक्षाओं के लिए व्याकरण, शब्दावली, पढ़ने और लिखने के कौशल में सुधार।",
    class9: "कक्षा 9वीं",
    class10: "कक्षा 10वीं",

    // Director
    directorsMessage: "निदेशक का संदेश",
    directorName: "सुधीर कुमार",
    directorQual: "B.Sc, M.Sc, B.Ed, STET योग्य",
    directorQuote: "MI कोचिंग सेंटर में हमारा लक्ष्य केवल पढ़ाना नहीं है, बल्कि प्रेरित करना है। हमारा मानना है कि हमारे गांव के हर छात्र में महानता हासिल करने की क्षमता है। समर्पित मार्गदर्शन और JAC और CBSE पाठ्यक्रम पर केंद्रित दृष्टिकोण के माध्यम से, हम उनके उज्ज्वल भविष्य के लिए एक मजबूत नींव बनाने का प्रयास करते हैं। शिक्षा दुनिया को बदलने का सबसे शक्तिशाली साधन है।",
    
    // Testimonials
    testimonialsTitle: "हमारे छात्र क्या कहते हैं",
    t1Name: "राहुल वर्मा",
    t1Class: "कक्षा 10वीं (JAC)",
    t1Text: "गणित के लिए सुधीर सर की शिक्षण पद्धति उत्कृष्ट है। मुझे बीजगणित से डर लगता था, लेकिन अब यह मेरा पसंदीदा विषय है। बोर्ड की तैयारी के लिए अत्यधिक अनुशंसित!",
    t2Name: "प्रिया कुमारी",
    t2Class: "कक्षा 9वीं (CBSE)",
    t2Text: "यहाँ का वातावरण बहुत ही सहायक है। विज्ञान के कॉन्सेप्ट्स बहुत स्पष्ट रूप से समझाए जाते हैं। नियमित टेस्ट ने मेरा आत्मविश्वास बढ़ाने में मदद की।",
    t3Name: "अमित यादव",
    t3Class: "कक्षा 10वीं (CBSE)",
    t3Text: "देवरी में सबसे अच्छी कोचिंग! प्रदान किए गए नोट्स संक्षिप्त और रिवीजन के लिए बहुत उपयोगी हैं। MI कोचिंग की बदौलत, मैंने अपने बोर्ड में 92% अंक प्राप्त किए।",
    
    // Contact
    getInTouch: "संपर्क करें",
    admissionEnquiry: "प्रवेश पूछताछ",
    contactDesc: "हमारे बैच या फीस संरचना के बारे में प्रश्न हैं? फॉर्म भरें या देवरी में हमारे सेंटर पर आएं।",
    ourLocation: "हमारा स्थान",
    phoneNumber: "फ़ोन नंबर",
    emailAddress: "ईमेल पता",
    sendMessage: "हमें संदेश भेजें",
    studentName: "छात्र का नाम",
    enterName: "छात्र का नाम दर्ज करें",
    enterPhone: "मोबाइल नंबर दर्ज करें",
    selectClass: "कक्षा चुनें",
    selectBoard: "बोर्ड चुनें",
    query: "संदेश / पूछताछ",
    writeQuery: "अपना प्रश्न यहाँ लिखें...",
    submitEnquiry: "पूछताछ सबमिट करें",
    enquirySuccess: "पूछताछ सफलतापूर्वक भेजी गई!",
    contactSoon: "हम आपसे जल्द ही संपर्क करेंगे।",
    
    // Footer
    quickLinks: "त्वरित लिंक",
    contactInfo: "संपर्क जानकारी",
    rightsReserved: "सर्वाधिकार सुरक्षित।",
    footerDesc2: "समर्पित मार्गदर्शन के माध्यम से छात्रों को शैक्षणिक उत्कृष्टता हासिल करने के लिए सशक्त बनाना।",
    footerSubject1: "गणित",
    footerSubject2: "विज्ञान (भौतिकी/रसायन/जीव विज्ञान)",
    footerSubject3: "अंग्रेजी साहित्य",
    footerSubject4: "सामाजिक विज्ञान",
    privacyPolicy: "गोपनीयता नीति",
    termsOfService: "सेवा की शर्तें",

    // 404 Page
    notFoundTitle: "कक्षा नहीं मिली",
    notFoundDesc: "ऐसा लगता है कि यह पृष्ठ अनिर्धारित अवकाश पर चला गया है। चलिए आपको मुख्य परिसर वापस ले चलते हैं।",
    goBack: "वापस जाएं",
    notFoundFooter: "MI कोचिंग सेंटर • गुणवत्तापूर्ण शिक्षा"
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = "language";

function getStoredLanguage(): Language {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === "en" || stored === "hi") return stored;
  } catch {
    // localStorage unavailable (e.g. private browsing) — fall back to default
  }
  return "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(getStoredLanguage);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch {
      // ignore write failures — language just won't persist this session
    }
  };

  const t = (key: string) => {
    return (translations[language] as any)[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}