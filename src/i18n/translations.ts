export type Language = 'mr' | 'hi' | 'en';

export const LANGUAGE_LABELS: Record<Language, string> = {
  mr: 'मराठी',
  hi: 'हिंदी',
  en: 'English',
};

export interface Translations {
  brandName: string;
  tagline: string;
  nav: {
    home: string;
    findWorkers: string;
    farmerDashboard: string;
    workerDashboard: string;
    adminDashboard: string;
    help: string;
    login: string;
    register: string;
    logout: string;
    notifications: string;
    markAllRead: string;
    noNotifications: string;
  };
  home: {
    heroTitle: string;
    heroSubtitle: string;
    searchPlaceholder: string;
    selectWork: string;
    selectDate: string;
    searchButton: string;
    iamFarmer: string;
    iamFarmerSub: string;
    iamWorker: string;
    iamWorkerSub: string;
    featuredWorkers: string;
    viewAllWorkers: string;
    howItWorks: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
    weatherTitle: string;
    weatherSubtitle: string;
    humidity: string;
    wind: string;
    rainChance: string;
    emergencyTitle: string;
    emergencySub: string;
    demoBanner: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    mobileOrEmail: string;
    password: string;
    loginBtn: string;
    noAccount: string;
    registerFarmerBtn: string;
    registerWorkerBtn: string;
    demoAccountsTitle: string;
    demoAccountsNote: string;
    demoFarmer: string;
    demoWorker: string;
    demoAdmin: string;
    farmerRegTitle: string;
    workerRegTitle: string;
    fullName: string;
    mobile: string;
    emailOptional: string;
    village: string;
    taluka: string;
    district: string;
    state: string;
    photoOptional: string;
    currentLocation: string;
    genderOptional: string;
    ageOptional: string;
    experienceYears: string;
    dailyWage: string;
    hourlyWageOptional: string;
    workingHours: string;
    availableDays: string;
    transportCharge: string;
    maxDistance: string;
    bioAbout: string;
    selectSkills: string;
    createAccountBtn: string;
    alreadyHaveAccount: string;
    male: string;
    female: string;
    otherGender: string;
    uploadingPhoto: string;
  };
  workers: {
    pageTitle: string;
    pageSubtitle: string;
    searchLabel: string;
    searchPlaceholder: string;
    villageFilter: string;
    districtFilter: string;
    workTypeFilter: string;
    allWorks: string;
    allDistricts: string;
    maxWageFilter: string;
    startDateFilter: string;
    endDateFilter: string;
    minExpFilter: string;
    minRatingFilter: string;
    verifiedOnly: string;
    nearbyRadius: string;
    useMyDistrict: string;
    sortBy: string;
    sortRating: string;
    sortWageAsc: string;
    sortNearest: string;
    sortExp: string;
    sortAvailableNow: string;
    listView: string;
    mapView: string;
    clearFilters: string;
    emptyTitle: string;
    emptyDesc: string;
    perDay: string;
    hoursPerDay: string;
    kmAway: string;
    yearsExp: string;
    verifiedBadge: string;
    demoTag: string;
    viewProfile: string;
    bookNow: string;
    addFavourite: string;
    removeFavourite: string;
    contactDetails: string;
    mobileHidden: string;
    whatsappBtn: string;
    emergencyContact: string;
    reportProfile: string;
    approxLocationNote: string;
    reviewsTitle: string;
    noReviews: string;
    travelCharge: string;
    maxTravel: string;
  };
  calendar: {
    title: string;
    available: string;
    booked: string;
    pending: string;
    unavailable: string;
    prevMonth: string;
    nextMonth: string;
    workerHint: string;
    markUnavailable: string;
    markAvailable: string;
    leaveNotePlaceholder: string;
  };
  booking: {
    formTitle: string;
    farmerName: string;
    workerName: string;
    workType: string;
    workLocation: string;
    workLocationPlaceholder: string;
    workVillage: string;
    startDate: string;
    endDate: string;
    numDays: string;
    numWorkers: string;
    workingHours: string;
    additionalCharges: string;
    instructions: string;
    instructionsPlaceholder: string;
    paymentMethod: string;
    cash: string;
    upi: string;
    costBreakdown: string;
    dailyWageLabel: string;
    labourCost: string;
    transportCost: string;
    totalEstimated: string;
    checkingAvail: string;
    datesAvailable: string;
    datesConflict: string;
    datesPendingNote: string;
    confirmBookingBtn: string;
    loginToBook: string;
    onlyFarmersCanBook: string;
    bookingId: string;
    status: {
      pending: string;
      accepted: string;
      rejected: string;
      confirmed: string;
      in_progress: string;
      completed: string;
      cancelled: string;
    };
    paymentStatus: {
      pending: string;
      partial: string;
      paid: string;
      refunded: string;
    };
  };
  farmerDash: {
    title: string;
    subtitle: string;
    kpiActive: string;
    kpiCompleted: string;
    kpiExpenses: string;
    kpiFavourites: string;
    tabBookings: string;
    tabFavourites: string;
    tabExpenses: string;
    tabProfile: string;
    cancelBooking: string;
    rescheduleBooking: string;
    markCompleted: string;
    markPaid: string;
    upiRefPlaceholder: string;
    submitReview: string;
    downloadReceipt: string;
    reportIssue: string;
    noBookings: string;
    findWorkerCta: string;
    saveProfile: string;
    farmSize: string;
    primaryCrops: string;
    showMobilePrivacy: string;
  };
  workerDash: {
    title: string;
    subtitle: string;
    kpiPending: string;
    kpiUpcoming: string;
    kpiCompleted: string;
    kpiEarnings: string;
    kpiRating: string;
    tabRequests: string;
    tabCalendar: string;
    tabEarnings: string;
    tabProfile: string;
    tabReviews: string;
    acceptBtn: string;
    rejectBtn: string;
    startWorkBtn: string;
    completeWorkBtn: string;
    totalEarned: string;
    pendingEarnings: string;
    privacyShowMobile: string;
    whatsappConsent: string;
    saveWorkerProfile: string;
    noRequests: string;
  };
  adminDash: {
    title: string;
    subtitle: string;
    tabOverview: string;
    tabUsers: string;
    tabBookings: string;
    tabSkills: string;
    tabComplaints: string;
    tabSettings: string;
    totalFarmers: string;
    totalWorkers: string;
    verifiedWorkers: string;
    totalBookings: string;
    completedBookings: string;
    cancelledBookings: string;
    openComplaints: string;
    bookingVolume: string;
    verifyWorker: string;
    unverifyWorker: string;
    suspendUser: string;
    activateUser: string;
    addSkillTitle: string;
    saveSettings: string;
  };
  help: {
    title: string;
    subtitle: string;
    kisanHelpline: string;
    emergencyPolice: string;
    faqTitle: string;
    faqs: Array<{ q: string; a: string }>;
    submitComplaintTitle: string;
    category: string;
    subject: string;
    description: string;
    submitBtn: string;
    myComplaintsTitle: string;
  };
  common: {
    loading: string;
    save: string;
    cancel: string;
    confirm: string;
    close: string;
    days: string;
    hours: string;
    rupees: string;
    demoDataBadge: string;
    errorOccurred: string;
    savedSuccess: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  mr: {
    brandName: 'शेतकरी मित्र',
    tagline: 'योग्य मजूर, योग्य काम, सोपी बुकिंग!',
    nav: {
      home: 'मुख्यपृष्ठ',
      findWorkers: 'मजूर शोधा',
      farmerDashboard: 'शेतकरी डॅशबोर्ड',
      workerDashboard: 'मजूर डॅशबोर्ड',
      adminDashboard: 'अॅडमिन पॅनेल',
      help: 'मदत केंद्र',
      login: 'लॉगिन',
      register: 'नोंदणी',
      logout: 'बाहेर पडा',
      notifications: 'सूचना',
      markAllRead: 'सर्व वाचल्याचे करा',
      noNotifications: 'कोणतीही नवीन सूचना नाही.',
    },
    home: {
      heroTitle: 'शेतासाठी विश्वासू मजूर आता एका क्लिकवर!',
      heroSubtitle: 'तुमच्या गावाजवळील अनुभवी कृषी मजूर पहा, त्यांचा रोजचा पगार व उपलब्ध तारखा तपासा आणि सहज बुकिंग करा.',
      searchPlaceholder: 'गाव, जिल्हा किंवा मजुराचे नाव लिहा...',
      selectWork: 'कामाचा प्रकार निवडा',
      selectDate: 'कामाची तारीख',
      searchButton: 'मजूर शोधा',
      iamFarmer: 'मी शेतकरी आहे',
      iamFarmerSub: 'शेती कामासाठी मजूर शोधायचे व बुक करायचे आहेत',
      iamWorker: 'मी कृषी मजूर आहे',
      iamWorkerSub: 'मला शेती कामाच्या बुकिंग व मजुरी मिळवायची आहे',
      featuredWorkers: 'जवळचे उपलब्ध कृषी मजूर',
      viewAllWorkers: 'सर्व मजूर पहा',
      howItWorks: 'शेतकरी मित्र कसे काम करते?',
      step1Title: '१. मजूर शोधा आणि तपासा',
      step1Desc: 'गाव, जिल्हा, काम आणि मजुरीनुसार योग्य मजूर निवडा व त्यांचे वेळापत्रक पहा.',
      step2Title: '२. तारखा आणि खर्च निश्चित करा',
      step2Desc: 'कामाच्या तारखा निवडा, रोजची मजुरी व प्रवास खर्चाचा स्पष्ट हिशोब पहा आणि विनंती पाठवा.',
      step3Title: '३. काम पूर्ण आणि सोपा हिशोब',
      step3Desc: 'मजुराने बुकिंग स्वीकारताच तारखा निश्चित होतात. काम झाल्यावर रोख किंवा UPI ने पैसे द्या.',
      weatherTitle: 'शेतकरी हवामान माहिती',
      weatherSubtitle: 'शेती कामांचे नियोजन करण्यासाठी आजचे व पुढील दिवसांचे हवामान',
      humidity: 'आर्द्रता',
      wind: 'वारा',
      rainChance: 'पावसाची शक्यता',
      emergencyTitle: 'तातडीची मदत व किसान कॉल सेंटर',
      emergencySub: 'कोणत्याही अडचणीसाठी किंवा मदतीसाठी २४ तास उपलब्ध हेल्पलाइन',
      demoBanner: 'टीप: सरावासाठी आणि चाचणीसाठी डेमो शेतकरी व मजुरांची माहिती (Demo Data) जोडलेली आहे.',
    },
    auth: {
      loginTitle: 'शेतकरी मित्र मध्ये लॉगिन करा',
      loginSubtitle: 'तुमचा मोबाईल नंबर किंवा ईमेल आणि पासवर्ड टाका',
      mobileOrEmail: 'मोबाईल नंबर किंवा ईमेल',
      password: 'पासवर्ड',
      loginBtn: 'लॉगिन करा',
      noAccount: 'अजून खाते नाही का?',
      registerFarmerBtn: 'शेतकरी नोंदणी करा',
      registerWorkerBtn: 'मजूर नोंदणी करा',
      demoAccountsTitle: 'चाचणीसाठी डेमो खाती (Demo Data)',
      demoAccountsNote: 'फक्त एका क्लिकवर शेतकरी, मजूर किंवा अॅडमिन म्हणून तपासा:',
      demoFarmer: 'डेमो शेतकरी (रमेश पाटील)',
      demoWorker: 'डेमो मजूर (बाळासाहेब शिंदे)',
      demoAdmin: 'डेमो अॅडमिन',
      farmerRegTitle: 'नवीन शेतकरी नोंदणी',
      workerRegTitle: 'नवीन कृषी मजूर नोंदणी',
      fullName: 'पूर्ण नाव',
      mobile: 'मोबाईल नंबर (१० अंकी)',
      emailOptional: 'ईमेल (ऐच्छिक)',
      village: 'गाव',
      taluka: 'तालुका',
      district: 'जिल्हा',
      state: 'राज्य',
      photoOptional: 'प्रोफाईल फोटो (ऐच्छिक)',
      currentLocation: 'सध्याचे ठिकाण / परिसर',
      genderOptional: 'लिंग (ऐच्छिक)',
      ageOptional: 'वय (ऐच्छिक)',
      experienceYears: 'अनुभव (वर्षे)',
      dailyWage: 'दैनिक मजुरी (₹ प्रति दिन)',
      hourlyWageOptional: 'तासाचा दर (₹ - ऐच्छिक)',
      workingHours: 'दररोजचे कामाचे तास',
      availableDays: 'उपलब्ध कामाचे दिवस',
      transportCharge: 'वाहन / प्रवास खर्च (₹)',
      maxDistance: 'जास्तीत जास्त प्रवास अंतर (किमी)',
      bioAbout: 'तुमच्या कामाबद्दल माहिती',
      selectSkills: 'तुम्हाला येणारी शेती कामे निवडा (एकापेक्षा जास्त निवडू शकता)',
      createAccountBtn: 'खाते तयार करा',
      alreadyHaveAccount: 'आधीच खाते आहे का?',
      male: 'पुरुष',
      female: 'महिला',
      otherGender: 'इतर',
      uploadingPhoto: 'फोटो अपलोड होत आहे...',
    },
    workers: {
      pageTitle: 'कृषी मजूर शोधा',
      pageSubtitle: 'तुमच्या शेतासाठी योग्य कौशल्य, मजुरी आणि तारखांनुसार मजूर निवडा',
      searchLabel: 'नाव, गाव किंवा कामाचे नाव',
      searchPlaceholder: 'उदा. बारामती, ऊस तोडणी, बाळासाहेब...',
      villageFilter: 'गाव / तालुका',
      districtFilter: 'जिल्हा',
      workTypeFilter: 'कामाचा प्रकार',
      allWorks: 'सर्व शेती कामे',
      allDistricts: 'सर्व जिल्हे',
      maxWageFilter: 'कमाल रोजची मजुरी (₹)',
      startDateFilter: 'सुरुवातीची तारीख',
      endDateFilter: 'शेवटची तारीख',
      minExpFilter: 'किमान अनुभव (वर्षे)',
      minRatingFilter: 'किमान रेटिंग',
      verifiedOnly: 'फक्त प्रमाणित (Verified) मजूर',
      nearbyRadius: 'जवळचे अंतर (किमी)',
      useMyDistrict: 'माझा जिल्हा वापरा',
      sortBy: 'क्रमवारी',
      sortRating: 'सर्वोच्च रेटिंग',
      sortWageAsc: 'कमी दैनिक मजुरी',
      sortNearest: 'सर्वात जवळचे मजूर',
      sortExp: 'सर्वाधिक अनुभवी',
      sortAvailableNow: 'सध्या उपलब्ध',
      listView: 'कार्ड यादी',
      mapView: 'नकाशा पहा',
      clearFilters: 'फिल्टर काढा',
      emptyTitle: 'कोणताही मजूर सापडला नाही',
      emptyDesc: 'कृपया गावाचे नाव, कामाचा प्रकार किंवा तारीख बदलून पुन्हा शोध घ्या.',
      perDay: 'प्रति दिन',
      hoursPerDay: 'तास/दिवस',
      kmAway: 'किमी दूर',
      yearsExp: 'वर्षे अनुभव',
      verifiedBadge: 'प्रमाणित मजूर',
      demoTag: 'डेमो डेटा',
      viewProfile: 'माहिती पहा',
      bookNow: 'आता बुक करा',
      addFavourite: 'आवडत्या यादीत जोडा',
      removeFavourite: 'आवडत्या यादीतून काढा',
      contactDetails: 'संपर्क माहिती',
      mobileHidden: 'गोपनीयतेमुळे नंबर लपवलेला आहे (बुकिंग स्वीकारल्यावर दिसेल)',
      whatsappBtn: 'WhatsApp वर संपर्क करा',
      emergencyContact: 'तातडीचा संपर्क',
      reportProfile: 'बनावट प्रोफाईल / तक्रार नोंदवा',
      approxLocationNote: 'सुरक्षेसाठी फक्त गाव आणि अंदाजे परिसर दाखवला आहे; घरचा अचूक पत्ता सार्वजनिक नाही.',
      reviewsTitle: 'शेतकऱ्यांचे अभिप्राय (Reviews)',
      noReviews: 'अजून कोणताही अभिप्राय नाही.',
      travelCharge: 'प्रवास खर्च',
      maxTravel: 'प्रवास मर्यादा',
    },
    calendar: {
      title: 'उपलब्धता वेळापत्रक (Calendar)',
      available: 'उपलब्ध (Available)',
      booked: 'बुक झालेले (Booked)',
      pending: 'प्रलंबित विनंती (Pending)',
      unavailable: 'अनुपलब्ध / सुट्टी (Unavailable)',
      prevMonth: 'मागील महिना',
      nextMonth: 'पुढील महिना',
      workerHint: 'तारखेवर क्लिक करून तुम्ही वैयक्तिक सुट्टी (अनुपलब्ध) किंवा उपलब्ध तारीख ठरवू शकता.',
      markUnavailable: 'सुट्टी / अनुपलब्ध करा',
      markAvailable: 'उपलब्ध करा',
      leaveNotePlaceholder: 'सुट्टीचे कारण (ऐच्छिक)',
    },
    booking: {
      formTitle: 'मजूर बुकिंग फॉर्म व मजुरी कॅल्क्युलेटर',
      farmerName: 'शेतकऱ्याचे नाव',
      workerName: 'मजुराचे नाव',
      workType: 'शेती कामाचा प्रकार',
      workLocation: 'शेत / कामाचे ठिकाण',
      workLocationPlaceholder: 'उदा. माळेगाव पूर्व शेत, गट क्र. १५',
      workVillage: 'कामाचे गाव',
      startDate: 'सुरुवातीची तारीख',
      endDate: 'शेवटची तारीख',
      numDays: 'एकूण दिवस',
      numWorkers: 'हवे असलेले मजूर संख्या',
      workingHours: 'दररोज कामाचे तास',
      additionalCharges: 'अतिरिक्त खर्च (₹ - ऐच्छिक)',
      instructions: 'अतिरिक्त सूचना',
      instructionsPlaceholder: 'उदा. सकाळी ७ वाजता शेतात यावे, अवजारे सोबत आणावीत...',
      paymentMethod: 'पैसे देण्याची पद्धत',
      cash: 'रोख (Cash)',
      upi: 'UPI पेमेंट',
      costBreakdown: 'खर्चाचा स्पष्ट तपशील',
      dailyWageLabel: 'दैनिक मजुरी',
      labourCost: 'एकूण मजुरी खर्च',
      transportCost: 'प्रवास / वाहन खर्च',
      totalEstimated: 'अंदाजे एकूण रक्कम',
      checkingAvail: 'उपलब्धता तपासत आहे...',
      datesAvailable: 'निवडलेल्या तारखांना मजूर उपलब्ध आहेत!',
      datesConflict: 'या तारखांना मजूर आधीच बुक किंवा अनुपलब्ध आहेत:',
      datesPendingNote: 'टीप: या तारखांवर आधीच प्रलंबित विनंती आहे, पण तुम्ही विनंती पाठवू शकता.',
      confirmBookingBtn: 'बुकिंग विनंती पाठवा',
      loginToBook: 'बुकिंग करण्यासाठी शेतकरी म्हणून लॉगिन करा',
      onlyFarmersCanBook: 'फक्त शेतकरी खाते असलेले वापरकर्ते मजूर बुक करू शकतात.',
      bookingId: 'बुकिंग क्र.',
      status: {
        pending: 'प्रलंबित',
        accepted: 'स्वीकारली',
        rejected: 'नाकारली',
        confirmed: 'निश्चित झाली',
        in_progress: 'काम सुरू',
        completed: 'पूर्ण झाले',
        cancelled: 'रद्द झाली',
      },
      paymentStatus: {
        pending: 'बाकी',
        partial: 'अर्धवट जमा',
        paid: 'पूर्ण जमा',
        refunded: 'परत केले',
      },
    },
    farmerDash: {
      title: 'शेतकरी डॅशबोर्ड',
      subtitle: 'तुमच्या बुकिंग, आवडते मजूर आणि एकूण मजुरी खर्चाचा हिशोब येथे पहा',
      kpiActive: 'सक्रिय बुकिंग',
      kpiCompleted: 'पूर्ण कामे',
      kpiExpenses: 'एकूण मजुरी खर्च',
      kpiFavourites: 'आवडते मजूर',
      tabBookings: 'माझ्या बुकिंग',
      tabFavourites: 'आवडते मजूर',
      tabExpenses: 'खर्च हिशोब',
      tabProfile: 'माझी माहिती',
      cancelBooking: 'बुकिंग रद्द करा',
      rescheduleBooking: 'तारीख बदला',
      markCompleted: 'काम पूर्ण करा',
      markPaid: 'पैसे जमा करा',
      upiRefPlaceholder: 'UPI संदर्भ क्र. (ऐच्छिक)',
      submitReview: 'रेटिंग व अभिप्राय द्या',
      downloadReceipt: 'पावती (PDF)',
      reportIssue: 'तक्रार नोंदवा',
      noBookings: 'तुम्ही अजून कोणतीही बुकिंग केलेली नाही.',
      findWorkerCta: 'आता मजूर शोधा',
      saveProfile: 'माहिती जतन करा',
      farmSize: 'शेती क्षेत्र (एकर)',
      primaryCrops: 'प्रमुख पिके',
      showMobilePrivacy: 'माझा मोबाईल नंबर दाखवा',
    },
    workerDash: {
      title: 'कृषी मजूर डॅशबोर्ड',
      subtitle: 'तुमच्या कामाच्या विनंत्या, वेळापत्रक, पगार आणि कमाई येथे व्यवस्थापित करा',
      kpiPending: 'नवीन विनंत्या',
      kpiUpcoming: 'निश्चित कामे',
      kpiCompleted: 'पूर्ण कामे',
      kpiEarnings: 'एकूण कमाई',
      kpiRating: 'सरासरी रेटिंग',
      tabRequests: 'बुकिंग विनंत्या व कामे',
      tabCalendar: 'उपलब्धता वेळापत्रक',
      tabEarnings: 'कमाई अहवाल',
      tabProfile: 'प्रोफाईल व मजुरी',
      tabReviews: 'मिळालेले अभिप्राय',
      acceptBtn: 'स्वीकारा व निश्चित करा',
      rejectBtn: 'नाकारा',
      startWorkBtn: 'काम सुरू करा',
      completeWorkBtn: 'काम पूर्ण झाले',
      totalEarned: 'एकूण मिळालेली रक्कम',
      pendingEarnings: 'येणे बाकी रक्कम',
      privacyShowMobile: 'शेतकऱ्यांना माझा मोबाईल नंबर दाखवा',
      whatsappConsent: 'WhatsApp वर संपर्क करण्यास संमती आहे',
      saveWorkerProfile: 'बदल जतन करा',
      noRequests: 'सध्या कोणत्याही बुकिंग विनंत्या नाहीत.',
    },
    adminDash: {
      title: 'अॅडमिन नियंत्रण कक्ष',
      subtitle: 'शेतकरी, मजूर पडताळणी, बुकिंग, तक्रारी आणि वेबसाइट सेटिंग्ज व्यवस्थापित करा',
      tabOverview: 'एकूण आढावा',
      tabUsers: 'शेतकरी व मजूर',
      tabBookings: 'सर्व बुकिंग',
      tabSkills: 'काम प्रकार (Skills)',
      tabComplaints: 'तक्रारी व अहवाल',
      tabSettings: 'सेटिंग्ज',
      totalFarmers: 'एकूण शेतकरी',
      totalWorkers: 'एकूण मजूर',
      verifiedWorkers: 'प्रमाणित मजूर',
      totalBookings: 'एकूण बुकिंग',
      completedBookings: 'पूर्ण कामे',
      cancelledBookings: 'रद्द बुकिंग',
      openComplaints: 'प्रलंबित तक्रारी',
      bookingVolume: 'एकूण व्यवहार रक्कम',
      verifyWorker: 'प्रमाणित करा',
      unverifyWorker: 'पडताळणी काढा',
      suspendUser: 'खाते स्थगित करा',
      activateUser: 'खाते सक्रिय करा',
      addSkillTitle: 'नवीन शेती कामाचा प्रकार जोडा',
      saveSettings: 'सेटिंग्ज जतन करा',
    },
    help: {
      title: 'शेतकरी व मजूर मदत केंद्र',
      subtitle: 'शेतकरी मित्र वापरण्याबाबत मार्गदर्शन, तातडीचे नंबर आणि तक्रार निवारण',
      kisanHelpline: 'किसान कॉल सेंटर (भारत सरकार)',
      emergencyPolice: 'आपत्कालीन मदत / पोलीस / रुग्णवाहिका',
      faqTitle: 'नेहमी विचारले जाणारे प्रश्न',
      faqs: [
        {
          q: 'मजूर कसा बुक करायचा?',
          a: '‘मजूर शोधा’ पानावर जा, गाव आणि कामाचा प्रकार निवडा, कॅलेंडरमध्ये हिरव्या (उपलब्ध) तारखा पहा आणि ‘आता बुक करा’ वर क्लिक करा.',
        },
        {
          q: 'मजुराने बुकिंग स्वीकारल्यावर काय होते?',
          a: 'त्या तारखा लाल रंगात ‘बुक झालेले’ म्हणून नोंदवल्या जातात. त्यामुळे इतर कोणीही त्याच तारखांना त्या मजुराला बुक करू शकत नाही.',
        },
        {
          q: 'पैसे कसे द्यायचे?',
          a: 'तुम्ही काम पूर्ण झाल्यावर रोख (Cash) किंवा UPI द्वारे पैसे देऊ शकता आणि डॅशबोर्डमध्ये नोंद ठेवू शकता.',
        },
      ],
      submitComplaintTitle: 'मदत किंवा तक्रार नोंदवा',
      category: 'तक्रारीचा प्रकार',
      subject: 'विषय',
      description: 'सविस्तर माहिती',
      submitBtn: 'तक्रार पाठवा',
      myComplaintsTitle: 'माझ्या तक्रारी',
    },
    common: {
      loading: 'माहिती लोड होत आहे...',
      save: 'जतन करा',
      cancel: 'रद्द करा',
      confirm: 'खात्री करा',
      close: 'बंद करा',
      days: 'दिवस',
      hours: 'तास',
      rupees: '₹',
      demoDataBadge: 'डेमो डेटा',
      errorOccurred: 'काहीतरी चूक झाली. कृपया पुन्हा प्रयत्न करा.',
      savedSuccess: 'माहिती यशस्वीरित्या जतन केली!',
    },
  },
  hi: {
    brandName: 'शेतकरी मित्र',
    tagline: 'सही मज़दूर, सही काम, आसान बुकिंग!',
    nav: {
      home: 'होम',
      findWorkers: 'मज़दूर खोजें',
      farmerDashboard: 'किसान डैशबोर्ड',
      workerDashboard: 'मज़दूर डैशबोर्ड',
      adminDashboard: 'एडमिन पैनल',
      help: 'सहायता केंद्र',
      login: 'लॉगिन',
      register: 'पंजीकरण',
      logout: 'लॉगआउट',
      notifications: 'सूचनाएं',
      markAllRead: 'सभी पढ़ा हुआ मानें',
      noNotifications: 'कोई नई सूचना नहीं है।',
    },
    home: {
      heroTitle: 'खेती के लिए भरोसेमंद मज़दूर अब एक क्लिक पर!',
      heroSubtitle: 'अपने गाँव के पास अनुभवी कृषि मज़दूर देखें, उनकी दैनिक मज़दूरी और उपलब्ध तारीखें जांचें और आसानी से बुक करें।',
      searchPlaceholder: 'गाँव, जिला या मज़दूर का नाम लिखें...',
      selectWork: 'काम का प्रकार चुनें',
      selectDate: 'काम की तारीख',
      searchButton: 'मज़दूर खोजें',
      iamFarmer: 'मैं किसान हूँ',
      iamFarmerSub: 'मुझे खेती के काम के लिए मज़दूर ढूँढने और बुक करने हैं',
      iamWorker: 'मैं कृषि मज़दूर हूँ',
      iamWorkerSub: 'मुझे खेती के काम की बुकिंग और मज़दूरी चाहिए',
      featuredWorkers: 'नज़दीकी उपलब्ध कृषि मज़दूर',
      viewAllWorkers: 'सभी मज़दूर देखें',
      howItWorks: 'शेतकरी मित्र कैसे काम करता है?',
      step1Title: '१. मज़दूर खोजें और जांचें',
      step1Desc: 'गाँव, जिला, कौशल और मज़दूरी के अनुसार सही मज़दूर चुनें और कैलेंडर देखें।',
      step2Title: '२. तारीख और खर्च तय करें',
      step2Desc: 'काम की तारीखें चुनें, मज़दूरी व वाहन खर्च का पूरा हिसाब देखें और अनुरोध भेजें।',
      step3Title: '३. काम पूरा और आसान भुगतान',
      step3Desc: 'मज़दूर के स्वीकार करते ही तारीखें पक्की हो जाती हैं। काम के बाद नकद या UPI से भुगतान करें।',
      weatherTitle: 'किसान मौसम जानकारी',
      weatherSubtitle: 'खेती के काम की योजना के लिए आज और आने वाले दिनों का मौसम',
      humidity: 'नमी',
      wind: 'हवा',
      rainChance: 'बारिश की संभावना',
      emergencyTitle: 'आपातकालीन सहायता और किसान कॉल सेंटर',
      emergencySub: 'किसी भी समस्या या मदद के लिए 24 घंटे उपलब्ध हेल्पलाइन',
      demoBanner: 'नोट: परीक्षण और अभ्यास के लिए डेमो किसान और मज़दूर डेटा (Demo Data) शामिल किया गया है।',
    },
    auth: {
      loginTitle: 'शेतकरी मित्र में लॉगिन करें',
      loginSubtitle: 'अपना मोबाइल नंबर या ईमेल और पासवर्ड दर्ज करें',
      mobileOrEmail: 'मोबाइल नंबर या ईमेल',
      password: 'पासवर्ड',
      loginBtn: 'लॉगिन करें',
      noAccount: 'क्या आपका खाता नहीं है?',
      registerFarmerBtn: 'किसान पंजीकरण',
      registerWorkerBtn: 'मज़दूर पंजीकरण',
      demoAccountsTitle: 'परीक्षण के लिए डेमो खाते (Demo Data)',
      demoAccountsNote: 'एक क्लिक से किसान, मज़दूर या एडमिन के रूप में जांचें:',
      demoFarmer: 'डेमो किसान (रमेश पाटिल)',
      demoWorker: 'डेमो मज़दूर (बालासाहेब शिंदे)',
      demoAdmin: 'डेमो एडमिन',
      farmerRegTitle: 'नया किसान पंजीकरण',
      workerRegTitle: 'नया कृषि मज़दूर पंजीकरण',
      fullName: 'पूरा नाम',
      mobile: 'मोबाइल नंबर (10 अंक)',
      emailOptional: 'ईमेल (वैकल्पिक)',
      village: 'गाँव',
      taluka: 'तालुका / तहसील',
      district: 'जिला',
      state: 'राज्य',
      photoOptional: 'प्रोफ़ाइल फ़ोटो (वैकल्पिक)',
      currentLocation: 'वर्तमान स्थान / क्षेत्र',
      genderOptional: 'लिंग (वैकल्पिक)',
      ageOptional: 'आयु (वैकल्पिक)',
      experienceYears: 'अनुभव (वर्ष)',
      dailyWage: 'दैनिक मज़दूरी (₹ प्रति दिन)',
      hourlyWageOptional: 'प्रति घंटा दर (₹ - वैकल्पिक)',
      workingHours: 'प्रतिदिन काम के घंटे',
      availableDays: 'उपलब्ध कार्य दिवस',
      transportCharge: 'वाहन / आने-जाने का खर्च (₹)',
      maxDistance: 'अधिकतम यात्रा दूरी (किमी)',
      bioAbout: 'अपने काम के बारे में जानकारी',
      selectSkills: 'अपना कृषि कार्य कौशल चुनें (एक से अधिक चुन सकते हैं)',
      createAccountBtn: 'खाता बनाएं',
      alreadyHaveAccount: 'क्या पहले से खाता है?',
      male: 'पुरुष',
      female: 'महिला',
      otherGender: 'अन्य',
      uploadingPhoto: 'फ़ोटो अपलोड हो रही है...',
    },
    workers: {
      pageTitle: 'कृषि मज़दूर खोजें',
      pageSubtitle: 'अपने खेत के लिए सही कौशल, मज़दूरी और तारीख के अनुसार मज़दूर चुनें',
      searchLabel: 'नाम, गाँव या काम खोजें',
      searchPlaceholder: 'जैसे बारामती, गन्ना कटाई, बालासाहेब...',
      villageFilter: 'गाँव / तहसील',
      districtFilter: 'जिला',
      workTypeFilter: 'काम का प्रकार',
      allWorks: 'सभी कृषि कार्य',
      allDistricts: 'सभी जिले',
      maxWageFilter: 'अधिकतम दैनिक मज़दूरी (₹)',
      startDateFilter: 'शुरुआती तारीख',
      endDateFilter: 'अंतिम तारीख',
      minExpFilter: 'न्यूनतम अनुभव (वर्ष)',
      minRatingFilter: 'न्यूनतम रेटिंग',
      verifiedOnly: 'केवल सत्यापित (Verified) मज़दूर',
      nearbyRadius: 'नज़दीकी दूरी (किमी)',
      useMyDistrict: 'मेरा जिला चुनें',
      sortBy: 'क्रम से लगाएं',
      sortRating: 'उच्चतम रेटिंग',
      sortWageAsc: 'सबसे कम दैनिक मज़दूरी',
      sortNearest: 'सबसे नज़दीकी मज़दूर',
      sortExp: 'सबसे अधिक अनुभवी',
      sortAvailableNow: 'अभी उपलब्ध',
      listView: 'कार्ड सूची',
      mapView: 'नक्शा देखें',
      clearFilters: 'फ़िल्टर हटाएं',
      emptyTitle: 'कोई मज़दूर नहीं मिला',
      emptyDesc: 'कृपया गाँव का नाम, काम का प्रकार या तारीख बदलकर दोबारा खोजें।',
      perDay: 'प्रति दिन',
      hoursPerDay: 'घंटे/दिन',
      kmAway: 'किमी दूर',
      yearsExp: 'वर्ष अनुभव',
      verifiedBadge: 'सत्यापित मज़दूर',
      demoTag: 'डेमो डेटा',
      viewProfile: 'प्रोफ़ाइल देखें',
      bookNow: 'अभी बुक करें',
      addFavourite: 'पसंदीदा में जोड़ें',
      removeFavourite: 'पसंदीदा से हटाएं',
      contactDetails: 'संपर्क विवरण',
      mobileHidden: 'गोपनीयता के कारण नंबर छुपा है (बुकिंग स्वीकारने पर दिखेगा)',
      whatsappBtn: 'WhatsApp पर संपर्क करें',
      emergencyContact: 'आपातकालीन संपर्क',
      reportProfile: 'फ़र्ज़ी प्रोफ़ाइल / शिकायत दर्ज करें',
      approxLocationNote: 'सुरक्षा के लिए केवल गाँव और अनुमानित क्षेत्र दिखाया गया है; घर का सटीक पता सार्वजनिक नहीं है।',
      reviewsTitle: 'किसानों की समीक्षाएं (Reviews)',
      noReviews: 'अभी कोई समीक्षा नहीं है।',
      travelCharge: 'वाहन खर्च',
      maxTravel: 'यात्रा सीमा',
    },
    calendar: {
      title: 'उपलब्धता कैलेंडर',
      available: 'उपलब्ध (Available)',
      booked: 'बुक किया गया (Booked)',
      pending: 'लंबित अनुरोध (Pending)',
      unavailable: 'अनुपलब्ध / अवकाश (Unavailable)',
      prevMonth: 'पिछला महीना',
      nextMonth: 'अगला महीना',
      workerHint: 'तारीख पर क्लिक करके अपनी व्यक्तिगत छुट्टी (अनुपलब्ध) या उपलब्धता सेट करें।',
      markUnavailable: 'अनुपलब्ध करें',
      markAvailable: 'उपलब्ध करें',
      leaveNotePlaceholder: 'कारण (वैकल्पिक)',
    },
    booking: {
      formTitle: 'मज़दूर बुकिंग फ़ॉर्म व मज़दूरी कैलकुलेटर',
      farmerName: 'किसान का नाम',
      workerName: 'मज़दूर का नाम',
      workType: 'कृषि कार्य का प्रकार',
      workLocation: 'खेत / काम का स्थान',
      workLocationPlaceholder: 'जैसे मालेगाव पूर्व खेत, प्लॉट नं. 15',
      workVillage: 'काम का गाँव',
      startDate: 'शुरुआती तारीख',
      endDate: 'अंतिम तारीख',
      numDays: 'कुल दिन',
      numWorkers: 'आवश्यक मज़दूरों की संख्या',
      workingHours: 'प्रतिदिन काम के घंटे',
      additionalCharges: 'अतिरिक्त खर्च (₹ - वैकल्पिक)',
      instructions: 'अतिरिक्त निर्देश',
      instructionsPlaceholder: 'जैसे सुबह 7 बजे खेत पर आना है...',
      paymentMethod: 'भुगतान का तरीका',
      cash: 'नकद (Cash)',
      upi: 'UPI भुगतान',
      costBreakdown: 'खर्च का पारदर्शी विवरण',
      dailyWageLabel: 'दैनिक मज़दूरी',
      labourCost: 'कुल मज़दूरी खर्च',
      transportCost: 'वाहन / यात्रा खर्च',
      totalEstimated: 'अनुमानित कुल राशि',
      checkingAvail: 'उपलब्धता जांची जा रही है...',
      datesAvailable: 'चुनी गई तारीखों पर मज़दूर उपलब्ध हैं!',
      datesConflict: 'इन तारीखों पर मज़दूर पहले से बुक या अनुपलब्ध हैं:',
      datesPendingNote: 'नोट: इन तारीखों पर एक लंबित अनुरोध है, फिर भी आप अनुरोध भेज सकते हैं।',
      confirmBookingBtn: 'बुकिंग अनुरोध भेजें',
      loginToBook: 'बुकिंग करने के लिए किसान के रूप में लॉगिन करें',
      onlyFarmersCanBook: 'केवल किसान खाता धारक ही मज़दूर बुक कर सकते हैं।',
      bookingId: 'बुकिंग आईडी',
      status: {
        pending: 'लंबित',
        accepted: 'स्वीकृत',
        rejected: 'अस्वीकृत',
        confirmed: 'पक्की हुई',
        in_progress: 'काम जारी',
        completed: 'पूर्ण हुई',
        cancelled: 'रद्द',
      },
      paymentStatus: {
        pending: 'बाकी',
        partial: 'आंशिक भुगतान',
        paid: 'भुगतान पूर्ण',
        refunded: 'वापस किया',
      },
    },
    farmerDash: {
      title: 'किसान डैशबोर्ड',
      subtitle: 'अपनी बुकिंग, पसंदीदा मज़दूर और कुल मज़दूरी खर्च यहां देखें',
      kpiActive: 'सक्रिय बुकिंग',
      kpiCompleted: 'पूर्ण कार्य',
      kpiExpenses: 'कुल मज़दूरी खर्च',
      kpiFavourites: 'पसंदीदा मज़दूर',
      tabBookings: 'मेरी बुकिंग',
      tabFavourites: 'पसंदीदा मज़दूर',
      tabExpenses: 'खर्च विवरण',
      tabProfile: 'मेरी प्रोफ़ाइल',
      cancelBooking: 'बुकिंग रद्द करें',
      rescheduleBooking: 'तारीख बदलें',
      markCompleted: 'काम पूरा करें',
      markPaid: 'भुगतान दर्ज करें',
      upiRefPlaceholder: 'UPI रेफ़रेंस नं. (वैकल्पिक)',
      submitReview: 'रेटिंग और समीक्षा दें',
      downloadReceipt: 'रसीद (PDF)',
      reportIssue: 'शिकायत दर्ज करें',
      noBookings: 'आपने अभी तक कोई बुकिंग नहीं की है।',
      findWorkerCta: 'मज़दूर खोजें',
      saveProfile: 'प्रोफ़ाइल सहेजें',
      farmSize: 'खेत का क्षेत्रफल (एकड़)',
      primaryCrops: 'मुख्य फसलें',
      showMobilePrivacy: 'मेरा मोबाइल नंबर दिखाएं',
    },
    workerDash: {
      title: 'कृषि मज़दूर डैशबोर्ड',
      subtitle: 'अपने काम के अनुरोध, कैलेंडर, मज़दूरी और कमाई यहां प्रबंधित करें',
      kpiPending: 'नए अनुरोध',
      kpiUpcoming: 'आगामी पक्के काम',
      kpiCompleted: 'पूर्ण कार्य',
      kpiEarnings: 'कुल कमाई',
      kpiRating: 'औसत रेटिंग',
      tabRequests: 'बुकिंग अनुरोध व काम',
      tabCalendar: 'उपलब्धता कैलेंडर',
      tabEarnings: 'कमाई रिपोर्ट',
      tabProfile: 'प्रोफ़ाइल व मज़दूरी',
      tabReviews: 'किसानों की समीक्षाएं',
      acceptBtn: 'स्वीकार करें और पक्का करें',
      rejectBtn: 'अस्वीकार करें',
      startWorkBtn: 'काम शुरू करें',
      completeWorkBtn: 'काम पूरा हुआ',
      totalEarned: 'कुल प्राप्त राशि',
      pendingEarnings: 'बकाया राशि',
      privacyShowMobile: 'किसानों को मेरा मोबाइल नंबर दिखाएं',
      whatsappConsent: 'WhatsApp पर संपर्क की अनुमति है',
      saveWorkerProfile: 'बदलाव सहेजें',
      noRequests: 'अभी कोई बुकिंग अनुरोध नहीं है।',
    },
    adminDash: {
      title: 'एडमिन नियंत्रण कक्ष',
      subtitle: 'किसान, मज़दूर सत्यापन, बुकिंग, शिकायतें और वेबसाइट सेटिंग्स प्रबंधित करें',
      tabOverview: 'सारांश',
      tabUsers: 'किसान व मज़दूर',
      tabBookings: 'सभी बुकिंग',
      tabSkills: 'कार्य श्रेणियां',
      tabComplaints: 'शिकायतें',
      tabSettings: 'सेटिंग्स',
      totalFarmers: 'कुल किसान',
      totalWorkers: 'कुल मज़दूर',
      verifiedWorkers: 'सत्यापित मज़दूर',
      totalBookings: 'कुल बुकिंग',
      completedBookings: 'पूर्ण बुकिंग',
      cancelledBookings: 'रद्द बुकिंग',
      openComplaints: 'लंबित शिकायतें',
      bookingVolume: 'कुल लेनदेन राशि',
      verifyWorker: 'सत्यापित करें',
      unverifyWorker: 'सत्यापन हटाएं',
      suspendUser: 'खाता निलंबित करें',
      activateUser: 'खाता सक्रिय करें',
      addSkillTitle: 'नया कृषि कार्य जोड़ें',
      saveSettings: 'सेटिंग्स सहेजें',
    },
    help: {
      title: 'किसान व मज़दूर सहायता केंद्र',
      subtitle: 'शेतकरी मित्र उपयोग मार्गदर्शिका, आपातकालीन नंबर और शिकायत निवारण',
      kisanHelpline: 'किसान कॉल सेंटर (भारत सरकार)',
      emergencyPolice: 'आपातकालीन सहायता / पुलिस / एम्बुलेंस',
      faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
      faqs: [
        {
          q: 'मज़दूर कैसे बुक करें?',
          a: '‘मज़दूर खोजें’ पेज पर जाएं, गाँव व काम चुनें, कैलेंडर में हरे (उपलब्ध) दिन देखें और ‘अभी बुक करें’ पर क्लिक करें।',
        },
        {
          q: 'मज़दूर द्वारा बुकिंग स्वीकार करने पर क्या होता है?',
          a: 'वे तारीखें लाल रंग में ‘बुक किया गया’ दिखती हैं ताकि कोई अन्य किसान उन्हीं तारीखों में डबल बुकिंग न कर सके।',
        },
        {
          q: 'भुगतान कैसे करना है?',
          a: 'काम पूरा होने पर आप नकद (Cash) या UPI से भुगतान कर सकते हैं और डैशबोर्ड में स्थिति अपडेट कर सकते हैं।',
        },
      ],
      submitComplaintTitle: 'सहायता या शिकायत दर्ज करें',
      category: 'शिकायत श्रेणी',
      subject: 'विषय',
      description: 'विवरण',
      submitBtn: 'शिकायत भेजें',
      myComplaintsTitle: 'मेरी शिकायतें',
    },
    common: {
      loading: 'लोड हो रहा है...',
      save: 'सहेजें',
      cancel: 'रद्द करें',
      confirm: 'पुष्टि करें',
      close: 'बंद करें',
      days: 'दिन',
      hours: 'घंटे',
      rupees: '₹',
      demoDataBadge: 'डेमो डेटा',
      errorOccurred: 'कुछ गलत हुआ। कृपया पुनः प्रयास करें।',
      savedSuccess: 'सफलतापूर्वक सहेजा गया!',
    },
  },
  en: {
    brandName: 'Shetkari Mitra',
    tagline: 'Right Worker, Right Work, Simple Booking!',
    nav: {
      home: 'Home',
      findWorkers: 'Find Workers',
      farmerDashboard: 'Farmer Dashboard',
      workerDashboard: 'Worker Dashboard',
      adminDashboard: 'Admin Panel',
      help: 'Help Centre',
      login: 'Login',
      register: 'Register',
      logout: 'Logout',
      notifications: 'Notifications',
      markAllRead: 'Mark all read',
      noNotifications: 'No new notifications.',
    },
    home: {
      heroTitle: 'Trusted Agricultural Workers, Just One Tap Away!',
      heroSubtitle: 'Find skilled farm workers near your village, check daily wages and live date availability, and book with clear pricing.',
      searchPlaceholder: 'Search village, district, or worker name...',
      selectWork: 'Select Work Type',
      selectDate: 'Work Date',
      searchButton: 'Search Workers',
      iamFarmer: 'I am a Farmer',
      iamFarmerSub: 'I want to find and book agricultural workers for my farm',
      iamWorker: 'I am a Worker',
      iamWorkerSub: 'I want to create my profile and accept farm work bookings',
      featuredWorkers: 'Available Agricultural Workers Nearby',
      viewAllWorkers: 'View All Workers',
      howItWorks: 'How Shetkari Mitra Works',
      step1Title: '1. Search & Check Availability',
      step1Desc: 'Filter workers by village, district, work skills, daily wage, and live calendar dates.',
      step2Title: '2. View Exact Cost & Book',
      step2Desc: 'See transparent daily wage + transport breakdown before sending a booking request.',
      step3Title: '3. Confirmed Dates & Easy Pay',
      step3Desc: 'Once accepted, dates lock automatically to avoid double booking. Pay via Cash or UPI.',
      weatherTitle: 'Farmer Weather Forecast',
      weatherSubtitle: 'Live weather and 4-day outlook to plan spraying, harvesting, and irrigation',
      humidity: 'Humidity',
      wind: 'Wind',
      rainChance: 'Rain Chance',
      emergencyTitle: 'Emergency Support & Kisan Call Centre',
      emergencySub: '24/7 toll-free farmer helpline and urgent assistance',
      demoBanner: 'Note: Realistic Demo Farmers & Workers (clearly tagged Demo Data) are pre-loaded for testing.',
    },
    auth: {
      loginTitle: 'Sign in to Shetkari Mitra',
      loginSubtitle: 'Enter your registered mobile number or email and password',
      mobileOrEmail: 'Mobile Number or Email',
      password: 'Password',
      loginBtn: 'Sign In',
      noAccount: 'New to Shetkari Mitra?',
      registerFarmerBtn: 'Register as Farmer',
      registerWorkerBtn: 'Register as Worker',
      demoAccountsTitle: 'Demo Accounts for Testing',
      demoAccountsNote: 'Sign in with one click to test Farmer, Worker, or Admin workflows:',
      demoFarmer: 'Demo Farmer (Ramesh Patil)',
      demoWorker: 'Demo Worker (Balasaheb Shinde)',
      demoAdmin: 'Demo Admin',
      farmerRegTitle: 'Farmer Registration',
      workerRegTitle: 'Agricultural Worker Registration',
      fullName: 'Full Name',
      mobile: 'Mobile Number (10 digits)',
      emailOptional: 'Email (Optional)',
      village: 'Village',
      taluka: 'Taluka / Tehsil',
      district: 'District',
      state: 'State',
      photoOptional: 'Profile Photo (Optional)',
      currentLocation: 'Current Location / Area',
      genderOptional: 'Gender (Optional)',
      ageOptional: 'Age (Optional)',
      experienceYears: 'Experience (Years)',
      dailyWage: 'Daily Wage (₹ per day)',
      hourlyWageOptional: 'Hourly Wage (₹ - Optional)',
      workingHours: 'Working Hours Per Day',
      availableDays: 'Available Working Days',
      transportCharge: 'Transportation / Vehicle Charge (₹)',
      maxDistance: 'Max Travel Distance (km)',
      bioAbout: 'Description / About Your Work',
      selectSkills: 'Select Your Agricultural Skills (choose multiple)',
      createAccountBtn: 'Create Account',
      alreadyHaveAccount: 'Already have an account?',
      male: 'Male',
      female: 'Female',
      otherGender: 'Other',
      uploadingPhoto: 'Uploading photo...',
    },
    workers: {
      pageTitle: 'Find Agricultural Workers',
      pageSubtitle: 'Filter workers by village, skills, daily wage, ratings, and available dates',
      searchLabel: 'Name, Village, or Skill',
      searchPlaceholder: 'e.g. Baramati, Sugarcane, Balasaheb...',
      villageFilter: 'Village / Taluka',
      districtFilter: 'District',
      workTypeFilter: 'Type of Work',
      allWorks: 'All Work Types',
      allDistricts: 'All Districts',
      maxWageFilter: 'Max Daily Wage (₹)',
      startDateFilter: 'Start Date',
      endDateFilter: 'End Date',
      minExpFilter: 'Min Experience (Years)',
      minRatingFilter: 'Min Rating',
      verifiedOnly: 'Verified Workers Only',
      nearbyRadius: 'Nearby Radius (km)',
      useMyDistrict: 'Use My Location',
      sortBy: 'Sort By',
      sortRating: 'Highest Rated',
      sortWageAsc: 'Lowest Daily Wage',
      sortNearest: 'Nearest Workers',
      sortExp: 'Most Experienced',
      sortAvailableNow: 'Available Now',
      listView: 'Card Grid',
      mapView: 'Map View',
      clearFilters: 'Clear Filters',
      emptyTitle: 'No workers found',
      emptyDesc: 'Try adjusting your village, work category, wage limit, or date filters.',
      perDay: 'per day',
      hoursPerDay: 'hrs/day',
      kmAway: 'km away',
      yearsExp: 'yrs exp',
      verifiedBadge: 'Verified Worker',
      demoTag: 'Demo Data',
      viewProfile: 'View Profile',
      bookNow: 'Book Now',
      addFavourite: 'Save to Favourites',
      removeFavourite: 'Remove Favourite',
      contactDetails: 'Contact Details',
      mobileHidden: 'Mobile number hidden by privacy settings (visible after booking confirmation)',
      whatsappBtn: 'Contact on WhatsApp',
      emergencyContact: 'Emergency Contact',
      reportProfile: 'Report Fake Profile / Issue',
      approxLocationNote: 'For privacy, only the village and approximate area are displayed; exact home addresses are never exposed.',
      reviewsTitle: 'Farmer Reviews',
      noReviews: 'No reviews yet.',
      travelCharge: 'Transport Charge',
      maxTravel: 'Max Travel',
    },
    calendar: {
      title: 'Availability Calendar',
      available: 'Available',
      booked: 'Booked',
      pending: 'Pending Request',
      unavailable: 'Unavailable',
      prevMonth: 'Prev Month',
      nextMonth: 'Next Month',
      workerHint: 'Click dates to mark personal unavailable days or make them available again.',
      markUnavailable: 'Mark Unavailable',
      markAvailable: 'Mark Available',
      leaveNotePlaceholder: 'Reason / Note (optional)',
    },
    booking: {
      formTitle: 'Book Worker & Cost Calculator',
      farmerName: 'Farmer Name',
      workerName: 'Worker Name',
      workType: 'Type of Agricultural Work',
      workLocation: 'Farm / Work Location',
      workLocationPlaceholder: 'e.g. Malegaon East Farm, Plot 12',
      workVillage: 'Work Village',
      startDate: 'Starting Date',
      endDate: 'Ending Date',
      numDays: 'Number of Days',
      numWorkers: 'Workers Required',
      workingHours: 'Working Hours / Day',
      additionalCharges: 'Additional Charges (₹ - Optional)',
      instructions: 'Additional Instructions',
      instructionsPlaceholder: 'e.g. Please arrive by 7:00 AM...',
      paymentMethod: 'Payment Option',
      cash: 'Cash',
      upi: 'UPI Payment',
      costBreakdown: 'Transparent Cost Breakdown',
      dailyWageLabel: 'Daily Wage',
      labourCost: 'Total Labour Cost',
      transportCost: 'Transportation Charges',
      totalEstimated: 'Total Estimated Amount',
      checkingAvail: 'Checking availability...',
      datesAvailable: 'Worker is available for the selected dates!',
      datesConflict: 'Worker is already booked or unavailable on:',
      datesPendingNote: 'Note: There is a pending request on these dates, but you can still send a request.',
      confirmBookingBtn: 'Confirm Booking Request',
      loginToBook: 'Sign in as a Farmer to Book',
      onlyFarmersCanBook: 'Only Farmer accounts can submit worker bookings.',
      bookingId: 'Booking ID',
      status: {
        pending: 'Pending',
        accepted: 'Accepted',
        rejected: 'Rejected',
        confirmed: 'Confirmed',
        in_progress: 'In Progress',
        completed: 'Completed',
        cancelled: 'Cancelled',
      },
      paymentStatus: {
        pending: 'Pending',
        partial: 'Partial',
        paid: 'Paid',
        refunded: 'Refunded',
      },
    },
    farmerDash: {
      title: 'Farmer Dashboard',
      subtitle: 'Manage your worker bookings, favourites, receipts, and total labour expenses',
      kpiActive: 'Active Bookings',
      kpiCompleted: 'Completed Jobs',
      kpiExpenses: 'Total Labour Expenses',
      kpiFavourites: 'Favourite Workers',
      tabBookings: 'My Bookings',
      tabFavourites: 'Favourite Workers',
      tabExpenses: 'Expenses & History',
      tabProfile: 'Profile & Privacy',
      cancelBooking: 'Cancel Booking',
      rescheduleBooking: 'Reschedule',
      markCompleted: 'Mark Completed',
      markPaid: 'Update Payment',
      upiRefPlaceholder: 'UPI Reference ID (optional)',
      submitReview: 'Submit Review',
      downloadReceipt: 'Receipt PDF',
      reportIssue: 'Report Issue',
      noBookings: 'You have not made any bookings yet.',
      findWorkerCta: 'Find Workers',
      saveProfile: 'Save Profile',
      farmSize: 'Farm Size (Acres)',
      primaryCrops: 'Primary Crops',
      showMobilePrivacy: 'Show my mobile number to booked workers',
    },
    workerDash: {
      title: 'Worker Dashboard',
      subtitle: 'Manage booking requests, availability calendar, daily wages, and earnings',
      kpiPending: 'Pending Requests',
      kpiUpcoming: 'Upcoming Jobs',
      kpiCompleted: 'Completed Work',
      kpiEarnings: 'Total Earnings',
      kpiRating: 'Average Rating',
      tabRequests: 'Booking Requests & Jobs',
      tabCalendar: 'Availability Calendar',
      tabEarnings: 'Earnings Report',
      tabProfile: 'Profile, Skills & Wages',
      tabReviews: 'Customer Reviews',
      acceptBtn: 'Accept & Confirm',
      rejectBtn: 'Reject',
      startWorkBtn: 'Start Work',
      completeWorkBtn: 'Mark Completed',
      totalEarned: 'Total Earned',
      pendingEarnings: 'Pending / Upcoming Amount',
      privacyShowMobile: 'Show my mobile number publicly',
      whatsappConsent: 'Allow WhatsApp contact button',
      saveWorkerProfile: 'Save Profile Changes',
      noRequests: 'No booking requests yet.',
    },
    adminDash: {
      title: 'Admin Dashboard',
      subtitle: 'Manage farmers, worker verification, bookings, complaints, categories, and settings',
      tabOverview: 'Overview & Charts',
      tabUsers: 'Users & Verification',
      tabBookings: 'All Bookings',
      tabSkills: 'Work Categories',
      tabComplaints: 'Complaints & Reports',
      tabSettings: 'Site Settings',
      totalFarmers: 'Total Farmers',
      totalWorkers: 'Total Workers',
      verifiedWorkers: 'Verified Workers',
      totalBookings: 'Total Bookings',
      completedBookings: 'Completed',
      cancelledBookings: 'Cancelled',
      openComplaints: 'Open Complaints',
      bookingVolume: 'Total Booking Volume',
      verifyWorker: 'Verify Badge',
      unverifyWorker: 'Remove Badge',
      suspendUser: 'Suspend',
      activateUser: 'Activate',
      addSkillTitle: 'Add Agricultural Work Category',
      saveSettings: 'Save Settings',
    },
    help: {
      title: 'Farmer & Worker Help Centre',
      subtitle: 'Simple guides, toll-free helplines, and complaint support',
      kisanHelpline: 'Kisan Call Centre (Toll-Free)',
      emergencyPolice: 'Emergency Police / Ambulance',
      faqTitle: 'Frequently Asked Questions',
      faqs: [
        {
          q: 'How do I book an agricultural worker?',
          a: 'Open Find Workers, filter by village and work type, check green (Available) dates on their calendar, and submit the booking form.',
        },
        {
          q: 'What happens when a worker accepts my booking?',
          a: 'Those dates turn Red (Booked) on the worker calendar so no other farmer can double-book them on those dates.',
        },
        {
          q: 'How do payments work?',
          a: 'No forced online payment! Pay via Cash or UPI directly and track the payment status in your dashboard.',
        },
      ],
      submitComplaintTitle: 'Submit a Complaint or Support Ticket',
      category: 'Category',
      subject: 'Subject',
      description: 'Description',
      submitBtn: 'Submit Ticket',
      myComplaintsTitle: 'My Submitted Tickets',
    },
    common: {
      loading: 'Loading...',
      save: 'Save',
      cancel: 'Cancel',
      confirm: 'Confirm',
      close: 'Close',
      days: 'days',
      hours: 'hrs',
      rupees: '₹',
      demoDataBadge: 'Demo Data',
      errorOccurred: 'Something went wrong. Please try again.',
      savedSuccess: 'Saved successfully!',
    },
  },
};
