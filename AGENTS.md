# AGENTS.md

Инструкции для ИИ-агентов, работающих с этим репозиторием.

## Проект

«Календарь звонков» — учебный проект Хекслета: сервис для бронирования календаря.
Описание программы: <https://ru.hexlet.io/programs/ai-for-developers>

Стек ещё не выбран; когда появится код, допишите сюда команды установки, запуска и тестов.

## Проверки

- `mise run check` запускает все проверки; изменение не готово, пока она не проходит. CI запускает ту же команду.
- После клонирования один раз выполните `mise run setup`: он ставит Node-инструменты и git-хуки (hk).
- Сообщения коммитов — в формате Conventional Commits (`feat: …`, `fix: …`, `docs: …`); их проверяет commitlint.
- Правила линтеров не отключаем, чтобы провести изменение. Исключение — узкое (один путь и одно правило), с причиной в комментарии и только по решению человека.

## Правила

- Не удаляйте, не переименовывайте и не редактируйте `.github/workflows/hexlet-check.yml` — это автотесты Хекслета, они запускаются на каждый push.
- Не переименовывайте репозиторий.
- Отдельную работу ведём в git worktree. Новая ветка появляется только через `git worktree add` (с `-b` или без). Других веток не создавайте (`git branch <имя>`, `git checkout -b`, `git switch -c`) и не переключайтесь на другие (`git switch`, `git checkout <ветка>`) ни в основной рабочей копии, ни внутри worktree.
- Точка входа для агентов — этот файл (детали в `docs/agents/`); `CLAUDE.md` не создаём.

## Agent skills

### Issue tracker

Задачи ведутся в GitHub Issues репозитория `vitalii88/ai-for-developers-project-386`, через `gh` CLI. См. `docs/agents/issue-tracker.md`.

### Triage labels

Стандартные метки: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. См. `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` и `docs/adr/` в корне, создаются по мере надобности. См. `docs/agents/domain.md`.
