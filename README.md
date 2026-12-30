<div align="center">
  <a href="https://yomiku.site/"><img src="assets/yomiku-mark.svg" width="88" alt="Yomiku"></a>
  <h1>Yomiku · ヨミク</h1>
  <p>Аниме-каталог с личными списками, историей просмотра и комнатами для друзей.</p>
  <p><a href="https://yomiku.site/"><strong>Открыть Yomiku</strong></a>　·　<a href="yoru/README.md">Локальный запуск</a>　·　<a href="yoru/SETUP.md">Настройка</a></p>
</div>

<p align="center">
  <a href=".github/screenshots/home.jpg"><img src=".github/screenshots/home.jpg" width="49%" alt="Главная Yomiku с подборкой аниме"></a>
  <a href=".github/screenshots/catalog.jpg"><img src=".github/screenshots/catalog.jpg" width="49%" alt="Каталог с постерами, поиском и фильтрами"></a>
</p>

### На сайте

- **Каталог.** Поиск по названиям, фильтры по жанрам и форматам, анонсы и новые серии.
- **Плеер.** Выбор сезона, серии, озвучки и качества. Продолжение просмотра с сохранённого момента.
- **Совместный просмотр.** Комнаты с синхронным воспроизведением и чатом.
- **Профиль.** Свои списки, достижения, друзья и история просмотра.

### Карта проекта

Рабочая папка проекта — [**yoru/**](yoru/). Команды npm запускаются из неё. В корне также лежит опубликованная копия сайта. Файлы сборки обновляются автоматически.

| Раздел | Где искать |
| --- | --- |
| Интерфейс и плеер | [src](yoru/src/) |
| Сборка и обновление каталога | [scripts](yoru/scripts/) |
| Серверные модули и функции | [server](yoru/server/) · [Supabase](yoru/supabase/) |
| Проверки | [tests](yoru/tests/) |
| Автоматизация | [Публикация](.github/workflows/pages.yml) · [Онгоинги и анонсы](.github/workflows/update-ongoings.yml) |

### Документация

**Каталог**　[Импорт и автообновления](yoru/docs/import-reliability.md) · [Анонсы](yoru/docs/guides/ANNOUNCEMENTS.md) · [Проверка релизов](yoru/docs/CATALOG_ADMISSION.md)

**Источники**　[Kodik](yoru/KODIK_SETUP.md) · [AniLibria](yoru/docs/guides/ANILIBRIA_SETUP.md) · [Consumet](yoru/docs/guides/CONSUMET.md)

**Интерфейс**　[Социальные функции](yoru/docs/SOCIAL.md) · [Темы оформления](yoru/docs/theme-art-v3.md)

<details>
  <summary>Заметки разработки</summary>

  [История работы над проектом](yoru/docs/notes/PROGRESS.md) · [Описание иллюстрации](yoru/docs/notes/image-prompt.txt)

</details>
