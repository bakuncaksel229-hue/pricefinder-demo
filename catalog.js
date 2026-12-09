/* =====================================================
   PRICEFINDER - CATALOG (SMALL DEMO VERSION)
   DEMO DATA: prices, delivery, ratings and stock are
   generated for demo purposes. They are NOT live data.
   Offers are deterministic: the same product always gets
   the same offers on every page load (cart stays valid).
===================================================== */

const CURRENT_YEAR = 2026;


/* 1. STORES
   cats      -> only sells these categories (null = everything)
   brands    -> brand-locked store (official brand shops)
   market    -> big marketplace, always lists most products
   brandStore-> official store, sells only current models
   cov       -> chance (0-1) that the store lists a given product
   pf        -> price factor vs base price
   oos       -> chance an offer is out of stock
*/

const STORES = [
    { name: "Amazon UAE",        rating: 4.6, pf: 1.00, fee: 15, freeAbove: 100, oos: 0.06, cov: 0.95, market: true, cats: null },
    { name: "Noon",              rating: 4.4, pf: 1.01, fee: 15, freeAbove: 200, oos: 0.07, cov: 0.95, market: true, cats: null },
    { name: "Sharaf DG",         rating: 4.2, pf: 1.03, fee: 25, freeAbove: 500, oos: 0.08, cov: 0.80, cats: null },
    { name: "Jumbo Electronics", rating: 4.3, pf: 1.02, fee: 20, freeAbove: 300, oos: 0.08, cov: 0.75, cats: null },
    { name: "Emax",              rating: 4.1, pf: 1.04, fee: 20, freeAbove: 400, oos: 0.09, cov: 0.70, cats: null },
    { name: "Carrefour UAE",     rating: 4.0, pf: 0.99, fee: 15, freeAbove: 500, oos: 0.10, cov: 0.60, cats: null },
    { name: "Lulu Hypermarket",  rating: 4.0, pf: 1.00, fee: 15, freeAbove: 300, oos: 0.10, cov: 0.55, cats: null },
    { name: "Ubuy UAE",          rating: 3.8, pf: 1.06, fee: 35, freeAbove: 1000, oos: 0.12, cov: 0.70, market: true, cats: null },
    { name: "Virgin Megastore",  rating: 3.9, pf: 1.05, fee: 20, freeAbove: 400, oos: 0.09, cov: 0.65,
      cats: ["Gaming", "Headphones", "Speakers", "Smartphones", "Cameras", "Smart Home", "Accessories", "Tablets", "Smartwatches", "Drones"] },
    { name: "Jacky's Electronics", rating: 4.2, pf: 1.01, fee: 25, freeAbove: 600, oos: 0.08, cov: 0.70,
      cats: ["TVs", "Laptops", "Home Appliances", "Kitchen Appliances", "Cleaning Appliances", "Smartphones", "Gaming", "Cameras", "Speakers", "Monitors", "Desktops & PCs", "Printers & Scanners", "Projectors"] },
    { name: "Axiom Telecom",     rating: 4.1, pf: 1.03, fee: 20, freeAbove: 500, oos: 0.09, cov: 0.80,
      cats: ["Smartphones", "Tablets", "Smartwatches", "Headphones", "Accessories", "Laptops", "Networking", "Smart Home"] },
    { name: "Dubai Phone",       rating: 3.9, pf: 0.98, fee: 20, freeAbove: 500, oos: 0.10, cov: 0.75,
      cats: ["Smartphones", "Tablets", "Smartwatches", "Headphones", "Accessories", "Gaming"] },
    { name: "Eros Group",        rating: 4.0, pf: 1.04, fee: 30, freeAbove: 800, oos: 0.09, cov: 0.70,
      cats: ["Home Appliances", "TVs", "Kitchen Appliances", "Cleaning Appliances", "Personal Care Tech", "Smart Home", "Speakers", "Laptops", "Smartphones", "Power & UPS"] },
    { name: "Plug-Ins Electronics", rating: 4.1, pf: 1.03, fee: 20, freeAbove: 400, oos: 0.09, cov: 0.70,
      cats: ["Home Appliances", "TVs", "Laptops", "Smartphones", "Gaming", "Cameras", "Kitchen Appliances", "Cleaning Appliances", "Personal Care Tech", "Speakers", "Headphones", "Tablets"] },
    { name: "Microless",         rating: 4.3, pf: 0.97, fee: 20, freeAbove: 500, oos: 0.08, cov: 0.85, market: true,
      cats: ["Laptops", "Desktops & PCs", "Computer Components", "Networking", "Storage", "Monitors", "Printers & Scanners", "Office Tech", "Accessories", "Power & UPS", "Projectors", "Streaming & Capture", "Microphones", "Gaming", "Tablets"] },
    { name: "Geekay Games",      rating: 4.4, pf: 0.98, fee: 20, freeAbove: 300, oos: 0.07, cov: 0.85,
      cats: ["Gaming", "Streaming & Capture", "Headphones", "Accessories", "Monitors", "Microphones", "Computer Components"] },
    { name: "Aptronix",          rating: 4.0, pf: 1.02, fee: 20, freeAbove: 500, oos: 0.08, cov: 0.85,
      cats: ["Smartphones", "Laptops", "Tablets", "Smartwatches", "Headphones", "Accessories", "Desktops & PCs", "Smart Home"], brands: ["Apple", "Beats"] },

    // Official brand stores (current models only)
    { name: "Apple Store UAE",   rating: 4.8, pf: 1.06, fee: 0, freeAbove: 0, oos: 0.04, cov: 0.95, brandStore: true, cats: null, brands: ["Apple", "Beats"] },
    { name: "Samsung Store UAE", rating: 4.5, pf: 1.05, fee: 0, freeAbove: 0, oos: 0.04, cov: 0.95, brandStore: true, cats: null, brands: ["Samsung"] },
    { name: "Sony Center UAE",   rating: 4.4, pf: 1.06, fee: 0, freeAbove: 0, oos: 0.05, cov: 0.90, brandStore: true, cats: null, brands: ["Sony"] },
    { name: "LG Brand Shop",     rating: 4.3, pf: 1.05, fee: 0, freeAbove: 0, oos: 0.05, cov: 0.90, brandStore: true, cats: null, brands: ["LG"] },
    { name: "Dell UAE",          rating: 4.3, pf: 1.05, fee: 0, freeAbove: 0, oos: 0.05, cov: 0.90, brandStore: true, cats: null, brands: ["Dell", "Alienware"] },
    { name: "Lenovo Store UAE",  rating: 4.3, pf: 1.04, fee: 0, freeAbove: 0, oos: 0.05, cov: 0.90, brandStore: true, cats: null, brands: ["Lenovo"] },
    { name: "HP Store UAE",      rating: 4.2, pf: 1.04, fee: 0, freeAbove: 0, oos: 0.05, cov: 0.90, brandStore: true, cats: null, brands: ["HP"] }
];


/* 2. CATEGORY META (icon + product photos) */

const IMG = id => "https://images.unsplash.com/photo-" + id + "?w=600";

const CATEGORY_META = {
    "Smartphones":         { icon: "📱", img: [IMG("1592899677977-9c10ca588bbd"), IMG("1511707171634-5f897ff02aa9")] },
    "Laptops":             { icon: "💻", img: [IMG("1517336714731-489689fd1ca8"), IMG("1496181133206-80ce9b88a853")] },
    "Headphones":          { icon: "🎧", img: [IMG("1505740420928-5e560c06d30e"), IMG("1606220945770-b5b6c2c55bf1")] },
    "Smartwatches":        { icon: "⌚", img: [IMG("1523275335684-37898b6baf30")] },
    "Tablets":             { icon: "📱", img: [IMG("1544244015-0df4b3ffc6b0"), IMG("1589739900243-4b52cd9dd8df")] },
    "TVs":                 { icon: "📺", img: [IMG("1593359677879-a4bb92f829d1")] },
    "Monitors":            { icon: "🖥️", img: [IMG("1527443224154-c4a3942d3acf")] },
    "Gaming":              { icon: "🎮", img: [IMG("1606813907291-d86efa9b94db"), IMG("1578303512597-81e6cc155b3e")] },
    "Cameras":             { icon: "📷", img: [IMG("1516035069371-29a1b244cc32"), IMG("1526170375885-4d8ecf77b99f")] },
    "Speakers":            { icon: "🔊", img: [IMG("1608043152269-423dbba4e7e1")] },
    "Home Appliances":     { icon: "🏠", img: [IMG("1558317374-067fb5f30001")] },
    "Networking":          { icon: "📡", img: [IMG("1558494949-ef010cbdcc31")] },
    "Storage":             { icon: "💾", img: [IMG("1597872200969-2b65d56bd16b")] },
    "Accessories":         { icon: "🔌", img: [IMG("1527814050087-3793815479db"), IMG("1587829741301-dc798b83add3"), IMG("1609091839311-d5365f9ff1c5")] },
    "Desktops & PCs":      { icon: "🖥️", img: [] },
    "Computer Components": { icon: "🧩", img: [] },
    "Printers & Scanners": { icon: "🖨️", img: [] },
    "Projectors":          { icon: "📽️", img: [] },
    "Drones":              { icon: "🚁", img: [] },
    "Smart Home":          { icon: "🏡", img: [] },
    "Power & UPS":         { icon: "🔋", img: [] },
    "Car Tech":            { icon: "🚗", img: [] },
    "Microphones":         { icon: "🎙️", img: [] },
    "Streaming & Capture": { icon: "📹", img: [] },
    "Kitchen Appliances":  { icon: "🍳", img: [IMG("1585515656973-3c4c0baf6b2e"), IMG("1495474472287-4d71bcdd2085")] },
    "Cleaning Appliances": { icon: "🧹", img: [IMG("1558317374-067fb5f30001")] },
    "Personal Care Tech":  { icon: "🪒", img: [IMG("1522335789203-aabd1fc54bc9")] },
    "Office Tech":         { icon: "🗂️", img: [] }
};


/* 3. VARIANTS (storage / RAM / screen size) -> [label, price multiplier] */

const VARIANTS = {
    ph:  [["128GB", 1], ["256GB", 1.12], ["512GB", 1.32]],
    ph2: [["256GB", 1], ["512GB", 1.17], ["1TB", 1.45]],
    ph1: [["64GB", 1], ["128GB", 1.09], ["256GB", 1.25]],
    lap: [["8GB / 256GB", 1], ["16GB / 512GB", 1.22], ["32GB / 1TB", 1.55]],
    lap2:[["16GB / 512GB", 1], ["32GB / 1TB", 1.35], ["64GB / 2TB", 1.9]],
    tab: [["128GB", 1], ["256GB", 1.15], ["512GB", 1.4]],
    tv:  [['55"', 1], ['65"', 1.45], ['75"', 2.1], ['85"', 3.2]]
};


/* 4. RAW PRODUCT LIST
   Line format:  Brand | Model | base price (AED) | release year | variant set (optional)
*/

const RAW = {};

RAW["Smartphones"] = `
Apple|iPhone 17 Pro Max|5499|2025|ph2
Apple|iPhone XR|999|2018|ph1
Samsung|Galaxy Z Flip7|4099|2025|ph
Google|Pixel 9|2599|2024|ph
Xiaomi|Redmi Note 14 Pro+|1299|2025|ph
Honor|X9b|1199|2024|ph
`;

RAW["Laptops"] = `
Apple|MacBook Air 13 M4|4199|2025|lap
Dell|XPS 14|6499|2025|lap2
HP|OmniBook Ultra 14|5999|2025|lap2
Lenovo|Yoga 9i 2-in-1|6199|2024|lap2
ASUS|ROG Flow Z13|6499|2025|lap2
MSI|Stealth 16 AI Studio|8199|2024|lap2
`;

RAW["Tablets"] = `
Apple|iPad Pro 13 M4|5499|2024|tab
Apple|iPad Air 5|2199|2022|tab
Samsung|Galaxy Tab S10 Ultra|4299|2024|tab
Samsung|Galaxy Tab S7 FE|1499|2021|tab
Lenovo|Legion Tab|2199|2024|tab
Huawei|MatePad Pro 13.2|3299|2024|tab
`;

RAW["Headphones"] = `
Sony|WH-1000XM6|1599|2025
Sony|ULT Wear|1099|2024
Apple|AirPods Max|2199|2020
Sennheiser|HD 660S2|1799|2022
JBL|Tour One M2|1099|2023
Jabra|Elite 10|899|2023
`;

RAW["Smartwatches"] = `
Apple|Watch Ultra 3|3499|2025
Apple|Watch Series 7|1199|2021
Samsung|Galaxy Watch6|1099|2023
Garmin|Venu 3|1999|2023
Fitbit|Sense 2|899|2022
Amazfit|T-Rex 3|999|2024
`;

RAW["TVs"] = `
Samsung|S95F OLED|6499|2025|tv
Samsung|QLED Q60D|2299|2024|tv
LG|OLED evo C4|4999|2024|tv
LG|UHD UA75|1499|2024|tv
Sony|Bravia A80J OLED|4499|2021|tv
Hisense|U7N|2399|2024|tv
`;

RAW["Monitors"] = `
Samsung|Odyssey G5 27"|899|2022
Samsung|Smart Monitor M8 32"|1999|2023
Dell|UltraSharp U3225QE|3199|2025
ASUS|ProArt PA279CRV|2499|2023
Acer|KA242Y|349|2022
Gigabyte|M27Q|1099|2021
`;

RAW["Gaming"] = `
Sony|PlayStation 5 Pro|2499|2024
Sony|DualSense Edge|849|2023
Microsoft|Xbox Wireless Controller|259|2020
Nintendo|Switch Pro Controller|279|2017
Meta|Quest 3|1499|2023
Logitech|G733 Lightspeed|549|2020
`;

RAW["Cameras"] = `
Canon|EOS R5 Mark II|15999|2024
Canon|PowerShot G7 X Mark III|3499|2019
Sony|FX3|13999|2021
Fujifilm|X-T5|6299|2022
Panasonic|Lumix ZS99|1599|2019
DJI|Osmo Action 4|1299|2023
`;

RAW["Speakers"] = `
JBL|Charge 6|649|2025
JBL|Boombox 2|1299|2019
Bose|Smart Ultra Soundbar|3299|2023
Sonos|Sub Mini|1399|2022
Sony|SRS-XB100|199|2023
LG|S75Q Soundbar|1299|2022
`;

RAW["Home Appliances"] = `
Samsung|Bespoke French Door Refrigerator|7999|2024
Samsung|WindFree Split AC 1.5 Ton|2399|2023
LG|Dual Inverter Split AC 1.5 Ton|1999|2023
Bosch|Gas Cooker 90cm|3299|2022
Midea|Portable AC 12000 BTU|1499|2022
Dyson|Purifier Cool|2499|2022
`;

RAW["Networking"] = `
TP-Link|Archer AX55|349|2022
TP-Link|Archer C6|149|2020
TP-Link|TL-SG108 Switch|99|2019
ASUS|ZenWiFi XT9 (2-pack)|1499|2022
Netgear|Nighthawk M6 Pro 5G|2799|2022
Ubiquiti|UniFi U7 Pro|799|2024
`;

RAW["Storage"] = `
Samsung|T7 Shield 1TB Portable SSD|419|2022
Samsung|980 Pro 1TB|449|2020
SanDisk|Extreme Portable SSD 1TB|429|2021
WD|Red Plus 4TB NAS HDD|449|2021
Seagate|FireCuda 530 2TB|899|2022
Kingston|Fury Renegade 2TB|799|2022
`;

RAW["Accessories"] = `
Logitech|MX Master 3S|429|2022
Logitech|Ergo K860|599|2018
Apple|AirTag (4 pack)|379|2021
Anker|Prime Power Bank 27650mAh|549|2024
Baseus|65W GaN Charger|99|2022
HyperDrive|Next 6-Port Hub|449|2022
`;

RAW["Desktops & PCs"] = `
Apple|iMac 24 M4|5499|2024
Apple|Mac Studio M2 Max|7999|2023
Alienware|Aurora R15|8999|2022
Lenovo|ThinkCentre M70q|2499|2023
MSI|MAG Infinite S3|3999|2023
Minisforum|UM790 Pro|2099|2023
`;

RAW["Computer Components"] = `
NVIDIA|GeForce RTX 5090|9999|2025
NVIDIA|GeForce RTX 3060 Ti|1499|2020
Intel|Arc A770|1299|2022
Intel|Core Ultra 7 265K|1499|2024
MSI|MAG B650 Tomahawk|1099|2022
Corsair|HX1200i PSU|1399|2021
`;

RAW["Printers & Scanners"] = `
Canon|PIXMA G3420|599|2021
Canon|i-SENSYS LBP6030|449|2015
HP|DeskJet 2820e|249|2022
HP|ScanJet Pro 2000 s2|1399|2018
Epson|EcoTank ET-2850|749|2022
Brother|DCP-L2540DW|899|2017
`;

RAW["Projectors"] = `
Epson|EB-X49|1999|2021
Epson|EH-LS300B|5999|2022
Samsung|The Premiere LSP9T|11999|2021
Anker|Nebula Capsule 3|2499|2023
XGIMI|Elfin|1799|2022
ViewSonic|M1 Mini Plus|1099|2021
`;

RAW["Drones"] = `
DJI|Mini 5 Pro|4299|2025
DJI|Mini 3|2399|2022
DJI|Air 2S|3699|2021
DJI|Mavic 2 Pro|5499|2018
DJI|Neo|899|2024
Autel|EVO Lite+|4399|2022
`;

RAW["Smart Home"] = `
Google|Nest Hub (2nd gen)|449|2021
Ring|Video Doorbell 4|749|2021
TP-Link|Tapo C200|99|2021
Philips|Hue Go Lamp|449|2021
Aqara|Smart Lock U200|899|2024
Xiaomi|Smart Camera C400|149|2024
`;

RAW["Power & UPS"] = `
APC|Back-UPS BX1100|449|2020
APC|Back-UPS Pro BR1500G|1099|2018
Eaton|5E 1100i|599|2020
EcoFlow|Delta 2|3299|2022
Jackery|Explorer 1000 v2|3199|2024
Bluetti|EB3A|899|2023
`;

RAW["Car Tech"] = `
Garmin|DriveSmart 76|1299|2022
Nextbase|622GW Dash Cam|1199|2021
70mai|A800S|599|2021
BlackVue|DR970X|2499|2022
Sony|XAV-AX4000|1099|2022
NOCO|Boost Plus GB40|499|2018
`;

RAW["Microphones"] = `
Shure|SM7B|1499|2001
Rode|NT1 5th Generation|1499|2021
Blue|Yeti|599|2009
Elgato|Wave Neo|399|2023
Neumann|TLM 103|4299|1997
Focusrite|Scarlett 2i2 (4th Gen)|799|2023
`;

RAW["Streaming & Capture"] = `
Elgato|HD60 X|699|2022
Elgato|Facecam|699|2020
Elgato|Key Light Air|599|2020
Logitech|StreamCam|549|2019
Rode|Streamer X|1799|2022
Mackie|ProFX6v3|799|2020
`;

RAW["Kitchen Appliances"] = `
Nespresso|Vertuo Pop|504|2020
De'Longhi|Stilosa EC230|349|2020
Philips|5400 LatteGo Espresso|2499|2023
Ninja|Combi Multi-Cooker|1299|2024
KitchenAid|Classic Stand Mixer|1299|2018
Magimix|5200XL Food Processor|2199|2018
`;

RAW["Cleaning Appliances"] = `
Dyson|V16 Piston Animal|3299|2025
Dyson|V7 Fluffy|1199|2017
LG|CordZero A9|1699|2021
Roborock|S6 MaxV|2199|2021
iRobot|Roomba Combo j9+|4299|2023
Xiaomi|Mi Robot Vacuum-Mop 2 Pro|999|2021
`;

RAW["Personal Care Tech"] = `
Dyson|Airwrap Co-anda 2x|2599|2025
Dyson|Corrale Straightener|1999|2020
Philips|Lumea IPL 9900|2099|2021
Braun|Series 5|449|2019
Oral-B|Pro 3|249|2019
Wahl|Senior Cordless Clipper|449|2019
`;

RAW["Office Tech"] = `
Casio|fx-991EX Calculator|99|2015
Fellowes|Powershred 99Ci|1999|2018
Logitech|Zone Vibe 100|449|2022
Jabra|Evolve2 85|1699|2021
Samsung|Flip 3 55" Interactive Display|6999|2021
Gigaset|AS690 Cordless Phone|149|2017
`;


/* 5. BUILDER */

function hash32(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return h >>> 0;
}

function seededRandom(seed) {
    let a = seed;
    return function () {
        a |= 0;
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function slugify(text) {
    return text.toLowerCase()
        .replace(/&/g, "and")
        .replace(/\+/g, "plus")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function roundPrice(value) {
    if (value < 50) return Math.round(value);
    return Math.max(9, Math.round(value / 10) * 10 - 1);
}

function makeOffer(product, store, age) {

    const rand = seededRandom(hash32(product.id + "|" + store.name + "|offer"));

    let price = product.basePrice * store.pf * (1 + (rand() - 0.5) * 0.08);

    // random promotions (not on official brand stores)
    if (!store.brandStore && rand() < 0.18) {
        price *= 1 - (0.04 + rand() * 0.08);
    }

    price = roundPrice(price);

    const delivery = price >= store.freeAbove ? 0 : store.fee;

    let outChance = store.oos;
    if (age >= 6) outChance += 0.12;
    else if (age >= 4) outChance += 0.06;
    if (age === 0) outChance += 0.04;

    return {
        store: store.name,
        price: price,
        delivery: delivery,
        rating: store.rating,
        inStock: rand() > outChance
    };
}

function buildOffers(product) {

    const age = CURRENT_YEAR - product.year;
    const offers = [];
    const used = new Set();

    STORES.forEach(store => {

        if (store.cats && !store.cats.includes(product.category)) return;
        if (store.brands && !store.brands.includes(product.brand)) return;

        // official brand shops only sell recent models
        if (store.brandStore && age > 2) return;

        let coverage = store.cov;

        if (!store.brandStore) {
            if (age >= 6)      coverage *= store.market ? 0.80 : 0.40;
            else if (age >= 4) coverage *= store.market ? 0.90 : 0.60;
            else if (age >= 2) coverage *= 0.85;
        }

        const roll = seededRandom(hash32(product.id + "|" + store.name + "|cover"))();

        if (roll > coverage) return;

        offers.push(makeOffer(product, store, age));
        used.add(store.name);
    });

    // make sure every product has at least 3 offers
    // (brand-locked and brand-store shops are skipped here)
    if (offers.length < 3) {
        STORES.forEach(store => {

            if (offers.length >= 3) return;
            if (used.has(store.name)) return;
            if (store.brandStore || store.brands) return;
            if (store.cats && !store.cats.includes(product.category)) return;

            offers.push(makeOffer(product, store, age));
            used.add(store.name);
        });
    }

    return offers;
}

function buildProducts() {

    const list = [];

    Object.keys(RAW).forEach(category => {

        const meta = CATEGORY_META[category];

        RAW[category].trim().split("\n").forEach(line => {

            const parts = line.split("|").map(s => s.trim());

            if (parts.length < 4) return;

            const brand = parts[0];
            const model = parts[1];
            const basePrice = Number(parts[2]);
            const year = Number(parts[3]);
            const variantKey = parts[4];

            const baseName = model.toLowerCase().startsWith(brand.toLowerCase())
                ? model
                : brand + " " + model;

            const variants = variantKey && VARIANTS[variantKey]
                ? VARIANTS[variantKey]
                : [["", 1]];

            variants.forEach(([label, multiplier]) => {

                const name = label ? baseName + " " + label : baseName;
                const id = slugify(category + " " + name + " " + year);

                const product = {
                    id: id,
                    name: name,
                    brand: brand,
                    category: category,
                    icon: meta.icon,
                    year: year,
                    variant: label,
                    basePrice: Math.round(basePrice * multiplier),
                    image: meta.img.length
                        ? meta.img[hash32(id) % meta.img.length]
                        : ""
                };

                // "featured" score: newer + a deterministic random mix
                product.pop = seededRandom(hash32(id + "|pop"))() * 0.6 + (year - 2012) / 16;

                product.offers = buildOffers(product);

                list.push(product);
            });
        });
    });

    return list;
}

const products = buildProducts();
