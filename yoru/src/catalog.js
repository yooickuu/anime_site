import {preferredPoster} from './image-quality.js';
export const anime = [
  {
    id: "frieren",
    title: "Провожающая в последний путь Фрирен",
    alt: "Sousou no Frieren Frieren Beyond Journey’s End Фрирен",
    short: "Фрирен",
    year: 2023,
    episodes: 28,
    genres: ["Приключения", "Фэнтези"],
    description:
      "Большое приключение закончилось. Но для эльфийки Фрирен путешествие только начинается: теперь ей предстоит понять людей, с которыми она однажды спасла мир. Тихая, красивая история о времени, памяти и дружбе.",
  },
  {
    id: "demon",
    title: "Клинок, рассекающий демонов",
    alt: "Kimetsu no Yaiba Demon Slayer Тандзиро",
    year: 2019,
    episodes: 26,
    genres: ["Экшен", "Фэнтези"],
    description:
      "Тандзиро отправляется в опасное путешествие, чтобы вернуть сестре человеческий облик. На его пути — охотники на демонов, новые друзья и испытания, требующие больше, чем владения мечом.",
  },
  {
    id: "spy",
    title: "Семья шпиона",
    alt: "Spy x Family Аня Форджер",
    year: 2022,
    episodes: 12,
    genres: ["Комедия", "Экшен"],
    description:
      "Шпиону нужна семья для секретной миссии. Он ещё не знает, что его новая жена — наёмная убийца, а приёмная дочь умеет читать мысли. Идеальная семья, если не считать пары секретов.",
  },
  {
    id: "jujutsu",
    title: "Магическая битва",
    alt: "Jujutsu Kaisen Годжо Итадори",
    year: 2020,
    episodes: 24,
    genres: ["Экшен", "Фэнтези"],
    description:
      "Юдзи Итадори случайно попадает в мир проклятий и магов. Чтобы защитить близких, ему придётся научиться управлять силой, которая может стать его главным врагом.",
  },
  {
    id: "yourname",
    title: "Твоё имя",
    alt: "Kimi no Na wa Your Name Макото Синкай",
    year: 2016,
    episodes: 1,
    genres: ["Романтика", "Фэнтези"],
    description:
      "Парень из Токио и девушка из маленького горного городка начинают просыпаться в телах друг друга. Необычная связь превращается в историю о встрече, расстоянии и обещании, которое невозможно забыть.",
  },
  {
    id: "haikyu",
    title: "Волейбол!!",
    alt: "Haikyuu Haikyu Хината Кагеяма",
    year: 2014,
    episodes: 25,
    genres: ["Спорт", "Комедия"],
    description:
      "Рост Хинаты совсем не похож на рост волейбольной звезды. Зато его упрямство, скорость и любовь к игре способны изменить всё. Осталось найти общий язык с командой.",
  },
  {
    id: "chainsaw",
    title: "Человек-бензопила",
    alt: "Chainsaw Man Дэндзи Макима",
    year: 2022,
    episodes: 12,
    genres: ["Экшен", "Фэнтези"],
    description:
      "Дэндзи мечтает о самых простых вещах: еде, доме и нормальной жизни. Но сделка с демоном-бензопилой втягивает его в мир охотников, где за каждое желание приходится платить.",
  },
  {
    id: "bocchi",
    title: "Одинокий рокер!",
    alt: "Bocchi the Rock Боччи Ботти",
    year: 2022,
    episodes: 12,
    genres: ["Повседневность", "Комедия"],
    description:
      "Застенчивая Хитори играет на гитаре и мечтает о группе. Когда шанс наконец появляется, оказывается, что выйти на сцену проще, чем заговорить с новыми друзьями. Почти.",
  },
];
const translations = {
  frieren: {
    en: [
      "Frieren: Beyond Journey’s End",
      "The great adventure is over, but an elven mage’s journey is just beginning. Frieren sets out to understand the people she once saved the world with. A quiet story of time, memory and friendship.",
    ],
    ja: [
      "葬送のフリーレン",
      "魔王を倒した冒険の後、エルフの魔法使いフリーレンは、人を知るために新たな旅に出る。時間、記憶、友情を描く物語。",
    ],
  },
  demon: {
    en: [
      "Demon Slayer",
      "Tanjiro sets out to turn his sister back into a human. Along the way he meets demon slayers, new friends and challenges that demand more than swordsmanship.",
    ],
    ja: [
      "鬼滅の刃",
      "妹を人間に戻すため、炭治郎は鬼殺隊の道へ。仲間との出会いと厳しい戦いを通して成長していく。",
    ],
  },
  spy: {
    en: [
      "Spy × Family",
      "A spy needs a family for a secret mission. He has no idea his wife is an assassin and his adopted daughter can read minds. A perfect family, apart from a few secrets.",
    ],
    ja: [
      "SPY×FAMILY",
      "任務のために家族を作ったスパイ。妻の正体は殺し屋、娘は超能力者。互いの秘密を隠した家族の日常が始まる。",
    ],
  },
  jujutsu: {
    en: [
      "Jujutsu Kaisen",
      "Yuji Itadori enters a hidden world of curses and sorcerers. To protect the people around him, he must face a dangerous power living inside him.",
    ],
    ja: [
      "呪術廻戦",
      "呪いと呪術師の世界へ足を踏み入れた虎杖悠仁。大切な人々を守るため、自分の中の危険な力と向き合う。",
    ],
  },
  yourname: {
    en: [
      "Your Name",
      "A boy in Tokyo and a girl in a mountain town begin waking up in each other’s bodies. Their strange connection becomes a story of distance, longing and an unforgettable promise.",
    ],
    ja: [
      "君の名は。",
      "東京に暮らす少年と山間の町に暮らす少女。夢の中で入れ替わる二人の出会いは、時間と距離を越える物語へ。",
    ],
  },
  haikyu: {
    en: [
      "Haikyu!!",
      "Hinata may be short for a volleyball star, but his determination and love of the game are enormous. Now he just needs to find his place on the team.",
    ],
    ja: [
      "ハイキュー!!",
      "小柄な日向翔陽は、抜群の跳躍力と情熱を武器にバレーボールの世界へ。仲間と共に、コートの頂点を目指す。",
    ],
  },
  chainsaw: {
    en: [
      "Chainsaw Man",
      "Denji dreams of food, a home and a normal life. A pact with a chainsaw devil draws him into a world of hunters where every wish comes at a price.",
    ],
    ja: [
      "チェンソーマン",
      "普通の生活を夢見るデンジ。チェンソーの悪魔との契約によって、危険なデビルハンターの世界へ飛び込む。",
    ],
  },
  bocchi: {
    en: [
      "Bocchi the Rock!",
      "Shy guitarist Hitori dreams of being in a band. When her chance arrives, she discovers that talking to her new friends may be harder than stepping on stage.",
    ],
    ja: [
      "ぼっち・ざ・ろっく！",
      "人見知りのギタリスト、後藤ひとり。バンドへの加入をきっかけに、音楽と新しい仲間に囲まれた日々が動き出す。",
    ],
  },
};
const canonicalSeeds={frieren:[52991,9542],demon:[38000,8325],jujutsu:[40748,8789],yourname:[32281,6826],haikyu:[20583,1337],bocchi:[47917,9293]};
for (const a of anime){a.translations=translations[a.id];if(canonicalSeeds[a.id]){[a.malId,a.providerId]=canonicalSeeds[a.id];a.image='assets/'+a.id+'.jpg';}}
export const demo = {
  id: "sintel",
  title: "Sintel",
  year: 2010,
  episodes: 1,
  genres: [],
  image: "assets/sintel.png",
};
export const remoteAnime = new Map();
export const registerAnime = (a) => {
  // Account snapshots omit episode manifests and translated descriptions.
  // They must never replace the current published card after sign-in.
  const existing=remoteAnime.get(a?.id);
  if(existing?.catalogApproved&&existing.episodeManifest&&!a?.episodeManifest)return existing;
  if (a?.id) remoteAnime.set(a.id, a);
  return a;
};
export const byId = (id) =>
  remoteAnime.get(id) ||
  anime.find((a) => a.id === id) ||
  (id === "sintel" ? demo : null);
export const titleFor = (a, lang) =>
  a?.translations?.[lang]?.[0] || (lang!=="ru"?a?.originalTitle:"") || a?.title || "";
export const descriptionFor = (a, lang) =>
  String(a?.translations?.[lang]?.[1] || (lang==='ja'?a?.translations?.en?.[1]:'') || a?.description || "")
    .replace(/\s*(?:<br\s*\/?>\s*)*[\[(]?source\s*:[\s\S]*$/i,'').trim();
export const cover = (a) => preferredPoster(a) || (a.providerId ? "" : `assets/${a.id}.jpg`);
