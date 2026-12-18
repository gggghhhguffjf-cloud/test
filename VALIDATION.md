# Проверки World Expansion 6.1

Основная ветка разработки — world-expansion-6.1. Исходный коммит для сравнения — 13cf8e07be79d18f4cac34ae0148f582b9f70dbf. Оба файла архива совпадают по Git blob с 975e1a0, из которого собиралась 6.0 Preview 1. Файлы game.js и index.html в корне принадлежат предыдущей версии. Рабочая сборка находится в release.

## Воспроизведение

В чистой рабочей копии с Python 3.11+, Node 22+, Playwright и браузером Chromium выполните команды ниже. Сборщику нужен доступ к npm для получения проверенного по SHA-512 пакета Three.js. При использовании системного Chromium укажите путь в CHROMIUM_BIN.

```sh
python3 release61/build.py
EXPECTED_REVISION=$(git rev-parse HEAD) python3 release61/verify.py
node release61/character.test.js
node release61/timing.test.js
node release61/vehicle.test.js
node release61/visibility.test.js
node release61/career.test.js
node release61/kit.test.js
node release61/batch.test.js
node release61/darts.test.js
node release61/transit.test.js
node release61/household.test.js
node release61/layout.test.js
python3 release61/playtest.py
python3 release61/studio-test.py
python3 release61/kit-browser.py
python3 release61/apartment-test.py
python3 release61/campaign.py
python3 release61/deliveries.py
python3 release61/shift.py
python3 release61/encounters.py
python3 release61/pub-browser.py
CREW_CHOICE=keep RESULTS_DIR=crew-keep python3 release61/factions.py
CREW_CHOICE=share RESULTS_DIR=crew-share python3 release61/factions.py
ARCHIVE_CHOICE=family RESULTS_DIR=album-family python3 release61/exploration.py
ARCHIVE_CHOICE=public RESULTS_DIR=album-public python3 release61/exploration.py
python3 release61/bulletin-browser.py
PIXEL_CHECK=1 python3 release61/trace.py
python3 release61/frames.py
python3 release61/report.py world61-results/stationary.json
ROUTE_AXIS=x RESULTS_DIR=cross-x python3 release61/soak.py
ROUTE_AXIS=z RESULTS_DIR=soak-z python3 release61/soak.py
```

## Результаты и ограничения

[Сравнение производительности, скриншоты и разбор прерванного часового сценария](release61/evidence/17ecae5/README.md).

На этапе локальной разработки пройдены проверка графа 600 ячеек и размещения домов, проверка ограничения и неисправности Tracker, тест функции движения при 15, 30, 60 и 120 FPS, паузы и отсчёта розыска. Код обновляет физику с шагом 1/60 с, людей, трафик и службы с шагом 1/30 с. За один вызов выполняется до 12 шагов с ограничением времени. На длинных кадрах дополнительно работает независимый таймер. Число шагов в F3 суммируется между показами кадра. Время сверх буфера в 400 мс регистрируется в dropped. Интерполяция применяется при показе игрока, его машины и камеры.

Короткий тест в Chromium c программным рендерером пересёк стык старого и нового мира, проверил проход, списание 8 ₽ за яблоко, рост инвентаря, F3, загрузку и восстановление тестового скелета GLB. В этом сценарии задаются стартовые условия и отдельно положение у прилавка. Сквозные поездки проходят с клавиатурным вводом после единственной стартовой установки. Указание CROSS_ONLY=1 ограничивает проверку пересечением и не является часовым тестом. Автоматическое прохождение миссий и визуальная приёмка персонажа ещё не завершены.

Для аппаратного замера на ПК откройте тестовый адрес, выберите качество и отключите динамическое разрешение. После старта нажмите F3. В конце поездки нажмите «Экспорт JSON». Проверьте номер сборки, фактический GPU, размеры буфера и выборку. До 100 и 1000 кадров соответствующие показатели 1% Low и 0,1% Low недоступны. Нет прямого счётчика видеопамяти или физических тел общего движка. Статические коллайдеры подсчитаны отдельно.

Критерии выхода перечислены в [ТЗ](MASTER_REQUIREMENTS.md). Статусы находятся в [реестре](TASKS.md). Сценарии разложены по [каталогу](MISSIONS.md). Промежуточная сборка предназначена только для тестового сервера.

## Сравнение 9de500b

[Результаты, включая провал обеих поездок](release61/evidence/9de500b/README.md). Для замера без снимков в основном интервале запустите `STEADY=1 FRAME_COUNT=360 RESULTS_DIR=steady python3 release61/frames.py`, затем `python3 release61/report.py steady/stationary.json`. Выделите отдельный каталог на сборку и один браузер на весь замер.

## Продолжение после a028105

- [Сводка по a028105](release61/evidence/a028105/README.md), включая час за рулём и измерения на SwiftShader.
- [Паб на ce9ffcc](release61/evidence/ce9ffcc/pub.json) и [первые четыре награды](release61/evidence/c6df6fc/factions.json). Для c6df6fc [попарное сравнение](release61/evidence/c6df6fc/coverage.json) пересчитано после исправления накопительного счётчика.
- [62b9724](https://github.com/gggghhhguffjf-cloud/test/actions/runs/50282979277) прошёл [обе ветви группировок](release61/evidence/62b9724/factions-ci.json), [запад — восток](release61/evidence/62b9724/route-x.json) и [часовой тест](release61/evidence/62b9724/route-z.json). 47,31 км, 3 600,02 с активного времени, 21 629 кадров. Максимальный интервал 2066,5 мс. Пять смен направления и две сюжетные паузы. Это дорожная проверка. В [парке](release61/evidence/62b9724/park.png) первый заход остановился на третьей точке, второй прошёл с обходом, награда сохранена.
- [f61395b](https://github.com/gggghhhguffjf-cloud/test/actions/runs/50284452140) прошёл 12 коротких проверок. [Локальный прогон новостей](release61/evidence/f61395b/bulletin.json) выполнен на рабочем варианте до коммита, для точной ревизии см. [CI](https://github.com/gggghhhguffjf-cloud/test/actions/runs/50284452140/job/155099080648). [Ориентировка](release61/evidence/f61395b/bulletin.png) и [снятие розыска](release61/evidence/f61395b/cleared.png). Голосовая сводка доступна только с локальным русским голосом.
- [Три замера по 360 кадров](release61/evidence/f61395b/comparison.json). У 62b9724 и f61395b соответственно 2,457 и 2,402 FPS, 1% Low 0,816 и 0,916, P99 1150 и 966,7 мс. В этих тестах новых программ шейдеров не зарегистрировано. Стабильность на физической видеокарте не подтверждена.

