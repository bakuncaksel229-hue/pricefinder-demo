/* =================================
   PRICEFINDER - FEATURES (browser side)
   1. Languages: English / Русский / العربية (with RTL)
   2. Wishlist
   3. Price history chart
   4. Price alerts (email / Telegram, needs server.js)
   Load AFTER script.js and live.js.
================================= */

(function () {
    "use strict";

    const API = window.PRICEFINDER_API || "";
    const KEYS = { lang: "pricefinder_lang_v1", wish: "pricefinder_wishlist_v1", alerts: "pricefinder_alerts_v1" };

    function lsGet(key, fallback) {
        try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
        catch (e) { return fallback; }
    }
    function lsSet(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
    }
    const money = n => formatPrice(Math.round(n));


    /* =================================================
       1. LANGUAGES
       The page text is written in English. A translator swaps text
       nodes and attributes for the chosen language and remembers the
       English original, so switching back is lossless. A MutationObserver
       translates everything that script.js / live.js draw later.
    ================================================= */

    // [English, Russian, Arabic]
    const ROWS = [
        // header + hero
        ["Home", "Главная", "الرئيسية"],
        ["Categories", "Категории", "الفئات"],
        ["Products", "Товары", "المنتجات"],
        ["How it works", "Как это работает", "كيف يعمل"],
        ["AED", "AED", "د.إ"],
        ["Sign In", "Войти", "تسجيل الدخول"],
        ["Log out", "Выйти", "تسجيل الخروج"],
        ["SMARTER SHOPPING IN UAE", "УМНЫЕ ПОКУПКИ В ОАЭ", "تسوّق أذكى في الإمارات"],
        ["Find the Best Price.", "Найдите лучшую цену.", "اعثر على أفضل سعر."],
        ["Save More.", "Экономьте больше.", "وفّر أكثر."],
        ["Compare electronics across UAE stores. We count price, delivery, stock and seller rating, so you see the real best deal.",
         "Сравнивайте электронику в магазинах ОАЭ. Мы учитываем цену, доставку, наличие и рейтинг продавца, чтобы вы видели действительно лучшее предложение.",
         "قارن الإلكترونيات بين متاجر الإمارات. نحتسب السعر والتوصيل والتوفر وتقييم البائع لتعرف العرض الأفضل فعلاً."],
        ["Search phones, laptops, TVs, cameras, gaming and more...", "Телефоны, ноутбуки, ТВ, камеры, игры и многое другое...", "ابحث عن هواتف، لابتوبات، تلفزيونات، كاميرات، ألعاب والمزيد..."],
        ["Search", "Поиск", "بحث"],
        ["Store offers", "Предложений магазинов", "عروض المتاجر"],
        ["UAE stores", "Магазинов ОАЭ", "متاجر الإمارات"],
        // categories
        ["EXPLORE", "ОБЗОР", "استكشف"],
        ["Shop by Category", "Покупки по категориям", "تسوّق حسب الفئة"],
        ["Smartphones", "Смартфоны", "الهواتف الذكية"],
        ["Laptops", "Ноутбуки", "اللابتوبات"],
        ["Headphones", "Наушники", "سماعات الرأس"],
        ["Smartwatches", "Смарт-часы", "الساعات الذكية"],
        ["Tablets", "Планшеты", "الأجهزة اللوحية"],
        ["TVs", "Телевизоры", "التلفزيونات"],
        ["Monitors", "Мониторы", "الشاشات"],
        ["Gaming", "Игры", "الألعاب"],
        ["Cameras", "Камеры", "الكاميرات"],
        ["Speakers", "Колонки", "السماعات"],
        ["Home Appliances", "Бытовая техника", "الأجهزة المنزلية"],
        ["Networking", "Сетевое оборудование", "معدات الشبكات"],
        ["Storage", "Накопители", "التخزين"],
        ["Accessories", "Аксессуары", "الإكسسوارات"],
        ["Desktops & PCs", "Компьютеры и ПК", "أجهزة الكمبيوتر المكتبية"],
        ["Computer Components", "Комплектующие для ПК", "مكوّنات الكمبيوتر"],
        ["Printers & Scanners", "Принтеры и сканеры", "الطابعات والماسحات"],
        ["Projectors", "Проекторы", "أجهزة العرض"],
        ["Drones", "Дроны", "الطائرات المسيّرة"],
        ["Smart Home", "Умный дом", "المنزل الذكي"],
        ["Power & UPS", "Питание и ИБП", "الطاقة وأجهزة UPS"],
        ["Car Tech", "Автоэлектроника", "تقنيات السيارات"],
        ["Microphones", "Микрофоны", "الميكروفونات"],
        ["Streaming & Capture", "Стриминг и захват", "البث والتسجيل"],
        ["Kitchen Appliances", "Кухонная техника", "أجهزة المطبخ"],
        ["Cleaning Appliances", "Техника для уборки", "أجهزة التنظيف"],
        ["Personal Care Tech", "Техника для ухода", "أجهزة العناية الشخصية"],
        ["Office Tech", "Офисная техника", "تقنيات المكتب"],
        // products section
        ["OUR SELECTION", "НАШ ВЫБОР", "مختاراتنا"],
        ["Popular Products", "Популярные товары", "المنتجات الشائعة"],
        ["Discover electronics and compare prices.", "Находите электронику и сравнивайте цены.", "اكتشف الإلكترونيات وقارن الأسعار."],
        ["Sort: Featured", "Сортировка: рекомендуемые", "الترتيب: المميّزة"],
        ["Price: Low to High", "Цена: по возрастанию", "السعر: من الأقل إلى الأعلى"],
        ["Price: High to Low", "Цена: по убыванию", "السعر: من الأعلى إلى الأقل"],
        ["Biggest savings", "Максимальная экономия", "أكبر توفير"],
        ["Name A–Z", "Название А–Я", "الاسم أ–ي"],
        ["Newest models first", "Сначала новые модели", "الأحدث أولاً"],
        ["Oldest models first", "Сначала старые модели", "الأقدم أولاً"],
        ["Most stores", "Больше магазинов", "أكثر المتاجر"],
        ["All stores", "Все магазины", "جميع المتاجر"],
        ["Sort products", "Сортировка товаров", "ترتيب المنتجات"],
        ["Filter by store", "Фильтр по магазину", "التصفية حسب المتجر"],
        ["View All", "Показать все", "عرض الكل"],
        // how it works
        ["HOW IT WORKS", "КАК ЭТО РАБОТАЕТ", "كيف يعمل"],
        ["How we pick the best deal", "Как мы выбираем лучшее предложение", "كيف نختار أفضل عرض"],
        ["Total cost", "Полная стоимость", "التكلفة الإجمالية"],
        ["Price plus delivery, so a cheap item with expensive shipping doesn't fool you.",
         "Цена плюс доставка — дешёвый товар с дорогой доставкой вас не обманет.",
         "السعر زائد التوصيل، فلا يخدعك منتج رخيص بشحن مرتفع."],
        ["In stock only", "Только в наличии", "المتوفر فقط"],
        ["Out-of-stock offers are never picked as the best deal.", "Предложения без наличия никогда не выбираются лучшими.", "العروض غير المتوفرة لا تُختار أبداً كأفضل عرض."],
        ["Seller rating", "Рейтинг продавца", "تقييم البائع"],
        ["If two totals are equal, the better-rated store wins.", "Если итоговые цены равны, побеждает магазин с лучшим рейтингом.", "إذا تساوى المجموعان يفوز المتجر الأعلى تقييماً."],
        ["Compare smarter. Shop better.", "Сравнивайте умнее. Покупайте лучше.", "قارن بذكاء. تسوّق بشكل أفضل."],
        ["© 2026 PriceFinder. All rights reserved.", "© 2026 PriceFinder. Все права защищены.", "© 2026 PriceFinder. جميع الحقوق محفوظة."],
        // product card + comparison
        ["Compare", "Сравнить", "قارن"],
        ["Add to Cart", "В корзину", "أضف إلى السلة"],
        ["Out of stock", "Нет в наличии", "غير متوفر"],
        ["Not available in any store", "Нет ни в одном магазине", "غير متوفر في أي متجر"],
        ["Free delivery", "Бесплатная доставка", "توصيل مجاني"],
        ["No products found. Try another search.", "Товары не найдены. Попробуйте другой запрос.", "لم يتم العثور على منتجات. جرّب بحثاً آخر."],
        ["0 products found", "Товары не найдены", "لم يتم العثور على منتجات"],
        ["PRICE COMPARISON", "СРАВНЕНИЕ ЦЕН", "مقارنة الأسعار"],
        ["BEST DEAL", "ЛУЧШАЯ ЦЕНА", "أفضل عرض"],
        ["TOP RATED", "ЛУЧШИЙ РЕЙТИНГ", "الأعلى تقييماً"],
        ["OUT OF STOCK", "НЕТ В НАЛИЧИИ", "غير متوفر"],
        ["Best offer:", "Лучшее предложение:", "أفضل عرض:"],
        ["Demo prices for development purposes only.", "Демо-цены, только для разработки.", "أسعار تجريبية لأغراض التطوير فقط."],
        ["Close", "Закрыть", "إغلاق"],
        // cart
        ["Open cart", "Открыть корзину", "فتح السلة"],
        ["Shopping cart", "Корзина", "سلة التسوق"],
        ["Your Cart", "Ваша корзина", "سلتك"],
        ["Subtotal", "Сумма товаров", "المجموع الفرعي"],
        ["Delivery", "Доставка", "التوصيل"],
        ["Total", "Итого", "الإجمالي"],
        ["Checkout", "Оформить заказ", "إتمام الشراء"],
        ["Clear cart", "Очистить корзину", "إفراغ السلة"],
        ["Your cart is empty.", "Ваша корзина пуста.", "سلتك فارغة."],
        ["Add products to compare and buy them here.", "Добавьте товары, чтобы сравнить и купить их здесь.", "أضف منتجات لتقارنها وتشتريها هنا."],
        ["Remove", "Удалить", "إزالة"],
        ["Free", "Бесплатно", "مجاناً"],
        // auth
        ["Create Account", "Регистрация", "إنشاء حساب"],
        ["Welcome back", "С возвращением", "مرحباً بعودتك"],
        ["Sign in to check out and save your cart.", "Войдите, чтобы оформить заказ и сохранить корзину.", "سجّل الدخول لإتمام الشراء وحفظ سلتك."],
        ["Create your account", "Создайте аккаунт", "أنشئ حسابك"],
        ["It takes less than a minute.", "Это займёт меньше минуты.", "يستغرق أقل من دقيقة."],
        ["Email", "Эл. почта", "البريد الإلكتروني"],
        ["Password", "Пароль", "كلمة المرور"],
        ["Show password", "Показать пароль", "إظهار كلمة المرور"],
        ["Show passwords", "Показать пароли", "إظهار كلمات المرور"],
        ["Full name", "Полное имя", "الاسم الكامل"],
        ["Confirm password", "Повторите пароль", "تأكيد كلمة المرور"],
        ["No account yet?", "Нет аккаунта?", "ليس لديك حساب؟"],
        ["Create one", "Создать", "أنشئ حساباً"],
        ["Already registered?", "Уже зарегистрированы?", "لديك حساب؟"],
        ["Sign in", "Войти", "تسجيل الدخول"],
        ["Your password", "Ваш пароль", "كلمة مرورك"],
        ["Your name", "Ваше имя", "اسمك"],
        ["At least 8 characters", "Не менее 8 символов", "8 أحرف على الأقل"],
        ["Repeat password", "Повторите пароль", "أعد كتابة كلمة المرور"],
        ["Demo: accounts are stored only in this browser. Don't use a real password you use elsewhere.",
         "Демо: аккаунты хранятся только в этом браузере. Не используйте пароль, который применяете на других сайтах.",
         "تجريبي: تُحفظ الحسابات في هذا المتصفح فقط. لا تستخدم كلمة مرور تستخدمها في أماكن أخرى."],
        ["Password must be at least 8 characters.", "Пароль должен содержать не менее 8 символов.", "يجب ألا تقل كلمة المرور عن 8 أحرف."],
        ["Password must contain letters and numbers.", "Пароль должен содержать буквы и цифры.", "يجب أن تحتوي كلمة المرور على أحرف وأرقام."],
        ["Please enter your full name.", "Введите ваше полное имя.", "الرجاء إدخال اسمك الكامل."],
        ["Please enter a valid email address.", "Введите корректный адрес эл. почты.", "الرجاء إدخال بريد إلكتروني صحيح."],
        ["Passwords do not match.", "Пароли не совпадают.", "كلمتا المرور غير متطابقتين."],
        ["An account with this email already exists. Try signing in.", "Аккаунт с этой почтой уже существует. Попробуйте войти.", "يوجد حساب بهذا البريد بالفعل. جرّب تسجيل الدخول."],
        ["Could not save your account (browser storage is unavailable).", "Не удалось сохранить аккаунт (хранилище браузера недоступно).", "تعذّر حفظ حسابك (تخزين المتصفح غير متاح)."],
        ["Enter your email and password.", "Введите почту и пароль.", "أدخل بريدك الإلكتروني وكلمة المرور."],
        ["Incorrect email or password.", "Неверная почта или пароль.", "البريد الإلكتروني أو كلمة المرور غير صحيحة."],
        ["You have been logged out.", "Вы вышли из аккаунта.", "تم تسجيل خروجك."],
        ["Please sign in to continue to checkout", "Войдите, чтобы перейти к оформлению заказа", "سجّل الدخول لمتابعة إتمام الشراء"],
        // live status
        ["● Offline demo", "● Офлайн-демо", "● وضع تجريبي دون اتصال"],
        ["● Reconnecting…", "● Переподключение…", "● إعادة الاتصال…"],
        ["Start server.js to get live prices", "Запустите server.js, чтобы получать живые цены", "شغّل server.js للحصول على أسعار مباشرة"],
        // ---- new features ----
        ["Language", "Язык", "اللغة"],
        ["Wishlist", "Избранное", "المفضلة"],
        ["Wishlist & alerts", "Избранное и уведомления", "المفضلة والتنبيهات"],
        ["Price alerts", "Ценовые уведомления", "تنبيهات الأسعار"],
        ["Your wishlist is empty.", "В избранном пока пусто.", "قائمة المفضلة فارغة."],
        ["Tap the heart on any product to save it here.", "Нажмите на сердечко у любого товара, чтобы сохранить его здесь.", "اضغط على القلب في أي منتج لحفظه هنا."],
        ["Added to wishlist", "Добавлено в избранное", "تمت الإضافة إلى المفضلة"],
        ["Removed from wishlist", "Удалено из избранного", "تمت الإزالة من المفضلة"],
        ["♡ Add to wishlist", "♡ В избранное", "♡ أضف إلى المفضلة"],
        ["♥ In wishlist", "♥ В избранном", "♥ في المفضلة"],
        ["🔔 Price alert", "🔔 Уведомить о цене", "🔔 تنبيه السعر"],
        ["🔔 Alert", "🔔 Уведомить", "🔔 تنبيه"],
        ["Now", "Сейчас", "الآن"],
        ["No price change", "Цена не менялась", "لا تغيّر في السعر"],
        ["Price history", "История цен", "سجل الأسعار"],
        ["30 days", "30 дней", "30 يوماً"],
        ["60 days", "60 дней", "60 يوماً"],
        ["90 days", "90 дней", "90 يوماً"],
        ["Lowest", "Минимум", "الأدنى"],
        ["Highest", "Максимум", "الأعلى"],
        ["Average", "Средняя", "المتوسط"],
        ["Loading price history…", "Загрузка истории цен…", "جارٍ تحميل سجل الأسعار…"],
        ["Not enough data yet.", "Пока недостаточно данных.", "لا توجد بيانات كافية بعد."],
        ["Earlier history is simulated demo data.", "Более ранняя история — смоделированные демо-данные.", "السجل الأقدم بيانات تجريبية محاكاة."],
        ["Price alert", "Ценовое уведомление", "تنبيه السعر"],
        ["We will notify you when the best price drops to your target.", "Мы сообщим, когда лучшая цена опустится до вашей цели.", "سنُعلمك عندما ينخفض أفضل سعر إلى هدفك."],
        ["Target price (AED)", "Желаемая цена (AED)", "السعر المستهدف (د.إ)"],
        ["Notify me by", "Уведомить через", "أعلمني عبر"],
        ["Telegram", "Telegram", "تيليجرام"],
        ["Your email", "Ваша почта", "بريدك الإلكتروني"],
        ["not set up", "не настроено", "غير مفعّل"],
        ["Create alert", "Создать уведомление", "إنشاء التنبيه"],
        ["Enter a target price.", "Укажите желаемую цену.", "أدخل السعر المستهدف."],
        ["Target must be lower than the current price.", "Цель должна быть ниже текущей цены.", "يجب أن يكون الهدف أقل من السعر الحالي."],
        ["Enter a valid email address.", "Введите корректный адрес эл. почты.", "أدخل بريداً إلكترونياً صحيحاً."],
        ["Price alerts need the PriceFinder server (node server.js).", "Для уведомлений нужен сервер PriceFinder (node server.js).", "تتطلب التنبيهات خادم PriceFinder (node server.js)."],
        ["This channel is not set up on the server.", "Этот канал не настроен на сервере.", "هذه القناة غير مفعّلة على الخادم."],
        ["Too many requests. Try again later.", "Слишком много запросов. Попробуйте позже.", "طلبات كثيرة جداً. حاول لاحقاً."],
        ["Could not create the alert. Please try again.", "Не удалось создать уведомление. Попробуйте ещё раз.", "تعذّر إنشاء التنبيه. حاول مرة أخرى."],
        ["Alert created. We will email you when the price drops.", "Уведомление создано. Мы напишем вам на почту, когда цена снизится.", "تم إنشاء التنبيه. سنراسلك عبر البريد عند انخفاض السعر."],
        ["Alert created. Open Telegram and press Start to activate it.", "Уведомление создано. Откройте Telegram и нажмите Start, чтобы активировать его.", "تم إنشاء التنبيه. افتح تيليجرام واضغط Start لتفعيله."],
        ["Open Telegram", "Открыть Telegram", "افتح تيليجرام"],
        ["No price alerts yet.", "Ценовых уведомлений пока нет.", "لا توجد تنبيهات أسعار بعد."],
        ["Open any product and press Price alert.", "Откройте любой товар и нажмите «Уведомить о цене».", "افتح أي منتج واضغط على تنبيه السعر."],
        ["Active", "Активно", "نشط"],
        ["Triggered", "Сработало", "تم التنبيه"],
        ["Waiting for Telegram", "Ждём Telegram", "بانتظار تيليجرام"],
        ["Cancel alert", "Отменить", "إلغاء التنبيه"]
    ];

    // [regex, russian, arabic]  - string templates ($1, $2) or functions (return null = leave as is)
    const RULES = [
        [/^Save AED ([\d,]+)$/, "Экономия AED $1", "وفّر $1 د.إ"],
        [/^Best deal at (.+)$/, "Лучшая цена: $1", "أفضل عرض لدى $1"],
        [/^Includes AED ([\d,]+) delivery$/, "Включая доставку AED $1", "يشمل التوصيل $1 د.إ"],
        [/^\+ AED ([\d,]+) delivery$/, "+ доставка AED $1", "+ توصيل $1 د.إ"],
        [/^(\d+) of (\d+) stores in stock$/, "В наличии в $1 из $2 магазинов", "متوفر في $1 من $2 متاجر"],
        [/^(.+) · (\d{4})$/, m => cat(m), m => cat(m)],
        [/^(.+) · (Free delivery|\+ AED [\d,]+ delivery)$/, m => m[1] + " · " + tc(m[2]), m => m[1] + " · " + tc(m[2])],
        [/^(.+) · (\d{4}) model · (\d+) stores · ranked by total cost \(price \+ delivery\)$/,
            "$1 · модель $2 г. · магазинов: $3 · по полной стоимости (цена + доставка)",
            "$1 · موديل $2 · $3 متاجر · مرتبة حسب التكلفة الإجمالية (السعر + التوصيل)"],
        [/^([\d,]+) products? found · showing ([\d,]+)$/, "Найдено товаров: $1 · показано $2", "تم العثور على $1 منتج · المعروض $2"],
        [/^([\d,]+) electronics from old to latest models · showing ([\d,]+)$/, "$1 единиц электроники, от старых до новейших моделей · показано $2", "$1 جهاز إلكتروني من الأقدم إلى الأحدث · المعروض $2"],
        [/^Show more \(([\d,]+) left\)$/, "Показать ещё (осталось $1)", "عرض المزيد (متبقي $1)"],
        [/^(.+) added to cart$/, "$1 добавлен в корзину", "تمت إضافة $1 إلى السلة"],
        [/^Welcome, (.+)! Your account is ready\.$/, "Добро пожаловать, $1! Ваш аккаунт готов.", "مرحباً $1! حسابك جاهز."],
        [/^Welcome back, (.+)!$/, "С возвращением, $1!", "مرحباً بعودتك يا $1!"],
        [/^Thanks (.+)! Checkout is not connected yet \(demo\)$/, "Спасибо, $1! Оформление заказа пока не подключено (демо)", "شكراً $1! إتمام الشراء غير مفعّل بعد (تجريبي)"],
        [/^↓ (\d+)% price drop$/, "↓ Цена снижена на $1%", "↓ انخفاض السعر $1%"],
        [/^● Live · (.+)$/, "● Онлайн · $1", "● مباشر · $1"],
        [/^● Live \(demo simulation\) · (.+)$/, "● Онлайн (демо-симуляция) · $1", "● مباشر (محاكاة تجريبية) · $1"],
        [/^🔥 (.+): (.+) now AED ([\d,]+)$/, "🔥 $1: $2 теперь AED $3", "🔥 $1: $2 الآن $3 د.إ"],
        [/^AED ([\d,]+)$/, null, "$1 د.إ"],
        [/^Saved at AED ([\d,]+)$/, "Сохранено по цене AED $1", "محفوظ بسعر $1 د.إ"],
        [/^↓ AED ([\d,]+) lower$/, "↓ на AED $1 ниже", "↓ أقل بـ $1 د.إ"],
        [/^↑ AED ([\d,]+) higher$/, "↑ на AED $1 выше", "↑ أعلى بـ $1 د.إ"],
        [/^Target AED ([\d,]+)$/, "Цель: AED $1", "الهدف: $1 د.إ"],
        [/^Current best price: AED ([\d,]+)$/, "Текущая лучшая цена: AED $1", "أفضل سعر حالياً: $1 د.إ"]
    ];

    let lang = "en";
    const DICT = { ru: {}, ar: {} };
    ROWS.forEach(r => { DICT.ru[r[0]] = r[1]; DICT.ar[r[0]] = r[2]; });

    function cat(m) {
        const c = tc(m[1]);
        return c === null ? null : c + " · " + m[2];
    }

    // translate one cleaned (trimmed, single-spaced) string; null = no translation
    function tc(core) {
        const dict = DICT[lang];
        if (!dict) return null;
        if (dict[core] != null) return dict[core];

        const lead = core.match(/^([^\p{L}\p{N}]+)(.+)$/u);      // "📱 Smartphones", "✓ Free delivery"
        if (lead && dict[lead[2]] != null) return lead[1] + dict[lead[2]];

        const idx = lang === "ru" ? 1 : 2;

        for (const rule of RULES) {
            const tpl = rule[idx];
            if (tpl == null) continue;
            const m = core.match(rule[0]);
            if (!m) continue;
            const out = typeof tpl === "function" ? tpl(m) : core.replace(rule[0], tpl);
            if (out != null) return out;
        }
        return null;
    }

    function translate(raw) {
        const parts = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
        const core = parts[2].replace(/\s+/g, " ");
        if (!core) return null;
        const out = tc(core);
        return out === null ? null : parts[1] + out + parts[3];
    }

    const textRecords = new WeakMap();       // text node  -> { orig, out }
    const ATTRS = ["placeholder", "aria-label", "title"];
    const ATTR_SELECTOR = ATTRS.map(a => "[" + a + "]").join(",");

    function processText(node) {
        const rec = textRecords.get(node);
        const source = rec && node.data === rec.out ? rec.orig : node.data;

        if (lang === "en") {
            if (rec && node.data === rec.out) { node.data = rec.orig; }
            textRecords.delete(node);
            return;
        }

        const out = translate(source);

        if (out !== null && out !== source) {
            textRecords.set(node, { orig: source, out: out });
            if (node.data !== out) node.data = out;
        } else {
            if (rec) textRecords.delete(node);
            if (node.data !== source) node.data = source;
        }
    }

    function processAttr(el, name) {
        const store = el.__pfAttr || (el.__pfAttr = {});
        const rec = store[name];
        const current = el.getAttribute(name);
        if (current == null) return;

        const source = rec && current === rec.out ? rec.orig : current;

        if (lang === "en") {
            if (rec && current === rec.out) el.setAttribute(name, rec.orig);
            delete store[name];
            return;
        }

        const out = translate(source);

        if (out !== null && out !== source) {
            store[name] = { orig: source, out: out };
            if (current !== out) el.setAttribute(name, out);
        } else {
            delete store[name];
            if (current !== source) el.setAttribute(name, source);
        }
    }

    function translateTree(root) {
        if (root.nodeType === 3) { processText(root); return; }
        if (root.nodeType !== 1 && root.nodeType !== 9) return;

        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode: n => /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(n.parentNode.nodeName)
                ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
        });

        const nodes = [];
        while (walker.nextNode()) nodes.push(walker.currentNode);
        nodes.forEach(processText);

        const scope = root.nodeType === 9 ? root.documentElement : root;
        const els = Array.from(scope.querySelectorAll(ATTR_SELECTOR));
        if (scope.matches && scope.matches(ATTR_SELECTOR)) els.push(scope);
        els.forEach(el => ATTRS.forEach(a => el.hasAttribute(a) && processAttr(el, a)));
    }

    const observer = new MutationObserver(function (mutations) {
        mutations.forEach(m => {
            if (m.type === "childList") m.addedNodes.forEach(translateTree);
            else if (m.type === "characterData") processText(m.target);
            else if (m.type === "attributes") processAttr(m.target, m.attributeName);
        });
        observer.takeRecords();      // ignore the changes we just made ourselves
    });

    observer.observe(document.documentElement, {
        childList: true, subtree: true, characterData: true,
        attributes: true, attributeFilter: ATTRS
    });

    const LOCALES = { en: "en-GB", ru: "ru-RU", ar: "ar-AE-u-nu-latn" };

    function setLang(next) {
        if (!LOCALES[next]) next = "en";
        lang = next;
        lsSet(KEYS.lang, next);

        document.documentElement.lang = next;
        document.documentElement.dir = next === "ar" ? "rtl" : "ltr";

        translateTree(document);
        langSelect.value = next;

        if (typeof modal !== "undefined" && modal.classList.contains("active")) injectExtras(true);
        if (panelOverlay.classList.contains("active")) renderPanel();
    }

    // language switch in the header
    const langSelect = document.createElement("select");
    langSelect.className = "sort-select pf-lang";
    langSelect.setAttribute("aria-label", "Language");
    langSelect.innerHTML = '<option value="en">English</option><option value="ru">Русский</option><option value="ar">العربية</option>';
    langSelect.addEventListener("change", () => setLang(langSelect.value));
    document.querySelector(".nav-actions").prepend(langSelect);


    /* =================================================
       2. WISHLIST
    ================================================= */

    let wishlist = lsGet(KEYS.wish, []);           // [{ id, price, at }]
    if (!Array.isArray(wishlist)) wishlist = [];
    wishlist = wishlist.filter(w => w && getProduct(w.id));

    const wishHas = id => wishlist.some(w => w.id === id);

    function wishToggle(id) {
        const product = getProduct(id);
        if (!product) return;

        if (wishHas(id)) {
            wishlist = wishlist.filter(w => w.id !== id);
            showToast("Removed from wishlist");
        } else {
            wishlist.push({ id: id, price: product.best ? product.bestTotal : null, at: Date.now() });
            showToast("Added to wishlist");
        }

        lsSet(KEYS.wish, wishlist);
        refreshWishUI();
        if (panelOverlay.classList.contains("active")) renderPanel();
    }

    const wishButton = document.createElement("button");
    wishButton.type = "button";
    wishButton.className = "cart-btn pf-wish-btn";
    wishButton.setAttribute("aria-label", "Wishlist");
    wishButton.innerHTML = '<span class="pf-wish-icon">♥</span><span class="cart-count" style="display:none">0</span>';
    cartButton.before(wishButton);

    function refreshWishUI() {
        const badge = wishButton.querySelector(".cart-count");
        badge.textContent = wishlist.length;
        badge.style.display = wishlist.length ? "flex" : "none";

        document.querySelectorAll(".pf-heart").forEach(h => {
            const on = wishHas(h.dataset.id);
            h.classList.toggle("active", on);
            h.textContent = on ? "♥" : "♡";
        });

        document.querySelectorAll(".pf-wish-toggle").forEach(b => {
            b.textContent = wishHas(b.dataset.id) ? "♥ In wishlist" : "♡ Add to wishlist";
        });
    }

    // heart on every product card (also on cards that live.js redraws)
    const baseCreateCard = createProductCard;

    createProductCard = function (product) {
        const card = baseCreateCard(product);
        const heart = document.createElement("button");
        heart.type = "button";
        heart.className = "pf-heart" + (wishHas(product.id) ? " active" : "");
        heart.dataset.id = product.id;
        heart.setAttribute("aria-label", "Wishlist");
        heart.textContent = wishHas(product.id) ? "♥" : "♡";
        card.appendChild(heart);
        return card;
    };

    productGrid.addEventListener("click", function (event) {
        const heart = event.target.closest(".pf-heart");
        if (heart) wishToggle(heart.dataset.id);
    });


    /* =================================================
       3. PRICE HISTORY
       Server (server.js) records every change of the best price.
       Before the server started there is no real data, so the chart
       is padded with a stable DEMO history (and says so). Without a
       server only the demo history + today's price are shown.
    ================================================= */

    function hashString(text) {
        let h = 2166136261;
        for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
        return h >>> 0;
    }

    function seeded(seed) {
        let a = seed;
        return function () {
            a |= 0; a = (a + 0x6D2B79F5) | 0;
            let t = Math.imul(a ^ (a >>> 15), 1 | a);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
    }

    // daily demo points going back 90 days, ending exactly at endPrice
    function demoHistory(id, endPrice, endTs) {
        const rnd = seeded(hashString(id));
        const regular = 1 + 0.01 + rnd() * 0.10;
        const out = [];
        let level = 1, dip = 0, dipLeft = 0;

        for (let i = 1; i <= 90; i++) {
            if (dipLeft > 0) dipLeft--;
            else if (rnd() < 0.05) { dipLeft = 2 + Math.floor(rnd() * 5); dip = 0.05 + rnd() * 0.10; }

            level += (regular - level) * 0.12 + (rnd() - 0.5) * 0.025;
            out.push([endTs - i * 864e5, Math.round(endPrice * level * (dipLeft > 0 ? 1 - dip : 1))]);
        }
        return out.reverse();
    }

    function referenceTotal(product) {
        if (product.best) return product.bestTotal;
        const totals = product.offers.map(getTotal);
        return totals.length ? Math.min(...totals) : 0;
    }

    const historyCache = new Map();

    async function getHistory(product) {

        const hit = historyCache.get(product.id);
        if (hit && Date.now() - hit.at < 15000) return hit.data;

        let server = [];
        let hasServer = false;

        try {
            const r = await fetch(API + "/api/history?id=" + encodeURIComponent(product.id), { cache: "no-store" });
            if (r.ok) {
                const body = await r.json();
                server = (body.points || []).map(p => [p[0], p[1]]);
                hasServer = true;
            }
        } catch (e) { /* no server */ }

        const now = Date.now();
        const current = referenceTotal(product);
        const firstTs = server.length ? server[0][0] : now;
        const firstPrice = server.length ? server[0][1] : current;

        let points = demoHistory(product.id, firstPrice, firstTs).concat(server);

        const last = points[points.length - 1];
        if (!last || last[1] !== current || now - last[0] > 3600e3) points.push([now, current]);

        const data = { points: points, demoUntil: firstTs, hasServer: hasServer };
        historyCache.set(product.id, { at: Date.now(), data: data });
        return data;
    }

    function weightedAverage(points) {
        let sum = 0, span = 0;
        for (let i = 0; i < points.length - 1; i++) {
            const dt = points[i + 1][0] - points[i][0];
            sum += points[i][1] * dt;
            span += dt;
        }
        return span ? sum / span : points[0][1];
    }

    function drawChart(box, data, days) {

        const cutoff = Date.now() - days * 864e5;
        let pts = data.points.filter(p => p[0] >= cutoff);

        // carry the price that was valid at the cut-off
        const before = data.points.filter(p => p[0] < cutoff).pop();
        if (before) pts.unshift([cutoff, before[1]]);

        if (pts.length < 2) {
            box.innerHTML = '<p class="pf-note">Not enough data yet.</p>';
            return;
        }

        const W = 560, H = 210, L = 52, R = 12, T = 14, B = 26;
        const t0 = pts[0][0], t1 = pts[pts.length - 1][0];
        const vals = pts.map(p => p[1]);
        let lo = Math.min(...vals), hi = Math.max(...vals);
        const low = lo, high = hi;
        if (hi === lo) { hi = lo * 1.02 + 1; lo = lo * 0.98 - 1; }
        const pad = (hi - lo) * 0.12; lo -= pad; hi += pad;

        const X = t => L + (t - t0) / (t1 - t0) * (W - L - R);
        const Y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);

        let line = "M" + X(pts[0][0]).toFixed(1) + "," + Y(pts[0][1]).toFixed(1);
        for (let i = 1; i < pts.length; i++) {
            line += " L" + X(pts[i][0]).toFixed(1) + "," + Y(pts[i - 1][1]).toFixed(1) +
                    " L" + X(pts[i][0]).toFixed(1) + "," + Y(pts[i][1]).toFixed(1);
        }
        const area = line + " L" + X(t1) + "," + (H - B) + " L" + X(t0) + "," + (H - B) + " Z";

        const fmtDate = t => new Date(t).toLocaleDateString(LOCALES[lang], { day: "numeric", month: "short" });
        const ticks = [lo + pad, (lo + hi) / 2, hi - pad];
        const lowPoint = pts.find(p => p[1] === low);

        box.innerHTML = `
            <svg viewBox="0 0 ${W} ${H}" role="img">
                ${ticks.map(v => `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/>
                    <text class="axis" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${money(v)}</text>`).join("")}
                <text class="axis" x="${L}" y="${H - 6}">${fmtDate(t0)}</text>
                <text class="axis" x="${W - R}" y="${H - 6}" text-anchor="end">${fmtDate(t1)}</text>
                <path class="area" d="${area}"/>
                <path class="line" d="${line}"/>
                <circle class="low-dot" cx="${X(lowPoint[0])}" cy="${Y(lowPoint[1])}" r="5"/>
                <line class="cursor" y1="${T}" y2="${H - B}" style="display:none"/>
                <circle class="hover-dot" r="5" style="display:none"/>
            </svg>
            <div class="pf-tip"></div>`;

        const svg = box.querySelector("svg");
        const cursor = svg.querySelector(".cursor");
        const dot = svg.querySelector(".hover-dot");
        const tip = box.querySelector(".pf-tip");

        function show(event) {
            const rect = svg.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width * W;
            const t = t0 + (x - L) / (W - L - R) * (t1 - t0);

            let idx = 0;
            for (let i = 0; i < pts.length; i++) if (pts[i][0] <= t) idx = i;

            const p = pts[idx];
            const px = X(p[0]), py = Y(p[1]);

            cursor.setAttribute("x1", px); cursor.setAttribute("x2", px); cursor.style.display = "";
            dot.setAttribute("cx", px); dot.setAttribute("cy", py); dot.style.display = "";

            tip.textContent = fmtDate(p[0]) + " · AED " + money(p[1]);
            tip.style.display = "block";
            tip.style.left = Math.min(Math.max(px / W * rect.width, 60), rect.width - 60) + "px";
        }

        function hide() { cursor.style.display = "none"; dot.style.display = "none"; tip.style.display = "none"; }

        svg.addEventListener("pointermove", show);
        svg.addEventListener("pointerdown", show);
        svg.addEventListener("pointerleave", hide);

        const current = pts[pts.length - 1][1];
        const stats = box.parentNode.querySelector(".pf-stats");
        stats.innerHTML = `
            <div class="pf-stat low"><small>Lowest</small><strong>AED ${money(low)}</strong></div>
            <div class="pf-stat"><small>Highest</small><strong>AED ${money(high)}</strong></div>
            <div class="pf-stat"><small>Average</small><strong>AED ${money(weightedAverage(pts))}</strong></div>
            <div class="pf-stat"><small>Now</small><strong>AED ${money(current)}</strong></div>`;
    }

    // chart block inside the comparison window
    let modalProduct = null;

    const baseOpenComparison = openComparison;
    openComparison = function (product) {
        modalProduct = product;
        baseOpenComparison(product);
    };

    function injectExtras(force) {

        if (!modalProduct || !modal.classList.contains("active")) return;

        let box = comparisonContent.querySelector(".pf-extras");
        if (box && !force) return;
        if (box) box.remove();

        const product = modalProduct;

        box = document.createElement("div");
        box.className = "pf-extras";
        box.innerHTML = `
            <div class="pf-extras-actions">
                <button class="pf-btn pf-wish-toggle" type="button" data-pf="wish" data-id="${esc(product.id)}">♡ Add to wishlist</button>
                <button class="pf-btn" type="button" data-pf="alert" data-id="${esc(product.id)}">🔔 Price alert</button>
            </div>
            <h3>Price history</h3>
            <div class="pf-range">
                <button type="button" data-days="30">30 days</button>
                <button type="button" data-days="60">60 days</button>
                <button type="button" class="active" data-days="90">90 days</button>
            </div>
            <div class="pf-chart"><p class="pf-note">Loading price history…</p></div>
            <div class="pf-stats"></div>
            <p class="pf-note pf-demo-note" style="display:none">Earlier history is simulated demo data.</p>`;

        const notice = comparisonContent.querySelector(".demo-notice");
        if (notice) comparisonContent.insertBefore(box, notice); else comparisonContent.appendChild(box);

        refreshWishUI();

        const chart = box.querySelector(".pf-chart");
        let days = 90;
        let loaded = null;

        const paint = () => loaded && drawChart(chart, loaded, days);

        box.querySelector(".pf-range").addEventListener("click", e => {
            const b = e.target.closest("button[data-days]");
            if (!b) return;
            days = Number(b.dataset.days);
            box.querySelectorAll(".pf-range button").forEach(x => x.classList.toggle("active", x === b));
            paint();
        });

        getHistory(product).then(data => {
            if (!box.isConnected) return;
            loaded = data;
            paint();
            box.querySelector(".pf-demo-note").style.display = "";
        });
    }

    comparisonContent.addEventListener("click", function (event) {
        const b = event.target.closest("[data-pf]");
        if (!b) return;
        if (b.dataset.pf === "wish") wishToggle(b.dataset.id);
        if (b.dataset.pf === "alert") openAlert(getProduct(b.dataset.id));
    });

    // runs whenever the comparison window is (re)drawn, also by live.js updates
    new MutationObserver(() => injectExtras(false)).observe(comparisonContent, { childList: true });


    /* =================================================
       4. PRICE ALERTS
    ================================================= */

    let myAlerts = lsGet(KEYS.alerts, []);        // [{ token, id, target, channel, contact, at }]
    if (!Array.isArray(myAlerts)) myAlerts = [];

    let configPromise = null;
    function getConfig() {
        if (!configPromise) {
            configPromise = fetch(API + "/api/config", { cache: "no-store" })
                .then(r => (r.ok ? r.json() : null)).catch(() => null);
        }
        return configPromise;
    }

    const ERRORS = {
        invalid_email: "Enter a valid email address.",
        target_too_high: "Target must be lower than the current price.",
        bad_target: "Enter a target price.",
        channel_off: "This channel is not set up on the server.",
        rate_limited: "Too many requests. Try again later."
    };

    const alertOverlay = document.createElement("div");
    alertOverlay.className = "pf-overlay";
    document.body.appendChild(alertOverlay);

    function closeAlert() { alertOverlay.classList.remove("active"); unlockScroll(); }

    function unlockScroll() {
        const open = document.querySelector(".comparison-overlay.active, .pf-overlay.active, .auth-overlay.active, .cart-drawer.active");
        if (!open) document.body.classList.remove("no-scroll");
    }

    async function openAlert(product) {
        if (!product) return;

        const config = await getConfig();
        const price = product.best ? product.bestTotal : 0;
        const suggested = price ? Math.floor(price * 0.95) : "";
        const savedEmail = lsGet("pricefinder_alert_email", "") || (typeof currentUser !== "undefined" && currentUser ? currentUser.email : "");

        const emailOn = Boolean(config && config.email);
        const tgOn = Boolean(config && config.telegram);

        alertOverlay.innerHTML = `
            <div class="pf-panel narrow" role="dialog" aria-modal="true">
                <button class="modal-close" type="button" data-pf="close" aria-label="Close">&times;</button>
                <h2>Price alert</h2>
                <p class="pf-sub">${esc(product.name)}</p>
                <p class="pf-sub">${price ? `Current best price: AED ${money(price)}` : "Out of stock"}</p>
                <p class="pf-sub">We will notify you when the best price drops to your target.</p>

                <form class="pf-form" novalidate>
                    <label for="pfTarget">Target price (AED)</label>
                    <input id="pfTarget" type="number" min="1" step="1" inputmode="numeric" value="${suggested}">

                    <label>Notify me by</label>
                    <div class="pf-channels">
                        <label class="pf-channel ${emailOn ? "" : "disabled"}">
                            <input type="radio" name="pfChannel" value="email" ${emailOn || !tgOn ? "checked" : ""} ${emailOn ? "" : "disabled"}>
                            <span>Email</span>${emailOn ? "" : '<small>(<span>not set up</span>)</small>'}
                        </label>
                        <label class="pf-channel ${tgOn ? "" : "disabled"}">
                            <input type="radio" name="pfChannel" value="telegram" ${tgOn && !emailOn ? "checked" : ""} ${tgOn ? "" : "disabled"}>
                            <span>Telegram</span>${tgOn ? "" : '<small>(<span>not set up</span>)</small>'}
                        </label>
                    </div>

                    <div id="pfEmailRow">
                        <label for="pfEmail">Your email</label>
                        <input id="pfEmail" type="email" value="${esc(savedEmail)}" placeholder="you@example.com" autocomplete="email">
                    </div>

                    <p class="pf-msg" id="pfMsg" role="alert"></p>
                    <div id="pfTgLink"></div>

                    <button class="pf-submit" type="submit">Create alert</button>
                </form>
            </div>`;

        alertOverlay.classList.add("active");
        document.body.classList.add("no-scroll");

        const form = alertOverlay.querySelector("form");
        const msg = alertOverlay.querySelector("#pfMsg");
        const emailRow = alertOverlay.querySelector("#pfEmailRow");

        const channel = () => (form.querySelector('input[name="pfChannel"]:checked') || {}).value || "email";
        const syncRows = () => { emailRow.style.display = channel() === "email" ? "" : "none"; };
        form.addEventListener("change", syncRows);
        syncRows();

        function say(text, ok) {
            msg.textContent = text;
            msg.className = "pf-msg show " + (ok ? "ok" : "err");
        }

        form.addEventListener("submit", async function (event) {
            event.preventDefault();

            const target = Math.round(Number(form.querySelector("#pfTarget").value));
            const email = form.querySelector("#pfEmail").value.trim();
            const via = channel();

            if (!(target > 0)) return say("Enter a target price.");
            if (price && target >= price) return say("Target must be lower than the current price.");
            if (via === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return say("Enter a valid email address.");
            if (!config) return say("Price alerts need the PriceFinder server (node server.js).");

            const button = form.querySelector(".pf-submit");
            button.disabled = true;

            try {
                const r = await fetch(API + "/api/alerts", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ id: product.id, target: target, channel: via, email: email, lang: lang })
                });

                let body = {};
                try { body = await r.json(); } catch (e) { /* empty */ }

                if (!r.ok) {
                    say(ERRORS[body.error] || "Could not create the alert. Please try again.");
                    return;
                }

                myAlerts.push({ token: body.token, id: product.id, target: target, channel: via, contact: via === "email" ? email : "Telegram", at: Date.now() });
                lsSet(KEYS.alerts, myAlerts);
                if (via === "email") lsSet("pricefinder_alert_email", email);

                if (via === "telegram" && body.link) {
                    say("Alert created. Open Telegram and press Start to activate it.", true);
                    alertOverlay.querySelector("#pfTgLink").innerHTML =
                        `<p style="margin-top:12px"><a class="pf-btn primary" style="display:inline-block;text-decoration:none" href="${esc(body.link)}" target="_blank" rel="noopener">Open Telegram</a></p>`;
                } else {
                    say("Alert created. We will email you when the price drops.", true);
                    setTimeout(closeAlert, 1800);
                }

            } catch (error) {
                say("Price alerts need the PriceFinder server (node server.js).");
            } finally {
                button.disabled = false;
            }
        });
    }

    alertOverlay.addEventListener("click", function (event) {
        if (event.target === alertOverlay || event.target.closest('[data-pf="close"]')) closeAlert();
    });


    /* =================================================
       5. WISHLIST + ALERTS PANEL (header heart)
    ================================================= */

    const panelOverlay = document.createElement("div");
    panelOverlay.className = "pf-overlay";
    document.body.appendChild(panelOverlay);

    let panelTab = "wishlist";
    let alertStates = {};

    function thumb(product) {
        return product.image
            ? `<img src="${esc(product.image)}" alt="" loading="lazy" onerror="this.replaceWith(document.createTextNode('${product.icon}'))">`
            : product.icon;
    }

    function renderWishlistTab() {
        if (!wishlist.length) {
            return `<div class="pf-empty"><span>♡</span><p>Your wishlist is empty.</p><p>Tap the heart on any product to save it here.</p></div>`;
        }

        return wishlist.map(w => {
            const p = getProduct(w.id);
            const now = p.best ? p.bestTotal : null;
            let change = '<span>No price change</span>';

            if (now !== null && w.price !== null) {
                if (now < w.price) change = `<span class="pf-down">↓ AED ${money(w.price - now)} lower</span>`;
                else if (now > w.price) change = `<span class="pf-up">↑ AED ${money(now - w.price)} higher</span>`;
            }

            return `
                <div class="pf-row">
                    <div class="pf-thumb">${thumb(p)}</div>
                    <div class="pf-row-info">
                        <h4>${esc(p.name)}</h4>
                        <p>${now !== null ? `<span>Now</span> <strong>AED ${money(now)}</strong>` : "<span>Out of stock</span>"}</p>
                        <p>${w.price !== null ? `<span>Saved at AED ${money(w.price)}</span> · ` : ""}${change}</p>
                    </div>
                    <div class="pf-row-actions">
                        <button class="pf-btn" type="button" data-pf="compare" data-id="${esc(p.id)}">Compare</button>
                        <button class="pf-btn primary" type="button" data-pf="cart" data-id="${esc(p.id)}" ${p.best ? "" : "disabled"}>Add to Cart</button>
                        <button class="pf-btn" type="button" data-pf="alert" data-id="${esc(p.id)}">🔔 Alert</button>
                        <button class="pf-btn danger" type="button" data-pf="wish-remove" data-id="${esc(p.id)}">Remove</button>
                    </div>
                </div>`;
        }).join("");
    }

    function renderAlertsTab() {
        const list = myAlerts.filter(a => getProduct(a.id));

        if (!list.length) {
            return `<div class="pf-empty"><span>🔔</span><p>No price alerts yet.</p><p>Open any product and press Price alert.</p></div>`;
        }

        return list.map(a => {
            const p = getProduct(a.id);
            const state = alertStates[a.token];
            let badge = "";

            if (state === "active") badge = '<span class="pf-badge ok">Active</span>';
            else if (state === "triggered") badge = '<span class="pf-badge">Triggered</span>';
            else if (state === "pending") badge = '<span class="pf-badge wait">Waiting for Telegram</span>';

            return `
                <div class="pf-row">
                    <div class="pf-thumb">${thumb(p)}</div>
                    <div class="pf-row-info">
                        <h4>${esc(p.name)}</h4>
                        <p><span>Target AED ${money(a.target)}</span> ${badge}</p>
                        <p>${a.channel === "email" ? "<span>Email</span>" : "<span>Telegram</span>"}${a.channel === "email" ? " · " + esc(a.contact) : ""}</p>
                    </div>
                    <div class="pf-row-actions">
                        <button class="pf-btn danger" type="button" data-pf="alert-cancel" data-token="${esc(a.token)}">Cancel alert</button>
                    </div>
                </div>`;
        }).join("");
    }

    function renderPanel() {
        panelOverlay.innerHTML = `
            <div class="pf-panel" role="dialog" aria-modal="true">
                <button class="modal-close" type="button" data-pf="close" aria-label="Close">&times;</button>
                <h2>Wishlist & alerts</h2>
                <div class="pf-tabs">
                    <button class="pf-tab ${panelTab === "wishlist" ? "active" : ""}" type="button" data-pf="tab" data-tab="wishlist">Wishlist</button>
                    <button class="pf-tab ${panelTab === "alerts" ? "active" : ""}" type="button" data-pf="tab" data-tab="alerts">Price alerts</button>
                </div>
                ${panelTab === "wishlist" ? renderWishlistTab() : renderAlertsTab()}
            </div>`;
    }

    async function refreshAlertStates() {
        if (!myAlerts.length) return;
        try {
            const r = await fetch(API + "/api/alerts/status?tokens=" + myAlerts.map(a => a.token).join(","), { cache: "no-store" });
            if (!r.ok) return;
            alertStates = await r.json();
            if (panelOverlay.classList.contains("active") && panelTab === "alerts") renderPanel();
        } catch (e) { /* no server */ }
    }

    function openPanel(tab) {
        panelTab = tab || "wishlist";
        renderPanel();
        panelOverlay.classList.add("active");
        document.body.classList.add("no-scroll");
        if (panelTab === "alerts") refreshAlertStates();
    }

    function closePanel() { panelOverlay.classList.remove("active"); unlockScroll(); }

    wishButton.addEventListener("click", () => openPanel("wishlist"));

    panelOverlay.addEventListener("click", async function (event) {

        if (event.target === panelOverlay) return closePanel();

        const b = event.target.closest("[data-pf]");
        if (!b) return;

        const action = b.dataset.pf;
        const product = b.dataset.id ? getProduct(b.dataset.id) : null;

        if (action === "close") closePanel();
        if (action === "tab") { panelTab = b.dataset.tab; renderPanel(); if (panelTab === "alerts") refreshAlertStates(); }
        if (action === "wish-remove") wishToggle(b.dataset.id);
        if (action === "cart" && product && product.best) addToCart(product.id, product.best.store);
        if (action === "compare" && product) { closePanel(); openComparison(product); }
        if (action === "alert" && product) openAlert(product);

        if (action === "alert-cancel") {
            const token = b.dataset.token;
            try { await fetch(API + "/api/alerts/cancel?token=" + encodeURIComponent(token) + "&json=1", { cache: "no-store" }); }
            catch (e) { /* server offline - still forget it locally */ }
            myAlerts = myAlerts.filter(a => a.token !== token);
            lsSet(KEYS.alerts, myAlerts);
            renderPanel();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") { closeAlert(); closePanel(); }
    });


    /* =================================================
       START
    ================================================= */

    refreshWishUI();
    setLang(lsGet(KEYS.lang, "en"));

})();