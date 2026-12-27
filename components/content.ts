export type Language = "ru" | "en";
export const anchors = ["about", "collection", "aftertaste"];

export const products = [
  {
    id: "noir",
    ru: { name: "Тёмный какао", alt: "Графитовая обёртка на осколках тёмного шоколада", line: "Горечь какао. Тишина после полуночи." },
    en: { name: "Dark Cocoa", alt: "Charcoal wrapper on shards of dark chocolate", line: "Bitter cocoa. The quiet after midnight." },
  },
  {
    id: "cherry",
    ru: { name: "Спелая вишня", alt: "Алая плитка в окружении спелых вишен", line: "Капля вишнёвого сока на губах." },
    en: { name: "Ripe Cherry", alt: "Scarlet wrapper surrounded by ripe cherries", line: "A drop of cherry juice on your lips." },
  },
  {
    id: "salt",
    ru: { name: "Морская соль", alt: "Сливочная упаковка на кристалле розовой соли", line: "Щепотка соли в нежной сладости." },
    en: { name: "Sea Salt", alt: "Ivory wrapper resting on a pink salt crystal", line: "A pinch of salt in a soft, sweet bite." },
  },
];

export const frames = [
  {
    id: "campaign",
    ru: { lines: ["Удовольствие,", "которому сложно", "отказать"], alt: "Плитка DATE ME в приоткрытой алой обёртке и серебристой фольге" },
    en: { lines: ["A pleasure", "too tempting", "to resist"], alt: "A DATE ME bar in a torn scarlet wrapper with silver foil" },
  },
  {
    id: "fruit",
    ru: { lines: ["Поцелуй", "со вкусом", "вишни"], alt: "С вишни на ломтики шоколада стекает шоколадная капля" },
    en: { lines: ["A kiss", "that tastes", "of cherries"], alt: "A drop of chocolate falls from a ripe cherry" },
  },
  {
    id: "ribbon",
    ru: { lines: ["Пусть время", "тает вместе", "с шоколадом"], alt: "Лента тающего шоколада в вишнёвом свете" },
    en: { lines: ["Let time", "melt with the", "chocolate"], alt: "A ribbon of melting chocolate in red light" },
  },
];

export const copy = {
  ru: {
    nav: ["О бренде", "Коллекция", "Послевкусие"],
    menu: "Меню", mainNav: "Главное меню", footerNav: "Разделы в подвале", close: "Закрыть",
    next: "Следующий кадр", prev: "Предыдущий кадр", home: "В начало", meet: "Познакомиться",
    skip: "К знакомству с брендом", title: ["Свидание", "с собой"],
    heroEyebrow: "момент только для себя",
    firstBite: ["Первый", "кусочек"], again: ["Ещё", "один?"],
    magnify: "Увеличить фактуру шоколада",
    unwrap: "Развернуть шоколад", wrap: "Завернуть обратно",
    collectionIntro: "Три настроения. Одно приглашение — выбрать своё.",
    story: ["Бумага шуршит. Фольга холодит пальцы. Тихий хруст — и шоколад медленно тает на языке.",
      "DATE ME — приглашение на свидание с собой. Можно опоздать, остаться дома и съесть последний кусочек."],
    macro: "Макросъёмка разлома шоколада и тонкой стружки", explore: "К коллекции",
    enlarge: "Рассмотреть", nextProduct: "Следующий вкус", prevProduct: "Предыдущий вкус",
    final: ["Повторим", "свидание?"], credit: "Дизайн-концепция", top: "Наверх",
  },
  en: {
    nav: ["About", "Collection", "Aftertaste"],
    menu: "Menu", mainNav: "Main menu", footerNav: "Footer links", close: "Close",
    next: "Next slide", prev: "Previous slide", home: "Home", meet: "Discover Date Me",
    skip: "Skip to brand story", title: ["A date", "with yourself"],
    heroEyebrow: "a moment of your own",
    firstBite: ["The first", "bite"], again: ["One", "more?"],
    magnify: "Magnify the chocolate texture",
    unwrap: "Unwrap the bar", wrap: "Wrap it back up",
    collectionIntro: "Three moods. One invitation to find yours.",
    story: ["A rustle of paper. Cool foil on your fingertips. A quiet snap, then chocolate slowly melting on your tongue.",
      "DATE ME is an invitation to take yourself on a date. Arrive late, stay in and keep the last piece for yourself."],
    macro: "A close look at the broken edge of a chocolate bar and fine shavings", explore: "View collection",
    enlarge: "View", nextProduct: "Next flavour", prevProduct: "Previous flavour",
    final: ["Another", "date?"], credit: "Design concept", top: "Back to top",
  },
};
