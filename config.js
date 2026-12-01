// ===== Настройки сайта =====
// Здесь можно поменять название, категории и города, не трогая остальной код.

window.APP_CONFIG = {
  // Подключение к Supabase (публичный ключ, его можно хранить в коде сайта)
  SUPABASE_URL: "https://kwgtwhonqvnhnhqgpdem.supabase.co",
  SUPABASE_KEY: "sb_publishable_CQky8A3fIDl8aG9nwqwHpg_20H5yKUn",

  // Название сайта (показывается в шапке, заголовке вкладки и подвале)
  SITE_NAME: "Ярмарка",

  // Контакт администратора для удаления объявлений (можно оставить пустым)
  ADMIN_CONTACT: "",

  // Вход через сервисы, которых нет в Supabase по умолчанию.
  // Сначала добавьте сервис в Supabase (Custom OAuth Providers) с таким же id,
  // потом поставьте enabled: true. Google, Facebook, Apple, Microsoft и другие
  // встроенные кнопки появляются сами, когда вы включаете их в Supabase.
  // Тестовый режим входа: показывать все кнопки сервисов, даже неподключённые (они серые).
  // Когда подключите нужные сервисы, поставьте false — останутся только рабочие кнопки.
  AUTH_PREVIEW: false,

  // Логотипы для кнопок входа: загрузите официальные значки сервисов в репозиторий
  // с этими именами. Если файла нет, на кнопке будет первая буква названия.
  AUTH_LOGOS: {
    "google": "logo-google.svg",
    "facebook": "logo-facebook.svg",
    "apple": "logo-apple.svg",
    "azure": "logo-microsoft.svg",
    "twitter": "logo-x.svg",
    "linkedin_oidc": "logo-linkedin.svg",
    "github": "logo-github.svg",
    "discord": "logo-discord.svg",
    "custom:telegram": "logo-telegram.svg",
    "custom:yandex": "logo-yandex.svg",
    "custom:mailru": "logo-mailru.svg",
    "custom:vk": "logo-vk.svg"
  },

  AUTH_CUSTOM: [
    { id: "custom:telegram", name: "Telegram", color: "#229ed9", enabled: false },
    { id: "custom:yandex",   name: "Яндекс",   color: "#fc3f1d", enabled: false },
    { id: "custom:mailru",   name: "Mail.ru",  color: "#005ff9", enabled: false },
    { id: "custom:vk",       name: "VK",       color: "#0077ff", enabled: false }
  ],

  // Сколько объявлений грузить за раз в каталоге
  PAGE_SIZE: 12,

  // Максимум фото в одном объявлении (в базе стоит ограничение 8)
  MAX_PHOTOS: 8,

  // Категории: id должен совпадать с разрешёнными в базе
  CATEGORIES: [
    { id: "transport",   name: "Транспорт",    icon: "🚗", color: "#3b82f6" },
    { id: "realty",      name: "Недвижимость", icon: "🏠", color: "#f59e0b" },
    { id: "electronics", name: "Электроника",  icon: "📱", color: "#8b5cf6" },
    { id: "jobs",        name: "Работа",       icon: "💼", color: "#10b981" },
    { id: "services",    name: "Услуги",       icon: "🛠️", color: "#ec4899" },
    { id: "home",        name: "Дом и сад",    icon: "🛋️", color: "#84cc16" },
    { id: "clothes",     name: "Одежда",       icon: "👕", color: "#f43f5e" },
    { id: "other",       name: "Другое",       icon: "📦", color: "#64748b" }
  ],

  // Подсказки для поля «Город»
  CITIES: [
    "Кишинёв", "Бельцы", "Тирасполь", "Бендеры", "Кагул", "Унгены", "Сороки",
    "Орхей", "Комрат", "Чадыр-Лунга", "Стрэшень", "Яловены", "Хынчешть",
    "Флорешть", "Дрокия", "Единцы", "Калараш", "Криулень", "Дубэсарь", "Рыбница"
  ]
};
