(function () {
  var L = {
    en: { tagline: 'Edytor Studio develops apps and tools: programs for Android TV, utilities, emulators and more. Open source, clean interfaces, nothing extra.', missing: 'Missing a feature? We will add it.', projects: 'Projects', search: 'Search projects', site: 'Website', releases: 'Releases', close: 'Close', empty: 'Nothing found. Try another query.', loading: 'Loading...', fail: 'Could not load README.md. Open the repository: ', dberr: 'Could not load database.js. The file must be in the repository root and named exactly database.js.', readmeDialog: 'Project README' },
    uk: { tagline: 'Edytor Studio розробляє застосунки та інструменти: програми для Android TV, утиліти, емулятори та інше. Відкритий код, чисті інтерфейси, нічого зайвого.', missing: 'Якщо якоїсь функції не вистачає, ми її додамо.', projects: 'Проєкти', search: 'Пошук проєктів', site: 'Сайт', releases: 'Релізи', close: 'Закрити', empty: 'Нічого не знайдено. Спробуйте інший запит.', loading: 'Завантаження...', fail: 'Не вдалося завантажити README.md. Відкрийте репозиторій: ', dberr: 'Не вдалося завантажити database.js. Файл має лежати в корені репозиторію і називатися саме database.js.', readmeDialog: 'README проєкту' },
    ru: { tagline: 'Edytor Studio разрабатывает приложения и инструменты: программы для Android TV, утилиты, эмуляторы и другое. Открытый исходный код, чистые интерфейсы, ничего лишнего.', missing: 'Если какой-то функции не хватает, мы её добавим.', projects: 'Проекты', search: 'Поиск проектов', site: 'Сайт', releases: 'Релизы', close: 'Закрыть', empty: 'Ничего не найдено. Попробуйте другой запрос.', loading: 'Загрузка...', fail: 'Не удалось загрузить README.md. Откройте репозиторий: ', dberr: 'Не удалось загрузить database.js. Файл должен лежать в корне репозитория и называться именно database.js.', readmeDialog: 'README проекта' },
    de: { tagline: 'Edytor Studio entwickelt Apps und Tools: Programme für Android TV, Dienstprogramme, Emulatoren und mehr. Open Source, klare Oberflächen, nichts Überflüssiges.', missing: 'Fehlt eine Funktion? Wir fügen sie hinzu.', projects: 'Projekte', search: 'Projekte suchen', site: 'Website', releases: 'Releases', close: 'Schließen', empty: 'Nichts gefunden. Versuche eine andere Suche.', loading: 'Wird geladen...', fail: 'README.md konnte nicht geladen werden. Repository öffnen: ', dberr: 'database.js konnte nicht geladen werden. Die Datei muss im Stammverzeichnis des Repositorys liegen und genau so heißen.', readmeDialog: 'Projekt-README' },
    es: { tagline: 'Edytor Studio desarrolla aplicaciones y herramientas: programas para Android TV, utilidades, emuladores y más. Código abierto, interfaces limpias, sin elementos innecesarios.', missing: '¿Falta alguna función? La añadiremos.', projects: 'Proyectos', search: 'Buscar proyectos', site: 'Sitio web', releases: 'Versiones', close: 'Cerrar', empty: 'No se encontró nada. Prueba otra búsqueda.', loading: 'Cargando...', fail: 'No se pudo cargar README.md. Abre el repositorio: ', dberr: 'No se pudo cargar database.js. El archivo debe estar en la raíz del repositorio y llamarse exactamente database.js.', readmeDialog: 'README del proyecto' },
    pl: { tagline: 'Edytor Studio tworzy aplikacje i narzędzia: programy na Android TV, narzędzia, emulatory i nie tylko. Otwarty kod, czyste interfejsy, nic zbędnego.', missing: 'Brakuje jakiejś funkcji? Dodamy ją.', projects: 'Projekty', search: 'Szukaj projektów', site: 'Strona', releases: 'Wydania', close: 'Zamknij', empty: 'Nic nie znaleziono. Spróbuj innego zapytania.', loading: 'Ładowanie...', fail: 'Nie udało się wczytać README.md. Otwórz repozytorium: ', dberr: 'Nie udało się wczytać database.js. Plik musi leżeć w katalogu głównym repozytorium i nazywać się dokładnie database.js.', readmeDialog: 'README projektu' }
  };
  var names = { en: 'English', uk: 'Українська', ru: 'Русский', de: 'Deutsch', es: 'Español', pl: 'Polski' };
  var cur = 'en';

  function detect() {
    var s;
    try { s = localStorage.getItem('lang'); } catch (e) {}
    if (s && L[s]) return s;
    var n = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < n.length; i++) {
      var c = n[i].slice(0, 2).toLowerCase();
      if (c === 'ua') c = 'uk';
      if (L[c]) return c;
    }
    return 'en';
  }

  var I = window.I18N = {
    names: names,
    get lang() { return cur; },
    t: function (k) { return (L[cur] && L[cur][k]) || L.en[k] || k; },
    /* рядок або об'єкт {en, uk, ru, ...} -> текст поточною мовою */
    loc: function (v) {
      if (v && typeof v === 'object') return v[cur] || v.en || v.uk || v[Object.keys(v)[0]] || '';
      return v || '';
    },
    all: function (v) { return v && typeof v === 'object' ? Object.keys(v).map(function (k) { return v[k]; }).join(' ') : (v || ''); },
    apply: function () {
      document.documentElement.lang = cur;
      [].forEach.call(document.querySelectorAll('[data-i18n]'), function (e) { e.textContent = I.t(e.getAttribute('data-i18n')); });
      [].forEach.call(document.querySelectorAll('[data-i18n-ph]'), function (e) { e.placeholder = I.t(e.getAttribute('data-i18n-ph')); });
      [].forEach.call(document.querySelectorAll('[data-i18n-aria]'), function (e) { e.setAttribute('aria-label', I.t(e.getAttribute('data-i18n-aria'))); });
    },
    set: function (l) {
      if (!L[l]) return;
      cur = l;
      try { localStorage.setItem('lang', l); } catch (e) {}
      I.apply();
      if (I.onchange) I.onchange();
    },
    init: function () { cur = detect(); I.apply(); }
  };
})();
