# Журнал обновлений «Тихого берега»

## Цикл 01 · опубликован 18 декабря 2026 года

[Играть](https://tihiy-bereg-aysu.onrender.com/) · [Поставка в main](https://github.com/gggghhhguffjf-cloud/test/commit/d7025a3386b4b288cb147f606da66000aa91ce27) · [Результаты проверок](release61/evidence/40e0069/checks.json) · [Проверка действующего сайта](https://github.com/gggghhhguffjf-cloud/test/actions/runs/50357931242)

Доступна промежуточная версия 6.1.0-world-preview.2. На экране игры сохранён прежний номер. Точную ревизию можно сверить по [build-revision.txt](https://tihiy-bereg-aysu.onrender.com/build-revision.txt). Файлы исходной игры для последующих сборок находятся в ветке разработки. В main обновлены только две части собранного статического сайта. Для сборки следующего обновления используйте исходную ветку world-expansion-6.1, где остаётся исходный архив 6.0 Preview 1. Проверки, журнал и инструменты контроля в состав игрового сайта не входят.

Основа · [f61395b](https://github.com/gggghhhguffjf-cloud/test/commit/f61395b). Игровая сборка · [40e0069](https://github.com/gggghhhguffjf-cloud/test/commit/40e0069a80641c0a9209e07af2e23de7b786b192). Сохранения и файлы игры остаются в существующем проекте. Нумерация в таблице относится к очереди публикации. Критерии большого ТЗ по-прежнему отслеживаются в [TASKS.md](TASKS.md).

| Этап | Изменение | Что проверялось | Коммит |
|---|---|---|---|
| 1 | Кэш коллизий на стыках районов | Проверены 28 704 запроса на обеих сторонах границ сетки и сброс после выгрузки. | [5294a7d](https://github.com/gggghhhguffjf-cloud/test/commit/5294a7d) |
| 2 | Проверка видимости целыми группами | Отсечение и принятие блоков с сохранением порядка экземпляров, теней и отражений. 145 сравнений с полным перебором. | [ee2b4ea](https://github.com/gggghhhguffjf-cloud/test/commit/ee2b4ea) |
| 3 | Стабильный пул жителей и расчёт плотности | Переиспользование поз и четырёх расписаний. Сверка выбора NPC в 600 ячейках днём, ночью и при разной погоде. | [2f98680](https://github.com/gggghhhguffjf-cloud/test/commit/2f98680) |
| 4 | Новые режимы погоды и ветер | Туман, ветер, облачность, морось, ливень, гроза, снег. Проверены параметры, сцепление и движение 1450 частиц в 660 кадрах. | [5e30f50](https://github.com/gggghhhguffjf-cloud/test/commit/5e30f50) |
| 5 | Торможение и сигналы транспорта в непогоду | Транспорт учитывает видимость и сцепление, включает стоп-сигналы и поворотники. Тест свободного движения, остановки и повторного старта в трёх условиях. | [68e4b03](https://github.com/gggghhhguffjf-cloud/test/commit/68e4b03) |
| 6 | Пеший маршрут и личный рекорд в Северном парке | Пять именных точек, прямая навигация без автомобильного объезда, перенос старых прогулок и исключение поездок из рекордов. | [da8f2d5](https://github.com/gggghhhguffjf-cloud/test/commit/da8f2d5) |
| 7 | Ежедневный Кубок «Севера» | После примирения регистрация у Дины, новая партия, получение награды у Эмиля или пожертвование. Счёт, повторные попытки и защита от двойной выдачи. | [9e56d83](https://github.com/gggghhhguffjf-cloud/test/commit/9e56d83) |
| 8 | Навыки в действии и уведомления о новом уровне | Проверены шесть кривых навыков, три порога офисных подсказок и совместимость с прежними тестами карьеры и дартса. | [a664283](https://github.com/gggghhhguffjf-cloud/test/commit/a664283) |
| 9 | Запасы и приготовление еды в квартире | 12 мест, индикатор на дверце, хранение шести видов продуктов и приготовление блюд из запасов и рюкзака. | [470b6a1](https://github.com/gggghhhguffjf-cloud/test/commit/470b6a1) |
| 10 | Защита сохранений при обновлении сайта | Снимок перед первой заменой существующего слота. Чтение копии при повреждении JSON, раздельные пространства тестового и публичного сайтов. | [3280007](https://github.com/gggghhhguffjf-cloud/test/commit/3280007) |

В этапе 9 первоначальная реализация [a8fd684](https://github.com/gggghhhguffjf-cloud/test/commit/a8fd684) не прошла перенос воды в пустой холодильник. Исправление 470b6a1 проверено повторно. После этапа 10 в 40e0069 устранён перенос предметов между разными играми без перезагрузки страницы и повторная выдача лепёшки из сейфа. [Браузерный тест перехода](release61/legacy-browser.py) создаёт отдельный профиль, перехватывает все запросы и начинает игру на исходном архиве. Проверяются деньги, день, позиция, инвентарь, квесты, сохранность резервной копии и новая игра.

### Как попробовать

- На ПК нажмите L и выберите «Погода». На сенсорном экране откройте настройки из паузы. Клавиша U открывает характеристики. Навыки стоят по одному очку, каждый новый уровень даёт два.
- В пабе «Север» познакомьтесь с Диной и Эмилем и разрешите спор. У Дины запишитесь на кубок. Наберите указанную сумму за три броска. Эмиль выплатит 95 ₽ или зачтёт пожертвование на ремонт сцены. Можно пробовать снова до первой победы за день.
- В Северном парке пройдите пять отмеченных точек пешком. Поездка во время забега исключает запись рекорда.
- У холодильника в квартире выберите «Переложить продукты». Сначала расходуются запасы из холодильника, затем из рюкзака. Для фреша нужны вода и яблоко. Сэндвич из хлеба и сыра можно взять с собой.

### Проверки этапов

```sh
set -e
node release61/buckets.test.js
python -m py_compile release61/runtime61.py
node release61/visibility.test.js
node release61/residents.test.js
node release61/layout.test.js
node release61/weather.test.js
python -m py_compile release61/runtime61.py
node release61/wet-traffic.test.js
node release61/vehicle.test.js
node release61/park.test.js
python -m py_compile release61/exploration.py
node release61/cup.test.js
node release61/darts.test.js
node release61/skills.test.js
node release61/career.test.js
node release61/darts.test.js
node release61/kitchen.test.js
node release61/household.test.js
python -m py_compile release61/apartment-test.py
node release61/storage.test.js
python -m py_compile release61/runtime61.py release61/verify.py
node release61/kitchen.test.js
PIXEL_CHECK=1 SPLIT_CHECK=1 python release61/trace.py
STEADY=1 FRAME_COUNT=360 python release61/frames.py
python release61/legacy-browser.py
python release61/touch-weather.py
```

Браузерные сценарии запускаются с собранной папкой `release` и установленным Chromium. [Инструкции](VALIDATION.md) и [измерения](release61/evidence/40e0069/comparison.json).
