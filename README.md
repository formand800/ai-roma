# AI-справочник Роме

Личный AI-справочник, собранный из сессии 1 мая 2026.

**Деплой:** https://formand800.github.io/ai-roma/

> ⚠️ Закрыт от индексации поисковиков (`<meta name="robots" content="noindex, nofollow">` + `robots.txt`). Доступ только по прямой ссылке.

## Структура

- `index.html` — главная (карта статей, видео, конструктор промпта)
- `01-why-now.html` … `07-growth-zones.html` — 7 модулей
- `pipeline.html` — сквозной кейс (полный пример)
- `claude-md.html` — инструкция проекта (CLAUDE.md)
- `08-checklists.html` — шаблоны и чек-листы
- `test.html` — финальный тест на 30 вопросов с аккредитацией
- `style.css` / `script.js` — стили и интерактив
- `images/` — иллюстрации к модулям
- `files/` — артефакты сессии (CLAUDE.md, описания процесса, промпты)

## Локальный запуск

```bash
python3 -m http.server 8000
# открыть http://localhost:8000/
```
