export type DemoAnswer = {
  keywords: string[]
  response: { en: string; uk: string }
}

export const demoAnswers: DemoAnswer[] = [
  {
    keywords: ['error', 'bug', 'exception', 'помил', 'баг', 'збій', 'stack trace', 'помилка'],
    response: {
      en: 'Try this focused debugging workflow:\n\n1. Capture the full error and the first stack frame from your code.\n2. Reproduce the problem with the smallest input possible.\n3. Check recent changes, configuration, and dependency versions.\n4. Inspect the values immediately before the failure.\n5. Add a regression test once the root cause is clear.',
      uk: 'Спробуй цей послідовний підхід до налагодження:\n\n1. Збережи повний текст помилки й перший кадр стека з твого коду.\n2. Відтвори проблему з найменшими можливими вхідними даними.\n3. Перевір останні зміни, конфігурацію та версії залежностей.\n4. Переглянь значення безпосередньо перед помилкою.\n5. Коли причина стане зрозумілою, додай регресійний тест.',
    },
  },
  {
    keywords: ['explain', 'what is', 'how does', 'поясни', 'що таке', 'як працює', 'розкажи'],
    response: {
      en: 'Start with the problem the concept solves, then follow a small example from input to output.\n\n1. Identify the key terms and assumptions.\n2. Trace the data or control flow one step at a time.\n3. Compare a minimal implementation with the idiomatic framework approach.\n4. Test an edge case to confirm your understanding.',
      uk: 'Почни з проблеми, яку розв’язує концепція, а потім простеж невеликий приклад від входу до результату.\n\n1. Визнач ключові терміни та припущення.\n2. Простеж рух даних або керування крок за кроком.\n3. Порівняй мінімальну реалізацію з типовим підходом фреймворку.\n4. Перевір граничний випадок, щоб закріпити розуміння.',
    },
  },
  {
    keywords: ['optim', 'performance', 'slow', 'продуктив', 'оптиміз', 'повільно', 'швидкоді'],
    response: {
      en: 'A reliable optimization starts with evidence, not guesswork.\n\n1. Measure the slow path and record a baseline.\n2. Profile to locate the actual bottleneck.\n3. Change one thing at a time, keeping behavior unchanged.\n4. Re-run the same measurement and relevant tests.\n5. Keep the change only if the result is measurably better.',
      uk: 'Надійна оптимізація починається з вимірювань, а не здогадок.\n\n1. Виміряй повільну ділянку й зафіксуй початковий результат.\n2. Використай профілювання, щоб знайти реальне вузьке місце.\n3. Змінюй по одному аспекту, не змінюючи поведінку.\n4. Повтори вимірювання та потрібні тести.\n5. Залиш зміну лише тоді, коли покращення можна виміряти.',
    },
  },
  {
    keywords: ['architecture', 'structure', 'архітектур', 'структур', 'модул'],
    response: {
      en: 'A maintainable structure makes dependencies and responsibilities easy to see.\n\n1. Group code by feature or clear domain responsibility.\n2. Keep UI, state, and data access concerns separate.\n3. Make dependencies point toward stable shared interfaces.\n4. Break large modules into focused units and avoid circular imports.\n5. Add tests around boundaries before moving code.',
      uk: 'Структура, яку легко підтримувати, робить залежності й відповідальність очевидними.\n\n1. Групуй код за функціями або чіткими предметними областями.\n2. Розділяй інтерфейс, стан і доступ до даних.\n3. Спрямовуй залежності до стабільних спільних інтерфейсів.\n4. Розбивай великі модулі на цілісні частини й уникай циклічних імпортів.\n5. Додай тести меж перед переміщенням коду.',
    },
  },
  {
    keywords: ['test', 'testing', 'тест', 'перевір', 'покрит'],
    response: {
      en: 'Build confidence by testing observable behavior at the right level.\n\n1. Cover expected behavior and important edge cases.\n2. Unit-test pure logic without external services.\n3. Add integration tests for important component boundaries.\n4. Keep test data deterministic and assertions specific.\n5. Include a regression test for every fixed defect.',
      uk: 'Перевіряй видиму поведінку на відповідному рівні, щоб упевнитися в результаті.\n\n1. Покрий очікувану поведінку та важливі граничні випадки.\n2. Тестуй чисту логіку без зовнішніх сервісів.\n3. Додай інтеграційні тести для важливих меж компонентів.\n4. Використовуй передбачувані тестові дані й точні перевірки.\n5. Для кожного виправленого дефекту додай регресійний тест.',
    },
  },
  {
    keywords: ['api', 'endpoint', 'http', 'rest', 'апі', 'запит'],
    response: {
      en: 'A dependable API client handles successful responses and failures explicitly.\n\n1. Confirm the method, URL, and request payload.\n2. Set required headers and validate input before sending.\n3. Check the HTTP status before parsing the response body.\n4. Handle timeouts, network errors, and malformed responses.\n5. Avoid exposing credentials in source code or logs.',
      uk: 'Надійний API-клієнт явно обробляє успішні відповіді та помилки.\n\n1. Перевір HTTP-метод, адресу та тіло запиту.\n2. Додай потрібні заголовки й перевір дані перед відправленням.\n3. Перевір HTTP-статус перед читанням тіла відповіді.\n4. Оброби тайм-аути, мережеві помилки й некоректні відповіді.\n5. Не зберігай облікові дані у вихідному коді чи журналах.',
    },
  },
  {
    keywords: ['react', 'component', 'hook', 'реакт', 'компонент', 'хук'],
    response: {
      en: 'Keep React components predictable by making state and rendering responsibilities clear.\n\n1. Derive values from props and state instead of duplicating them.\n2. Keep state near the components that own it.\n3. Use effects for synchronization with external systems, not ordinary calculations.\n4. Give list items stable keys and handle loading and empty states.\n5. Extract repeated behavior only when it improves clarity.',
      uk: 'React-компоненти легше підтримувати, коли стан і відповідальність за відображення чітко визначені.\n\n1. Обчислюй похідні значення з властивостей і стану, не дублюючи їх.\n2. Зберігай стан поруч із компонентами, які ним керують.\n3. Використовуй ефекти для синхронізації із зовнішніми системами, а не для звичайних обчислень.\n4. Додавай стабільні ключі спискам і передбачай стани завантаження та порожнього результату.\n5. Винось повторну логіку лише тоді, коли це покращує зрозумілість.',
    },
  },
  {
    keywords: ['typescript', 'type', 'типізаці', 'типу', 'інтерфейс'],
    response: {
      en: 'Good TypeScript types make invalid states harder to represent.\n\n1. Prefer explicit object and union types at data boundaries.\n2. Narrow unknown values with runtime checks.\n3. Use generics when behavior is genuinely reusable.\n4. Avoid any when a precise type or unknown is suitable.\n5. Keep types close to the feature that owns the data.',
      uk: 'Якісні типи TypeScript допомагають не допускати некоректних станів.\n\n1. Використовуй явні типи об’єктів і об’єднань на межах даних.\n2. Перевірками під час виконання звужуй значення типу unknown.\n3. Застосовуй узагальнення, коли логіка справді повторно використовується.\n4. Замість any обирай точний тип або unknown.\n5. Розміщуй типи поруч із функцією, що володіє даними.',
    },
  },
  {
    keywords: ['git', 'branch', 'commit', 'pull request', 'гілк', 'коміт'],
    response: {
      en: 'A small, focused Git workflow keeps changes easy to review and recover.\n\n1. Start from the intended base branch and check the working tree.\n2. Make changes in focused, reviewable units.\n3. Run relevant checks before committing.\n4. Write a commit message that describes the outcome.\n5. Review the diff before sharing the branch.',
      uk: 'Невеликий і чіткий процес роботи з Git спрощує перегляд і відновлення змін.\n\n1. Починай з потрібної базової гілки й перевіряй робоче дерево.\n2. Групуй зміни в невеликі частини, які легко переглядати.\n3. Запускай потрібні перевірки перед комітом.\n4. Описуй результат зрозумілим повідомленням коміту.\n5. Переглядай diff перед передаванням змін.',
    },
  },
]

export const fallbackDemoAnswer = {
  en: 'I can help with common software development questions. Try asking about debugging, APIs, React, TypeScript, architecture, testing, performance, or Git.\n\nFor a useful plan, describe the goal, current behavior, and any constraints.',
  uk: 'Я можу допомогти з базовими питаннями про розробку. Запитай про налагодження, API, React, TypeScript, архітектуру, тестування, продуктивність або Git.\n\nЩоб отримати корисний план, опиши мету, поточну поведінку та обмеження.',
}
