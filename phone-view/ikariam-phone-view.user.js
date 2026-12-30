// ==UserScript==
// @name         Ikariam Phone View
// @namespace    ikariam-phone-view
// @version      1.14.2
// @description  Phone layout for Ikariam: bars that fit the screen, drag and pinch map, full-width windows. Layout only, it never plays for you. Looks on GitHub for a new version when you log in.
// @match        https://*.ikariam.gameforge.com/*
// @exclude      https://lobby.ikariam.gameforge.com/*
// @updateURL    https://raw.githubusercontent.com/ReinisKrumins/ikariam-tools/main/phone-view/ikariam-phone-view.user.js
// @downloadURL  https://raw.githubusercontent.com/ReinisKrumins/ikariam-tools/main/phone-view/ikariam-phone-view.user.js
// @run-at       document-start
// @inject-into  auto
// @grant        none
// ==/UserScript==

(function () {
  'use strict';
  // Only rearranges what the game already shows. It sends the game no requests of its own,
  // has no timers that act in the game, and every action comes from your tap.
  // Its one request goes to GitHub, when you enter a game world, open More, or come back after an hour:
  // it reads this file's newest version number (see "new version?" below) and never installs anything itself.

  if (window.top !== window.self) {
    return;
  }
  // If several copies are installed, only the newest runs. The early marker also stops copies
  // older than 1.4, which give up when they find it.
  const VERSION = '1.14.2';
  const rank = VERSION.split('.').reduce((total, part) => total * 1000 + +part, 0);
  let html;
  let isOldCopyRunning;
  // Leaves this copy's version on the page and claims a place for the styles.
  function markPage() {
    html = document.documentElement;
    html.dataset.ipv = Math.max(rank, +html.dataset.ipv || 0);
    isOldCopyRunning = !!document.getElementById('ipv-top');
    if (!document.getElementById('ipv-style')) {
      const style = document.createElement('style');
      style.id = 'ipv-style';
      html.appendChild(style);
    }
  }
  function start() {
    if (!html) {
      markPage();
    }
    if (+html.dataset.ipv !== rank || html.dataset.ipvOn) {
      return;
    }
    html.dataset.ipvOn = VERSION;
    main();
  }
  if (document.documentElement) {
    markPage();
  } else {
    // so early that the page is still empty
    const observer = new MutationObserver(() => {
      if (document.documentElement) {
        observer.disconnect();
        if (!html) {
          markPage();
        }
      }
    });
    observer.observe(document, { childList: true });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    setTimeout(start, 0);
  }

  // Phone View's own words, one group per language. English is used when a language is missing.
  const TEXTS = {
    // Arabic
    ar: {
      goTo: 'الانتقال إلى الإحداثيات',
      season: 'المظهر الموسمي',
      friends: 'الأصدقاء',
      editFriends: 'تعديل قائمة الأصدقاء',
      inventory: 'المخزون',
      ships: 'السفن التجارية',
      finances: 'الميزانية',
      chat: 'دردشة التحالف',
      ownName: 'العربية',
      language: 'اللغة',
      automatic: 'تلقائي',
      city: 'المدينة',
      island: 'الجزيرة',
      world: 'العالم',
      advisors: 'المستشارون',
      more: 'المزيد',
      buildings: 'المباني',
      buildingNames: 'أسماء المباني ومستوياتها',
      cities: 'مدني',
      trade: 'المدن والتجارة',
      military: 'الجيش',
      research: 'الأبحاث',
      diplomacy: 'الدبلوماسية',
      news: 'جديد',
      info: 'معلومات وإجراءات',
      cityMenu: 'قائمة المدينة',
      gameMenu: 'قائمة اللعبة',
      view: 'العرض',
      desktop: 'التبديل إلى عرض الكمبيوتر',
      phone: 'عرض الهاتف',
      diag: 'نسخ بيانات التشخيص',
      copied: 'تم النسخ',
      close: 'إغلاق',
      prev: 'المدينة السابقة',
      next: 'المدينة التالية',
      size: 'حجم النص',
      none: 'لا يوجد شيء هنا',
      newer: 'يتوفر إصدار جديد من Phone View',
      how: 'كيفية التحديث',
      oldCopy:
        'تعمل نسخة قديمة من Ikariam Phone View. احذفها من مجلد Userscripts وأعد تحميل الصفحة.',
    },
    // Bulgarian
    bg: {
      goTo: 'Към координати',
      season: 'Сезонен изглед',
      friends: 'Приятели',
      editFriends: 'Редактиране на приятелите',
      inventory: 'Инвентар',
      ships: 'Търговски кораби',
      finances: 'Финанси',
      chat: 'Чат на съюза',
      ownName: 'Български',
      language: 'Език',
      automatic: 'Автоматично',
      city: 'Град',
      island: 'Остров',
      world: 'Свят',
      advisors: 'Съветници',
      more: 'Още',
      buildings: 'Сгради',
      buildingNames: 'Имена и нива на сградите',
      cities: 'Моите градове',
      trade: 'Градове и търговия',
      military: 'Военни',
      research: 'Изследвания',
      diplomacy: 'Дипломация',
      news: 'Ново',
      info: 'Информация и действия',
      cityMenu: 'Меню на града',
      gameMenu: 'Меню на играта',
      view: 'Изглед',
      desktop: 'Към изглед за компютър',
      phone: 'Изглед за телефон',
      diag: 'Копиране на диагностика',
      copied: 'Копирано',
      close: 'Затваряне',
      prev: 'Предишен град',
      next: 'Следващ град',
      size: 'Размер на текста',
      none: 'Тук няма нищо',
      newer: 'Нова версия на Phone View',
      how: 'Как да обновя',
      oldCopy:
        'Работи старо копие на Ikariam Phone View. Изтрий го от папката Userscripts и презареди страницата.',
    },
    // Czech
    cs: {
      goTo: 'Přejít na souřadnice',
      season: 'Sezónní vzhled',
      friends: 'Přátelé',
      editFriends: 'Upravit seznam přátel',
      inventory: 'Inventář',
      ships: 'Obchodní lodě',
      finances: 'Finance',
      chat: 'Alianční chat',
      ownName: 'Čeština',
      language: 'Jazyk',
      automatic: 'Automaticky',
      city: 'Město',
      island: 'Ostrov',
      world: 'Svět',
      advisors: 'Poradci',
      more: 'Více',
      buildings: 'Budovy',
      buildingNames: 'Názvy a úrovně budov',
      cities: 'Moje města',
      trade: 'Města a obchod',
      military: 'Vojsko',
      research: 'Výzkum',
      diplomacy: 'Diplomacie',
      news: 'Novinky',
      info: 'Informace a akce',
      cityMenu: 'Nabídka města',
      gameMenu: 'Nabídka hry',
      view: 'Zobrazení',
      desktop: 'Přepnout na zobrazení pro počítač',
      phone: 'Zobrazení pro telefon',
      diag: 'Kopírovat diagnostiku',
      copied: 'Zkopírováno',
      close: 'Zavřít',
      prev: 'Předchozí město',
      next: 'Další město',
      size: 'Velikost textu',
      none: 'Nic tu není',
      newer: 'Nová verze Phone View',
      how: 'Jak aktualizovat',
      oldCopy:
        'Běží stará kopie Ikariam Phone View. Smaž ji ze složky Userscripts a načti stránku znovu.',
    },
    // Danish
    da: {
      goTo: 'Gå til koordinater',
      season: 'Sæsonudseende',
      friends: 'Venner',
      editFriends: 'Rediger vennelisten',
      inventory: 'Lager',
      ships: 'Handelsskibe',
      finances: 'Økonomi',
      chat: 'Alliancechat',
      ownName: 'Dansk',
      language: 'Sprog',
      automatic: 'Automatisk',
      city: 'By',
      island: 'Ø',
      world: 'Verden',
      advisors: 'Rådgivere',
      more: 'Mere',
      buildings: 'Bygninger',
      buildingNames: 'Bygningers navne og niveauer',
      cities: 'Mine byer',
      trade: 'Byer og handel',
      military: 'Militær',
      research: 'Forskning',
      diplomacy: 'Diplomati',
      news: 'Nyt',
      info: 'Info og handlinger',
      cityMenu: 'Bymenu',
      gameMenu: 'Spilmenu',
      view: 'Visning',
      desktop: 'Skift til computervisning',
      phone: 'Telefonvisning',
      diag: 'Kopiér diagnostik',
      copied: 'Kopieret',
      close: 'Luk',
      prev: 'Forrige by',
      next: 'Næste by',
      size: 'Tekststørrelse',
      none: 'Her er intet',
      newer: 'Ny version af Phone View',
      how: 'Sådan opdaterer du',
      oldCopy:
        'En gammel kopi af Ikariam Phone View kører. Slet den fra Userscripts-mappen, og genindlæs siden.',
    },
    // German
    de: {
      goTo: 'Zu Koordinaten springen',
      season: 'Saison-Aussehen',
      friends: 'Freunde',
      editFriends: 'Freundesliste bearbeiten',
      inventory: 'Inventar',
      ships: 'Handelsschiffe',
      finances: 'Finanzen',
      chat: 'Allianzchat',
      ownName: 'Deutsch',
      language: 'Sprache',
      automatic: 'Automatisch',
      city: 'Stadt',
      island: 'Insel',
      world: 'Welt',
      advisors: 'Berater',
      more: 'Mehr',
      buildings: 'Gebäude',
      buildingNames: 'Gebäudenamen und Stufen',
      cities: 'Meine Städte',
      trade: 'Städte und Handel',
      military: 'Militär',
      research: 'Forschung',
      diplomacy: 'Diplomatie',
      news: 'Neu',
      info: 'Infos und Aktionen',
      cityMenu: 'Stadtmenü',
      gameMenu: 'Spielmenü',
      view: 'Ansicht',
      desktop: 'Zur Computeransicht wechseln',
      phone: 'Handyansicht',
      diag: 'Diagnose kopieren',
      copied: 'Kopiert',
      close: 'Schließen',
      prev: 'Vorherige Stadt',
      next: 'Nächste Stadt',
      size: 'Textgröße',
      none: 'Hier ist nichts',
      newer: 'Neue Version von Phone View',
      how: 'So aktualisierst du',
      oldCopy:
        'Eine alte Kopie von Ikariam Phone View läuft. Lösche sie aus dem Userscripts-Ordner und lade die Seite neu.',
    },
    // Greek
    el: {
      goTo: 'Μετάβαση σε συντεταγμένες',
      season: 'Εποχική εμφάνιση',
      friends: 'Φίλοι',
      editFriends: 'Επεξεργασία λίστας φίλων',
      inventory: 'Απόθεμα',
      ships: 'Εμπορικά πλοία',
      finances: 'Οικονομικά',
      chat: 'Συνομιλία συμμαχίας',
      ownName: 'Ελληνικά',
      language: 'Γλώσσα',
      automatic: 'Αυτόματα',
      city: 'Πόλη',
      island: 'Νησί',
      world: 'Κόσμος',
      advisors: 'Σύμβουλοι',
      more: 'Άλλα',
      buildings: 'Κτίρια',
      buildingNames: 'Ονόματα και επίπεδα κτιρίων',
      cities: 'Οι πόλεις μου',
      trade: 'Πόλεις και εμπόριο',
      military: 'Στρατός',
      research: 'Έρευνα',
      diplomacy: 'Διπλωματία',
      news: 'Νέα',
      info: 'Πληροφορίες και ενέργειες',
      cityMenu: 'Μενού πόλης',
      gameMenu: 'Μενού παιχνιδιού',
      view: 'Προβολή',
      desktop: 'Μετάβαση σε προβολή υπολογιστή',
      phone: 'Προβολή κινητού',
      diag: 'Αντιγραφή διαγνωστικών',
      copied: 'Αντιγράφηκε',
      close: 'Κλείσιμο',
      prev: 'Προηγούμενη πόλη',
      next: 'Επόμενη πόλη',
      size: 'Μέγεθος κειμένου',
      none: 'Δεν υπάρχει τίποτα εδώ',
      newer: 'Νέα έκδοση του Phone View',
      how: 'Πώς να ενημερώσεις',
      oldCopy:
        'Εκτελείται ένα παλιό αντίγραφο του Ikariam Phone View. Διάγραψέ το από τον φάκελο Userscripts και φόρτωσε ξανά τη σελίδα.',
    },
    // English
    en: {
      goTo: 'Go to coordinates',
      season: 'Seasonal look',
      friends: 'Friends',
      editFriends: 'Edit the friend list',
      inventory: 'Inventory',
      ships: 'Trade ships',
      finances: 'Finances',
      chat: 'Alliance chat',
      ownName: 'English',
      language: 'Language',
      automatic: 'Automatic',
      city: 'City',
      island: 'Island',
      world: 'World',
      advisors: 'Advisors',
      more: 'More',
      buildings: 'Buildings',
      buildingNames: 'Building names and levels',
      cities: 'My cities',
      trade: 'Cities and trade',
      military: 'Military',
      research: 'Research',
      diplomacy: 'Diplomacy',
      news: 'News',
      info: 'Info and actions',
      cityMenu: 'City menu',
      gameMenu: 'Game menu',
      view: 'View',
      desktop: 'Switch to desktop view',
      phone: 'Phone view',
      diag: 'Copy diagnostics',
      copied: 'Copied',
      close: 'Close',
      prev: 'Previous city',
      next: 'Next city',
      size: 'Text size',
      none: 'Nothing here',
      newer: 'New Phone View version',
      how: 'How to update',
      oldCopy:
        'An old copy of Ikariam Phone View is running. Delete it from the Userscripts folder and reload.',
    },
    // Spanish
    es: {
      goTo: 'Ir a coordenadas',
      season: 'Aspecto de temporada',
      friends: 'Amigos',
      editFriends: 'Editar la lista de amigos',
      inventory: 'Inventario',
      ships: 'Barcos mercantes',
      finances: 'Finanzas',
      chat: 'Chat de la alianza',
      ownName: 'Español',
      language: 'Idioma',
      automatic: 'Automático',
      city: 'Ciudad',
      island: 'Isla',
      world: 'Mundo',
      advisors: 'Consejeros',
      more: 'Más',
      buildings: 'Edificios',
      buildingNames: 'Nombres y niveles de edificios',
      cities: 'Mis ciudades',
      trade: 'Ciudades y comercio',
      military: 'Ejército',
      research: 'Investigación',
      diplomacy: 'Diplomacia',
      news: 'Novedades',
      info: 'Información y acciones',
      cityMenu: 'Menú de la ciudad',
      gameMenu: 'Menú del juego',
      view: 'Vista',
      desktop: 'Cambiar a la vista de ordenador',
      phone: 'Vista de teléfono',
      diag: 'Copiar diagnóstico',
      copied: 'Copiado',
      close: 'Cerrar',
      prev: 'Ciudad anterior',
      next: 'Ciudad siguiente',
      size: 'Tamaño del texto',
      none: 'Aquí no hay nada',
      newer: 'Nueva versión de Phone View',
      how: 'Cómo actualizar',
      oldCopy:
        'Se está ejecutando una copia antigua de Ikariam Phone View. Bórrala de la carpeta de Userscripts y recarga la página.',
    },
    // Finnish
    fi: {
      goTo: 'Siirry koordinaatteihin',
      season: 'Kausiulkoasu',
      friends: 'Ystävät',
      editFriends: 'Muokkaa ystäväluetteloa',
      inventory: 'Tavaraluettelo',
      ships: 'Kauppalaivat',
      finances: 'Talous',
      chat: 'Liittouman chat',
      ownName: 'Suomi',
      language: 'Kieli',
      automatic: 'Automaattinen',
      city: 'Kaupunki',
      island: 'Saari',
      world: 'Maailma',
      advisors: 'Neuvojat',
      more: 'Lisää',
      buildings: 'Rakennukset',
      buildingNames: 'Rakennusten nimet ja tasot',
      cities: 'Omat kaupungit',
      trade: 'Kaupungit ja kauppa',
      military: 'Armeija',
      research: 'Tutkimus',
      diplomacy: 'Diplomatia',
      news: 'Uutta',
      info: 'Tiedot ja toiminnot',
      cityMenu: 'Kaupunkivalikko',
      gameMenu: 'Pelivalikko',
      view: 'Näkymä',
      desktop: 'Vaihda tietokonenäkymään',
      phone: 'Puhelinnäkymä',
      diag: 'Kopioi vianmääritystiedot',
      copied: 'Kopioitu',
      close: 'Sulje',
      prev: 'Edellinen kaupunki',
      next: 'Seuraava kaupunki',
      size: 'Tekstin koko',
      none: 'Täällä ei ole mitään',
      newer: 'Uusi Phone View -versio',
      how: 'Näin päivität',
      oldCopy:
        "Ikariam Phone View'n vanha kopio on käynnissä. Poista se Userscripts-kansiosta ja lataa sivu uudelleen.",
    },
    // French
    fr: {
      goTo: 'Aller aux coordonnées',
      season: 'Apparence saisonnière',
      friends: 'Amis',
      editFriends: "Modifier la liste d'amis",
      inventory: 'Inventaire',
      ships: 'Navires marchands',
      finances: 'Finances',
      chat: "Chat de l'alliance",
      ownName: 'Français',
      language: 'Langue',
      automatic: 'Automatique',
      city: 'Ville',
      island: 'Île',
      world: 'Monde',
      advisors: 'Conseillers',
      more: 'Plus',
      buildings: 'Bâtiments',
      buildingNames: 'Noms et niveaux des bâtiments',
      cities: 'Mes villes',
      trade: 'Villes et commerce',
      military: 'Armée',
      research: 'Recherche',
      diplomacy: 'Diplomatie',
      news: 'Nouveau',
      info: 'Infos et actions',
      cityMenu: 'Menu de la ville',
      gameMenu: 'Menu du jeu',
      view: 'Affichage',
      desktop: 'Passer à la vue ordinateur',
      phone: 'Vue téléphone',
      diag: 'Copier le diagnostic',
      copied: 'Copié',
      close: 'Fermer',
      prev: 'Ville précédente',
      next: 'Ville suivante',
      size: 'Taille du texte',
      none: 'Rien ici',
      newer: 'Nouvelle version de Phone View',
      how: 'Comment mettre à jour',
      oldCopy:
        "Une ancienne copie d'Ikariam Phone View est active. Supprime-la du dossier Userscripts et recharge la page.",
    },
    // Hebrew
    he: {
      goTo: 'מעבר לקואורדינטות',
      season: 'מראה עונתי',
      friends: 'חברים',
      editFriends: 'עריכת רשימת החברים',
      inventory: 'מלאי',
      ships: 'ספינות סחר',
      finances: 'כספים',
      chat: "צ'אט הברית",
      ownName: 'עברית',
      language: 'שפה',
      automatic: 'אוטומטי',
      city: 'עיר',
      island: 'אי',
      world: 'עולם',
      advisors: 'יועצים',
      more: 'עוד',
      buildings: 'מבנים',
      buildingNames: 'שמות ורמות של מבנים',
      cities: 'הערים שלי',
      trade: 'ערים ומסחר',
      military: 'צבא',
      research: 'מחקר',
      diplomacy: 'דיפלומטיה',
      news: 'חדש',
      info: 'מידע ופעולות',
      cityMenu: 'תפריט העיר',
      gameMenu: 'תפריט המשחק',
      view: 'תצוגה',
      desktop: 'מעבר לתצוגת מחשב',
      phone: 'תצוגת טלפון',
      diag: 'העתקת נתוני אבחון',
      copied: 'הועתק',
      close: 'סגירה',
      prev: 'העיר הקודמת',
      next: 'העיר הבאה',
      size: 'גודל הטקסט',
      none: 'אין כאן כלום',
      newer: 'גרסה חדשה של Phone View',
      how: 'איך מעדכנים',
      oldCopy:
        'עותק ישן של Ikariam Phone View פועל. יש למחוק אותו מתיקיית Userscripts ולטעון את הדף מחדש.',
    },
    // Hungarian
    hu: {
      goTo: 'Ugrás koordinátákra',
      season: 'Szezonális megjelenés',
      friends: 'Barátok',
      editFriends: 'Barátlista szerkesztése',
      inventory: 'Készlet',
      ships: 'Kereskedőhajók',
      finances: 'Pénzügyek',
      chat: 'Szövetségi csevegés',
      ownName: 'Magyar',
      language: 'Nyelv',
      automatic: 'Automatikus',
      city: 'Város',
      island: 'Sziget',
      world: 'Világ',
      advisors: 'Tanácsadók',
      more: 'Több',
      buildings: 'Épületek',
      buildingNames: 'Épületek neve és szintje',
      cities: 'Városaim',
      trade: 'Városok és kereskedelem',
      military: 'Hadsereg',
      research: 'Kutatás',
      diplomacy: 'Diplomácia',
      news: 'Újdonság',
      info: 'Infók és műveletek',
      cityMenu: 'Városmenü',
      gameMenu: 'Játékmenü',
      view: 'Nézet',
      desktop: 'Váltás asztali nézetre',
      phone: 'Telefonos nézet',
      diag: 'Diagnosztika másolása',
      copied: 'Másolva',
      close: 'Bezárás',
      prev: 'Előző város',
      next: 'Következő város',
      size: 'Szövegméret',
      none: 'Itt nincs semmi',
      newer: 'Új Phone View-verzió',
      how: 'A frissítés menete',
      oldCopy:
        'Az Ikariam Phone View régi példánya fut. Töröld a Userscripts mappából, és töltsd újra az oldalt.',
    },
    // Italian
    it: {
      goTo: 'Vai alle coordinate',
      season: 'Aspetto stagionale',
      friends: 'Amici',
      editFriends: 'Modifica la lista amici',
      inventory: 'Inventario',
      ships: 'Navi mercantili',
      finances: 'Finanze',
      chat: "Chat dell'alleanza",
      ownName: 'Italiano',
      language: 'Lingua',
      automatic: 'Automatica',
      city: 'Città',
      island: 'Isola',
      world: 'Mondo',
      advisors: 'Consiglieri',
      more: 'Altro',
      buildings: 'Edifici',
      buildingNames: 'Nomi e livelli degli edifici',
      cities: 'Le mie città',
      trade: 'Città e commercio',
      military: 'Esercito',
      research: 'Ricerca',
      diplomacy: 'Diplomazia',
      news: 'Novità',
      info: 'Informazioni e azioni',
      cityMenu: 'Menu della città',
      gameMenu: 'Menu del gioco',
      view: 'Vista',
      desktop: 'Passa alla vista computer',
      phone: 'Vista telefono',
      diag: 'Copia diagnostica',
      copied: 'Copiato',
      close: 'Chiudi',
      prev: 'Città precedente',
      next: 'Città successiva',
      size: 'Dimensione del testo',
      none: "Qui non c'è niente",
      newer: 'Nuova versione di Phone View',
      how: 'Come aggiornare',
      oldCopy:
        'È in esecuzione una vecchia copia di Ikariam Phone View. Eliminala dalla cartella Userscripts e ricarica la pagina.',
    },
    // Lithuanian
    lt: {
      goTo: 'Eiti į koordinates',
      season: 'Sezoninė išvaizda',
      friends: 'Draugai',
      editFriends: 'Redaguoti draugų sąrašą',
      inventory: 'Inventorius',
      ships: 'Prekybos laivai',
      finances: 'Finansai',
      chat: 'Aljanso pokalbiai',
      ownName: 'Lietuvių',
      language: 'Kalba',
      automatic: 'Automatiškai',
      city: 'Miestas',
      island: 'Sala',
      world: 'Pasaulis',
      advisors: 'Patarėjai',
      more: 'Daugiau',
      buildings: 'Pastatai',
      buildingNames: 'Pastatų pavadinimai ir lygiai',
      cities: 'Mano miestai',
      trade: 'Miestai ir prekyba',
      military: 'Kariuomenė',
      research: 'Tyrimai',
      diplomacy: 'Diplomatija',
      news: 'Naujienos',
      info: 'Informacija ir veiksmai',
      cityMenu: 'Miesto meniu',
      gameMenu: 'Žaidimo meniu',
      view: 'Rodinys',
      desktop: 'Perjungti į kompiuterio rodinį',
      phone: 'Telefono rodinys',
      diag: 'Kopijuoti diagnostiką',
      copied: 'Nukopijuota',
      close: 'Uždaryti',
      prev: 'Ankstesnis miestas',
      next: 'Kitas miestas',
      size: 'Teksto dydis',
      none: 'Čia nieko nėra',
      newer: 'Nauja Phone View versija',
      how: 'Kaip atnaujinti',
      oldCopy:
        'Veikia sena Ikariam Phone View kopija. Ištrink ją iš Userscripts aplanko ir įkelk puslapį iš naujo.',
    },
    // Latvian
    lv: {
      goTo: 'Doties uz koordinātām',
      season: 'Sezonas izskats',
      friends: 'Draugi',
      editFriends: 'Labot draugu sarakstu',
      inventory: 'Inventārs',
      ships: 'Tirdzniecības kuģi',
      finances: 'Bilances',
      chat: 'Alianses čats',
      ownName: 'Latviešu',
      language: 'Valoda',
      automatic: 'Automātiski',
      city: 'Pilsēta',
      island: 'Sala',
      world: 'Pasaule',
      advisors: 'Padomnieki',
      more: 'Vairāk',
      buildings: 'Ēkas',
      buildingNames: 'Ēku nosaukumi un līmeņi',
      cities: 'Manas pilsētas',
      trade: 'Pilsētas un tirdzniecība',
      military: 'Militārais',
      research: 'Pētniecība',
      diplomacy: 'Diplomātija',
      news: 'Jaunumi',
      info: 'Info un darbības',
      cityMenu: 'Pilsētas izvēlne',
      gameMenu: 'Spēles izvēlne',
      view: 'Skats',
      desktop: 'Pārslēgt uz datora skatu',
      phone: 'Telefona skats',
      diag: 'Kopēt diagnostiku',
      copied: 'Nokopēts',
      close: 'Aizvērt',
      prev: 'Iepriekšējā pilsēta',
      next: 'Nākamā pilsēta',
      size: 'Teksta izmērs',
      none: 'Šeit nekā nav',
      newer: 'Pieejama jauna Phone View versija',
      how: 'Kā atjaunināt',
      oldCopy:
        'Darbojas veca Ikariam Phone View kopija. Izdzēs to Userscripts mapē un pārlādē lapu.',
    },
    // Dutch
    nl: {
      goTo: 'Ga naar coördinaten',
      season: 'Seizoensuiterlijk',
      friends: 'Vrienden',
      editFriends: 'Vriendenlijst bewerken',
      inventory: 'Inventaris',
      ships: 'Handelsschepen',
      finances: 'Financiën',
      chat: 'Alliantiechat',
      ownName: 'Nederlands',
      language: 'Taal',
      automatic: 'Automatisch',
      city: 'Stad',
      island: 'Eiland',
      world: 'Wereld',
      advisors: 'Adviseurs',
      more: 'Meer',
      buildings: 'Gebouwen',
      buildingNames: 'Namen en niveaus van gebouwen',
      cities: 'Mijn steden',
      trade: 'Steden en handel',
      military: 'Leger',
      research: 'Onderzoek',
      diplomacy: 'Diplomatie',
      news: 'Nieuw',
      info: 'Info en acties',
      cityMenu: 'Stadsmenu',
      gameMenu: 'Spelmenu',
      view: 'Weergave',
      desktop: 'Naar computerweergave',
      phone: 'Telefoonweergave',
      diag: 'Diagnose kopiëren',
      copied: 'Gekopieerd',
      close: 'Sluiten',
      prev: 'Vorige stad',
      next: 'Volgende stad',
      size: 'Tekstgrootte',
      none: 'Hier is niets',
      newer: 'Nieuwe versie van Phone View',
      how: 'Zo werk je bij',
      oldCopy:
        'Er draait een oude kopie van Ikariam Phone View. Verwijder die uit de map Userscripts en laad de pagina opnieuw.',
    },
    // Norwegian
    no: {
      goTo: 'Gå til koordinater',
      season: 'Sesongutseende',
      friends: 'Venner',
      editFriends: 'Rediger vennelisten',
      inventory: 'Inventar',
      ships: 'Handelsskip',
      finances: 'Økonomi',
      chat: 'Alliansechat',
      ownName: 'Norsk',
      language: 'Språk',
      automatic: 'Automatisk',
      city: 'By',
      island: 'Øy',
      world: 'Verden',
      advisors: 'Rådgivere',
      more: 'Mer',
      buildings: 'Bygninger',
      buildingNames: 'Navn og nivå på bygninger',
      cities: 'Mine byer',
      trade: 'Byer og handel',
      military: 'Militær',
      research: 'Forskning',
      diplomacy: 'Diplomati',
      news: 'Nytt',
      info: 'Info og handlinger',
      cityMenu: 'Bymeny',
      gameMenu: 'Spillmeny',
      view: 'Visning',
      desktop: 'Bytt til datamaskinvisning',
      phone: 'Telefonvisning',
      diag: 'Kopier diagnostikk',
      copied: 'Kopiert',
      close: 'Lukk',
      prev: 'Forrige by',
      next: 'Neste by',
      size: 'Tekststørrelse',
      none: 'Ingenting her',
      newer: 'Ny versjon av Phone View',
      how: 'Slik oppdaterer du',
      oldCopy:
        'En gammel kopi av Ikariam Phone View kjører. Slett den fra Userscripts-mappen og last siden på nytt.',
    },
    // Polish
    pl: {
      goTo: 'Przejdź do współrzędnych',
      season: 'Wygląd sezonowy',
      friends: 'Znajomi',
      editFriends: 'Edytuj listę znajomych',
      inventory: 'Ekwipunek',
      ships: 'Statki handlowe',
      finances: 'Finanse',
      chat: 'Czat sojuszu',
      ownName: 'Polski',
      language: 'Język',
      automatic: 'Automatycznie',
      city: 'Miasto',
      island: 'Wyspa',
      world: 'Świat',
      advisors: 'Doradcy',
      more: 'Więcej',
      buildings: 'Budynki',
      buildingNames: 'Nazwy i poziomy budynków',
      cities: 'Moje miasta',
      trade: 'Miasta i handel',
      military: 'Wojsko',
      research: 'Badania',
      diplomacy: 'Dyplomacja',
      news: 'Nowości',
      info: 'Informacje i działania',
      cityMenu: 'Menu miasta',
      gameMenu: 'Menu gry',
      view: 'Widok',
      desktop: 'Przełącz na widok komputerowy',
      phone: 'Widok telefonu',
      diag: 'Kopiuj diagnostykę',
      copied: 'Skopiowano',
      close: 'Zamknij',
      prev: 'Poprzednie miasto',
      next: 'Następne miasto',
      size: 'Rozmiar tekstu',
      none: 'Nic tu nie ma',
      newer: 'Nowa wersja Phone View',
      how: 'Jak zaktualizować',
      oldCopy:
        'Działa stara kopia Ikariam Phone View. Usuń ją z folderu Userscripts i odśwież stronę.',
    },
    // Portuguese
    pt: {
      goTo: 'Ir para coordenadas',
      season: 'Aparência sazonal',
      friends: 'Amigos',
      editFriends: 'Editar a lista de amigos',
      inventory: 'Inventário',
      ships: 'Navios mercantes',
      finances: 'Finanças',
      chat: 'Chat da aliança',
      ownName: 'Português',
      language: 'Idioma',
      automatic: 'Automático',
      city: 'Cidade',
      island: 'Ilha',
      world: 'Mundo',
      advisors: 'Conselheiros',
      more: 'Mais',
      buildings: 'Edifícios',
      buildingNames: 'Nomes e níveis dos edifícios',
      cities: 'Minhas cidades',
      trade: 'Cidades e comércio',
      military: 'Exército',
      research: 'Pesquisa',
      diplomacy: 'Diplomacia',
      news: 'Novidades',
      info: 'Informações e ações',
      cityMenu: 'Menu da cidade',
      gameMenu: 'Menu do jogo',
      view: 'Visualização',
      desktop: 'Mudar para a versão de computador',
      phone: 'Versão para celular',
      diag: 'Copiar diagnóstico',
      copied: 'Copiado',
      close: 'Fechar',
      prev: 'Cidade anterior',
      next: 'Próxima cidade',
      size: 'Tamanho do texto',
      none: 'Não há nada aqui',
      newer: 'Nova versão do Phone View',
      how: 'Como atualizar',
      oldCopy:
        'Uma cópia antiga do Ikariam Phone View está em execução. Apague-a da pasta Userscripts e recarregue a página.',
    },
    // Romanian
    ro: {
      goTo: 'Mergi la coordonate',
      season: 'Aspect sezonier',
      friends: 'Prieteni',
      editFriends: 'Editează lista de prieteni',
      inventory: 'Inventar',
      ships: 'Nave comerciale',
      finances: 'Finanțe',
      chat: 'Chatul alianței',
      ownName: 'Română',
      language: 'Limbă',
      automatic: 'Automat',
      city: 'Oraș',
      island: 'Insulă',
      world: 'Lume',
      advisors: 'Consilieri',
      more: 'Mai mult',
      buildings: 'Clădiri',
      buildingNames: 'Numele și nivelurile clădirilor',
      cities: 'Orașele mele',
      trade: 'Orașe și comerț',
      military: 'Armată',
      research: 'Cercetare',
      diplomacy: 'Diplomație',
      news: 'Noutăți',
      info: 'Informații și acțiuni',
      cityMenu: 'Meniul orașului',
      gameMenu: 'Meniul jocului',
      view: 'Vizualizare',
      desktop: 'Comută la versiunea pentru computer',
      phone: 'Versiunea pentru telefon',
      diag: 'Copiază diagnosticul',
      copied: 'Copiat',
      close: 'Închide',
      prev: 'Orașul anterior',
      next: 'Orașul următor',
      size: 'Mărimea textului',
      none: 'Nu este nimic aici',
      newer: 'Versiune nouă de Phone View',
      how: 'Cum actualizezi',
      oldCopy:
        'Rulează o copie veche a Ikariam Phone View. Șterge-o din dosarul Userscripts și reîncarcă pagina.',
    },
    // Russian
    ru: {
      goTo: 'Перейти к координатам',
      season: 'Сезонное оформление',
      friends: 'Друзья',
      editFriends: 'Изменить список друзей',
      inventory: 'Инвентарь',
      ships: 'Торговые корабли',
      finances: 'Финансы',
      chat: 'Чат альянса',
      ownName: 'Русский',
      language: 'Язык',
      automatic: 'Автоматически',
      city: 'Город',
      island: 'Остров',
      world: 'Мир',
      advisors: 'Советники',
      more: 'Ещё',
      buildings: 'Здания',
      buildingNames: 'Названия и уровни зданий',
      cities: 'Мои города',
      trade: 'Города и торговля',
      military: 'Армия',
      research: 'Исследования',
      diplomacy: 'Дипломатия',
      news: 'Новое',
      info: 'Информация и действия',
      cityMenu: 'Меню города',
      gameMenu: 'Меню игры',
      view: 'Вид',
      desktop: 'Перейти к виду для компьютера',
      phone: 'Вид для телефона',
      diag: 'Скопировать диагностику',
      copied: 'Скопировано',
      close: 'Закрыть',
      prev: 'Предыдущий город',
      next: 'Следующий город',
      size: 'Размер текста',
      none: 'Здесь ничего нет',
      newer: 'Новая версия Phone View',
      how: 'Как обновить',
      oldCopy:
        'Работает старая копия Ikariam Phone View. Удалите её из папки Userscripts и перезагрузите страницу.',
    },
    // Slovak
    sk: {
      goTo: 'Prejsť na súradnice',
      season: 'Sezónny vzhľad',
      friends: 'Priatelia',
      editFriends: 'Upraviť zoznam priateľov',
      inventory: 'Inventár',
      ships: 'Obchodné lode',
      finances: 'Financie',
      chat: 'Aliančný chat',
      ownName: 'Slovenčina',
      language: 'Jazyk',
      automatic: 'Automaticky',
      city: 'Mesto',
      island: 'Ostrov',
      world: 'Svet',
      advisors: 'Poradcovia',
      more: 'Viac',
      buildings: 'Budovy',
      buildingNames: 'Názvy a úrovne budov',
      cities: 'Moje mestá',
      trade: 'Mestá a obchod',
      military: 'Vojsko',
      research: 'Výskum',
      diplomacy: 'Diplomacia',
      news: 'Novinky',
      info: 'Informácie a akcie',
      cityMenu: 'Ponuka mesta',
      gameMenu: 'Ponuka hry',
      view: 'Zobrazenie',
      desktop: 'Prepnúť na zobrazenie pre počítač',
      phone: 'Zobrazenie pre telefón',
      diag: 'Kopírovať diagnostiku',
      copied: 'Skopírované',
      close: 'Zavrieť',
      prev: 'Predchádzajúce mesto',
      next: 'Ďalšie mesto',
      size: 'Veľkosť textu',
      none: 'Nič tu nie je',
      newer: 'Nová verzia Phone View',
      how: 'Ako aktualizovať',
      oldCopy:
        'Beží stará kópia Ikariam Phone View. Odstráň ju z priečinka Userscripts a načítaj stránku znova.',
    },
    // Slovenian
    sl: {
      goTo: 'Pojdi na koordinate',
      season: 'Sezonski videz',
      friends: 'Prijatelji',
      editFriends: 'Uredi seznam prijateljev',
      inventory: 'Inventar',
      ships: 'Trgovske ladje',
      finances: 'Finance',
      chat: 'Klepet zveze',
      ownName: 'Slovenščina',
      language: 'Jezik',
      automatic: 'Samodejno',
      city: 'Mesto',
      island: 'Otok',
      world: 'Svet',
      advisors: 'Svetovalci',
      more: 'Več',
      buildings: 'Zgradbe',
      buildingNames: 'Imena in stopnje zgradb',
      cities: 'Moja mesta',
      trade: 'Mesta in trgovina',
      military: 'Vojska',
      research: 'Raziskave',
      diplomacy: 'Diplomacija',
      news: 'Novosti',
      info: 'Informacije in dejanja',
      cityMenu: 'Meni mesta',
      gameMenu: 'Meni igre',
      view: 'Pogled',
      desktop: 'Preklopi na računalniški pogled',
      phone: 'Telefonski pogled',
      diag: 'Kopiraj diagnostiko',
      copied: 'Kopirano',
      close: 'Zapri',
      prev: 'Prejšnje mesto',
      next: 'Naslednje mesto',
      size: 'Velikost besedila',
      none: 'Tukaj ni ničesar',
      newer: 'Nova različica Phone View',
      how: 'Kako posodobiti',
      oldCopy:
        'Deluje stara kopija Ikariam Phone View. Izbriši jo iz mape Userscripts in znova naloži stran.',
    },
    // Serbian
    sr: {
      goTo: 'Idi na koordinate',
      season: 'Sezonski izgled',
      friends: 'Prijatelji',
      editFriends: 'Izmeni listu prijatelja',
      inventory: 'Inventar',
      ships: 'Trgovački brodovi',
      finances: 'Finansije',
      chat: 'Čet saveza',
      ownName: 'Srpski',
      language: 'Jezik',
      automatic: 'Automatski',
      city: 'Grad',
      island: 'Ostrvo',
      world: 'Svet',
      advisors: 'Savetnici',
      more: 'Više',
      buildings: 'Zgrade',
      buildingNames: 'Imena i nivoi zgrada',
      cities: 'Moji gradovi',
      trade: 'Gradovi i trgovina',
      military: 'Vojska',
      research: 'Istraživanje',
      diplomacy: 'Diplomatija',
      news: 'Novosti',
      info: 'Informacije i radnje',
      cityMenu: 'Meni grada',
      gameMenu: 'Meni igre',
      view: 'Prikaz',
      desktop: 'Pređi na prikaz za računar',
      phone: 'Prikaz za telefon',
      diag: 'Kopiraj dijagnostiku',
      copied: 'Kopirano',
      close: 'Zatvori',
      prev: 'Prethodni grad',
      next: 'Sledeći grad',
      size: 'Veličina teksta',
      none: 'Ovde nema ničega',
      newer: 'Nova verzija Phone View',
      how: 'Kako ažurirati',
      oldCopy:
        'Radi stara kopija Ikariam Phone View. Obriši je iz fascikle Userscripts i ponovo učitaj stranicu.',
    },
    // Swedish
    sv: {
      goTo: 'Gå till koordinater',
      season: 'Säsongsutseende',
      friends: 'Vänner',
      editFriends: 'Redigera vänlistan',
      inventory: 'Lager',
      ships: 'Handelsskepp',
      finances: 'Ekonomi',
      chat: 'Allianschatt',
      ownName: 'Svenska',
      language: 'Språk',
      automatic: 'Automatiskt',
      city: 'Stad',
      island: 'Ö',
      world: 'Värld',
      advisors: 'Rådgivare',
      more: 'Mer',
      buildings: 'Byggnader',
      buildingNames: 'Byggnadernas namn och nivåer',
      cities: 'Mina städer',
      trade: 'Städer och handel',
      military: 'Militär',
      research: 'Forskning',
      diplomacy: 'Diplomati',
      news: 'Nytt',
      info: 'Info och åtgärder',
      cityMenu: 'Stadsmeny',
      gameMenu: 'Spelmeny',
      view: 'Visning',
      desktop: 'Byt till datorvy',
      phone: 'Telefonvy',
      diag: 'Kopiera diagnostik',
      copied: 'Kopierat',
      close: 'Stäng',
      prev: 'Föregående stad',
      next: 'Nästa stad',
      size: 'Textstorlek',
      none: 'Här finns inget',
      newer: 'Ny version av Phone View',
      how: 'Så uppdaterar du',
      oldCopy:
        'En gammal kopia av Ikariam Phone View körs. Ta bort den från mappen Userscripts och ladda om sidan.',
    },
    // Turkish
    tr: {
      goTo: 'Koordinatlara git',
      season: 'Mevsimlik görünüm',
      friends: 'Arkadaşlar',
      editFriends: 'Arkadaş listesini düzenle',
      inventory: 'Envanter',
      ships: 'Ticaret gemileri',
      finances: 'Maliye',
      chat: 'İttifak sohbeti',
      ownName: 'Türkçe',
      language: 'Dil',
      automatic: 'Otomatik',
      city: 'Şehir',
      island: 'Ada',
      world: 'Dünya',
      advisors: 'Danışmanlar',
      more: 'Diğer',
      buildings: 'Binalar',
      buildingNames: 'Bina adları ve seviyeleri',
      cities: 'Şehirlerim',
      trade: 'Şehirler ve ticaret',
      military: 'Ordu',
      research: 'Araştırma',
      diplomacy: 'Diplomasi',
      news: 'Yenilikler',
      info: 'Bilgi ve işlemler',
      cityMenu: 'Şehir menüsü',
      gameMenu: 'Oyun menüsü',
      view: 'Görünüm',
      desktop: 'Bilgisayar görünümüne geç',
      phone: 'Telefon görünümü',
      diag: 'Tanılama bilgilerini kopyala',
      copied: 'Kopyalandı',
      close: 'Kapat',
      prev: 'Önceki şehir',
      next: 'Sonraki şehir',
      size: 'Yazı boyutu',
      none: 'Burada bir şey yok',
      newer: 'Yeni Phone View sürümü',
      how: 'Nasıl güncellenir',
      oldCopy:
        "Ikariam Phone View'ün eski bir kopyası çalışıyor. Onu Userscripts klasöründen sil ve sayfayı yenile.",
    },
    // Traditional Chinese
    zh: {
      goTo: '前往座標',
      season: '季節外觀',
      friends: '好友',
      editFriends: '編輯好友名單',
      inventory: '物品欄',
      ships: '商船',
      finances: '財政',
      chat: '聯盟聊天',
      ownName: '繁體中文',
      language: '語言',
      automatic: '自動',
      city: '城市',
      island: '島嶼',
      world: '世界',
      advisors: '顧問',
      more: '更多',
      buildings: '建築',
      buildingNames: '建築名稱與等級',
      cities: '我的城市',
      trade: '城市與貿易',
      military: '軍事',
      research: '研究',
      diplomacy: '外交',
      news: '新消息',
      info: '資訊與操作',
      cityMenu: '城市選單',
      gameMenu: '遊戲選單',
      view: '檢視',
      desktop: '切換到電腦版',
      phone: '手機版',
      diag: '複製診斷資訊',
      copied: '已複製',
      close: '關閉',
      prev: '上一個城市',
      next: '下一個城市',
      size: '文字大小',
      none: '這裡沒有內容',
      newer: 'Phone View 有新版本',
      how: '如何更新',
      oldCopy:
        '舊版的 Ikariam Phone View 正在執行。請從 Userscripts 資料夾刪除它，然後重新載入頁面。',
    },
  };
  // Gameforge names some languages after a country.
  const LANGUAGE_OF_CODE = {
    ae: 'ar',
    br: 'pt',
    cz: 'cs',
    dk: 'da',
    gr: 'el',
    il: 'he',
    se: 'sv',
    si: 'sl',
    tw: 'zh',
    us: 'en',
    yu: 'sr',
  };
  // The game's word for "help" in its top menu. Players can choose another language than the
  // server's in the game's options, and the word changes with it. Only the Latvian one was read
  // from a real page; an unknown word is no problem, the next clue is used then.
  const LANGUAGES_OF_HELP = {
    help: ['en', 'nl'],
    hilfe: ['de'],
    palīdzība: ['lv'],
    aide: ['fr'],
    ayuda: ['es'],
    aiuto: ['it'],
    ajuda: ['pt'],
    ajutor: ['ro'],
    hjælp: ['da'],
    hjelp: ['no'],
    hjälp: ['sv'],
    pagalba: ['lt'],
    pomoc: ['pl', 'cs', 'sk'],
    pomoč: ['sl'],
    pomoć: ['sr'],
    помощь: ['ru'],
    помощ: ['bg'],
    βοήθεια: ['el'],
    yardım: ['tr'],
  };
  const readCode = (pattern, text) => {
    const match = pattern.exec(text || '');
    return match ? LANGUAGE_OF_CODE[match[1]] || match[1] : '';
  };
  // Which language the game is shown in: by a word on the page, then by its styles, which have
  // names such as compiled-lv-city.css, then by the server's address.
  function detectLanguage() {
    const styleLanguage = Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
      .map((styleLink) => readCode(/compiled-([a-z]{2})-/, styleLink.getAttribute('href')))
      .find((code) => TEXTS[code]);
    const serverLanguage = readCode(/-([a-z]{2})\./, location.hostname);
    const helpLink = document.querySelector('#GF_toolbar .ikhelp a');
    const helpWord = helpLink ? helpLink.textContent.trim().toLowerCase() : '';
    const possible = LANGUAGES_OF_HELP[helpWord] || [];
    const likely = [styleLanguage, serverLanguage].filter((code) => TEXTS[code]);
    return likely.find((code) => possible.includes(code)) || possible[0] || likely[0] || 'en';
  }

  function main() {
    if (!document.getElementById('worldview')) {
      return; // login or error page
    }
    /* ---------- settings ---------- */
    const store = {
      get(name, fallback) {
        try {
          const saved = localStorage.getItem('ipv.' + name);
          return saved === null ? fallback : saved;
        } catch (error) {
          return fallback;
        }
      },
      set(name, value) {
        try {
          localStorage.setItem('ipv.' + name, value);
        } catch (error) {
          /* private mode */
        }
      },
    };

    // chosen under More > Language; empty means the language of the game
    const chosenLanguage = TEXTS[store.get('language', '')] ? store.get('language', '') : '';
    const language = chosenLanguage || detectLanguage();
    const texts = TEXTS[language];
    // Arabic and Hebrew: our lists and texts run from right to left. The bars keep their order.
    const textDirection = language === 'ar' || language === 'he' ? 'rtl' : 'ltr';

    if (isOldCopyRunning) {
      const warning = document.createElement('div');
      warning.style.cssText =
        'position:fixed;left:0;right:0;top:0;z-index:2147483646;padding:14px;background:#a3261b;color:#fff;font:600 16px sans-serif';
      warning.textContent = texts.oldCopy;
      warning.onclick = () => warning.remove();
      document.body.appendChild(warning);
      return;
    }

    /* ---------- small helpers ---------- */
    const find = (selector, parent) => (parent || document).querySelector(selector);
    const findAll = (selector, parent) =>
      Array.from((parent || document).querySelectorAll(selector));
    const root = document.documentElement;
    function make(tag, className, text) {
      const element = document.createElement(tag);
      if (className) {
        element.className = className;
      }
      if (text !== undefined) {
        element.textContent = text;
      }
      if (tag === 'button') {
        element.type = 'button';
      }
      return element;
    }
    const isShown = (element) => {
      const box = element.getBoundingClientRect();
      return box.width > 0 && box.height > 0 && getComputedStyle(element).visibility !== 'hidden';
    };
    const cleanText = (text) => (text || '').replace(/\s+/g, ' ').trim();
    const clamp = (value, lowest, highest) => Math.min(highest, Math.max(lowest, value));
    // The smallest box around several others: start empty, then add each one.
    const makeBounds = () => ({
      left: Infinity,
      top: Infinity,
      right: -Infinity,
      bottom: -Infinity,
    });
    function addToBounds(bounds, box) {
      bounds.left = Math.min(bounds.left, box.left);
      bounds.top = Math.min(bounds.top, box.top);
      bounds.right = Math.max(bounds.right, box.right);
      bounds.bottom = Math.max(bounds.bottom, box.bottom);
    }
    const writeTransform = (left, top, scale) =>
      `translate(${left.toFixed(1)}px,${top.toFixed(1)}px) scale(${scale.toFixed(4)})`;
    // Press one of the game's own buttons the way a tap does.
    function press(element) {
      ['mousedown', 'mouseup'].forEach((type) =>
        element.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true })),
      );
      element.click();
    }
    const SVG = 'http://www.w3.org/2000/svg';
    function icon(drawing) {
      const svg = document.createElementNS(SVG, 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS(SVG, 'path');
      path.setAttribute('d', drawing);
      svg.appendChild(path);
      return svg;
    }
    const ICONS = {
      city: 'M3 10 12 4l9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 21h18',
      island: 'M3 19q9-7 18 0M12 15V8M12 8q-4-4-7-1M12 8q4-4 7-1M12 8q0-4 3-5',
      world: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3q-5 9 0 18M12 3q5 9 0 18',
      advisors: 'M6 3h12v18H6zM9 8h6M9 12h6M9 16h4',
      more: 'M4 7h16M4 12h16M4 17h16',
      prev: 'M15 5l-7 7 7 7',
      next: 'M9 5l7 7-7 7',
      ship: 'M3 16h18l-3 5H6zM12 3v13M12 4q7 4 6 9h-6M12 7q-5 2-6 6h6',
      close: 'M6 6l12 12M18 6L6 18',
      down: 'M6 9l6 6 6-6',
      player: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4 21q1-7 8-7t8 7',
      help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3q-1 .5-1 1.7M12 17v.01',
      ambrosia: 'M8 3h8M9 3v5q-4 2-4 7 0 6 7 6t7-6q0-5-4-7V3M5.5 14h13',
      highscore: 'M7 4h10v6a5 5 0 0 1-10 0zM7 6H4q0 5 4 5M17 6h3q0 5-4 5M12 15v5M8 20h8',
      options:
        'M4 7h9M17 7h3M4 17h3M11 17h9M15 5a2 2 0 1 0 0 4 2 2 0 0 0 0-4M9 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4',
      notes: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',
      forum: 'M4 5h16v11h-9l-5 4v-4H4zM8 10h8',
      logout: 'M13 4H5v16h8M10 12h11M17 8l4 4-4 4',
      version: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 11v6M12 7.5v.01',
      serverTime: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7v5l3 3',
      desktop: 'M3 4h18v12H3zM12 16v4M8 20h8',
      names: 'M3 5h18v10h-6l-3 4-3-4H3zM7 10h10',
      copy: 'M9 8h11v13H9zM15 8V3H4v13h5',
      update: 'M12 4v11M7 11l5 5 5-5M4 20h16',
      other: 'M12 4l8 8-8 8-8-8z',
      chest: 'M4 10q0-5 5-5h6q5 0 5 5v9H4zM4 11h16M10 11v3h4v-3',
      coins: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
      season: 'M12 3v18M4 7.5l16 9M20 7.5l-16 9',
      event: 'M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3-5.6-3.1-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z',
    };

    /* ---------- desktop view: only a button to come back ---------- */
    const styleElement = find('#ipv-style');
    if (store.get('off', '0') === '1') {
      styleElement.textContent =
        '#ipv-back{position:fixed;left:12px;bottom:12px;z-index:2147483000;font:600 28px sans-serif;padding:20px 28px;border:2px solid #6b3f14;border-radius:14px;background:#fbeecb;color:#4a2a0c}';
      document.head.appendChild(styleElement);
      const button = make('button', '', texts.phone);
      button.id = 'ipv-back';
      button.onclick = () => {
        store.set('off', '0');
        location.reload();
      };
      document.body.appendChild(button);
      return;
    }

    /* ---------- styles ---------- */
    styleElement.textContent = `
html.ipv,
html.ipv body {
  position: fixed !important;
  inset: 0 !important;
  width: 100% !important;
  min-width: 0 !important;
  height: 100% !important;
  margin: 0 !important;
  overflow: hidden !important;
  -webkit-text-size-adjust: 100%;
}
html.ipv #container {
  position: absolute !important;
  inset: 0 !important;
  width: 100% !important;
  min-width: 0 !important;
  height: 100% !important;
  margin: 0 !important;
  overflow: hidden !important;
}
/* names of the buildings in the city; the letters stay the same size while the map is zoomed */
html.ipv #locations .cityScroll {
  display: none !important;
}
#ipv-names {
  position: absolute;
  left: 0;
  top: 0;
  z-index: 600;
  pointer-events: none;
}
#ipv-names > div {
  position: absolute;
  box-sizing: border-box;
  width: max-content;
  max-width: 160px;
  padding: 0.1em 0.4em;
  transform: translateX(-50%);
  border: 0.1em solid #a8743a;
  border-radius: 0.4em;
  background: rgba(253, 243, 215, 0.92);
  color: #4a2a0c;
  font: 600 calc(10.5px / max(var(--ipv-scale, 1), 0.42))/1.1 -apple-system, sans-serif;
  text-align: center;
  overflow-wrap: anywhere;
}
#ipv-names b {
  color: #a3261b;
  font-weight: 800;
}
/* moved away, not removed: their buttons and numbers are still used */
html.ipv #header,
html.ipv #GF_toolbar,
html.ipv .slot_menu,
html.ipv #js_viewCityMenu,
html.ipv #js_viewFriends,
html.ipv #dropDown_js_citySelectContainer {
  position: fixed !important;
  left: -6000px !important;
  right: auto !important;
  visibility: hidden !important;
  pointer-events: none !important;
}
html.ipv #footer,
html.ipv #breadcrumbs,
html.ipv #eventDiv {
  display: none !important;
}
html.ipv #worldview {
  position: fixed !important;
  left: var(--ipv-l, 0px) !important;
  right: 0 !important;
  top: var(--ipv-top, 96px) !important;
  bottom: var(--ipv-bot, 58px) !important;
  width: auto !important;
  min-width: 0 !important;
  height: auto !important;
  margin: 0 !important;
  overflow: hidden !important;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
}
html.ipv body:is(#city, #island) #worldview {
  touch-action: none;
}
html.ipv body:is(#city, #island) #scrollcover {
  overflow: visible !important;
}

/* game windows: the whole space between the bars. The box scrolls, not the game's inner panel. */
html.ipv .templateView,
html.ipv .ipv-anchor {
  transform: none !important;
  position: fixed !important;
  left: var(--ipv-l, 0px) !important;
  right: auto !important;
  top: calc(var(--ipv-top, 96px) + 11px) !important;
  bottom: auto !important;
  width: 0 !important;
  min-width: 0 !important;
  height: 0 !important;
  min-height: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  background: none !important;
  overflow: visible !important;
}
html.ipv .mainContentBox {
  position: fixed !important;
  left: var(--ipv-l, 0px) !important;
  right: 0 !important;
  top: var(--ipv-top, 96px) !important;
  bottom: var(--ipv-bot, 58px) !important;
  width: auto !important;
  height: auto !important;
  max-height: none !important;
  margin: 0 !important;
  padding: 0 !important;
  overflow: auto !important;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  background: #fdf7dd !important;
  box-sizing: border-box;
}
html.ipv.ipv-side .mainContentBox {
  bottom: calc(var(--ipv-bot, 58px) + 42px) !important;
}
html.ipv .mainContentBox > .mainHeader {
  position: sticky !important;
  left: 0 !important;
  top: 0 !important;
  z-index: 20;
  width: 100% !important;
  height: auto !important;
  min-height: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  background: #e6bd80 !important;
  border-bottom: 1px solid #b98947;
}
html.ipv .mainContentBox > .mainHeader h3 {
  float: none !important;
  box-sizing: border-box !important;
  width: auto !important;
  height: auto !important;
  min-height: 38px !important;
  margin: 0 !important;
  padding: 9px 52px !important;
  font-size: 17px !important;
  line-height: 20px !important;
  text-align: center;
  white-space: normal;
}
/* some windows leave their title bar empty: nameWindow finds a name in the window */
html.ipv .mainContentBox > .mainHeader h3[data-ipv-name]::before {
  content: attr(data-ipv-name);
}
html.ipv .mainContentBox > .mainHeader .close {
  display: none !important;
}
html.ipv .mainContentBox .mainContentScroll {
  position: static !important;
  width: auto !important;
  height: auto !important;
  min-height: 0 !important;
  max-height: none !important;
  overflow: visible !important;
  background: none !important;
}
html.ipv .mainContentBox .scroll_area,
html.ipv .mainContentBox .scroll_disabled,
html.ipv .mainContentBox > .mainContentFooter,
html.ipv .mainContentBox > .footer {
  display: none !important;
}
html.ipv .mainContentBox .mainContent {
  position: relative !important;
  left: 0 !important;
  top: 0 !important;
  height: auto !important;
  min-height: 0 !important;
  margin: 0 !important;
  box-sizing: border-box !important;
  overflow: visible !important;
  zoom: var(--ipv-z, 0.73);
  width: var(--ipv-w, 540px) !important;
  padding: 8px !important;
}
html.ipv
  .mainContent
  :is(
    .contentBox01h:not(.ipv-whole),
    .contentBox01h:not(.ipv-whole) > .header,
    .contentBox01h:not(.ipv-whole) > .content,
    .buildingDescription
  ) {
  width: auto !important;
  max-width: 100% !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
  box-sizing: border-box !important;
}
html.ipv .mainContent .contentBox01h:not(.ipv-whole) {
  background: none !important;
  border: 1px solid #cfa566 !important;
  margin-bottom: 12px !important;
}
html.ipv .mainContent .contentBox01h:not(.ipv-whole) > .header {
  background: #efd3a0 !important;
  height: auto !important;
  min-height: 0 !important;
  margin: 0 !important;
  padding: 7px 8px !important;
  line-height: 18px !important;
}
html.ipv .mainContent .contentBox01h:not(.ipv-whole) > .content {
  background: none !important;
  padding: 4px 6px !important;
}
html.ipv .mainContent .contentBox01h:not(.ipv-whole) > .footer {
  display: none !important;
}
html.ipv .mainContent .buildingDescription {
  height: auto !important;
  display: flow-root !important;
} /* the frame goes around its floating lists too */
/* two offers under each other need the room of two */
html.ipv .mainContent .contentBox01h:not(.ipv-whole) :is(.premiumOfferBox, .premiumOffer) {
  height: auto !important;
}
/* Boxes go around their floating parts, or those push the next box aside. This rule must be weak
   (:where, no !important): the game hides boxes with display: none, and they have to stay hidden. */
:where(html.ipv .mainContent :is(.contentBox01h, .ipv-whole, div.premiumOfferBox, div.premiumOffer)) {
  display: flow-root;
}
/* The folder buttons of the messages take two rows on a phone. Whatever is above the list gets as high
   as they are, and the list starts under them. */
html.ipv .mainContent :has(.filterEntry) {
  height: auto !important;
}
:where(html.ipv .mainContent) .contentBox01h {
  clear: both;
}
/* The video in the amphitheatre: as wide as the screen, or as high as it when the phone is on its side.
   Safari passes the window's zoom on to the page inside a frame, and that page then draws the video too
   small in its corner. So the frame's own zoom takes the window's zoom back. */
html.ipv #cinema #playerBox :is(iframe, video) {
  zoom: calc(1 / var(--ipv-z, 1));
  box-sizing: border-box !important;
  width: 100% !important;
  max-width: calc((100vh - var(--ipv-top, 60px) - var(--ipv-bot, 0px) - 60px) * 16 / 9) !important;
  height: auto !important;
  aspect-ratio: 16 / 9;
  margin: 6px auto !important;
}
html.ipv #cinema #playerBox div:has(iframe, video) {
  width: auto !important;
  height: auto !important;
  margin: 0 !important;
}
html.ipv #cinema #playerControls {
  box-sizing: border-box;
  width: auto !important;
  margin: 0 !important;
}
/* what the game says after the video: under it, so that it's never cut off */
html.ipv #cinema .playbox {
  position: relative !important;
  top: 0 !important;
  left: 0 !important;
  width: auto !important;
  margin: 10px !important;
}
html.ipv #cinema .theater_rewards_bg {
  height: auto !important;
  min-height: 0 !important;
}
/* A building that is being upgraded: its frame goes around the level, the time and the buttons */
html.ipv .mainContent #upgradeInProgress.upgrading_box {
  height: auto !important;
  min-height: 50px;
}
:where(html.ipv .mainContent #upgradeInProgress.upgrading_box) {
  display: flow-root;
}
html.ipv .mainContent #upgradeInProgress .isUpgrading {
  margin-left: 6px !important;
  margin-right: 6px !important;
}
html.ipv .mainContent #upgradeInProgress .isUpgrading:has(.buildingSpeedupButton) {
  margin-right: 42px !important;
}
/* Trade routes: the state and its button take their own row, and the goods start under them */
html.ipv .mainContent .tradeRouteBox .tradeRoute {
  height: auto !important;
  min-height: 42px;
}
:where(html.ipv .mainContent .tradeRouteBox .tradeRoute) {
  display: flow-root;
}
html.ipv .mainContent .tradeRouteBox .tradeRoute .row_container.status {
  clear: left;
  margin-left: 40px;
}
html.ipv .mainContent .tradeRouteBox .tradeRoute .row_container:is(.save, .delete) {
  width: auto !important;
  padding: 8px 0 0 8px !important;
}
html.ipv .mainContent .tradeRouteBox .tradeRoute .select_container:is(.startCity, .endCity) select {
  max-width: 177px !important;
  font-size: 12px !important;
}
html.ipv .mainContent .tradeRouteBox .add_info .tradegood select {
  max-width: 84px !important;
  font-size: 11px !important;
}
/* The pirate fortress's scroll as wide as the window, with fewer players on it, instead of a small one */
html.ipv #pirateFortress .pirateHeader {
  width: auto !important;
  margin: 0 !important;
  background-size: 100% 100% !important;
}
html.ipv #pirateFortress .pirateHeader .resources {
  left: 50px !important;
  right: 50px !important;
  width: auto !important;
}
html.ipv #pirateFortress .pirateHeader .resources .time {
  left: 26% !important;
}
html.ipv #pirateFortress .pirateHeader .resources .pirateCrew {
  left: 56% !important;
}
html.ipv #pirateFortress .pirateHeader .resources .pirateCrewBonus {
  left: 80px !important;
  right: auto !important;
}
html.ipv #pirateFortress .pirateHeader a.next {
  left: 28px !important;
}
html.ipv #pirateFortress .pirateHeader a.previous {
  right: 28px !important;
}
html.ipv #pirateFortress .pirateHeader .pirateHighscoreContainer {
  left: 100px !important;
  right: 100px !important;
  width: auto !important;
}
/* The inventory: the chosen thing under the list, not beside it, so that both can be bigger */
html.ipv #inventory .inventoryDetailsBox {
  top: 0 !important;
  left: 0 !important;
  width: 572px !important;
  margin-top: 10px !important;
}
html.ipv #inventory .inventoryDetailsBox .header {
  background-size: 100% 100% !important;
}
/* The security code: picture, field and button under each other, as wide as the screen */
html.ipv .mainContent .ipv-code-frame {
  float: none !important;
  position: static !important;
  width: auto !important;
  max-width: none !important;
  height: auto !important;
  margin: 0 !important;
  text-align: center !important;
}
html.ipv .mainContent .ipv-code {
  float: none !important;
  position: static !important;
  box-sizing: border-box !important;
  width: 100% !important;
  max-width: none !important;
  margin: 10px auto !important;
}
html.ipv .mainContent img.ipv-code {
  height: auto !important;
}
html.ipv .mainContent :is(input, a, button).ipv-code {
  height: 56px !important;
  padding: 0 10px !important;
  text-align: center !important;
  font-size: 26px !important;
}
html.ipv .mainContent :is(a, button, [type='submit'], [type='button']).ipv-code {
  line-height: 50px !important;
}
/* The joint battle against a sea monster: the way into the fight is a line of plain text in the game,
   and easy to miss. Here it looks like the button that it is. */
html.ipv #abyssalAmbush .event_center .event_right_block {
  box-sizing: border-box;
  width: 100% !important;
  margin: 0 !important;
  padding: 0 15px;
}
html.ipv #abyssalAmbush .event_monster_fight_now.ipv-fight,
html.ipv #abyssalAmbush .event_monster_fight_now a.ipv-fight {
  display: block !important;
  box-sizing: border-box !important;
  width: 100% !important;
  height: auto !important;
  margin: 12px 0 !important;
  padding: 14px 10px !important;
  border: 3px double #5d4c2f !important;
  border-top-color: #c9a584 !important;
  border-left-color: #c9a584 !important;
  background: #eccf8e !important;
  color: #542c0f !important;
  font-size: 20px !important;
  font-weight: 700 !important;
  line-height: 24px !important;
  text-align: center !important;
  text-decoration: none !important;
  cursor: pointer;
}
/* IP sharing: the offer and the partners under each other, so that both lists have room */
html.ipv #optionsIPSharing .mainContent .bright_box {
  float: none !important;
  box-sizing: border-box !important;
  width: auto !important;
}
:where(html.ipv #optionsIPSharing .mainContent :is(table, tbody, tr, td):has(.bright_box)) {
  display: block;
}
html.ipv #optionsIPSharing .mainContent :is(table, tbody, tr, td):has(.bright_box) {
  width: auto !important;
}
html.ipv #optionsIPSharing .mainContent .bright_box table {
  width: 100% !important;
}
html.ipv #optionsIPSharing .mainContent .bright_box th {
  white-space: nowrap !important;
}
/* the shop is a page of its own with a fixed width: it is made smaller as a whole */
:where(html.ipv .mainContent #tab_zShop iframe) {
  display: block;
}
/* buying ships: trade ships and freighters stand under each other where there is no room for both */
html.ipv .mainContent .buyTransporter {
  height: auto !important;
  min-height: 0 !important;
  flex-wrap: wrap;
  justify-content: center;
}
/* in the barbarian village the advertisement gets the size of the village on the island */
html.ipv .mainContent .ihh-banner-link {
  display: block !important;
  width: auto !important;
  height: auto !important;
}
/* the battle report's text version */
html.ipv #militaryReportExport .mainContent .contentBox02h {
  width: auto !important;
  background: none !important;
  border: 1px solid #cfa566 !important;
}
html.ipv #militaryReportExport .mainContent .contentBox02h > :is(.header, .content) {
  width: auto !important;
  background: none !important;
}
html.ipv #militaryReportExport .mainContent .contentBox02h > .header {
  background: #efd3a0 !important;
}
html.ipv #militaryReportExport .mainContent textarea {
  width: calc(var(--ipv-w, 480px) * 0.88) !important;
  box-sizing: border-box !important;
}
html.ipv #militaryReportExport .mainContent .contentBox02h > .footer {
  display: none !important;
}
/* The building picture on a window's corner: the game draws it as .templateView::before (40px building)
   and ::after (50px frame), 145px below the window's own origin. Both go into the title bar. */
html.ipv #container .templateView::before,
html.ipv #container .templateView::after {
  position: fixed !important;
  right: auto !important;
  bottom: auto !important;
  margin: 0 !important;
  transform: scale(0.64) !important;
  transform-origin: 0 0 !important;
  pointer-events: none !important;
}
html.ipv #container .templateView::after {
  left: calc(var(--ipv-l, 0px) + 5px) !important;
  top: calc(var(--ipv-top, 96px) + 2px) !important;
  z-index: 101 !important;
}
html.ipv #container .templateView::before {
  left: calc(var(--ipv-l, 0px) + 8px) !important;
  top: calc(var(--ipv-top, 96px) + 5px) !important;
  z-index: 102 !important;
}
html.ipv #container .templateView.ipv-back::before,
html.ipv #container .templateView.ipv-back::after {
  display: none !important;
}
html.ipv .mainContent ul.tabmenu {
  width: 100% !important;
  box-sizing: border-box;
}
html.ipv .mainContent ul.tabmenu > li:not(.tabNextPage):not(.tabPrevPage) {
  width: auto !important;
}
html.ipv .mainContentBox .minimize {
  display: none !important;
}
html.ipv .mainContentBox .mainHeader .back {
  position: absolute !important;
  left: 11px !important;
  top: 9px !important;
  margin: 0 !important;
  transform: scale(1.25) !important;
  transform-origin: 0 0;
  z-index: 3;
}
html.ipv .mainContentBox .mainHeader .back::before {
  content: '';
  position: absolute;
  left: -10px;
  top: -9px;
  width: 44px;
  height: 38px;
}
/* the little "Transport" panel of the city menu */
html.ipv #leftMenu {
  position: static !important;
}
html.ipv #js_transportPanel {
  position: fixed !important;
  left: 8px !important;
  right: 8px !important;
  margin: 0 auto !important;
  top: auto !important;
  bottom: calc(var(--ipv-bot, 58px) + 50px) !important;
  width: auto !important;
  max-width: 440px;
  z-index: 2147482300 !important;
  box-shadow: 0 2px 14px rgba(60, 30, 0, 0.45);
}
html.ipv #js_transportPanel .variableMainHeader {
  height: 36px;
  font-size: 16px;
  line-height: 22px;
}
html.ipv #js_transportPanel .close {
  top: 9px !important;
  right: 10px !important;
  left: auto !important;
  transform: scale(1.4);
}
html.ipv #js_transportPanel .close::before {
  content: '';
  position: absolute;
  inset: -12px;
}
html.ipv #js_transportPanel .variableMainContent {
  max-height: 45vh !important;
  background: #fdf7dd;
}
html.ipv #js_transportPanel .transportPanel_city {
  padding: 9px 8px;
}
html.ipv #js_transportPanel .transportPanel_cityName {
  font-size: 15px;
  line-height: 20px;
}
html.ipv #js_transportPanel .transportPanel_actions {
  gap: 8px;
  zoom: 1.45;
}
html.ipv .mainContent table {
  max-width: 100%;
}

/* upgrade box, town info, build queue: a drawer above the bottom bar */
html.ipv #sidebar {
  position: fixed !important;
  left: 0 !important;
  right: 0 !important;
  top: auto !important;
  bottom: var(--ipv-bot, 58px) !important;
  width: auto !important;
  max-width: none !important;
  height: auto !important;
  margin: 0 !important;
  padding: 42px 0 0 !important;
  max-height: 42px !important;
  box-sizing: border-box;
  overflow: hidden !important;
  background: #f6e4ba !important;
  border-top: 1px solid #b98947;
  box-shadow: 0 -3px 10px rgba(60, 30, 0, 0.3);
  z-index: 2147482000 !important;
}
html.ipv:not(.ipv-side) #sidebar {
  display: none !important;
}
html.ipv.ipv-open #sidebar {
  max-height: 58vh !important;
  overflow-y: auto !important;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}
html.ipv #sidebar #sidebarWidget {
  position: static !important;
  width: auto !important;
  margin: 0 !important;
  padding: 6px 8px 12px !important;
  background: none !important;
}
html.ipv
  #sidebar
  :is(li.accordionItem, .accordionTitle, .accordionContent, .accordionContent > .dynamic) {
  float: none !important;
  width: auto !important;
  max-width: none !important;
  box-sizing: border-box !important;
}
html.ipv #sidebar .accordionContent {
  height: auto !important;
  font-size: 14px;
  background: #fdf7dd !important;
  border: 0 !important;
  padding: 6px 8px 8px !important;
}
html.ipv #sidebar li.accordionItem {
  background: none !important;
  border: 1px solid #cfa566 !important;
  margin: 0 0 8px !important;
  padding: 0 !important;
  height: auto !important;
}
html.ipv #sidebar .accordionTitle {
  background: #e6bd80 !important;
  height: auto !important;
  min-height: 0 !important;
  margin: 0 !important;
  padding: 9px 12px !important;
  line-height: 20px !important;
  font-size: 15px !important;
}
html.ipv #sidebar .accordionContent > .dynamic {
  background: none !important;
  margin: 0 !important;
}
/* The game folds these boxes and remembers it. The drawer scrolls, so here they are always unfolded. */
html.ipv #sidebar :is(.accordionContent, .accordionContent > .dynamic):not(:empty) {
  display: block !important;
  position: static !important;
  visibility: visible !important;
  opacity: 1 !important;
  height: auto !important;
  min-height: 0 !important;
  max-height: none !important;
  transform: none !important;
}
/* the five kinds of research: two beside each other, so that all fit on the screen */
:where(html.ipv:not(.ipv-land) #sidebar #sidebarWidget:has(#researchAdvisorSidebar)) {
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: 8px;
}
html.ipv #sidebar #researchAdvisorSidebar ul {
  width: 209px;
  margin: 0 auto !important;
}
html.ipv:not(.ipv-land) #sidebar #researchAdvisorSidebar ul {
  zoom: 0.88;
}
@media (max-width: 420px) {
  html.ipv:not(.ipv-land) #sidebar #researchAdvisorSidebar ul {
    zoom: 0.72;
  }
}
/* the building queue: a wide row for each building, with buttons big enough for a finger */
html.ipv #sidebar #constructionList :is(.amount, .countdown) {
  width: auto !important;
}
html.ipv #sidebar #constructionList .abort {
  position: relative;
}
html.ipv #sidebar #constructionList .abort::after {
  content: '';
  position: absolute;
  inset: -10px;
}
html.ipv #sidebar .indicator,
html.ipv #sidebar .scroll_area,
html.ipv #sidebar .scroll_disabled {
  display: none !important;
}
#ipv-grip {
  position: fixed;
  left: 0;
  right: 0;
  bottom: var(--ipv-bot, 58px);
  height: 42px;
  z-index: 2147482001;
  display: none;
}
html.ipv-side #ipv-grip {
  display: flex;
}
html.ipv-side.ipv-open #ipv-grip {
  bottom: auto;
  top: var(--ipv-griptop, 40vh);
}

/* pop-ups and transport panel stay on screen */
html.ipv :is(#popupMessage, #multiPopup, #avatarNotes, #chatWindow) {
  position: fixed !important;
  left: 0 !important;
  right: auto !important;
  top: 0 !important;
  bottom: auto !important;
  margin: 0 !important;
  transform-origin: 0 0 !important;
  overflow: visible !important;
  z-index: 2147482500 !important;
}
html.ipv :is(#popupMessage, #multiPopup) {
  touch-action: none;
}
html.ipv #popupMessage > .popupMessage {
  left: 0 !important;
  top: 0 !important;
}

/* The alliance chat takes the whole screen between the bars. fitChat sets the classes and the height. */
html.ipv #chatWindow .ipv-chat-frame {
  position: relative !important;
  left: 0 !important;
  top: 0 !important;
  width: auto !important;
  max-width: none !important;
  height: auto !important;
  min-height: 0 !important;
  margin: 0 !important;
  overflow: visible !important;
  transform: none !important;
  box-sizing: border-box !important;
}
html.ipv #chatWindow .ipv-chat-frame:not(tr, td, tbody, table) {
  background-color: #f7e7c5;
}
html.ipv #chatWindow .ipv-chat-frame:is(tr, td, tbody, table) {
  position: static !important;
}
html.ipv #chatWindow :is(.chat_table, table.ipv-chat-frame) {
  width: 100% !important;
  table-layout: auto !important;
}
html.ipv #chatWindow td:has(.chat_input, .message_chat:not(.userlist_chat)) {
  width: 100% !important;
}
/* what the chat is for: above the messages, not behind them */
html.ipv #chatWindow .chat_info {
  position: static !important;
  margin: 6px 0 !important;
  padding: 6px 8px !important;
}
html.ipv.ipv-typing #chatWindow .chat_info {
  display: none !important;
}
html.ipv #chatWindow .message_chat {
  position: static !important;
  box-sizing: border-box !important;
  width: 100% !important;
  height: var(--ipv-chat, 200px) !important;
  margin: 0 !important;
  font-size: 15px !important;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}
html.ipv #chatWindow .message_chat.userlist_chat {
  width: 100px !important;
  font-size: 13px !important;
  overflow-x: hidden !important;
}
/* under 16px the iPhone zooms the page in as soon as you type */
html.ipv #chatWindow .chat_input {
  position: static !important;
  box-sizing: border-box !important;
  width: 100% !important;
  height: 40px !important;
  margin: 6px 0 !important;
  font-size: 16px !important;
}
html.ipv #chatWindow .chat_send {
  position: static !important;
  height: 40px !important;
  margin: 6px 0 6px 6px !important;
}
html.ipv #chatWindow .yui-resize-handle {
  visibility: hidden !important;
}

/* own bars */
.ipv-ui,
.ipv-ui * {
  box-sizing: border-box;
  font-family: -apple-system, system-ui, sans-serif;
}
.ipv-ui {
  direction: ltr;
}
.ipv-ui[dir='rtl'] {
  direction: rtl;
}
.ipv-ui button {
  appearance: none;
  -webkit-appearance: none;
  margin: 0;
  border: 0;
  background: none;
  color: inherit;
  font-size: inherit;
  line-height: 1.2;
  touch-action: manipulation;
  -webkit-tap-highlight-color: rgba(107, 63, 20, 0.18);
}
.ipv-ui button:focus-visible {
  outline: 3px solid #1d5f8a;
  outline-offset: -3px;
}
.ipv-ui svg {
  width: 24px;
  height: 24px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex: none;
}
#ipv-top {
  position: fixed;
  left: 0;
  right: 0;
  top: 0;
  z-index: 2147482600;
  background: #fbeecb;
  color: #4a2a0c;
  border-bottom: 1px solid #b98947;
}
#ipv-town {
  display: flex;
  align-items: stretch;
  height: 46px;
  background: #7c4a1b;
  color: #fff6dc;
}
#ipv-town button {
  min-width: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
}
#ipv-name {
  flex: 1;
  min-width: 0;
  gap: 5px;
  font-weight: 700;
  font-size: 17px !important;
}
#ipv-name span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
#ipv-name svg {
  width: 16px;
  height: 16px;
}
#ipv-x {
  background: #4f2c0d !important;
}
#ipv-top .row {
  display: flex;
  justify-content: space-between;
  gap: 4px;
  padding: 4px 10px;
  font-size: 13px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
#ipv-top .row + .row {
  padding-top: 0;
  padding-bottom: 5px;
}
#ipv-top .row span {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  white-space: nowrap;
}
#ipv-top .row img {
  width: 18px;
  height: 16px;
  object-fit: contain;
}
#ipv-top .row svg {
  width: 17px;
  height: 17px;
}
#ipv-top .row i {
  font-style: normal;
  font-weight: 500;
  font-size: 11px;
  color: #7a5a35;
}
#ipv-nav {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2147482600;
  display: flex;
  background: #fbeecb;
  color: #4a2a0c;
  border-top: 1px solid #b98947;
  padding-bottom: env(safe-area-inset-bottom, 0);
}
#ipv-nav button {
  flex: 1 1 0;
  min-width: 0;
  height: 57px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  font-size: 11.5px;
  font-weight: 600;
  position: relative;
}
@media (max-width: 359px) {
  #ipv-nav button {
    font-size: 10px;
  }
}
#ipv-nav .nav-picture {
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
}
/* object-position and clip-path cut the drawing out of the game's cream button */
#ipv-nav img {
  flex: none;
  object-fit: none;
}
#ipv-nav .nav-city {
  width: 56px;
  height: 37px;
  object-position: -14px 0;
  clip-path: polygon(0 100%, 0 82%, 5% 80%, 5% 40%, 34% 40%, 38% 24%, 46% 16%, 47% 0, 63% 0, 63% 14%, 56% 16%, 64% 26%, 66% 40%, 95% 40%, 95% 80%, 100% 82%, 100% 100%);
  transform: scale(0.86);
}
#ipv-nav .nav-island {
  width: 68px;
  height: 34px;
  object-position: -8px -3px;
  clip-path: polygon(0 53%, 32% 18%, 50% 2%, 68% 18%, 100% 53%, 50% 100%);
  transform: scale(0.9);
}
#ipv-nav .nav-world {
  width: 32px;
  height: 32px;
  object-position: -28px -3px;
  border-radius: 50%;
}
#ipv-nav .nav-advisors {
  width: 32px;
  height: 32px;
  object-fit: contain;
}
#ipv-nav button[aria-current='true'] {
  background: #efd39a;
}
.ipv-dot::after {
  content: '';
  position: absolute;
  top: 4px;
  left: calc(50% + 13px);
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #c0271a;
  border: 2px solid #fbeecb;
}
#ipv-grip button {
  flex: 1;
  background: #7c4a1b;
  color: #fff6dc;
  font-size: 15px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
#ipv-grip svg {
  width: 18px;
  height: 18px;
  transform: rotate(180deg);
}
html.ipv-open #ipv-grip svg {
  transform: none;
}
#ipv-aa {
  position: fixed;
  right: 4px;
  top: calc(var(--ipv-top, 96px) + 1px);
  z-index: 2147481900;
  width: 44px;
  height: 37px;
  font-size: 17px !important;
  font-weight: 700;
  color: #4a2a0c !important;
  display: none;
}
html.ipv-win #ipv-aa {
  display: block;
}
#ipv-sheet {
  position: fixed;
  inset: 0;
  text-align: start;
  z-index: 2147482700;
  background: rgba(40, 20, 0, 0.5);
  display: flex;
  align-items: flex-end;
}
#ipv-sheet .card {
  width: 100%;
  max-height: 78%;
  display: flex;
  flex-direction: column;
  background: #fdf7dd;
  color: #4a2a0c;
  border-radius: 14px 14px 0 0;
  overflow: hidden;
  padding-bottom: env(safe-area-inset-bottom, 0);
}
#ipv-sheet .head {
  display: flex;
  align-items: center;
  background: #7c4a1b;
  color: #fff6dc;
  font-weight: 700;
  font-size: 17px;
  padding-inline-start: 16px;
}
#ipv-sheet .head span {
  flex: 1;
}
#ipv-sheet .head button {
  width: 52px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
}
#ipv-sheet .body {
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}
#ipv-sheet h4 {
  margin: 0;
  padding: 14px 16px 5px;
  font-size: 13px;
  font-weight: 600;
  color: #7a5a35;
}
#ipv-sheet .item {
  position: relative;
  width: 100%;
  min-height: 50px;
  padding-block: 4px;
  padding-inline: 12px 16px;
  text-align: start;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid #ead9ae;
}
#ipv-sheet .item .label {
  flex: 1;
  min-width: 0;
}
#ipv-sheet .item .picture {
  flex: none;
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #7c4a1b;
}
#ipv-sheet .item .picture > img {
  width: 34px;
  height: 34px;
  object-fit: contain;
}
#ipv-sheet .item .picture > span {
  flex: none;
  background-repeat: no-repeat;
}
#ipv-sheet .item small {
  white-space: nowrap;
  font-size: 13px;
  font-weight: 600;
  color: #a3261b;
}
#ipv-sheet .coordinates {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  direction: ltr;
  border-bottom: 1px solid #ead9ae;
}
#ipv-sheet .coordinates label {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 700;
}
#ipv-sheet .coordinates input {
  flex: 1;
  width: 100%;
  min-width: 0;
  height: 44px;
  margin: 0;
  padding: 0 10px;
  font-size: 18px;
  color: #4a2a0c;
  background: #fff;
  border: 1px solid #b98947;
  border-radius: 8px;
}
#ipv-sheet .coordinates button {
  flex: none;
  width: 52px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff6dc;
  background: #7c4a1b;
  border-radius: 8px;
}
#ipv-sheet .item.on {
  background: #efd39a;
}
#ipv-sheet p {
  margin: 0;
  padding: 18px 16px;
}
#ipv-new {
  position: fixed;
  left: calc(var(--ipv-l, 0px) + 8px);
  right: calc(env(safe-area-inset-right, 0px) + 8px);
  bottom: calc(var(--ipv-bot, 58px) + 50px);
  z-index: 2147482400;
  max-width: 440px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  background: #fdf7dd;
  color: #4a2a0c;
  border: 1px solid #b98947;
  border-radius: 10px;
  box-shadow: 0 2px 14px rgba(60, 30, 0, 0.45);
  font-size: 15px;
  line-height: 1.3;
}
#ipv-new span {
  flex: 1;
  min-width: 0;
  padding: 8px 4px 8px 14px;
}
#ipv-new a {
  padding: 14px 10px;
  color: #1d5f8a;
  font-weight: 700;
}
#ipv-new button {
  width: 46px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
}

/* phone held sideways: one line on top, buttons down the left side, drawer on the right */
html.ipv-land #ipv-top {
  display: flex;
  align-items: center;
  height: 38px;
  padding: 0 env(safe-area-inset-right, 0) 0 env(safe-area-inset-left, 0);
  overflow: hidden;
}
html.ipv-land #ipv-town {
  order: 0;
  flex: 0 0 200px;
  height: 38px;
}
html.ipv-land #ipv-town button {
  min-width: 40px;
}
html.ipv-land #ipv-name {
  font-size: 15px !important;
  min-width: 0 !important;
}
html.ipv-land #ipv-x {
  position: fixed;
  right: 0;
  top: 0;
  height: 38px;
  width: calc(52px + env(safe-area-inset-right, 0px));
  padding-right: env(safe-area-inset-right, 0px);
  z-index: 1;
  color: #fff6dc;
}
html.ipv-land #ipv-top .row {
  flex: 1 1 auto;
  padding: 0 0 0 8px !important;
  gap: 7px;
  font-size: 12px;
}
html.ipv-land #ipv-top .row:last-child {
  padding-right: 8px !important;
}
html.ipv-land.ipv-win #ipv-top .row:last-child {
  visibility: hidden;
}
html.ipv-land #ipv-nav {
  top: 38px;
  right: auto;
  bottom: 0;
  flex-direction: column;
  width: calc(66px + env(safe-area-inset-left, 0px));
  padding: 0 0 env(safe-area-inset-bottom, 0) env(safe-area-inset-left, 0);
  border-top: 0;
  border-right: 1px solid #b98947;
}
html.ipv-land #ipv-nav button {
  height: auto;
  min-height: 0;
  font-size: 10px;
  gap: 1px;
}
html.ipv-land #ipv-nav svg {
  width: 22px;
  height: 22px;
}
html.ipv-land .ipv-dot::after {
  top: 3px;
}
html.ipv.ipv-land .mainContentBox {
  right: env(safe-area-inset-right, 0px) !important;
  bottom: 0 !important;
  padding-bottom: 56px !important;
}
html.ipv.ipv-land #sidebar {
  display: none !important;
  left: auto !important;
  right: 0 !important;
  top: var(--ipv-top, 38px) !important;
  bottom: 0 !important;
  width: calc(min(320px, 45vw) + env(safe-area-inset-right, 0px)) !important;
  max-height: none !important;
  padding: 40px env(safe-area-inset-right, 0) env(safe-area-inset-bottom, 0) 0 !important;
  border-left: 1px solid #b98947;
}
html.ipv.ipv-land.ipv-side.ipv-open #sidebar {
  display: block !important;
}
html.ipv-land #ipv-grip {
  left: auto;
  right: calc(env(safe-area-inset-right, 0px) + 8px);
  bottom: calc(env(safe-area-inset-bottom, 0px) + 6px);
  height: 38px;
  width: 180px;
}
html.ipv-land #ipv-grip button {
  border-radius: 19px;
}
html.ipv-land.ipv-open #ipv-grip {
  top: var(--ipv-top, 38px);
  right: 0;
  height: 40px;
  width: calc(min(320px, 45vw) + env(safe-area-inset-right, 0px));
}
html.ipv-land.ipv-open #ipv-grip button {
  border-radius: 0;
  padding-right: env(safe-area-inset-right, 0px);
}
html.ipv-land #ipv-aa {
  right: calc(env(safe-area-inset-right, 0px) + 4px);
}
html.ipv-land.ipv-open #ipv-aa {
  display: none;
}
html.ipv-land #ipv-sheet {
  justify-content: center;
}
html.ipv-land #ipv-sheet .card {
  width: min(480px, 70vw);
  max-height: 94%;
}
html.ipv-land #ipv-sheet .item {
  min-height: 44px;
}
`;
    document.head.appendChild(styleElement);
    root.classList.add('ipv');

    /* ---------- real phone width instead of a shrunken desktop page ---------- */
    const PHONE_WIDTH =
      'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no';
    const isSideways = () => innerWidth > innerHeight && innerHeight < 560; // phone held sideways
    function setViewport() {
      let meta = find('meta[name="viewport"]');
      if (!meta) {
        meta = make('meta');
        meta.name = 'viewport';
        document.head.appendChild(meta);
      }
      // sideways: use the strips beside the notch too
      const wanted = PHONE_WIDTH + (isSideways() ? ', viewport-fit=cover' : '');
      if (meta.content !== wanted) {
        meta.content = wanted;
      }
    }
    setViewport();

    /* ---------- bars ---------- */
    function makeIconButton(id, iconName, label, action) {
      const button = make('button');
      button.id = id;
      button.setAttribute('aria-label', label);
      button.appendChild(icon(ICONS[iconName]));
      button.onclick = action;
      return button;
    }
    const topBar = make('div', 'ipv-ui');
    topBar.id = 'ipv-top';
    const cityBar = make('div');
    cityBar.id = 'ipv-town';
    const cityNameButton = make('button');
    cityNameButton.id = 'ipv-name';
    const cityName = make('span');
    cityNameButton.append(cityName, icon(ICONS.down));
    cityNameButton.onclick = openCitySheet;
    const closeButton = makeIconButton('ipv-x', 'close', texts.close, closeWindow);
    cityBar.append(
      makeIconButton('ipv-prev', 'prev', texts.prev, () => stepCity(-1)),
      cityNameButton,
      makeIconButton('ipv-next', 'next', texts.next, () => stepCity(1)),
      closeButton,
    );
    topBar.appendChild(cityBar);

    // [game counter, second counter shown in brackets, icon]
    const COUNTER_ROWS = [
      [
        ['wood', null, 'wood'],
        ['wine', null, 'wine'],
        ['marble', null, 'marble'],
        ['crystal', null, 'glass'],
        ['sulfur', null, 'sulfur'],
      ],
      [
        ['gold', null, 'gold'],
        ['citizens', 'population', 'citizen'],
        ['freeTransporters', 'maxTransporters', 'transport'],
        ['maxActionPoints', null, 'actionpoints'],
      ],
    ];
    const ICON_PATHS = {
      gold: 'resources/icon_gold.png',
      citizen: 'characters/40h/citizen_r.png',
      actionpoints: 'resources/icon_actionpoints.png',
      transport: 'characters/fleet/40x40/ship_transport_r_40x40.png',
    };
    const ICON_LETTERS = { gold: 'G', citizen: '\u263A', actionpoints: '\u21D2' };
    const counters = [];
    COUNTER_ROWS.forEach((counterRow) => {
      const row = make('div', 'row');
      counterRow.forEach(([counter, extraCounter, iconName]) => {
        const cell = make('span');
        const image = make('img');
        image.alt = '';
        image.onerror = () =>
          image.replaceWith(
            iconName === 'transport'
              ? icon(ICONS.ship)
              : make('i', '', ICON_LETTERS[iconName] || counter.slice(0, 2)),
          );
        image.src =
          '/cdn/all/both/' + (ICON_PATHS[iconName] || 'resources/icon_' + iconName + '.png');
        const number = make('b');
        cell.append(image, number);
        row.appendChild(cell);
        counters.push({ counter, extraCounter, number, cell });
      });
      topBar.appendChild(row);
    });

    // The game's own button pictures. City, island and world are cut out of larger buttons by the
    // styles above. The game has nothing for "more", so that one keeps its symbol.
    const NAV_PICTURES = {
      city: 'layout/btn_city.png',
      island: 'layout/btn_island.jpg',
      world: 'layout/btn_world.jpg',
      advisors: 'minimized/tradeAdvisor.png',
    };
    // One of the game's picture files, or a drawn symbol when the file is gone.
    function loadPicture(path, symbolName) {
      const image = make('img');
      image.alt = '';
      image.onerror = () => image.replaceWith(icon(ICONS[symbolName]));
      image.src = '/cdn/all/both/' + path;
      return image;
    }
    function makeNavPicture(name) {
      const holder = make('span', 'nav-picture');
      if (!NAV_PICTURES[name]) {
        holder.appendChild(icon(ICONS[name]));
        return holder;
      }
      const image = loadPicture(NAV_PICTURES[name], name);
      image.className = 'nav-' + name;
      holder.appendChild(image);
      return holder;
    }
    const navBar = make('nav', 'ipv-ui');
    navBar.id = 'ipv-nav';
    const navButtons = {};
    [
      ['city', openCity],
      ['island', () => openView('island')],
      ['world', () => openView('world')],
      ['advisors', openAdvisorSheet],
      ['more', openMoreSheet],
    ].forEach(([name, action]) => {
      const button = (navButtons[name] = make('button'));
      button.append(makeNavPicture(name), make('span', '', texts[name]));
      button.onclick = action;
      navBar.appendChild(button);
    });
    const gripBar = make('div', 'ipv-ui');
    gripBar.id = 'ipv-grip';
    const gripButton = make('button');
    gripButton.append(make('span', '', texts.info), icon(ICONS.down));
    gripButton.onclick = () => openDrawer(!root.classList.contains('ipv-open'));
    gripBar.appendChild(gripButton);
    const sizeButtonHolder = make('div', 'ipv-ui');
    const sizeButton = make('button', '', 'Aa');
    sizeButton.id = 'ipv-aa';
    sizeButton.setAttribute('aria-label', texts.size);
    sizeButtonHolder.appendChild(sizeButton);
    document.body.append(topBar, navBar, gripBar, sizeButtonHolder);

    /* ---------- numbers and town name, copied from the game's hidden header ---------- */
    const readCounter = (name) => {
      const element =
        document.getElementById('js_GlobalMenu_' + name) ||
        document.getElementById('resources_' + name);
      return element ? cleanText(element.textContent) : '';
    };
    const setText = (element, text) => {
      if (element.textContent !== text) {
        element.textContent = text;
      }
    };
    const findCities = () => findAll('#dropDown_js_citySelectContainer li[selectvalue]');
    function readCityName() {
      const button = find('#js_citySelectContainer .dropDownButton');
      return button ? cleanText(button.textContent) : '';
    }
    function findCurrentCity(list) {
      const selected = list.findIndex((cityItem) =>
        /\b(selected|active)\b/.test(cityItem.className),
      );
      return selected >= 0
        ? selected
        : list.findIndex((cityItem) => cleanText(cityItem.textContent) === readCityName());
    }
    function updateBars() {
      counters.forEach(({ counter, extraCounter, number, cell }) => {
        const value = readCounter(counter);
        const extraValue = extraCounter ? readCounter(extraCounter) : '';
        setText(number, extraValue ? value + ' (' + extraValue + ')' : value);
        cell.style.display = value ? '' : 'none';
      });
      const cityCount = findCities().length;
      setText(cityName, readCityName().replace(/^\[[^\]]*\]\s*/, '') || texts.city);
      find('#ipv-prev').style.visibility = find('#ipv-next').style.visibility =
        cityCount > 1 ? '' : 'hidden';
      navButtons.advisors.classList.toggle(
        'ipv-dot',
        ADVISORS.some((advisor) => hasNews(advisor[1])),
      );
      const view = document.body.id;
      navButtons.city.setAttribute('aria-current', view === 'city');
      navButtons.island.setAttribute('aria-current', view === 'island');
      navButtons.world.setAttribute('aria-current', view === 'worldmap_iso');
    }

    /* ---------- going places: always the game's own links ---------- */
    function openView(view) {
      const id = { city: 'js_cityLink', island: 'js_islandLink', world: 'js_worldMapLink' }[view];
      const link = find('#' + id + ' a') || find('#' + id);
      if (link) {
        press(link);
      } else {
        location.href = '?view=' + { city: 'city', island: 'island', world: 'worldmap_iso' }[view];
      }
    }
    function openCity() {
      if (document.body.id !== 'city') {
        openView('city');
      } else if (findOpenWindow()) {
        closeWindow();
      } else {
        openBuildingSheet();
      }
    }
    let isSwitching = false;
    function pickCity(cityItem) {
      const listButton = find('#js_citySelectContainer .dropDownButton');
      if (!listButton || isSwitching) {
        return;
      }
      isSwitching = true;
      listButton.click(); // the game only accepts a choice while its list is open
      let tries = 0;
      const timer = setInterval(() => {
        if (listButton.classList.contains('active') || ++tries > 12) {
          clearInterval(timer);
          isSwitching = false;
          press(cityItem);
        }
      }, 30);
    }
    function stepCity(step) {
      const cityItems = findCities();
      const current = findCurrentCity(cityItems);
      if (cityItems.length > 1 && current >= 0) {
        pickCity(cityItems[(current + step + cityItems.length) % cityItems.length]);
      } else if (cityItems.length > 1) {
        openCitySheet();
      }
    }

    /* ---------- lists that slide up ---------- */
    function openSheet(title) {
      closeSheet();
      const sheet = make('div', 'ipv-ui');
      sheet.id = 'ipv-sheet';
      sheet.dir = textDirection;
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-label', title);
      const card = make('div', 'card');
      const head = make('div', 'head');
      const body = make('div', 'body');
      head.append(
        make('span', '', title),
        makeIconButton('ipv-sheetx', 'close', texts.close, closeSheet),
      );
      card.append(head, body);
      sheet.appendChild(card);
      sheet.onclick = (event) => {
        if (event.target === sheet) {
          closeSheet();
        }
      };
      document.body.appendChild(sheet);
      return body;
    }
    function closeSheet() {
      const sheet = find('#ipv-sheet');
      if (sheet) {
        sheet.remove();
      }
    }
    const PICTURE_SIZE = 44;
    // Shows the picture that the game has on one of its own elements, small enough for a list.
    // Many of them are one part of a larger picture, so size and position are copied as well.
    // Returns nothing when the game shows no picture there. A size in own is used where the element
    // is larger than its picture.
    function copyPicture(element, own = {}) {
      const style = element && getComputedStyle(element);
      const width = own.width || (style ? parseFloat(style.width) : 0);
      const height = own.height || (style ? parseFloat(style.height) : 0);
      if (!style || !width || !height || style.backgroundImage === 'none') {
        return null;
      }
      const picture = make('span');
      picture.style.width = width + 'px';
      picture.style.height = height + 'px';
      picture.style.backgroundImage = style.backgroundImage;
      picture.style.backgroundPosition = own.width ? '0 0' : style.backgroundPosition;
      picture.style.backgroundSize = style.backgroundSize;
      const scale = Math.min(1, PICTURE_SIZE / width, PICTURE_SIZE / height);
      picture.style.transform = `scale(${scale.toFixed(4)})`;
      return picture;
    }
    function addItem(body, picture, text, action, note, isCurrent) {
      const button = make('button', 'item' + (isCurrent ? ' on' : ''));
      const pictureBox = make('span', 'picture');
      pictureBox.setAttribute('aria-hidden', 'true');
      pictureBox.appendChild(picture);
      button.append(pictureBox, make('span', 'label', text));
      if (note) {
        button.appendChild(make('small', '', note));
      }
      button.onclick = () => {
        closeSheet();
        setTimeout(action, 0); // after this tap, or the game takes it as a tap elsewhere
      };
      body.appendChild(button);
    }
    function openCitySheet() {
      const body = openSheet(texts.cities);
      const cityItems = findCities();
      const current = findCurrentCity(cityItems);
      cityItems.forEach((cityItem, index) =>
        addItem(
          body,
          icon(ICONS.city),
          cleanText(cityItem.textContent),
          () => {
            if (index !== current) {
              pickCity(cityItem);
            }
          },
          '',
          index === current,
        ),
      );
      if (!cityItems.length) {
        body.appendChild(make('p', '', readCityName() || texts.none));
      }
    }
    function openBuildingSheet() {
      const body = openSheet(texts.buildings);
      let buildingCount = 0;
      for (let position = 0; position < 40; position++) {
        const link = document.getElementById('js_CityPosition' + position + 'Link');
        if (!link || /buildingGround/.test(link.getAttribute('href') || '')) {
          continue;
        }
        const nameElement = document.getElementById('js_CityPosition' + position + 'ScrollName');
        const text = cleanText(link.title) || cleanText(nameElement && nameElement.textContent);
        if (!text) {
          continue;
        }
        buildingCount++;
        const image = document.getElementById('js_CityPosition' + position + 'Img');
        addItem(body, copyPicture(image) || icon(ICONS.city), text, () => press(link));
      }
      if (!buildingCount) {
        body.appendChild(make('p', '', texts.none));
      }
    }
    const ADVISORS = [
      ['trade', 'cities'],
      ['military', 'military'],
      ['research', 'research'],
      ['diplomacy', 'diplomacy'],
    ];
    function hasNews(advisor) {
      const link = document.getElementById('js_GlobalMenu_' + advisor);
      return !!link && /alert|active/i.test(link.className);
    }
    function openAdvisorSheet() {
      const body = openSheet(texts.advisors);
      ADVISORS.forEach(([textName, advisor]) => {
        const link = document.getElementById('js_GlobalMenu_' + advisor);
        if (link) {
          addItem(
            body,
            copyPicture(link) || icon(ICONS.advisors),
            texts[textName],
            () => press(link),
            hasNews(advisor) ? texts.news : '',
          );
        }
      });
      addOverviews(body);
    }
    // With a Plus account each advisor has a second page, opened by a small plus beside the picture.
    function addOverviews(body) {
      const overviews = ADVISORS.map(([textName, advisor]) => ({
        text: texts[textName],
        advisorLink: document.getElementById('js_GlobalMenu_' + advisor),
        link: document.getElementById('js_GlobalMenu_' + advisor + 'Premium'),
      })).filter(
        ({ advisorLink, link }) => link && advisorLink && /premium/i.test(advisorLink.className),
      );
      if (!overviews.length) {
        return;
      }
      body.appendChild(make('h4', '', cleanText(overviews[0].link.title) || 'Plus'));
      overviews.forEach(({ text, link }) =>
        addItem(body, copyPicture(link) || icon(ICONS.advisors), text, () => press(link)),
      );
    }
    // The game's top menu has only words, so its entries get a drawn symbol,
    // chosen by the entry's class or, when it has none, by the page it opens.
    const TOOLBAR_ICONS = [
      ['.avatarName', 'player'],
      ['.ikhelp', 'help'],
      ['.premium', 'ambrosia'],
      ['.highscore', 'highscore'],
      ['.options', 'options'],
      ['.notes', 'notes'],
      ['.forum', 'forum'],
      ['.logout', 'logout'],
      ['.version', 'version'],
      ['.serverTime', 'serverTime'],
      ['.footerlinks li', 'advisors'],
      ['a[href*="view=avatarDetails"]', 'player'],
    ];
    function makeMenuPicture(menuItem) {
      const entry = TOOLBAR_ICONS.find(
        ([selector]) => menuItem.matches(selector) || find(selector, menuItem),
      );
      return copyPicture(find('.image', menuItem)) || icon(ICONS[entry ? entry[1] : 'other']);
    }
    function openLanguageSheet() {
      const body = openSheet(texts.language);
      const addLanguage = (code, name) =>
        addItem(
          body,
          icon(ICONS.world),
          name,
          () => {
            store.set('language', code);
            location.reload();
          },
          '',
          code === chosenLanguage,
        );
      addLanguage('', texts.automatic);
      Object.keys(TEXTS)
        .sort((a, b) => TEXTS[a].ownName.localeCompare(TEXTS[b].ownName))
        .forEach((code) => addLanguage(code, TEXTS[code].ownName));
    }
    const CHEST_SIZE = { width: 41, height: 44 };
    // What the game opens from its top bar and right edge, which are hidden here.
    function addHeaderItems(body) {
      const addLink = (link, picture, text) => {
        if (link && text) {
          addItem(body, picture, text, () => press(link));
        }
      };
      const inventoryLink = find('#header .inventory a');
      addLink(
        inventoryLink,
        copyPicture(inventoryLink, CHEST_SIZE) || icon(ICONS.chest),
        texts.inventory,
      );
      addLink(
        find('#header .transporters a'),
        loadPicture(ICON_PATHS.transport, 'ship'),
        texts.ships,
      );
      addLink(find('#js_GlobalMenu_gold'), loadPicture(ICON_PATHS.gold, 'coins'), texts.finances);
      const chatLink = find('#js_viewChat a');
      addLink(chatLink, copyPicture(chatLink) || icon(ICONS.forum), texts.chat);
      if (find('#js_viewFriends')) {
        addItem(body, icon(ICONS.player), texts.friends, openFriendSheet);
      }
      const shopLink = find('#js_GlobalMenu_ambrosia');
      addLink(shopLink, icon(ICONS.ambrosia), shopLink && cleanText(shopLink.textContent));
    }
    // Does the game itself show this? Boxes that only Phone View hides count as shown.
    function isUsedByGame(element) {
      for (let box = element; box && box !== document.body; box = box.parentElement) {
        if (!/^(eventDiv|footer)$/.test(box.id) && getComputedStyle(box).display === 'none') {
          return false;
        }
      }
      return true;
    }
    // Notes such as "The wheel of the gods is waiting!" with the time that is left, and the links
    // of the bar that the game shows during a joint battle.
    function addEvents(body) {
      findAll('#eventDiv .btnIngameCountdown')
        .filter(isUsedByGame)
        .forEach((eventNote) => {
          const words = find('.ingameCountdownText', eventNote);
          const parts = words ? Array.from(words.childNodes, (part) => part.textContent) : [];
          const timeLeft = find('.ingameCountdown', eventNote);
          if (cleanText(parts.join(' '))) {
            addItem(
              body,
              icon(ICONS.event),
              cleanText(parts.join(' ')),
              () => press(eventNote),
              timeLeft ? cleanText(timeLeft.textContent) : '',
            );
          }
        });
      findAll('.abyssalAmbushInfoBar a')
        .filter((link) => isUsedByGame(link) && cleanText(link.textContent))
        .forEach((link) =>
          addItem(body, icon(ICONS.event), cleanText(link.textContent), () => press(link)),
        );
      const seasonLink = find('#eventDiv .js_eventLayoutToggle');
      if (seasonLink && isUsedByGame(seasonLink)) {
        addItem(body, icon(ICONS.season), texts.season, () => press(seasonLink));
      }
    }
    // The friends at the right edge of the desktop page: a tap writes to one.
    function openFriendSheet() {
      const body = openSheet(texts.friends);
      findAll('#js_viewFriends .friends li').forEach((slot) => {
        const messageLink = find('.sendmsg', slot);
        if (messageLink) {
          const picture = copyPicture(find('.image', slot)) || icon(ICONS.player);
          const name = cleanText((find('.name', slot) || {}).textContent);
          const status = find('.activity', slot);
          addItem(
            body,
            picture,
            name || cleanText(messageLink.title),
            () => press(messageLink),
            status ? status.title : '',
          );
        }
      });
      const editLink = find('#js_viewFriends #toggleEdit');
      if (editLink) {
        addItem(body, icon(ICONS.notes), texts.editFriends, () => press(editLink));
      }
    }
    // World map: the game's own fields for coordinates and its list of your islands.
    function openCoordinateSheet() {
      const body = openSheet(texts.goTo);
      const gameFields = ['#inputXCoord', '#inputYCoord'].map((selector) => find(selector));
      const form = make('form', 'coordinates');
      const fields = gameFields.map((gameField, index) => {
        const label = make('label', '', index ? 'Y' : 'X');
        const field = make('input');
        field.inputMode = 'numeric';
        field.maxLength = 3;
        field.value = gameField.value;
        field.onfocus = () => field.select();
        label.appendChild(field);
        form.appendChild(label);
        return field;
      });
      const goButton = make('button');
      goButton.type = 'submit';
      goButton.setAttribute('aria-label', texts.goTo);
      goButton.appendChild(icon(ICONS.next));
      form.appendChild(goButton);
      form.onsubmit = (event) => {
        event.preventDefault();
        if (fields.some((field) => !/^\d+$/.test(field.value.trim()))) {
          return;
        }
        gameFields.forEach((gameField, index) => {
          gameField.value = fields[index].value.trim();
        });
        closeSheet();
        press(find('#mapCoordInput .submitButton'));
      };
      body.appendChild(form);
      const islandList = find('#js_homeCitySelect');
      Array.from(islandList ? islandList.options : []).forEach((option) =>
        addItem(body, icon(ICONS.island), cleanText(option.textContent), () => {
          islandList.value = option.value;
          islandList.dispatchEvent(new Event('change', { bubbles: true }));
        }),
      );
    }
    function openMoreSheet() {
      const body = openSheet(texts.more);
      if (find('#inputXCoord') && find('#inputYCoord') && find('#mapCoordInput .submitButton')) {
        addItem(body, icon(ICONS.world), texts.goTo, openCoordinateSheet);
      }
      if (document.body.id === 'city') {
        const areShown = areNamesShown();
        addItem(
          body,
          icon(ICONS.names),
          texts.buildingNames,
          toggleNames,
          areShown && '\u2713',
          areShown,
        );
      }
      addHeaderItems(body);
      addEvents(body);
      const addMenu = (title, selector) => {
        const seen = new Set();
        const found = [];
        findAll(selector).forEach((menuItem) => {
          if (
            getComputedStyle(menuItem).display === 'none' ||
            find('#setCityBuildingsDraggable, #toggleBuildingInfos', menuItem)
          ) {
            return; // hidden by the game / needs a mouse / building names have an entry of our own
          }
          const link = find('a', menuItem) || menuItem;
          const named = find('.namebox, .name', menuItem);
          const text =
            cleanText(named && named.textContent) ||
            cleanText(link.textContent) ||
            cleanText(link.title || menuItem.title);
          if (text && text.length < 60 && !seen.has(text)) {
            seen.add(text);
            found.push([makeMenuPicture(menuItem), text, find('[onclick]', menuItem) || link]);
          }
        });
        if (found.length) {
          body.appendChild(make('h4', '', title));
        }
        found.forEach(([picture, text, target]) => {
          const isQueue = /constructionList/.test(target.getAttribute('onclick'));
          addItem(body, picture, text, () => (isQueue ? showBuildingQueue(target) : press(target)));
        });
      };
      addMenu(texts.cityMenu, '#js_viewCityMenu li');
      addMenu(texts.gameMenu, '#GF_toolbar li');
      addMenu('Gameforge', '#footer .footerlinks li');
      body.appendChild(make('h4', '', texts.view));
      addItem(body, icon(ICONS.desktop), texts.desktop, () => {
        store.set('off', '1');
        location.reload();
      });
      addItem(
        body,
        icon(ICONS.world),
        texts.language,
        openLanguageSheet,
        chosenLanguage ? texts.ownName : texts.automatic,
      );
      addItem(body, icon(ICONS.copy), texts.diag, copyDiagnostics);
      if (findNewerVersion()) {
        addItem(
          body,
          icon(ICONS.update),
          texts.how,
          () => window.open(GUIDE, '_blank', 'noopener,noreferrer'),
          findNewerVersion(),
        );
      }
      const versionLine = make('p');
      versionLine.id = 'ipv-version';
      body.appendChild(versionLine);
      showVersion();
      checkForUpdate(SHORTEST_WAIT);
    }

    // The game's entry for the building queue switches it on and off, and the queue is in the drawer, which
    // is closed at first. So look if it's there already, and open the drawer at it.
    async function showBuildingQueue(gameEntry) {
      const findQueue = () => find('#sidebar #constructionList');
      const waitForQueue = async (time) => {
        for (let waited = 0; !findQueue() && waited < time; waited += 100) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        return !!findQueue();
      };
      if (!findQueue() && findOpenWindow()) {
        closeWindow(); // the queue doesn't show beside every window
        await waitForQueue(1000);
      }
      if (!findQueue()) {
        press(gameEntry);
        if (!(await waitForQueue(5000))) {
          return;
        }
      }
      fitPage();
      openDrawer(true);
      findQueue().closest('.accordionItem').scrollIntoView();
      placeGrip();
    }

    /* ---------- game windows ---------- */
    // layout width squeezed into the screen: smaller = bigger text
    const LAYOUT_WIDTHS = [480, 400, 340, 560];
    let sizeIndex = clamp(parseInt(store.get('size', '0'), 10) || 0, 0, LAYOUT_WIDTHS.length - 1);
    sizeButton.onclick = () => {
      sizeIndex = (sizeIndex + 1) % LAYOUT_WIDTHS.length;
      store.set('size', sizeIndex);
      fitPage();
    };
    function findOpenWindow() {
      const windows = findAll('.mainContentBox').filter(isShown);
      if (windows.length < 2) {
        return windows[0] || null;
      }
      const middle = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
      return (middle && middle.closest('.mainContentBox')) || windows[windows.length - 1];
    }
    // The game gives its pictures, columns and tables fixed desktop widths. Whatever sticks out past
    // the right edge is narrowed, or moved under its neighbour when too little room is left beside it.
    let changedStyles = [];
    let grownBoxes = new Set(); // made higher by growBoxes
    // how much smaller each scaled element is drawn, and the gap that is left under it
    let scaledElements = new Map();
    function setStyle(element, property, value) {
      changedStyles.push([
        element,
        property,
        element.style.getPropertyValue(property),
        element.style.getPropertyPriority(property),
      ]);
      element.style.setProperty(property, value, 'important');
    }
    function undoStyles() {
      for (const [element, property, oldValue, oldPriority] of changedStyles.reverse()) {
        if (element.style.getPropertyPriority(property) !== 'important') {
          continue; // the game has set its own since
        }
        if (oldValue) {
          element.style.setProperty(property, oldValue, oldPriority);
        } else {
          element.style.removeProperty(property);
        }
      }
      changedStyles = [];
      grownBoxes = new Set();
      findAll('.ipv-whole').forEach((element) => element.classList.remove('ipv-whole'));
      resizeWatcher.disconnect();
      scaledElements = new Map();
    }
    // Draws an element smaller, together with everything in it, and takes back the room it no longer needs.
    function scaleElement(element, width, scale, gap) {
      scaledElements.set(element, { scale, gap });
      setStyle(element, 'transform-origin', '0 0');
      setStyle(element, 'transform', 'scale(' + scale.toFixed(4) + ')');
      setStyle(element, 'margin-right', -Math.ceil(width * (1 - scale)) + 'px');
      setStyle(element, 'margin-bottom', findBottomMargin(element));
      resizeWatcher.observe(element);
    }
    function findBottomMargin(element) {
      const { scale, gap } = scaledElements.get(element);
      return gap - Math.floor(element.offsetHeight * (1 - scale)) + 'px';
    }
    // The height changes when pictures arrive or a list is opened. With the old margin the next box
    // would lie on top of this one.
    function updateScaledHeights() {
      [...scaledElements.keys()].forEach((element) => {
        const margin = findBottomMargin(element);
        if (element.style.marginBottom !== margin) {
          element.style.setProperty('margin-bottom', margin, 'important');
        }
      });
    }
    const resizeWatcher = new ResizeObserver(updateScaledHeights);
    function narrowContent(content, layoutWidth, zoom) {
      const contentBox = content.getBoundingClientRect();
      const layoutPerPixel = layoutWidth / contentBox.width;
      const rightLimit = contentBox.right - 8 / layoutPerPixel;
      // Rows laid out by hand (unit name, slider, number box, button): scale the row, keep its arrangement.
      const shrinkRow = (child) => {
        let row = child.offsetParent;
        if (!row || row === content || !content.contains(row)) {
          row = child.parentElement;
        }
        if (!row || row === content || scaledElements.has(row)) {
          return;
        }
        const rowBox = row.getBoundingClientRect();
        const rightEdge = Math.max(
          ...findAll('*', row)
            .map((element) => element.getBoundingClientRect())
            .filter((box) => box.width)
            .map((box) => box.right),
        );
        const scale = (rightLimit - rowBox.left) / (rightEdge - rowBox.left);
        if (!(scale > 0.4 && scale < 1)) {
          return; // too far out: the whole window is scaled instead
        }
        const width = (rightEdge - rowBox.left) * layoutPerPixel;
        setStyle(row, 'max-width', 'none');
        setStyle(row, 'width', Math.ceil(width) + 'px');
        setStyle(row, 'box-sizing', 'border-box');
        scaleElement(row, width, scale, 0);
      };
      const findInnerRight = (element) => {
        const computed = getComputedStyle(element);
        return (
          element.getBoundingClientRect().right -
          (parseFloat(computed.paddingRight) + parseFloat(computed.borderRightWidth)) /
            layoutPerPixel
        );
      };
      // Pictures in the cells (units, ships) can keep a table too wide even with narrow cells: its last
      // columns would be cut off, so the whole table is made smaller. Much too wide ones scroll instead.
      const shrinkTable = (table, edge) => {
        const tableBox = table.getBoundingClientRect();
        const scale = (edge - tableBox.left) / tableBox.width;
        if (!(scale > 0.4 && scale < 0.998)) {
          return;
        }
        const width = table.offsetWidth;
        setStyle(table, 'max-width', 'none');
        setStyle(table, 'width', width + 'px');
        scaleElement(table, width, scale, 0);
      };
      const narrowTable = (table) => {
        setStyle(table, 'width', '100%');
        setStyle(table, 'min-width', '0');
        setStyle(table, 'max-width', '100%');
        setStyle(table, 'table-layout', 'auto');
        setStyle(table, 'margin-left', '0');
        setStyle(table, 'margin-right', '0');
        findAll('td, th, col', table).forEach((cell) => {
          // the bars of a production table need room for the time that is written on them
          setStyle(cell, 'width', cell.classList.contains('bar_cell') ? '45%' : 'auto');
          setStyle(cell, 'min-width', '0');
          if (cell.tagName !== 'COL') {
            setStyle(cell, 'white-space', 'normal');
            const { backgroundImage, backgroundRepeat } = getComputedStyle(cell);
            if (backgroundImage === 'none' || backgroundRepeat !== 'no-repeat') {
              setStyle(cell, 'padding-left', '3px');
            } // else there is an icon at the left, and the padding keeps the text off it
            setStyle(cell, 'padding-right', '3px');
          }
        });
      };
      const narrowBox = (box, roomLeft) => {
        setStyle(box, 'box-sizing', 'border-box');
        setStyle(box, 'min-width', '0');
        if (roomLeft >= layoutWidth * 0.4) {
          setStyle(box, 'width', Math.floor(roomLeft) + 'px');
        } else {
          setStyle(box, 'float', 'none');
          setStyle(box, 'clear', 'both');
          setStyle(box, 'margin-left', '0');
          setStyle(box, 'margin-right', '0');
          setStyle(box, 'width', 'auto');
        }
        setStyle(box, 'max-width', '100%');
        if (box.tagName === 'IMG') {
          setStyle(box, 'height', 'auto');
        }
      };
      const narrowChildren = (parent) => {
        for (const child of parent.children) {
          if (/^(SCRIPT|STYLE|OPTION|SVG)$/i.test(child.tagName)) {
            continue;
          }
          if (scaledElements.has(child) || child.matches('.pirateHighscoreContainer')) {
            continue; // the row of players is longer than its frame on purpose
          }
          const childBox = child.getBoundingClientRect();
          if (/slider/i.test(child.id + ' ' + child.getAttribute('class'))) {
            if (childBox.width && childBox.right > rightLimit + 1.5) {
              shrinkRow(child);
            }
            continue;
          }
          const edge = /^(TABLE|TEXTAREA|SELECT)$/.test(child.tagName)
            ? Math.min(rightLimit, findInnerRight(parent))
            : rightLimit;
          if (childBox.width && childBox.right > edge + 1.5) {
            const computed = getComputedStyle(child);
            const tagName = child.tagName;
            if (tagName === 'TABLE') {
              narrowTable(child);
              shrinkTable(child, edge);
            } else if (/^(TR|TBODY|THEAD|TFOOT|TD|TH|COL|COLGROUP|CAPTION)$/.test(tagName)) {
              // follows its table
            } else if (computed.position === 'absolute' || computed.position === 'fixed') {
              shrinkRow(child);
            } else if (computed.display !== 'inline') {
              narrowBox(child, (edge - childBox.left) * layoutPerPixel);
            }
          }
          if (scaledElements.has(parent)) {
            return;
          }
          if (
            child.children.length &&
            !scaledElements.has(child) &&
            child.getBoundingClientRect().width
          ) {
            narrowChildren(child);
          }
        }
      };
      const shrink = (box, width) => {
        const boxBounds = box.getBoundingClientRect();
        if (boxBounds.width && !scaledElements.has(box)) {
          shrinkBox(box, width, (rightLimit - boxBounds.left) * layoutPerPixel, zoom);
        }
      };
      const SLIDERS = '.sliderinput, [class*="slider"], [id^="slider"]';
      findAll('.contentBox01h', content).forEach((box) => {
        const isInnermost = !findAll('.contentBox01h', box).some((inner) => find(SLIDERS, inner));
        if (find(SLIDERS, box) && isInnermost) {
          shrink(box, BOX_WIDTH);
        }
      });
      PLACED_BOXES.forEach(([selector, width]) => {
        findAll(selector).forEach((box) => shrink(box, width));
      });
      narrowChildren(content);
    }
    let fittedKey = '';
    let extraWidth = 1;
    // Boxes in which everything is placed by hand for the desktop width: those built around a slider
    // (workers, scientists, training) and the ones listed here. Narrowing them makes their parts lie on
    // top of each other, so they keep the desktop layout and are shrunk as one picture.
    const BOX_WIDTH = 680;
    const PLACED_BOXES = [
      ['#barbarianVillage .contentBox01h:has(.barbarianCityPortrait)', BOX_WIDTH],
      ['#barbarianTruce .contentBox01h', BOX_WIDTH],
      ['#buildingGround .contentBox01h', BOX_WIDTH],
      ['#chronosForge .inner', 650],
      ['#createColony', BOX_WIDTH],
      ['#armyPreview', BOX_WIDTH],
      ['.heliosConfig', BOX_WIDTH],
      ['#tab_inventory', 580],
      ['#js_MilitaryMovementsFleetMovements', BOX_WIDTH],
      ['#militaryAdvisorDetailedReportView #battlefield', 905],
      ['#pirateFortress #tabCrew .contentBox01h', BOX_WIDTH],
      ['#tab_researchAdvisor', BOX_WIDTH],
      ['#shrineOfOlympus .gods', 694],
      ['#townHall .contentBox01h', BOX_WIDTH],
      ['.mainContentBoxZShopSmall #tab_zShop iframe', 750],
      ['.mainContentBoxZShopBig #tab_zShop iframe', 1036],
    ];
    function shrinkBox(box, width, roomLeft, zoom) {
      box.classList.add('ipv-whole');
      setStyle(box, 'width', width + 'px');
      setStyle(box, 'max-width', 'none');
      setStyle(box, 'box-sizing', 'content-box');
      if (roomLeft >= width) {
        scaledElements.set(box, { scale: 1, gap: 10 });
        setStyle(box, 'margin-left', 'auto');
        setStyle(box, 'margin-right', 'auto');
        setStyle(box, 'margin-bottom', findBottomMargin(box));
        return;
      }
      // bigger text asked for: then it may scroll sideways
      const smallestScale = isSideways() ? 0 : [0, 0.75, 0.95, 0][sizeIndex] / zoom;
      const scale = Math.min(1, Math.max(roomLeft / width, smallestScale));
      setStyle(box, 'margin-left', '0');
      scaleElement(box, width, scale, 10);
    }
    function nameWindow(gameWindow) {
      const title = find('.mainHeader h3', gameWindow);
      if (!title) {
        return;
      }
      const nameLine = cleanText(title.textContent)
        ? null
        : find('.event_monster_name', gameWindow);
      const name = nameLine ? cleanText(nameLine.textContent) : '';
      if (!name) {
        title.removeAttribute('data-ipv-name');
      } else if (title.dataset.ipvName !== name) {
        title.dataset.ipvName = name;
      }
    }
    // The game sometimes asks for the code on a picture. It stays for the player to read and type.
    function enlargeSecurityCode(content) {
      const field = find('input[name="captcha" i], input[id*="captcha" i]', content);
      const box = field && (field.closest('.contentBox01h') || field.closest('form'));
      if (!box || !isShown(field)) {
        return;
      }
      const picture = find('img[src*="captcha" i]', box) || find('img:not(.button img)', box);
      const buttons = findAll('.button, [type="submit"], button', box);
      [picture, field, ...buttons].filter(Boolean).forEach((part) => {
        part.classList.add('ipv-code');
        for (let frame = part.parentElement; frame !== box; frame = frame.parentElement) {
          frame.classList.add('ipv-code-frame');
        }
      });
    }
    function fitContent(gameWindow, windowWidth, zoom) {
      const content = gameWindow && find('.mainContent', gameWindow);
      // things hung on the window's corner (the building picture) must move along with the window
      for (
        let ancestor = gameWindow && gameWindow.parentElement;
        ancestor &&
        ancestor !== document.body &&
        ancestor.id !== 'container' &&
        !ancestor.contains(worldView);
        ancestor = ancestor.parentElement
      ) {
        if (
          !ancestor.classList.contains('ipv-anchor') &&
          getComputedStyle(ancestor).position !== 'static'
        ) {
          ancestor.classList.add('ipv-anchor');
        }
      }
      const applyZoom = (widening) => {
        root.style.setProperty('--ipv-z', (zoom / widening).toFixed(4));
        root.style.setProperty('--ipv-w', Math.floor((windowWidth / zoom) * widening) + 'px');
      };
      // start over only for another window, text size or screen; otherwise just look after new content
      const selectedTab = content && find('.tabmenu .selected', content);
      const key = [
        content && (gameWindow.id || '') + (gameWindow.closest('.templateView') || {}).id,
        cleanText(selectedTab && selectedTab.textContent),
        windowWidth,
        zoom,
      ].join('|');
      // A window made smaller to fit in may have got other content, or its pictures: see again what it needs.
      if (key !== fittedKey || extraWidth > 1) {
        const oldScroll = gameWindow ? gameWindow.scrollTop : 0;
        undoStyles();
        fittedKey = key;
        extraWidth = 1;
        applyZoom(1);
        // setting it to the same value would still stop a list that is rolling on
        if (gameWindow && gameWindow.scrollTop !== oldScroll) {
          gameWindow.scrollTop = oldScroll;
        }
      }
      if (!content) {
        return;
      }
      enlargeSecurityCode(content);
      nameWindow(gameWindow);
      findAll('#abyssalAmbush .event_monster_fight_now', content).forEach((line) => {
        const link =
          line.matches('a, button, [onclick]') || line.closest('a') ? line : find('a', line);
        if (link) {
          link.classList.add('ipv-fight');
        }
      });
      // Below this the text can't be read, so what is still too wide scrolls sideways.
      const mostExtra = Math.max(
        1,
        (isSideways() ? 1.7 * LAYOUT_WIDTHS[0] : 640) / (windowWidth / zoom),
      );
      let isCutOff = false;
      for (let round = 0; ; round++) {
        applyZoom(extraWidth);
        narrowContent(content, Math.floor((windowWidth / zoom) * extraWidth), zoom / extraWidth);
        const overflow = gameWindow.scrollWidth / gameWindow.clientWidth;
        if (overflow < 1.01 || sizeIndex === 1 || sizeIndex === 2) {
          break; // bigger text was asked for: a wide table may scroll
        }
        isCutOff = round === 2 || extraWidth === mostExtra;
        if (isCutOff) {
          break;
        }
        extraWidth = Math.min(mostExtra, extraWidth * overflow);
        undoStyles(); // boxes made smaller for the narrower layout would stay too small
      }
      if (sizeIndex !== 1 && sizeIndex !== 2 && !isCutOff && gameWindow.scrollLeft) {
        gameWindow.scrollLeft = 0;
      }
      updateScaledHeights();
      growBoxes(content);
      updateBackButton(gameWindow);
    }
    // Some boxes have a fixed height for the desktop. What takes more rows on a phone would stick out of
    // the frame and lie on the next box, so such a box gets as high as what is in it.
    function growBoxes(content) {
      findAll('.contentBox01h', content).forEach((box) => {
        if (
          !box.offsetHeight ||
          scaledElements.has(box) ||
          box.closest('.ipv-whole') ||
          getComputedStyle(box).overflowY !== 'visible'
        ) {
          return;
        }
        let missing = findMissingHeight(box);
        if (grownBoxes.has(box) && missing < -12) {
          box.style.removeProperty('min-height'); // there is less in it now
          grownBoxes.delete(box);
          missing = findMissingHeight(box);
        }
        if (missing > 3) {
          setStyle(box, 'box-sizing', 'border-box');
          setStyle(box, 'min-height', Math.ceil(box.offsetHeight + missing + 6) + 'px');
          grownBoxes.add(box);
        }
      });
    }
    // How much higher a box has to be for what is in it, in the page's own pixels (before the zoom)
    function findMissingHeight(box) {
      const bounds = box.getBoundingClientRect();
      return ((findLowestEdge(box) - bounds.bottom) * box.offsetHeight) / bounds.height;
    }
    // The bottom of the lowest thing that a box shows. Things placed by hand (pictures on a corner,
    // tooltips) don't count.
    function findLowestEdge(parent) {
      let lowest = -Infinity; // places above the screen are below zero
      for (const child of parent.children) {
        const { position, visibility, overflowY } = getComputedStyle(child);
        const bounds = child.getBoundingClientRect();
        if (position === 'absolute' || position === 'fixed' || visibility === 'hidden') {
          continue;
        }
        if (bounds.width && bounds.height) {
          lowest = Math.max(lowest, bounds.bottom);
        }
        if (overflowY === 'visible') {
          lowest = Math.max(lowest, findLowestEdge(child));
        }
      }
      return lowest;
    }
    // A back button needs the place where the building picture would go.
    function updateBackButton(gameWindow) {
      const templateView = gameWindow.closest('.templateView');
      if (!templateView) {
        return;
      }
      const backButton = find('.mainHeader .back', templateView);
      templateView.classList.toggle('ipv-back', !!backButton && isShown(backButton));
    }

    /* ---------- pop-ups (news, offers, questions): shown whole, scaled to the screen ---------- */
    const popup = { y: 0, lowest: 0, highest: 0, element: null, move: null };
    // The alliance chat is made for a mouse: a small box with fixed sizes. On a phone it takes the width of
    // the screen, and the messages get the height that is left between the bars, or above the keyboard.
    function fitChat() {
      const chatWindow = find('#chatWindow');
      const input = chatWindow && find('.chat_input', chatWindow);
      const isOpen = !!input && [...findAll('*', chatWindow)].some(isShown);
      root.classList.toggle('ipv-typing', isOpen && document.activeElement === input);
      if (!chatWindow) {
        return false;
      }
      chatWindow.classList.toggle('ipv-chat', isOpen);
      if (!isOpen) {
        return false;
      }
      findAll('.chat_input, .message_chat', chatWindow).forEach((part) => {
        for (let frame = part.parentElement; frame !== chatWindow; frame = frame.parentElement) {
          frame.classList.add('ipv-chat-frame');
        }
      });
      const sideways = isSideways();
      const left = sideways ? navBar.offsetWidth : 0;
      const screen = window.visualViewport || { offsetTop: 0, height: innerHeight };
      const top = Math.max(topBar.offsetHeight, screen.offsetTop);
      const bottom = Math.min(
        innerHeight - (sideways ? 0 : navBar.offsetHeight),
        screen.offsetTop + screen.height,
      );
      const width = innerWidth - left;
      const placeChat = (x, y, newWidth) => {
        chatWindow.style.setProperty('width', newWidth + 'px', 'important');
        chatWindow.style.setProperty('transform', writeTransform(x, y, 1), 'important');
        return measureChat();
      };
      // The game may keep the chat in something that is moved itself, so the frame can end up beside the
      // place that it was given: see where it is, and take back the difference.
      const first = placeChat(left, top, width);
      const isOff =
        Math.abs(first.left - left) + Math.abs(first.top - top) + Math.abs(first.width - width) > 1;
      const placed = isOff
        ? placeChat(2 * left - first.left, 2 * top - first.top, 2 * width - first.width)
        : first;
      // everything except the messages keeps its height
      const oldHeight = parseFloat(root.style.getPropertyValue('--ipv-chat')) || 200;
      const messageHeight = Math.max(70, Math.floor(oldHeight + bottom - top - placed.height));
      if (messageHeight !== oldHeight) {
        root.style.setProperty('--ipv-chat', messageHeight + 'px');
      }
      chatPlace = readChatPlace();
      return true;
    }
    // The sides are those of the part that is painted: a table around it doesn't show.
    function measureChat() {
      const frames = findAll('#chatWindow .ipv-chat-frame');
      const painted = frames.find((frame) => !/^(TABLE|TBODY|TR|TD)$/.test(frame.tagName));
      const { top, height } = frames[0].getBoundingClientRect();
      const { left, width } = (painted || frames[0]).getBoundingClientRect();
      return { left, top, width, height };
    }
    let chatPlace = '';
    const readChatPlace = () => {
      if (!find('#chatWindow.ipv-chat .ipv-chat-frame')) {
        return '';
      }
      const { left, top, width } = measureChat();
      return [left, top, width].map(Math.round).join();
    };
    const fitOpenChat = () => {
      if (find('#chatWindow.ipv-chat')) {
        fitChat();
      }
    };
    document.addEventListener('focusin', fitOpenChat);
    document.addEventListener('focusout', () => setTimeout(fitOpenChat, 150)); // after a tap on a button
    if (window.visualViewport) {
      ['resize', 'scroll'].forEach((type) => visualViewport.addEventListener(type, fitOpenChat));
    }

    function fitPopups() {
      popup.element = null;
      const chatFits = fitChat();
      findAll(
        (chatFits ? '' : '#chatWindow, ') + '#avatarNotes, #multiPopup, #popupMessage',
      ).forEach((element) => {
        const parts = findAll('*', element).filter(
          (part) => !/^(SCRIPT|STYLE|OPTION)$/.test(part.tagName),
        );
        if (!parts.some(isShown)) {
          return;
        }
        const oldTransform = element.style.transform;
        element.style.setProperty('transform', 'none', 'important');
        const origin = element.getBoundingClientRect();
        const bounds = makeBounds();
        parts.concat(element).forEach((part) => {
          const partBox = part.getBoundingClientRect();
          if (
            partBox.width < 2 ||
            partBox.height < 2 ||
            partBox.width > 1000 ||
            getComputedStyle(part).visibility === 'hidden'
          ) {
            return;
          }
          addToBounds(bounds, partBox);
        });
        if (bounds.left === Infinity) {
          element.style.transform = oldTransform;
          return;
        }
        const sideways = isSideways();
        const leftEdge = sideways ? navBar.offsetWidth : 0;
        const topEdge = topBar.offsetHeight + 4;
        const roomWidth = innerWidth - leftEdge - 8;
        const roomHeight = innerHeight - topEdge - (sideways ? 4 : navBar.offsetHeight + 4);
        const popupWidth = bounds.right - bounds.left;
        const popupHeight = bounds.bottom - bounds.top;
        const scale = Math.min(
          1,
          roomWidth / popupWidth,
          Math.max(roomHeight / popupHeight, Math.min(0.75, roomWidth / popupWidth)),
        );
        const left =
          leftEdge +
          4 +
          (roomWidth - popupWidth * scale) / 2 -
          (bounds.left - origin.left) * scale -
          origin.left;
        const highest =
          topEdge +
          Math.max(0, (roomHeight - popupHeight * scale) / 3) -
          (bounds.top - origin.top) * scale -
          origin.top;
        const lowest = Math.min(highest, highest + roomHeight - popupHeight * scale);
        const isSamePopup = popup.id === element.id && popup.height === popupHeight;
        Object.assign(popup, {
          id: element.id,
          height: popupHeight,
          element,
          lowest,
          highest,
          y: isSamePopup ? clamp(popup.y, lowest, highest) : highest,
        });
        popup.move = () =>
          element.style.setProperty('transform', writeTransform(left, popup.y, scale), 'important');
        popup.move();
      });
    }
    // a pop-up taller than the screen can be pushed up and down with a finger
    let dragY = null;
    let isDragging = false;
    document.addEventListener(
      'touchstart',
      (event) => {
        dragY =
          popup.element && popup.element.contains(event.target) && event.touches.length === 1
            ? event.touches[0].clientY
            : null;
        isDragging = false;
      },
      { passive: true, capture: true },
    );
    document.addEventListener(
      'touchmove',
      (event) => {
        if (dragY === null || popup.lowest >= popup.highest) {
          return;
        }
        const touchY = event.touches[0].clientY;
        if (!isDragging && Math.abs(touchY - dragY) < 8) {
          return;
        }
        isDragging = true;
        event.preventDefault();
        popup.y = clamp(popup.y + touchY - dragY, popup.lowest, popup.highest);
        dragY = touchY;
        popup.move();
      },
      { passive: false, capture: true },
    );

    function closeWindow() {
      const gameWindow = findOpenWindow();
      const gameButton =
        gameWindow && (find('.mainHeader .close', gameWindow) || find('.close', gameWindow));
      if (gameButton) {
        press(gameButton);
      }
      setTimeout(fitPage, 60);
    }
    function openDrawer(isOpen) {
      root.classList.toggle('ipv-open', isOpen);
      placeGrip();
    }
    function placeGrip() {
      const sidebar = find('#sidebar');
      if (sidebar && root.classList.contains('ipv-open')) {
        root.style.setProperty(
          '--ipv-griptop',
          Math.round(sidebar.getBoundingClientRect().top) + 'px',
        );
      }
    }
    let sidebarKey = '';
    function fitPage() {
      const sideways = isSideways();
      root.classList.toggle('ipv-land', sideways);
      setViewport();
      root.style.setProperty('--ipv-top', topBar.offsetHeight + 'px');
      root.style.setProperty('--ipv-bot', (sideways ? 0 : navBar.offsetHeight) + 'px');
      root.style.setProperty('--ipv-l', (sideways ? navBar.offsetWidth : 0) + 'px');
      const gameWindow = findOpenWindow();
      const windowWidth = (gameWindow && gameWindow.clientWidth) || innerWidth;
      const zoom = sideways
        ? [1, 1.2, 1.45, 0.85][sizeIndex]
        : windowWidth / Math.max(windowWidth, LAYOUT_WIDTHS[sizeIndex]);
      fitContent(gameWindow, windowWidth, zoom);
      root.classList.toggle('ipv-win', !!gameWindow);
      closeButton.style.display = gameWindow ? '' : 'none';
      const sidebar = find('#sidebar');
      const hasSidebar =
        !!sidebar &&
        findAll('.accordionItem, .accordionTitle, .accordionContent', sidebar).some(
          (part) => cleanText(part.textContent) || find('a, img', part),
        );
      root.classList.toggle('ipv-side', hasSidebar);
      // a town tapped on the island opens its info at once; elsewhere the drawer starts closed
      const key = hasSidebar
        ? cleanText(
            document.body.id === 'island'
              ? sidebar.textContent
              : findAll('.accordionTitle', sidebar)
                  .map((title) => title.textContent)
                  .join(),
          )
            .replace(/\d/g, '')
            .slice(0, 60) + (gameWindow ? gameWindow.id : '')
        : '';
      if (key !== sidebarKey) {
        sidebarKey = key;
        openDrawer(hasSidebar && !gameWindow && document.body.id === 'island');
      }
      placeGrip();
      fitPopups();
    }

    /* ---------- map: one finger drags, two fingers zoom (town and island) ---------- */
    const worldView = find('#worldview');
    const camera = { scale: 0, x: 0, y: 0, cover: null, view: '', box: null };
    const isMapOpen = () => /^(city|island)$/.test(document.body.id);
    // The game's own map boxes are smaller than what is drawn in them, so the edges are taken from
    // the ground pictures and the buildings themselves, in the map's own (unzoomed) coordinates.
    function measureMap(coverBox, scale) {
      const worldMap = find('#worldmap');
      if (!worldMap) {
        return null;
      }
      const ground = makeBounds();
      const places = makeBounds();
      findAll(
        '.building, .cityLocation, [id^="position"], [id^="js_CityPosition"][id$="Link"]',
        worldMap,
      ).forEach((place) => {
        const placeBox = place.getBoundingClientRect();
        if (placeBox.width > 8 && placeBox.height > 8) {
          addToBounds(places, placeBox);
        }
      });
      findAll('*', worldMap).forEach((element) => {
        if (element.closest('#walkers')) {
          return;
        }
        const elementBox = element.getBoundingClientRect();
        if (elementBox.width / scale < 250 || elementBox.height / scale < 200) {
          return;
        }
        if (element.tagName === 'IMG' || getComputedStyle(element).backgroundImage !== 'none') {
          addToBounds(ground, elementBox);
        }
      });
      if (ground.left === Infinity) {
        addToBounds(ground, worldMap.getBoundingClientRect());
      }
      if (places.left !== Infinity) {
        // every building can always be reached
        ground.left = Math.min(ground.left, places.left - 40 * scale);
        ground.top = Math.min(ground.top, places.top - 40 * scale);
        ground.right = Math.max(ground.right, places.right + 40 * scale);
        ground.bottom = Math.max(ground.bottom, places.bottom + 40 * scale);
      }
      if (!(ground.right > ground.left && ground.bottom > ground.top)) {
        return null;
      }
      return {
        left: (ground.left - coverBox.left) / scale,
        top: (ground.top - coverBox.top) / scale,
        width: (ground.right - ground.left) / scale,
        height: (ground.bottom - ground.top) / scale,
      };
    }
    function readMapGeometry(measureAgain) {
      const cover = find('#scrollcover');
      if (!cover) {
        return null;
      }
      if (cover !== camera.cover) {
        camera.cover = cover;
        camera.x = camera.y = camera.scale = 0;
        camera.box = null;
        cover.style.setProperty('transform-origin', '0 0', 'important');
        cover.style.setProperty('transform', 'none', 'important');
      }
      const viewBox = worldView.getBoundingClientRect();
      const coverBox = cover.getBoundingClientRect();
      const scale = camera.scale || 1;
      if (measureAgain || !camera.box) {
        camera.box = measureMap(coverBox, scale);
      }
      if (!camera.box || !viewBox.width || !viewBox.height) {
        return null;
      }
      return Object.assign(
        {
          baseX: coverBox.left - camera.x - viewBox.left,
          baseY: coverBox.top - camera.y - viewBox.top,
          viewWidth: viewBox.width,
          viewHeight: viewBox.height,
          coverBox,
          scale,
        },
        camera.box,
      );
    }
    const limitScale = (geometry, scale) =>
      clamp(
        scale,
        clamp(
          Math.max(geometry.viewWidth / geometry.width, geometry.viewHeight / geometry.height),
          0.3,
          0.7,
        ),
        2,
      );
    function moveMap(geometry, scale, left, top) {
      scale = limitScale(geometry, scale);
      const limitPosition = (position, base, start, length, viewLength) => {
        const highest = -base - start * scale;
        const lowest = highest + viewLength - length * scale;
        return lowest > highest ? (lowest + highest) / 2 : clamp(position, lowest, highest);
      };
      camera.x = limitPosition(
        left,
        geometry.baseX,
        geometry.left,
        geometry.width,
        geometry.viewWidth,
      );
      camera.y = limitPosition(
        top,
        geometry.baseY,
        geometry.top,
        geometry.height,
        geometry.viewHeight,
      );
      if (camera.scale !== scale) {
        camera.cover.style.setProperty('--ipv-scale', scale); // keeps the building names readable
      }
      camera.scale = scale;
      camera.cover.style.setProperty(
        'transform',
        writeTransform(camera.x, camera.y, scale),
        'important',
      );
    }
    // Start on the town hall / your own town; after turning the phone keep the same middle.
    let savedMiddle = null;
    function placeMap() {
      if (!isMapOpen()) {
        if (camera.cover) {
          camera.cover.style.removeProperty('transform');
          camera.cover = null;
        }
        return;
      }
      const geometry = readMapGeometry(true);
      if (!geometry) {
        return;
      }
      const view = document.body.id;
      const viewSize = geometry.viewWidth + 'x' + geometry.viewHeight;
      let middleX;
      let middleY;
      let scale = camera.scale;
      if (camera.scale && camera.view === view) {
        if (savedMiddle && savedMiddle.size !== viewSize) {
          middleX = savedMiddle.x;
          middleY = savedMiddle.y;
        } else {
          moveMap(geometry, camera.scale, camera.x, camera.y);
          return;
        }
      } else {
        camera.view = view;
        scale = parseFloat(store.get('zoom2.' + view, '')) || 0.75;
        const startPlace =
          view === 'city'
            ? find('#position0') || find('#js_CityPosition0Link')
            : find('#worldmap .cityLocation.own, #worldmap .own, #worldmap .cityLocation');
        middleX = geometry.left + geometry.width / 2;
        middleY = geometry.top + geometry.height / 2;
        if (startPlace && isShown(startPlace)) {
          const placeBox = startPlace.getBoundingClientRect();
          middleX = (placeBox.left + placeBox.width / 2 - geometry.coverBox.left) / geometry.scale;
          middleY = (placeBox.top + placeBox.height / 2 - geometry.coverBox.top) / geometry.scale;
        }
      }
      const hasTurned = !!camera.scale && !!savedMiddle && camera.view === savedMiddle.view;
      scale = limitScale(geometry, scale);
      moveMap(
        geometry,
        scale,
        geometry.viewWidth / 2 - geometry.baseX - middleX * scale,
        geometry.viewHeight / 2 - geometry.baseY - middleY * scale,
      );
      if (hasTurned) {
        // Near an edge the map can't show the same middle in both directions. Remember the one that was
        // chosen, or the map would creep away each time the phone is turned.
        savedMiddle.size = viewSize;
      } else {
        saveMiddle(geometry);
      }
    }
    function saveMiddle(geometry) {
      savedMiddle = {
        view: document.body.id,
        size: geometry.viewWidth + 'x' + geometry.viewHeight,
        x: (geometry.viewWidth / 2 - geometry.baseX - camera.x) / camera.scale,
        y: (geometry.viewHeight / 2 - geometry.baseY - camera.y) / camera.scale,
      };
    }

    /* ---------- building names ---------- */
    // The game can write the names on the city, but its phone version leaves out the switch for it,
    // and its letters are too small there. So we write our own, from what the buildings are called
    // on the page. Without a choice of the player's, they follow the game's setting.
    function areNamesShown() {
      const model = window.ikariam && window.ikariam.model;
      const isOnInGame = !!model && +model.buildingNamesActive === 1;
      return store.get('names', isOnInGame ? '1' : '0') === '1';
    }
    function toggleNames() {
      store.set('names', areNamesShown() ? '0' : '1');
      updateNames();
    }
    function readBuildingNames() {
      const names = [];
      findAll('#locations .building[id^="position"]').forEach((building) => {
        const link = find('a[id^="js_CityPosition"]', building);
        const title = cleanText(link && link.title);
        if (!title || building.matches('.buildingGround, .lockedPosition')) {
          return;
        }
        const [, name, level] = title.match(/^(.*\S)\s*\((\d+)\)$/) || [null, title, ''];
        const position = building.id.replace('position', 'js_CityPosition');
        // the time left, the place in the building queue, or a ship being loaded
        const hasSign = ['Countdown', 'PortCountdown'].some((sign) =>
          find(`#${position + sign}.timetofinish`),
        );
        const left = building.offsetLeft + building.offsetWidth / 2;
        const top = building.offsetTop + (hasSign ? NAME_TOP_UNDER_SIGN : NAME_TOP);
        names.push({ name, level, left, top });
      });
      return names;
    }
    // where the game writes its own names, and right under the signs it puts there
    const NAME_TOP = 35;
    const NAME_TOP_UNDER_SIGN = 60;
    let writtenNames = '';
    function updateNames() {
      const places = document.body.id === 'city' && find('#locations');
      let layer = find('#ipv-names');
      if (!places || !areNamesShown()) {
        if (layer) {
          layer.remove();
        }
        return;
      }
      const names = readBuildingNames();
      const newNames = JSON.stringify(names);
      if (layer && layer.parentElement === places && newNames === writtenNames) {
        return;
      }
      writtenNames = newNames;
      if (layer) {
        layer.remove();
      }
      layer = make('div');
      layer.id = 'ipv-names';
      names.forEach(({ name, level, left, top }) => {
        const label = make('div', '', name);
        if (level) {
          label.append(' ', make('b', '', level));
        }
        label.style.left = left + 'px';
        label.style.top = top + 'px';
        layer.appendChild(label);
      });
      places.appendChild(layer);
    }
    let touchPoints = null;
    let hasMoved = false;
    let speedX = 0;
    let speedY = 0;
    let lastMoveTime = 0;
    let glideFrame = 0;
    const readTouches = (event) =>
      Array.from(event.touches)
        .slice(0, 2)
        .map((touch) => [touch.clientX, touch.clientY]);
    worldView.addEventListener(
      'touchstart',
      (event) => {
        cancelAnimationFrame(glideFrame);
        if (!isMapOpen()) {
          return;
        }
        if (!touchPoints) {
          hasMoved = false;
          speedX = speedY = 0;
          readMapGeometry(true); // the game may have moved or redrawn the map
        }
        touchPoints = readTouches(event);
      },
      { passive: true, capture: true },
    );
    worldView.addEventListener(
      'touchmove',
      (event) => {
        if (!touchPoints || !isMapOpen()) {
          return;
        }
        event.preventDefault();
        event.stopPropagation();
        const newPoints = readTouches(event);
        if (newPoints.length !== touchPoints.length) {
          touchPoints = newPoints;
          return;
        }
        const moveX = newPoints[0][0] - touchPoints[0][0];
        const moveY = newPoints[0][1] - touchPoints[0][1];
        if (!hasMoved && newPoints.length === 1 && Math.hypot(moveX, moveY) < 8) {
          return;
        }
        const geometry = readMapGeometry();
        if (!geometry) {
          return;
        }
        hasMoved = true;
        if (newPoints.length === 1) {
          moveMap(geometry, camera.scale, camera.x + moveX, camera.y + moveY);
          const elapsed = Math.max(1, event.timeStamp - lastMoveTime);
          speedX = (0.7 * moveX) / elapsed + 0.3 * speedX;
          speedY = (0.7 * moveY) / elapsed + 0.3 * speedY;
        } else {
          const viewBox = worldView.getBoundingClientRect();
          const findDistance = (points) =>
            Math.hypot(points[0][0] - points[1][0], points[0][1] - points[1][1]);
          const findMiddle = (points) => [
            (points[0][0] + points[1][0]) / 2 - viewBox.left,
            (points[0][1] + points[1][1]) / 2 - viewBox.top,
          ];
          const oldMiddle = findMiddle(touchPoints);
          const newMiddle = findMiddle(newPoints);
          const scale = limitScale(
            geometry,
            (camera.scale * findDistance(newPoints)) / Math.max(1, findDistance(touchPoints)),
          );
          const change = scale / camera.scale;
          moveMap(
            geometry,
            scale,
            newMiddle[0] - geometry.baseX - (oldMiddle[0] - geometry.baseX - camera.x) * change,
            newMiddle[1] - geometry.baseY - (oldMiddle[1] - geometry.baseY - camera.y) * change,
          );
          speedX = speedY = 0;
        }
        lastMoveTime = event.timeStamp;
        touchPoints = newPoints;
      },
      { passive: false, capture: true },
    );
    const endTouch = (event) => {
      touchPoints = event.touches.length ? readTouches(event) : null;
      if (touchPoints || !hasMoved) {
        return;
      }
      const endGeometry = readMapGeometry();
      if (endGeometry) {
        saveMiddle(endGeometry);
      }
      store.set('zoom2.' + document.body.id, camera.scale.toFixed(3));
      if (event.timeStamp - lastMoveTime > 60) {
        return;
      }
      let lastFrameTime = performance.now();
      const glide = (frameTime) => {
        const elapsed = Math.min(40, frameTime - lastFrameTime);
        const geometry = readMapGeometry();
        lastFrameTime = frameTime;
        if (!geometry || Math.hypot(speedX, speedY) < 0.03) {
          if (geometry) {
            saveMiddle(geometry);
          }
          return;
        }
        moveMap(geometry, camera.scale, camera.x + speedX * elapsed, camera.y + speedY * elapsed);
        const slowdown = Math.pow(0.995, elapsed);
        speedX *= slowdown;
        speedY *= slowdown;
        glideFrame = requestAnimationFrame(glide);
      };
      glideFrame = requestAnimationFrame(glide);
    };
    worldView.addEventListener('touchend', endTouch, { passive: true, capture: true });
    worldView.addEventListener('touchcancel', endTouch, { passive: true, capture: true });
    // letting go after a drag must not open a building
    worldView.addEventListener(
      'click',
      (event) => {
        if (hasMoved && event.isTrusted) {
          event.preventDefault();
          event.stopPropagation();
          hasMoved = false;
        }
      },
      true,
    );
    document.addEventListener('gesturestart', (event) => event.preventDefault(), {
      passive: false,
    });

    /* ---------- report for fixing layout problems: names and sizes only, no texts ---------- */
    function describe(element) {
      const classes =
        typeof element.className === 'string' && element.className
          ? '.' + cleanText(element.className).replace(/ /g, '.')
          : '';
      return element.tagName.toLowerCase() + (element.id ? '#' + element.id : '') + classes;
    }
    // Adds a line for each visible element inside the parent, with its place and size.
    function listChildren(parent, depth, lines) {
      for (const child of parent.children) {
        if (
          lines.length > 220 ||
          /^(SCRIPT|STYLE|LINK)$/.test(child.tagName) ||
          child.classList.contains('ipv-ui') ||
          !isShown(child)
        ) {
          continue;
        }
        const box = child.getBoundingClientRect();
        const place = [box.left, box.top, box.width, box.height].map(Math.round).join(',');
        lines.push('  '.repeat(depth) + describe(child) + ' ' + place);
        if (depth < 5 && child.id !== 'worldmap') {
          listChildren(child, depth + 1, lines);
        }
      }
    }
    // Adds a line for each element found on the top part of a window that isn't its content.
    function listCovering(gameWindow, lines) {
      const seenElements = new Set();
      const windowBox = gameWindow.getBoundingClientRect();
      const bottom = Math.min(windowBox.bottom, windowBox.top + 180);
      for (let y = windowBox.top + 5; y < bottom; y += 14) {
        for (let x = windowBox.left + 5; x < windowBox.right; x += 14) {
          const element = document.elementFromPoint(x, y);
          if (!element || seenElements.has(element) || element.closest('.mainContent, .ipv-ui')) {
            continue;
          }
          seenElements.add(element);
          const path = [];
          let ancestor = element;
          while (ancestor && ancestor !== document.body) {
            path.push(describe(ancestor) + '(' + getComputedStyle(ancestor).position + ')');
            ancestor = ancestor.parentElement;
          }
          lines.push('over ' + Math.round(x) + ',' + Math.round(y) + ': ' + path.join(' < '));
        }
      }
    }
    function copyDiagnostics() {
      const lines = [
        'Ikariam Phone View ' + VERSION,
        'view=' + document.body.id,
        'screen=' + innerWidth + 'x' + innerHeight,
        'classes=' + root.className,
        'cam=' + [camera.scale, camera.x, camera.y].map((value) => value.toFixed(2)).join(','),
        'cities=' + findCities().length,
        'language=' + language + ' chosen=' + (chosenLanguage || 'no'),
        'help=' + cleanText((find('#GF_toolbar .ikhelp') || {}).textContent),
        'styles=' +
          findAll('link[rel="stylesheet"]')
            .map((link) => (link.getAttribute('href') || '').split('/').pop().slice(0, 40))
            .join(' '),
        'latest=' +
          (store.get('latest', '') || 'unknown') +
          ' check=' +
          store.get('result', 'never'),
        'box=' + JSON.stringify(camera.box),
        'missing=' +
          [
            'header',
            'js_cityLink',
            'js_islandLink',
            'js_worldMapLink',
            'js_citySelectContainer',
            'js_viewCityMenu',
            'GF_toolbar',
            'scrollcover',
            'worldmap',
            'sidebar',
            'js_GlobalMenu_wood',
            'js_GlobalMenu_cities',
          ]
            .filter((id) => !document.getElementById(id))
            .join(' '),
      ];
      listChildren(document.body, 0, lines);
      const gameWindow = findOpenWindow();
      if (gameWindow) {
        listCovering(gameWindow, lines);
      }
      const text = lines.join('\n');
      const showCopied = () => {
        cityName.textContent = texts.copied;
      };
      const copyWithTextarea = () => {
        const textarea = make('textarea');
        textarea.value = text;
        textarea.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
        showCopied();
      };
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(showCopied, copyWithTextarea);
      } else {
        copyWithTextarea();
      }
    }

    /* ---------- new version? ---------- */
    // Reads the version number of the published script and shows a notice. Nothing is downloaded to run,
    // and no game or player data is sent. If the page or the network blocks it, nothing happens.
    const REPO = 'ReinisKrumins/ikariam-tools';
    const LATEST =
      'https://raw.githubusercontent.com/' + REPO + '/main/phone-view/ikariam-phone-view.user.js';
    const GUIDE =
      'https://github.com/' + REPO + '/blob/main/docs/install-iphone.md#update-to-a-new-version';
    const HOUR = 60 * 60 * 1000;
    const SHORTEST_WAIT = 60 * 1000; // between two checks, however often the page is opened
    // the newest version seen, if it is newer than this one
    function findNewerVersion() {
      const latest = store.get('latest', '');
      if (!/^\d+\.\d+\.\d+$/.test(latest)) {
        return '';
      }
      const latestParts = latest.split('.');
      const ownParts = VERSION.split('.');
      const different = latestParts.findIndex((part, index) => +part !== +ownParts[index]);
      return different >= 0 && +latestParts[different] > +ownParts[different] ? latest : '';
    }
    function showNotice() {
      const version = findNewerVersion();
      const oldNotice = find('#ipv-new');
      if (oldNotice) {
        oldNotice.remove();
      }
      if (!version || store.get('skip', '') === version) {
        return;
      }
      const notice = make('div', 'ipv-ui');
      notice.id = 'ipv-new';
      notice.dir = textDirection;
      notice.setAttribute('role', 'status');
      const link = make('a', '', texts.how);
      link.href = GUIDE;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      notice.append(
        make('span', '', texts.newer + ': ' + version),
        link,
        makeIconButton('ipv-newx', 'close', texts.close, () => {
          store.set('skip', version);
          notice.remove();
        }),
      );
      document.body.appendChild(notice);
    }
    // At the bottom of More: this version, and the one on GitHub ("?" when it couldn't be read).
    function showVersion() {
      const line = find('#ipv-version');
      if (line) {
        const latest = store.get('result', '') === 'ok' ? store.get('latest', '?') : '?';
        line.textContent = 'Ikariam Phone View ' + VERSION + ' (GitHub: ' + latest + ')';
      }
    }
    // Reads the published version, unless that was done less than "wait" milliseconds ago.
    async function checkForUpdate(wait) {
      const now = Date.now();
      if (document.hidden || Math.abs(now - store.get('checked', 0)) < wait) {
        return;
      }
      store.set('checked', now); // before asking, so a failure waits too
      if (+store.get('checked', 0) !== now) {
        return; // nothing can be saved here: it would ask on every page
      }
      let result = 'failed'; // offline, or blocked by the page
      try {
        const response = await fetch(LATEST, {
          credentials: 'omit',
          referrerPolicy: 'no-referrer',
        });
        const match =
          response.ok && /^\/\/ @version\s+(\d+\.\d+\.\d+)\s*$/m.exec(await response.text());
        result = match ? 'ok' : 'odd reply ' + response.status;
        if (match) {
          store.set('latest', match[1]);
        }
      } catch (error) {
        /* the result says so */
      }
      store.set('result', result);
      showVersion();
      showNotice();
    }
    // Tells a page that forbids the request from a phone without network, for "Copy diagnostics".
    document.addEventListener('securitypolicyviolation', (event) => {
      if (event.blockedURI.startsWith('https://raw.githubusercontent.com')) {
        setTimeout(() => store.set('result', 'blocked by the page'), 0);
      }
    });
    // Logging in, or opening the game any other way, doesn't come from another page of this game world.
    const isEntering = !document.referrer.startsWith(location.origin + '/');
    document.addEventListener('visibilitychange', () => checkForUpdate(HOUR));
    showNotice();
    checkForUpdate(isEntering ? SHORTEST_WAIT : HOUR);

    /* ---------- keep up with the game ---------- */
    let fitTimer = 0;
    let lastScrollTime = -Infinity; // of a game window
    let fittedScreen = '';
    const readScreen = () => innerWidth + 'x' + innerHeight;
    const fitSoon = () => {
      clearTimeout(fitTimer);
      fitTimer = setTimeout(() => {
        if (performance.now() - lastScrollTime < 150) {
          fitSoon(); // nothing may move under the finger: wait until the window stands still
          return;
        }
        fittedScreen = readScreen();
        undoScrolling();
        fitPage();
        placeMap();
      }, 80);
    };
    new MutationObserver((changes) => {
      if (
        changes.some(
          (change) =>
            !(change.target.closest && change.target.closest('.ipv-ui, #locations, #walkers')),
        )
      ) {
        fitSoon();
      }
    }).observe(document.body, { childList: true, subtree: true });
    document.addEventListener(
      'load',
      (event) => {
        if (event.target.tagName === 'IMG' && !event.target.closest('.ipv-ui, #worldmap')) {
          fitSoon();
        }
      },
      true,
    );
    addEventListener('resize', fitSoon);
    addEventListener('orientationchange', () => {
      fitSoon();
      setTimeout(fitSoon, 500);
    });
    document.addEventListener('click', () => setTimeout(fitPage, 350), true);
    const undoScrolling = () => {
      if (scrollX || scrollY) {
        scrollTo(0, 0);
      }
      const container = find('#container');
      if (container && (container.scrollTop || container.scrollLeft)) {
        container.scrollTop = 0;
        container.scrollLeft = 0;
      }
      if (worldView.scrollTop || worldView.scrollLeft) {
        worldView.scrollTop = 0;
        worldView.scrollLeft = 0;
      }
    };
    document.addEventListener('scroll', undoScrolling, { passive: true, capture: true });
    document.addEventListener(
      'scroll',
      (event) => {
        if (event.target.closest && event.target.closest('.mainContentBox')) {
          lastScrollTime = performance.now();
        }
      },
      { passive: true, capture: true },
    );
    setInterval(() => {
      setViewport();
      updateBars();
      updateNames();
      if (readChatPlace() !== chatPlace) {
        fitChat(); // the game has moved it
      }
      if (fittedScreen !== readScreen()) {
        fitSoon(); // Safari tells about a turned phone before its own bars have their new size
      }
    }, 1000);
    updateBars();
    fitPage();
    placeMap();
    updateNames();
    setTimeout(fitSoon, 600);
  }
})();
