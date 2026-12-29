import type { CategoryId, Language, WalletType } from './types';

export interface Translations {
  appName: string;
  appTagline: string;
  currency: string;
  nav: {
    dashboard: string;
    debts: string;
    transactions: string;
    wallets: string;
    analytics: string;
    settings: string;
  };
  common: {
    add: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    close: string;
    confirm: string;
    search: string;
    all: string;
    date: string;
    dueDate: string;
    amount: string;
    note: string;
    notes: string;
    optional: string;
    wallet: string;
    noWallet: string;
    receipt: string;
    attachReceipt: string;
    viewReceipt: string;
    removeReceipt: string;
    noData: string;
    today: string;
    thisMonth: string;
    reset: string;
    copy: string;
    copied: string;
    clearFilters: string;
    back: string;
    remaining: string;
    paid: string;
    total: string;
    egp: string;
    offlineBadge: string;
    quickAdd: string;
    showBalances: string;
    hideBalances: string;
    lockNow: string;
    requiredField: string;
    invalidAmount: string;
    actions: string;
  };
  dashboard: {
    greeting: string;
    netWorth: string;
    netWorthHint: string;
    availableCash: string;
    owedToMe: string;
    iOwe: string;
    walletsTitle: string;
    manageWallets: string;
    alertsTitle: string;
    overdueCount: string;
    upcomingCount: string;
    noAlerts: string;
    monthlyOverview: string;
    incomeLabel: string;
    expenseLabel: string;
    monthlyNet: string;
    recentActivity: string;
    viewAll: string;
    quickLent: string;
    quickBorrowed: string;
    quickExpense: string;
    quickIncome: string;
    emptyWelcomeTitle: string;
    emptyWelcomeBody: string;
  };
  debts: {
    title: string;
    subtitle: string;
    tabEntries: string;
    tabPeople: string;
    lent: string;
    borrowed: string;
    lentDesc: string;
    borrowedDesc: string;
    addDebt: string;
    editDebt: string;
    personName: string;
    personNamePlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    affectWallet: string;
    affectWalletHint: string;
    statusAll: string;
    statusLent: string;
    statusBorrowed: string;
    statusOverdue: string;
    statusUpcoming: string;
    statusSettled: string;
    statusActive: string;
    badgeOverdue: string;
    badgeUpcoming: string;
    badgeSettled: string;
    badgeActive: string;
    daysOverdue: string;
    daysLeft: string;
    dueToday: string;
    recordPayment: string;
    paymentAmount: string;
    payFull: string;
    paymentHistory: string;
    noPayments: string;
    markSettled: string;
    reopenDebt: string;
    whatsappReminder: string;
    whatsappTitle: string;
    whatsappSubtitle: string;
    openWhatsApp: string;
    copyMessage: string;
    personStatement: string;
    netOwesMe: string;
    netIOwe: string;
    netEven: string;
    editPerson: string;
    personNote: string;
    searchPlaceholder: string;
    noDebts: string;
    noPeople: string;
    deleteDebtConfirm: string;
    deletePaymentConfirm: string;
    deletePersonConfirm: string;
    totalLentOpen: string;
    totalBorrowedOpen: string;
  };
  transactions: {
    title: string;
    subtitle: string;
    addTx: string;
    editTx: string;
    income: string;
    expense: string;
    transfer: string;
    category: string;
    fromWallet: string;
    toWallet: string;
    sameWalletError: string;
    searchPlaceholder: string;
    noTx: string;
    deleteTxConfirm: string;
    totalIncome: string;
    totalExpense: string;
    netFlow: string;
    allMonths: string;
    allWallets: string;
  };
  wallets: {
    title: string;
    subtitle: string;
    totalBalance: string;
    addWallet: string;
    editWallet: string;
    walletName: string;
    walletNamePlaceholder: string;
    walletType: string;
    balance: string;
    color: string;
    transferBtn: string;
    transferTitle: string;
    deleteWalletConfirm: string;
    cannotDeleteLast: string;
    noWallets: string;
  };
  analytics: {
    title: string;
    subtitle: string;
    monthlyComparison: string;
    expenseBreakdown: string;
    debtBreakdown: string;
    topCategory: string;
    savingRate: string;
    last6Months: string;
    noExpenseData: string;
    noDebtData: string;
    incomeTotal: string;
    expenseTotal: string;
    lentOpen: string;
    borrowedOpen: string;
    avgMonthlyExpense: string;
  };
  settings: {
    title: string;
    subtitle: string;
    appearanceSection: string;
    language: string;
    languageDesc: string;
    theme: string;
    themeDesc: string;
    light: string;
    dark: string;
    pwaSection: string;
    pwaTitle: string;
    pwaDesc: string;
    installBtn: string;
    installedBadge: string;
    iosHintTitle: string;
    iosHintSteps: string;
    securitySection: string;
    pinTitle: string;
    pinDesc: string;
    enablePin: string;
    changePin: string;
    disablePin: string;
    enterNewPin: string;
    confirmNewPin: string;
    enterCurrentPin: string;
    pinMismatch: string;
    pinWrong: string;
    pinEnabledMsg: string;
    pinDisabledMsg: string;
    pinNote: string;
    backupSection: string;
    localStorageTitle: string;
    localStorageDesc: string;
    lastBackup: string;
    neverBackedUp: string;
    exportJson: string;
    importJson: string;
    exportDebtsCsv: string;
    exportTxCsv: string;
    backupSuccess: string;
    restoreSuccess: string;
    restoreError: string;
    restoreConfirm: string;
    cloudSection: string;
    cloudTitle: string;
    cloudBadge: string;
    cloudLockedBadge: string;
    cloudDesc: string;
    cloudFeature1: string;
    cloudFeature2: string;
    cloudFeature3: string;
    cloudFeature4: string;
    cloudBtn: string;
    cloudModalTitle: string;
    cloudModalBody: string;
    cloudModalNote: string;
    dangerSection: string;
    resetAll: string;
    resetAllDesc: string;
    resetConfirm: string;
    resetSuccess: string;
  };
  lock: {
    title: string;
    subtitle: string;
    wrongPin: string;
    forgotHint: string;
  };
  toasts: {
    saved: string;
    deleted: string;
    paymentAdded: string;
    transferDone: string;
    csvExported: string;
    receiptTooLarge: string;
  };
}

export const TRANSLATIONS: Record<Language, Translations> = {
  ar: {
    appName: 'محفظتي',
    appTagline: 'متابعة الفلوس والديون والملاحظات',
    currency: 'ج.م',
    nav: {
      dashboard: 'الرئيسية',
      debts: 'الديون والسُلَف',
      transactions: 'الدخل والمصاريف',
      wallets: 'المحافظ',
      analytics: 'الإحصائيات',
      settings: 'الإعدادات',
    },
    common: {
      add: 'إضافة',
      save: 'حفظ',
      cancel: 'إلغاء',
      delete: 'حذف',
      edit: 'تعديل',
      close: 'إغلاق',
      confirm: 'تأكيد',
      search: 'بحث...',
      all: 'الكل',
      date: 'التاريخ',
      dueDate: 'ميعاد السداد',
      amount: 'المبلغ (ج.م)',
      note: 'ملاحظة',
      notes: 'ملاحظات',
      optional: 'اختياري',
      wallet: 'المحفظة',
      noWallet: 'بدون تحديث المحفظة',
      receipt: 'إيصال / صورة',
      attachReceipt: 'إرفاق صورة إيصال',
      viewReceipt: 'عرض الإيصال',
      removeReceipt: 'إزالة الصورة',
      noData: 'لا توجد بيانات بعد',
      today: 'اليوم',
      thisMonth: 'هذا الشهر',
      reset: 'إعادة ضبط',
      copy: 'نسخ',
      copied: 'تم النسخ',
      clearFilters: 'مسح الفلاتر',
      back: 'رجوع',
      remaining: 'المتبقي',
      paid: 'المسدد',
      total: 'الإجمالي',
      egp: 'ج.م',
      offlineBadge: 'محلي • بدون إنترنت',
      quickAdd: 'إضافة سريعة',
      showBalances: 'إظهار الأرقام',
      hideBalances: 'إخفاء الأرقام',
      lockNow: 'قفل الآن',
      requiredField: 'من فضلك املأ الحقل المطلوب',
      invalidAmount: 'أدخل مبلغاً صحيحاً أكبر من صفر',
      actions: 'إجراءات',
    },
    dashboard: {
      greeting: 'ملخص فلوسك اليوم',
      netWorth: 'الصافي الحقيقي',
      netWorthHint: '(معايا + ليا عند الناس) − عليّا للناس',
      availableCash: 'معايا دلوقتي',
      owedToMe: 'ليا عند الناس',
      iOwe: 'عليّا للناس',
      walletsTitle: 'المحافظ وأماكن الفلوس',
      manageWallets: 'إدارة المحافظ',
      alertsTitle: 'مواعيد السداد والتنبيهات',
      overdueCount: 'متأخر',
      upcomingCount: 'قريب (7 أيام)',
      noAlerts: 'ممتاز! مفيش ديون متأخرة أو قريبة الميعاد.',
      monthlyOverview: 'حركة الشهر الحالي',
      incomeLabel: 'الدخل',
      expenseLabel: 'المصاريف',
      monthlyNet: 'الصافي',
      recentActivity: 'آخر التحركات',
      viewAll: 'عرض الكل',
      quickLent: 'سلّفت',
      quickBorrowed: 'استلفت',
      quickExpense: 'مصروف',
      quickIncome: 'دخل',
      emptyWelcomeTitle: 'ابدأ بتسجيل أول مبلغ أو سُلفة',
      emptyWelcomeBody: 'عدّل رصيد محافظك أو اضغط زرار (+) لتسجيل سلفة أو دين أو مصروف في ثواني. كل بياناتك محفوظة محلياً على جهازك فقط.',
    },
    debts: {
      title: 'دفتر الديون والسُلَف',
      subtitle: 'تابع مين سلّفته ومديون بكام ولمين مع سجل السداد الجزئي والملاحظات',
      tabEntries: 'كل العمليات',
      tabPeople: 'كشف حساب الأشخاص',
      lent: 'سلّفت (ليا)',
      borrowed: 'استلفت (عليّا)',
      lentDesc: 'فلوس خرجت مني ولِيا عند الشخص',
      borrowedDesc: 'فلوس أخدتها وعليّا ردها للشخص',
      addDebt: 'إضافة سُلفة / دين',
      editDebt: 'تعديل المعاملة',
      personName: 'اسم الشخص',
      personNamePlaceholder: 'مثال: أحمد محمد',
      phone: 'رقم الموبايل / واتساب',
      phonePlaceholder: 'مثال: 01012345678',
      affectWallet: 'تحديث رصيد المحفظة تلقائياً',
      affectWalletHint: 'عند اختيار محفظة سيتم خصم أو إضافة المبلغ منها تلقائياً',
      statusAll: 'الكل',
      statusLent: 'ليا',
      statusBorrowed: 'عليّا',
      statusOverdue: 'متأخر',
      statusUpcoming: 'قريب',
      statusSettled: 'تم السداد',
      statusActive: 'نشط',
      badgeOverdue: 'متأخر',
      badgeUpcoming: 'قريب الميعاد',
      badgeSettled: 'خالص',
      badgeActive: 'قائم',
      daysOverdue: 'متأخر {n} يوم',
      daysLeft: 'باقي {n} يوم',
      dueToday: 'ميعاده اليوم',
      recordPayment: 'تسجيل دفعة / سداد',
      paymentAmount: 'مبلغ الدفعة (ج.م)',
      payFull: 'سداد المتبقي كله',
      paymentHistory: 'سجل الدفعات',
      noPayments: 'لم يتم تسجيل أي دفعات جزئية بعد',
      markSettled: 'تحديد كمُسدد',
      reopenDebt: 'إعادة فتح الدين',
      whatsappReminder: 'تذكير واتساب',
      whatsappTitle: 'رسالة تذكير عبر واتساب',
      whatsappSubtitle: 'عدّل الرسالة أو انسخها أو افتح واتساب مباشرة',
      openWhatsApp: 'فتح واتساب',
      copyMessage: 'نسخ الرسالة',
      personStatement: 'كشف حساب',
      netOwesMe: 'ليه عنده',
      netIOwe: 'عليّا له',
      netEven: 'الحساب خالص',
      editPerson: 'تعديل بيانات الشخص',
      personNote: 'ملاحظات خاصة عن الشخص',
      searchPlaceholder: 'ابحث باسم الشخص أو كلمة في الملاحظات...',
      noDebts: 'لا توجد ديون أو سُلَف مطابقة للبحث.',
      noPeople: 'لسه ماضفتش أشخاص. لما تضيف أي سلفة أو دين هيظهر هنا كشف حسابه.',
      deleteDebtConfirm: 'هل تريد حذف هذه المعاملة وسجل دفعاتها نهائياً؟',
      deletePaymentConfirm: 'هل تريد حذف هذه الدفعة؟',
      deletePersonConfirm: 'حذف هذا الشخص سيحذف جميع معاملاته المرتبطة. متأكد؟',
      totalLentOpen: 'إجمالي اللي ليا (مفتوح)',
      totalBorrowedOpen: 'إجمالي اللي عليّا (مفتوح)',
    },
    transactions: {
      title: 'الدخل والمصاريف',
      subtitle: 'سجّل مصاريفك ودخلك اليومي والتحويلات عشان رصيدك يتحدث تلقائياً',
      addTx: 'إضافة معاملة',
      editTx: 'تعديل معاملة',
      income: 'دخل',
      expense: 'مصروف',
      transfer: 'تحويل',
      category: 'التصنيف',
      fromWallet: 'من محفظة',
      toWallet: 'إلى محفظة',
      sameWalletError: 'اختر محفظتين مختلفتين للتحويل',
      searchPlaceholder: 'ابحث في الملاحظات أو التصنيف...',
      noTx: 'لا توجد معاملات مطابقة.',
      deleteTxConfirm: 'هل تريد حذف هذه المعاملة؟',
      totalIncome: 'إجمالي الدخل',
      totalExpense: 'إجمالي المصاريف',
      netFlow: 'صافي الحركة',
      allMonths: 'كل الشهور',
      allWallets: 'كل المحافظ',
    },
    wallets: {
      title: 'المحافظ وأماكن الفلوس',
      subtitle: 'قسّم فلوسك بين كاش وبنك وفودافون كاش / إنستاباي وتابع الإجمالي',
      totalBalance: 'إجمالي السيولة المتاحة',
      addWallet: 'إضافة محفظة',
      editWallet: 'تعديل المحفظة',
      walletName: 'اسم المحفظة',
      walletNamePlaceholder: 'مثال: كاش البيت، بنك مصر، فودافون كاش',
      walletType: 'النوع',
      balance: 'الرصيد الحالي (ج.م)',
      color: 'اللون',
      transferBtn: 'تحويل بين المحافظ',
      transferTitle: 'تحويل رصيد بين محافظك',
      deleteWalletConfirm: 'هل تريد حذف هذه المحفظة؟ ستبقى المعاملات السابقة محفوظة.',
      cannotDeleteLast: 'لا يمكن حذف آخر محفظة متبقية.',
      noWallets: 'لا توجد محافظ بعد.',
    },
    analytics: {
      title: 'الإحصائيات والتقارير',
      subtitle: 'نظرة واضحة على مصاريفك ودخلك وتوزيع ديونك',
      monthlyComparison: 'الدخل مقابل المصاريف (آخر 6 شهور)',
      expenseBreakdown: 'توزيع المصاريف حسب التصنيف',
      debtBreakdown: 'مقارنة اللي ليا واللي عليّا',
      topCategory: 'أكتر بند بتصرف عليه',
      savingRate: 'معدل الادخار (الشهر)',
      last6Months: 'آخر 6 شهور',
      noExpenseData: 'لا توجد مصاريف كافية لعرض الرسم البياني بعد.',
      noDebtData: 'لا توجد ديون مفتوحة حالياً.',
      incomeTotal: 'إجمالي الدخل',
      expenseTotal: 'إجمالي المصاريف',
      lentOpen: 'ليا عند الناس',
      borrowedOpen: 'عليّا للناس',
      avgMonthlyExpense: 'متوسط المصروف الشهري',
    },
    settings: {
      title: 'الإعدادات والخصوصية',
      subtitle: 'تحكم في اللغة والمظهر والقفل والنسخ الاحتياطي',
      appearanceSection: 'اللغة والمظهر',
      language: 'اللغة',
      languageDesc: 'العربية أساسية مع الإنجليزية كلغة ثانوية',
      theme: 'المظهر',
      themeDesc: 'اختر الوضع النهاري أو الليلي',
      light: 'نهاري',
      dark: 'ليلي',
      pwaSection: 'تثبيت التطبيق على الجهاز',
      pwaTitle: 'تثبيت «محفظتي» كتطبيق (PWA)',
      pwaDesc: 'ينزل على شاشة الموبايل أو الكمبيوتر من المتصفح ويشتغل حتى من غير إنترنت.',
      installBtn: 'تثبيت التطبيق الآن',
      installedBadge: 'مثبّت بالفعل',
      iosHintTitle: 'طريقة التثبيت على آيفون / آيباد أو المتصفح',
      iosHintSteps: 'على iPhone/iPad (Safari): اضغط زرار المشاركة (Share) ثم "إضافة إلى الشاشة الرئيسية". على الكمبيوتر (Chrome/Edge): اضغط أيقونة التثبيت في شريط العنوان.',
      securitySection: 'الأمان والخصوصية',
      pinTitle: 'قفل برقم سري (PIN)',
      pinDesc: 'حماية محلية برقم مكون من 4 أرقام لإخفاء أرقامك لو حد مسك جهازك',
      enablePin: 'تفعيل القفل',
      changePin: 'تغيير الرقم',
      disablePin: 'إلغاء القفل',
      enterNewPin: 'أدخل الرقم السري الجديد (4 أرقام)',
      confirmNewPin: 'أكد الرقم السري',
      enterCurrentPin: 'أدخل الرقم السري الحالي',
      pinMismatch: 'الرقمان غير متطابقين',
      pinWrong: 'الرقم السري الحالي غير صحيح',
      pinEnabledMsg: 'تم تفعيل القفل بنجاح',
      pinDisabledMsg: 'تم إلغاء القفل',
      pinNote: 'ملاحظة: يتم حفظ بصمة الرقم السري محلياً على هذا الجهاز فقط.',
      backupSection: 'البيانات والنسخ الاحتياطي (محلي)',
      localStorageTitle: 'حفظ محلي على الجهاز 100%',
      localStorageDesc: 'جميع بياناتك وصور الإيصالات محفوظة داخل المتصفح على جهازك فقط — لا يتم إرسال أي شيء لأي سيرفر.',
      lastBackup: 'آخر نسخة احتياطية:',
      neverBackedUp: 'لم يتم عمل نسخة احتياطية بعد',
      exportJson: 'تصدير نسخة احتياطية (JSON)',
      importJson: 'استيراد نسخة احتياطية',
      exportDebtsCsv: 'تصدير الديون (Excel / CSV)',
      exportTxCsv: 'تصدير المصاريف (Excel / CSV)',
      backupSuccess: 'تم تحميل النسخة الاحتياطية بنجاح',
      restoreSuccess: 'تم استعادة البيانات بنجاح',
      restoreError: 'الملف غير صالح أو تالف',
      restoreConfirm: 'استيراد النسخة سيستبدل جميع البيانات الحالية على هذا الجهاز. هل تريد المتابعة؟',
      cloudSection: 'الحفظ على السحابة',
      cloudTitle: 'الحفظ على السحابة (المزامنة التلقائية)',
      cloudBadge: 'اشتراك مميز (Pro)',
      cloudLockedBadge: 'مغلق حالياً',
      cloudDesc: 'ميزة اختيارية لمزامنة بياناتك تلقائياً بين الموبايل والكمبيوتر مع نسخ احتياطي مشفّر. الخيار ده مقفول حالياً والتطبيق شغال محلي بالكامل.',
      cloudFeature1: 'مزامنة فورية بين الموبايل والكمبيوتر',
      cloudFeature2: 'نسخ احتياطي يومي تلقائي ومشفّر',
      cloudFeature3: 'استعادة فورية لو غيّرت أو فرمت الجهاز',
      cloudFeature4: 'حفظ صور الإيصالات بدون استهلاك مساحة الجهاز',
      cloudBtn: 'معرفة المزيد (مقفل حالياً)',
      cloudModalTitle: 'الحفظ على السحابة — اشتراك مميز',
      cloudModalBody: 'هذه الميزة مخطط لها كباقة اشتراك مميز (Pro) وستكون متاحة قريباً. حالياً الخيار مغلق ولا يوجد أي دفع أو إرسال للبيانات.',
      cloudModalNote: 'في الوقت الحالي تقدر تنقل بياناتك بسهولة ومجاناً بين الموبايل والكمبيوتر باستخدام زرار «تصدير / استيراد نسخة احتياطية».',
      dangerSection: 'منطقة خطرة',
      resetAll: 'مسح جميع البيانات',
      resetAllDesc: 'يحذف كل المحافظ والديون والمعاملات وصور الإيصالات من هذا الجهاز نهائياً.',
      resetConfirm: 'متأكد إنك عايز تمسح جميع البيانات؟ يُنصح بتصدير نسخة احتياطية أولاً.',
      resetSuccess: 'تم مسح جميع البيانات',
    },
    lock: {
      title: 'محفظتي مقفولة',
      subtitle: 'أدخل الرقم السري المكون من 4 أرقام للمتابعة',
      wrongPin: 'رقم سري خاطئ، حاول مرة أخرى',
      forgotHint: 'هذا قفل خصوصية محلي على جهازك فقط.',
    },
    toasts: {
      saved: 'تم الحفظ بنجاح',
      deleted: 'تم الحذف',
      paymentAdded: 'تم تسجيل الدفعة وتحديث الرصيد',
      transferDone: 'تم التحويل بين المحافظ',
      csvExported: 'تم تصدير ملف CSV بنجاح',
      receiptTooLarge: 'حجم الصورة كبير أو غير مدعوم',
    },
  },
  en: {
    appName: 'Mahfazti',
    appTagline: 'Personal money, debts & notes tracker',
    currency: 'EGP',
    nav: {
      dashboard: 'Overview',
      debts: 'Debts & Loans',
      transactions: 'Income & Expenses',
      wallets: 'Wallets',
      analytics: 'Analytics',
      settings: 'Settings',
    },
    common: {
      add: 'Add',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      close: 'Close',
      confirm: 'Confirm',
      search: 'Search...',
      all: 'All',
      date: 'Date',
      dueDate: 'Due Date',
      amount: 'Amount (EGP)',
      note: 'Note',
      notes: 'Notes',
      optional: 'Optional',
      wallet: 'Wallet',
      noWallet: 'Do not update wallet',
      receipt: 'Receipt / Image',
      attachReceipt: 'Attach receipt image',
      viewReceipt: 'View receipt',
      removeReceipt: 'Remove image',
      noData: 'No data yet',
      today: 'Today',
      thisMonth: 'This Month',
      reset: 'Reset',
      copy: 'Copy',
      copied: 'Copied',
      clearFilters: 'Clear filters',
      back: 'Back',
      remaining: 'Remaining',
      paid: 'Paid',
      total: 'Total',
      egp: 'EGP',
      offlineBadge: 'Local • Offline',
      quickAdd: 'Quick Add',
      showBalances: 'Show balances',
      hideBalances: 'Hide balances',
      lockNow: 'Lock Now',
      requiredField: 'Please fill in the required field',
      invalidAmount: 'Enter a valid amount greater than 0',
      actions: 'Actions',
    },
    dashboard: {
      greeting: 'Your money at a glance',
      netWorth: 'Net Worth',
      netWorthHint: '(Cash + Owed to me) − I owe',
      availableCash: 'Available Now',
      owedToMe: 'Owed to Me',
      iOwe: 'I Owe',
      walletsTitle: 'Wallets & Accounts',
      manageWallets: 'Manage wallets',
      alertsTitle: 'Due Dates & Alerts',
      overdueCount: 'Overdue',
      upcomingCount: 'Due soon (7d)',
      noAlerts: 'All clear! No overdue or upcoming debts.',
      monthlyOverview: 'This Month Cashflow',
      incomeLabel: 'Income',
      expenseLabel: 'Expenses',
      monthlyNet: 'Net',
      recentActivity: 'Recent Activity',
      viewAll: 'View all',
      quickLent: 'Lent',
      quickBorrowed: 'Borrowed',
      quickExpense: 'Expense',
      quickIncome: 'Income',
      emptyWelcomeTitle: 'Start tracking your first balance or loan',
      emptyWelcomeBody: 'Update your wallets or tap (+) to log a loan, debt, or expense in seconds. All data stays strictly local on your device.',
    },
    debts: {
      title: 'Debts & Lending Ledger',
      subtitle: 'Track who owes you, who you owe, partial repayments, and notes',
      tabEntries: 'All Entries',
      tabPeople: 'People Statements',
      lent: 'Lent (Owed to me)',
      borrowed: 'Borrowed (I owe)',
      lentDesc: 'Money I gave someone to be returned',
      borrowedDesc: 'Money I took from someone to pay back',
      addDebt: 'Add Loan / Debt',
      editDebt: 'Edit Entry',
      personName: 'Person Name',
      personNamePlaceholder: 'e.g. Ahmed Mohamed',
      phone: 'Phone / WhatsApp',
      phonePlaceholder: 'e.g. 01012345678',
      affectWallet: 'Auto-update wallet balance',
      affectWalletHint: 'When a wallet is chosen, its balance adjusts automatically',
      statusAll: 'All',
      statusLent: 'Owed to me',
      statusBorrowed: 'I owe',
      statusOverdue: 'Overdue',
      statusUpcoming: 'Due soon',
      statusSettled: 'Settled',
      statusActive: 'Open',
      badgeOverdue: 'Overdue',
      badgeUpcoming: 'Due soon',
      badgeSettled: 'Settled',
      badgeActive: 'Open',
      daysOverdue: '{n}d overdue',
      daysLeft: '{n}d left',
      dueToday: 'Due today',
      recordPayment: 'Record Payment',
      paymentAmount: 'Payment amount (EGP)',
      payFull: 'Pay full remaining',
      paymentHistory: 'Payment History',
      noPayments: 'No partial payments recorded yet',
      markSettled: 'Mark settled',
      reopenDebt: 'Reopen',
      whatsappReminder: 'WhatsApp',
      whatsappTitle: 'WhatsApp Reminder Message',
      whatsappSubtitle: 'Edit the message, copy it, or open WhatsApp directly',
      openWhatsApp: 'Open WhatsApp',
      copyMessage: 'Copy Message',
      personStatement: 'Statement',
      netOwesMe: 'Owes me',
      netIOwe: 'I owe',
      netEven: 'Settled up',
      editPerson: 'Edit Person',
      personNote: 'Private notes about this person',
      searchPlaceholder: 'Search by person name or notes...',
      noDebts: 'No matching debts or loans found.',
      noPeople: 'No people yet. Add any loan or debt to see their statement here.',
      deleteDebtConfirm: 'Delete this entry and all its payment records?',
      deletePaymentConfirm: 'Delete this payment record?',
      deletePersonConfirm: 'Deleting this person removes all their entries. Continue?',
      totalLentOpen: 'Total owed to me (open)',
      totalBorrowedOpen: 'Total I owe (open)',
    },
    transactions: {
      title: 'Income & Expenses',
      subtitle: 'Log daily cashflow and transfers to keep wallets up to date',
      addTx: 'Add Transaction',
      editTx: 'Edit Transaction',
      income: 'Income',
      expense: 'Expense',
      transfer: 'Transfer',
      category: 'Category',
      fromWallet: 'From Wallet',
      toWallet: 'To Wallet',
      sameWalletError: 'Please choose two different wallets',
      searchPlaceholder: 'Search notes or categories...',
      noTx: 'No matching transactions found.',
      deleteTxConfirm: 'Delete this transaction?',
      totalIncome: 'Total Income',
      totalExpense: 'Total Expenses',
      netFlow: 'Net Cashflow',
      allMonths: 'All months',
      allWallets: 'All wallets',
    },
    wallets: {
      title: 'Wallets & Accounts',
      subtitle: 'Split funds across cash, bank, and mobile wallets',
      totalBalance: 'Total Available Liquidity',
      addWallet: 'Add Wallet',
      editWallet: 'Edit Wallet',
      walletName: 'Wallet Name',
      walletNamePlaceholder: 'e.g. Cash, CIB Bank, Vodafone Cash',
      walletType: 'Type',
      balance: 'Current Balance (EGP)',
      color: 'Color',
      transferBtn: 'Transfer Funds',
      transferTitle: 'Transfer Between Wallets',
      deleteWalletConfirm: 'Delete this wallet? Past transactions will remain.',
      cannotDeleteLast: 'Cannot delete the last remaining wallet.',
      noWallets: 'No wallets yet.',
    },
    analytics: {
      title: 'Analytics & Insights',
      subtitle: 'Clear view of your income, spending, and debts',
      monthlyComparison: 'Income vs Expenses (Last 6 Months)',
      expenseBreakdown: 'Expenses by Category',
      debtBreakdown: 'Owed to Me vs I Owe',
      topCategory: 'Top Spending Category',
      savingRate: 'Savings Rate (Month)',
      last6Months: 'Last 6 Months',
      noExpenseData: 'Add some expenses to see the breakdown chart.',
      noDebtData: 'No open debts right now.',
      incomeTotal: 'Total Income',
      expenseTotal: 'Total Expenses',
      lentOpen: 'Owed to Me',
      borrowedOpen: 'I Owe',
      avgMonthlyExpense: 'Avg Monthly Expense',
    },
    settings: {
      title: 'Settings & Privacy',
      subtitle: 'Manage language, theme, PIN lock, and local backups',
      appearanceSection: 'Language & Appearance',
      language: 'Language',
      languageDesc: 'Arabic primary with English as secondary language',
      theme: 'Theme',
      themeDesc: 'Switch between light and dark mode',
      light: 'Light',
      dark: 'Dark',
      pwaSection: 'Install App',
      pwaTitle: 'Install Mahfazti (PWA)',
      pwaDesc: 'Add it to your phone or desktop directly from the browser with offline support.',
      installBtn: 'Install App Now',
      installedBadge: 'Installed',
      iosHintTitle: 'How to install on iPhone / Desktop',
      iosHintSteps: 'iPhone/iPad (Safari): tap Share then "Add to Home Screen". Desktop (Chrome/Edge): click the install icon in the address bar.',
      securitySection: 'Security & Privacy',
      pinTitle: 'PIN Lock Screen',
      pinDesc: 'Local 4-digit PIN to keep your numbers private on this device',
      enablePin: 'Enable PIN',
      changePin: 'Change PIN',
      disablePin: 'Disable PIN',
      enterNewPin: 'Enter new 4-digit PIN',
      confirmNewPin: 'Confirm PIN',
      enterCurrentPin: 'Enter current PIN',
      pinMismatch: 'PINs do not match',
      pinWrong: 'Current PIN is incorrect',
      pinEnabledMsg: 'PIN lock enabled',
      pinDisabledMsg: 'PIN lock disabled',
      pinNote: 'Note: Your PIN hash is stored locally on this device only.',
      backupSection: 'Data & Local Backup',
      localStorageTitle: '100% Local Device Storage',
      localStorageDesc: 'All data and receipt images live strictly in your browser storage — nothing is sent to any server.',
      lastBackup: 'Last backup:',
      neverBackedUp: 'No backup created yet',
      exportJson: 'Export Backup (JSON)',
      importJson: 'Import Backup',
      exportDebtsCsv: 'Export Debts (Excel / CSV)',
      exportTxCsv: 'Export Transactions (Excel / CSV)',
      backupSuccess: 'Backup downloaded successfully',
      restoreSuccess: 'Data restored successfully',
      restoreError: 'Invalid or corrupted backup file',
      restoreConfirm: 'Importing this backup will replace all current data on this device. Continue?',
      cloudSection: 'Cloud Save',
      cloudTitle: 'Cloud Save & Auto-Sync',
      cloudBadge: 'Premium (Pro)',
      cloudLockedBadge: 'Currently Locked',
      cloudDesc: 'Optional real-time sync between phone and PC with encrypted cloud backup. Currently locked — the app runs 100% locally.',
      cloudFeature1: 'Real-time sync across phone & computer',
      cloudFeature2: 'Automatic encrypted daily backups',
      cloudFeature3: 'Instant restore when switching devices',
      cloudFeature4: 'Cloud storage for receipt images',
      cloudBtn: 'Learn More (Locked)',
      cloudModalTitle: 'Cloud Save — Premium Subscription',
      cloudModalBody: 'This feature is planned as a Premium (Pro) subscription option and is currently locked. No payments or data uploads happen in this version.',
      cloudModalNote: 'Right now, you can freely move your data between devices using Export / Import JSON backup above.',
      dangerSection: 'Danger Zone',
      resetAll: 'Reset All Data',
      resetAllDesc: 'Permanently wipes all wallets, debts, transactions, and receipt images from this device.',
      resetConfirm: 'Are you sure you want to delete ALL data? Exporting a backup first is recommended.',
      resetSuccess: 'All data has been reset',
    },
    lock: {
      title: 'Mahfazti is Locked',
      subtitle: 'Enter your 4-digit PIN to continue',
      wrongPin: 'Incorrect PIN, please try again',
      forgotHint: 'This is a local privacy lock stored only on your device.',
    },
    toasts: {
      saved: 'Saved successfully',
      deleted: 'Deleted',
      paymentAdded: 'Payment recorded & balance updated',
      transferDone: 'Transfer completed',
      csvExported: 'CSV exported successfully',
      receiptTooLarge: 'Image is too large or unsupported',
    },
  },
};

export const WALLET_TYPE_LABELS: Record<WalletType, Record<Language, string>> = {
  cash: { ar: 'كاش', en: 'Cash' },
  bank: { ar: 'حساب بنكي', en: 'Bank Account' },
  mobile_wallet: { ar: 'محفظة إلكترونية / إنستاباي', en: 'Mobile Wallet / InstaPay' },
  card: { ar: 'بطاقة / فيزا', en: 'Card / Visa' },
  savings: { ar: 'ادخار / جمعية', en: 'Savings' },
  other: { ar: 'أخرى', en: 'Other' },
};

export const INCOME_CATEGORIES: { id: CategoryId; ar: string; en: string; color: string }[] = [
  { id: 'salary', ar: 'مرتب', en: 'Salary', color: '#10b981' },
  { id: 'freelance', ar: 'عمل إضافي', en: 'Freelance', color: '#14b8a6' },
  { id: 'business', ar: 'شغل / أرباح', en: 'Business', color: '#06b6d4' },
  { id: 'gift', ar: 'تحويل / هدية', en: 'Transfer / Gift', color: '#6366f1' },
  { id: 'investment', ar: 'استثمار / عائد', en: 'Investment', color: '#8b5cf6' },
  { id: 'other_income', ar: 'دخل آخر', en: 'Other Income', color: '#64748b' },
];

export const EXPENSE_CATEGORIES: { id: CategoryId; ar: string; en: string; color: string }[] = [
  { id: 'food', ar: 'أكل وشرب', en: 'Food & Drinks', color: '#f97316' },
  { id: 'transport', ar: 'مواصلات', en: 'Transport', color: '#3b82f6' },
  { id: 'bills', ar: 'فواتير وخدمات', en: 'Bills & Utilities', color: '#ef4444' },
  { id: 'shopping', ar: 'تسوق', en: 'Shopping', color: '#a855f7' },
  { id: 'health', ar: 'صحة وعلاج', en: 'Health', color: '#ec4899' },
  { id: 'entertainment', ar: 'ترفيه وخروج', en: 'Entertainment', color: '#eab308' },
  { id: 'education', ar: 'تعليم وكورسات', en: 'Education', color: '#06b6d4' },
  { id: 'family', ar: 'بيت وأسرة', en: 'Home & Family', color: '#14b8a6' },
  { id: 'other_expense', ar: 'أخرى', en: 'Other', color: '#64748b' },
];

export function getCategoryMeta(id: CategoryId): { ar: string; en: string; color: string } {
  if (id === 'transfer') return { ar: 'تحويل بين محافظ', en: 'Wallet Transfer', color: '#6366f1' };
  const found = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES].find((c) => c.id === id);
  return found || { ar: 'أخرى', en: 'Other', color: '#64748b' };
}

export function getCategoryLabel(id: CategoryId, lang: Language): string {
  return getCategoryMeta(id)[lang];
}
