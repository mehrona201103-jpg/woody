// Стартовая база адресов Согдийской области. Админ может добавлять свои улицы в разделе «Адреса».
const CITIES: Record<string, { center: [number, number]; r: number; items: string[] }> = {
  "Худжанд": {
    center: [40.2826, 69.6222], r: 0.045,
    items: [
      "пр. Исмоили Сомони", "ул. Ленина", "ул. Камоли Худжанди", "ул. Рахмона Набиева", "ул. Гагарина",
      "ул. Сырдарьинская", "ул. Ибни Сино", "ул. Мавлонбекова", "ул. Фирдавси", "ул. Шарофа Рашидова",
      "ул. Садриддина Айни", "ул. Бободжона Гафурова", "ул. Джаббора Расулова", "ул. Пушкина", "ул. Ломоносова",
      "ул. Гоголя", "ул. Чехова", "ул. Октябрьская", "ул. Мира", "ул. Хафиза Шерози", "ул. Абдурахмана Джоми",
      "ул. Мирзо Турсунзаде", "ул. Ахмади Дониша", "ул. Навои", "ул. Умара Хайяма", "ул. Рудаки", "ул. 8 Марта",
      "ул. Мушфики", "ул. Кахарова", "ул. Ходжи Камола", "ул. Кутбиддина", "ул. Строителей", "ул. Победы",
      "ул. Советская", "ул. Набережная", "ул. Шахристанская", "ул. Шейх Муслихиддина", "ул. Тимура Малика",
      "ул. Восе", "ул. Абуали ибни Сино", "ул. Бахор", "ул. Дусти", "ул. Истиклол", "ул. Мехнат", "ул. Сомон",
      "ул. Гулистон", "ул. Нури Худжанд", "ул. Чкалова", "ул. Маяковского", "ул. Толстого",
      "4 мкр", "8 мкр", "12 мкр", "13 мкр", "18 мкр", "19 мкр", "20 мкр", "27 мкр", "28 мкр", "29 мкр",
      "31 мкр", "32 мкр", "33 мкр", "34 мкр", "Шарк", "Пянджшанбе", "Ипподром", "Старый город",
      "Ориентир: Базар Панчшанбе", "Ориентир: Мечеть Шейх Муслихиддин", "Ориентир: Крепость Худжанд",
      "Ориентир: ХГУ им. Б. Гафурова", "Ориентир: Аэропорт Худжанд", "Ориентир: Ж/Д вокзал",
      "Ориентир: Парк Камоли Худжанди", "Ориентир: Областная больница", "Ориентир: Автовокзал",
      "Ориентир: Набережная Сырдарьи", "Ориентир: Стадион 20-летия Независимости", "Ориентир: Хукумат города",
    ],
  },
  "Бободжон Гафуров": {
    center: [40.2236, 69.7186], r: 0.03,
    items: [
      "ул. Исмоили Сомони", "ул. Ленина", "ул. Рудаки", "ул. Фирдавси", "ул. Садриддина Айни", "ул. Навои",
      "ул. Гагарина", "ул. Мира", "ул. Бободжона Гафурова", "ул. Мирзо Турсунзаде", "ул. Истиклол", "ул. Дусти",
      "ул. Бахор", "ул. Гулистон", "ул. Сомон", "ул. Пахтакор", "ул. Колхозная", "ул. Мехнат",
      "Арбоб", "Ориентир: Дворец Арбоб", "Ориентир: Хукумат района", "Ориентир: Центральный базар Гафуров",
      "Ориентир: Районная больница",
    ],
  },
  "Бустон": {
    center: [40.2316, 69.6926], r: 0.02,
    items: [
      "ул. Ленина", "ул. Мира", "ул. Гагарина", "ул. Победы", "ул. Комсомольская", "ул. Курчатова",
      "ул. Исмоили Сомони", "ул. Пушкина", "ул. Чкалова", "ул. Строителей", "ул. Советская", "ул. Октябрьская",
      "ул. Школьная", "ул. Садовая", "Ориентир: Хукумат Бустона", "Ориентир: Рынок Бустон",
      "Ориентир: Дом культуры", "Ориентир: Городская больница",
    ],
  },
  "Хистеварз": {
    center: [40.2105, 69.7920], r: 0.015,
    items: [
      "ул. Исмоили Сомони", "ул. Рудаки", "ул. Ленина", "ул. Фирдавси", "ул. Садриддина Айни", "ул. Навои",
      "ул. Дусти", "ул. Истиклол", "ул. Бахор", "ул. Мехнат", "ул. Сомон", "Ориентир: Джамоат Хистеварз",
      "Ориентир: Базар Хистеварз", "Ориентир: Мечеть Хистеварз",
    ],
  },
  "Палос": {
    center: [40.2560, 69.8230], r: 0.012,
    items: [
      "ул. Исмоили Сомони", "ул. Рудаки", "ул. Фирдавси", "ул. Садриддина Айни", "ул. Навои", "ул. Дусти",
      "ул. Истиклол", "ул. Бахор", "ул. Гулистон", "Ориентир: Джамоат Палос", "Ориентир: Школа №1 Палос",
    ],
  },
  "Унджи": {
    center: [40.2350, 69.6600], r: 0.012,
    items: [
      "ул. Исмоили Сомони", "ул. Рудаки", "ул. Фирдавси", "ул. Садриддина Айни", "ул. Навои", "ул. Дусти",
      "ул. Истиклол", "ул. Бахор", "ул. Мехнат", "Ориентир: Джамоат Унджи", "Ориентир: Базар Унджи",
    ],
  },
  "Истаравшан": {
    center: [39.9108, 69.0064], r: 0.03,
    items: [
      "ул. Ленина", "ул. Исмоили Сомони", "ул. Рудаки", "ул. Фирдавси", "ул. Садриддина Айни", "ул. Навои",
      "ул. Гагарина", "ул. Мира", "ул. Шахристанская", "ул. Бободжона Гафурова", "ул. Мирзо Турсунзаде",
      "ул. Истиклол", "ул. Дусти", "ул. Кургантеппа", "ул. Хазрати Шох", "Ориентир: Крепость Мугтеппа",
      "Ориентир: Мечеть Кук-Гумбаз", "Ориентир: Центральный базар Истаравшан", "Ориентир: Хукумат Истаравшана",
      "Ориентир: Автовокзал Истаравшан",
    ],
  },
};

// Gram Trainer — тренажёр операторов такси. Один файл, Bun.
const ASSETS: Record<string, string> = {
"index.html": [
"<!doctype html><html lang=\"ru\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Gram Admin</title>",
"<link rel=\"icon\" href=\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='8' fill='%230d5fe8'/><text x='16' y='23' font-size='20' text-anchor='middle' fill='white' font-family='Arial' font-weight='bold'>G</text></svg>\">",
"<link rel=\"stylesheet\" href=\"/app.css\"></head><body><div id=\"app\"></div><script src=\"/app.js\"></script></body></html>",
""
].join("\n"),
"app.css": [
":root{--bg:#000;--panel:#141414;--panel2:#1c1c1e;--field:#2a2b2f;--line:#2c2c2e;--txt:#e9e9ea;--mut:#8e8e93;--blue:#0d5fe8;--blue2:#1d6bff;--green:#12a36a;--red:#e5324b;--orange:#f0a020;--purple:#6b4ce6;--rad:10px}",
":root[data-theme=light]{--bg:#e9ecf1;--panel:#fff;--panel2:#f3f5f8;--field:#eef0f4;--line:#dfe3ea;--txt:#16181d;--mut:#6b7280}",
"*{box-sizing:border-box}html,body{margin:0;height:100%}",
"body{background:var(--bg);color:var(--txt);font:13px/1.35 Inter,\"Segoe UI\",Roboto,Arial,sans-serif;overflow:hidden}",
"button,input,select,textarea{font:inherit;color:inherit}",
"input,select,textarea{background:var(--field);border:1px solid transparent;border-radius:8px;padding:7px 10px;outline:none;width:100%}",
"input:focus,select:focus,textarea:focus{border-color:var(--blue)}",
"textarea{resize:vertical;min-height:70px}",
"label{display:block;font-size:11.5px;color:var(--txt);margin:0 0 5px;letter-spacing:.2px}",
".req::after{content:\" *\";color:var(--red)}",
".kbd{display:inline-block;font-size:10px;border:1px solid var(--line);border-radius:5px;padding:1px 5px;margin-left:6px;color:var(--mut)}",
".btn{border:0;border-radius:8px;padding:8px 16px;background:var(--field);cursor:pointer;white-space:nowrap}",
".btn:hover{filter:brightness(1.15)}.btn.blue{background:var(--blue);color:#fff}.btn.red{background:transparent;border:1px solid var(--red);color:var(--red)}",
".btn.green{background:var(--green);color:#fff}.btn.sm{padding:5px 10px;font-size:12px}.btn:disabled{opacity:.45;cursor:default}",
".ib{width:33px;height:27px;border-radius:14px;border:1px solid #444;background:transparent;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;color:var(--txt);padding:0}",
".ib.on{border-color:#ddd}.ib svg{width:13px;height:13px}.ib.dim{opacity:.45}",
".grp{display:inline-flex;border:1px solid #ddd;border-radius:14px;overflow:hidden}.grp .ib{border:0;border-radius:0;border-right:1px solid #555}.grp .ib:last-child{border-right:0}",
".pill{border:1px solid #ddd;border-radius:14px;padding:4px 9px;font-size:11px}",
"/* layout */",
"#app{display:flex;height:100vh}",
".rail{width:42px;background:var(--panel);display:flex;flex-direction:column;align-items:center;padding-top:6px;gap:12px;flex:none}",
".logo{width:28px;height:28px;border-radius:8px;background:var(--blue);display:flex;align-items:center;justify-content:center;color:#fff;font-weight:800;font-size:17px;cursor:pointer}",
".rail .ri{width:30px;height:30px;border-radius:8px;display:flex;align-items:center;justify-content:center;color:var(--mut);cursor:pointer}.rail .ri.on,.rail .ri:hover{background:#2a2a2d;color:#fff}",
".main{flex:1;display:flex;flex-direction:column;min-width:0}",
".top{height:36px;display:flex;align-items:center;padding:0 6px;gap:0;flex:none}",
".tab{padding:6px 7px;font-size:11px;cursor:pointer;border-radius:8px 8px 0 0;letter-spacing:.3px;position:relative}",
".tab+.tab::before{content:\"\";position:absolute;left:0;top:6px;bottom:6px;border-left:1px solid #777}",
".tab.on{background:var(--panel)}.tab.on::before,.tab.on+.tab::before{display:none}",
".top .sp{flex:1}.top .tools{display:flex;align-items:center;gap:10px;padding-right:8px}",
".toggle{width:32px;height:18px;border-radius:10px;background:#555;position:relative;cursor:pointer;flex:none}.toggle::after{content:\"\";position:absolute;width:14px;height:14px;border-radius:50%;background:#fff;top:2px;left:2px;transition:.15s}",
".toggle.on{background:var(--blue)}.toggle.on::after{left:16px}",
".sq{width:25px;height:25px;border-radius:7px;background:#2a2a2d;display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative}.sq.on{background:var(--blue)}",
".sq .dot{position:absolute;right:-3px;bottom:-3px;width:9px;height:9px;border-radius:50%;background:var(--green);border:2px solid var(--bg)}",
".badge{position:absolute;top:-5px;right:-5px;background:var(--red);color:#fff;font-size:9px;border-radius:8px;padding:0 4px}",
".body{flex:1;display:flex;min-height:0}",
".page{flex:1;background:var(--panel);margin:0 6px 6px;border-radius:0 var(--rad) var(--rad) var(--rad);display:flex;flex-direction:column;min-width:0;overflow:hidden}",
".toolbar{display:flex;align-items:center;gap:6px;padding:7px 6px;flex-wrap:wrap}",
".sel{background:var(--field);border-radius:14px;padding:6px 12px;min-width:128px;display:flex;justify-content:space-between;gap:10px;cursor:pointer;font-size:12px}",
".sel.ph{color:var(--mut);min-width:160px}",
".scroll{flex:1;overflow:auto;padding:0 6px 6px}",
"table{border-collapse:collapse;width:100%;font-size:11.5px}",
"th{background:var(--panel2);font-weight:500;padding:5px 8px;text-align:center;position:sticky;top:0;white-space:nowrap;border-right:1px solid var(--panel)}",
"td{padding:6px 8px;border-bottom:1px solid var(--line);white-space:nowrap}",
"tr.click{cursor:pointer}tr.click:hover td{background:#1f2430}tr.sel td{background:#1a2a48}",
".empty{color:var(--mut);text-align:center;padding:40px}",
"/* side panels */",
".side{width:204px;background:var(--panel);border-left:1px solid var(--line);display:flex;flex-direction:column;flex:none}",
".side.chat{width:286px}",
".sidehead{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid var(--line)}",
".dial{padding:12px 6px;display:flex;flex-direction:column;gap:8px}",
".dial .row{display:flex;gap:6px;justify-content:space-between}.dial .k{flex:1;height:33px;border-radius:7px;background:#2a2a2d;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:15px}",
".dial .k.g{background:var(--green)}.dial .k.r{background:var(--red)}.dial .k:hover{filter:brightness(1.2)}",
".callbox{margin:6px;border-radius:10px;padding:10px;background:#16233d;border:1px solid var(--blue)}",
".callbox.ring{animation:pulse 1s infinite}@keyframes pulse{50%{box-shadow:0 0 0 4px #0d5fe855}}",
".msgs{flex:1;overflow:auto;padding:8px;display:flex;flex-direction:column;gap:8px}",
".msg{border:1px solid #888;border-radius:8px;padding:6px 9px;max-width:92%;align-self:flex-start;background:var(--panel)}",
".msg.old{border-color:var(--orange);background:#2a2216}.msg.me{align-self:flex-end;border-color:var(--blue)}",
".msg .h{display:flex;gap:6px;font-size:9.5px;color:var(--mut);margin-bottom:3px;align-items:center}.msg .h .t{margin-left:auto}",
".tagS{background:var(--orange);color:#000;border-radius:8px;padding:0 5px;font-size:9px}",
".seg{display:flex;gap:4px;padding:6px}.seg div{flex:1;text-align:center;padding:6px;border-radius:7px;background:#2a2a2d;cursor:pointer}.seg div.on{background:var(--blue)}",
"/* modal */",
".ov{position:fixed;inset:0;background:#0009;display:flex;align-items:center;justify-content:center;z-index:50}",
".modal{background:var(--panel);border-radius:12px;box-shadow:0 10px 40px #000a;max-height:94vh;display:flex;flex-direction:column;max-width:96vw}",
".mh{padding:12px 14px;font-weight:600;font-size:14px;display:flex;align-items:center;border-bottom:1px solid var(--line)}.mh .x{margin-left:auto;cursor:pointer;color:var(--mut)}",
".mb{padding:14px;overflow:auto}.mf{padding:10px 14px;display:flex;justify-content:flex-end;gap:8px;border-top:1px solid var(--line)}",
".grid{display:grid;gap:10px}.g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:repeat(3,1fr)}.g4{grid-template-columns:repeat(4,1fr)}",
".radio{display:flex;gap:14px;align-items:center}.radio label{display:flex;align-items:center;gap:5px;margin:0;cursor:pointer}.radio input{width:auto}",
".ac{position:relative}.acl{position:absolute;z-index:5;left:0;right:0;top:100%;background:var(--panel2);border:1px solid var(--line);border-radius:8px;max-height:240px;overflow:auto;margin-top:2px}",
".acl div{padding:6px 10px;cursor:pointer}.acl div:hover,.acl div.hi{background:var(--blue);color:#fff}.acl .note{color:var(--orange);cursor:default;font-size:11px}.acl .note:hover{background:none;color:var(--orange)}",
".chip{display:inline-flex;gap:6px;align-items:center;background:var(--field);border-radius:12px;padding:3px 9px;margin:3px 4px 0 0;font-size:12px}.chip b{cursor:pointer;color:var(--mut)}",
".total{color:var(--blue2);font-size:19px;font-weight:700}",
"/* cards / stats */",
".cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;padding:10px}",
".card{background:var(--panel2);border-radius:10px;padding:12px}.card .v{font-size:22px;font-weight:700;color:var(--blue2)}.card .l{color:var(--mut);font-size:11px;margin-top:3px}",
".bar{height:7px;background:#333;border-radius:4px;overflow:hidden}.bar i{display:block;height:100%;background:var(--green)}",
".ver{display:inline-block;border-radius:6px;padding:2px 8px;font-size:11px;font-weight:600}.ver.ready{background:#12a36a33;color:#3ddc97}.ver.talk{background:#f0a02033;color:var(--orange)}.ver.retrain{background:#e5324b33;color:#ff6b80}.ver.nodata{background:#444;color:#bbb}",
".dotS{display:inline-block;width:8px;height:8px;border-radius:50%;background:#555;margin-right:5px}.dotS.on{background:var(--green)}.dotS.call{background:var(--orange)}.dotS.br{background:var(--purple)}",
".cal{display:grid;grid-template-columns:repeat(7,1fr);gap:7px;padding:0 10px}",
".day{border:1.5px solid #666;border-radius:8px;padding:6px 9px;min-height:58px;font-size:11px}.day .n{font-size:14px;font-weight:600}.day .s{color:var(--mut)}",
".day.g{border-color:var(--green)}.day.g .n{color:var(--green)}.day.r{border-color:var(--red)}.day.r .n{color:var(--red)}.day.p{border-color:var(--purple)}.day.p .n{color:#8b74ff}.day.f{opacity:.55}.day.today{box-shadow:0 0 0 2px var(--blue)}",
".box{border:1px solid #888;border-radius:10px;padding:10px;margin:6px}",
".home{flex:1;display:flex;flex-direction:column;align-items:center;padding:40px 30px;overflow:auto}",
".toasts{position:fixed;right:16px;bottom:16px;display:flex;flex-direction:column;gap:8px;z-index:99}",
".toast{background:#1d2b44;border-left:4px solid var(--blue);padding:10px 14px;border-radius:8px;max-width:340px;box-shadow:0 6px 20px #0008}.toast.bad{border-color:var(--red);background:#3a1d24}",
".menu{position:absolute;right:8px;top:36px;background:var(--panel2);border:1px solid var(--line);border-radius:10px;padding:4px;z-index:40;min-width:200px}",
".menu div{padding:7px 18px;border-radius:6px;cursor:pointer;font-size:11.5px}.menu div:hover{background:#2a2a2d}",
"/* auth */",
".auth{position:fixed;inset:0;background:linear-gradient(160deg,#0a3b52,#163b2e 45%,#5a3c22);display:flex;align-items:center;justify-content:center}",
".auth::after{content:\"Сафарҳои хотирмон аз ин ҷо оғоз мешаванд\";position:absolute;left:40px;bottom:40px;color:#fff;font-size:24px;font-weight:700;max-width:300px}",
".authc{background:#fff;color:#111;border-radius:30px;padding:36px 44px;width:346px;z-index:1}",
".authc h1{text-align:center;font-size:27px;margin:0 0 26px;display:flex;align-items:center;justify-content:center;gap:8px}",
".authc input{background:#fff;border:1px solid #ccc;border-radius:12px;padding:12px 14px;margin-bottom:13px;color:#111}",
".authc .btn{width:100%;padding:11px;background:#5b8ef0;color:#fff;border-radius:8px}",
".authc .lnk{text-align:center;margin-top:14px;color:#0d5fe8;cursor:pointer;font-size:12px}",
".authc .er{color:#d22;font-size:12px;min-height:16px;margin-bottom:6px}",
".wave{display:flex;gap:2px;align-items:end;height:16px}.wave i{width:3px;background:var(--green);animation:w .8s infinite}.wave i:nth-child(2){animation-delay:.2s}.wave i:nth-child(3){animation-delay:.4s}@keyframes w{0%,100%{height:4px}50%{height:16px}}",
".stars span{cursor:pointer;font-size:20px;color:#555}.stars span.on{color:#f5b800}",
".mut{color:var(--mut)}.flex{display:flex;gap:8px;align-items:center}.ml{margin-left:auto}",
"::-webkit-scrollbar{width:8px;height:8px}::-webkit-scrollbar-thumb{background:#444;border-radius:4px}",
""
].join("\n"),
"app.js": [
"// Gram Trainer — клиент",
"const $ = (s, r = document) => r.querySelector(s);",
"const esc = s => String(s ?? \"\").replace(/[&<>\"']/g, c => ({ \"&\": \"&amp;\", \"<\": \"&lt;\", \">\": \"&gt;\", '\"': \"&quot;\", \"'\": \"&#39;\" }[c]));",
"const S = { token: localStorage.getItem(\"gt_token\") || \"\", me: null, tab: null, orders: [], streets: [], chat: [], chatMode: \"all\", chatWith: null, chatOpen: false, unread: 0, tel: false, call: null, filter: {}, ordStatus: \"work\", sel: null, side: true, menu: false };",
"const I = {",
"  filter: '<svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M3 4h18l-7 9v6l-4 2v-8z\"/></svg>',",
"  plus: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\"><path d=\"M12 5v14M5 12h14\"/></svg>',",
"  ref: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\"><path d=\"M20 11a8 8 0 0 0-14.9-3M4 13a8 8 0 0 0 14.9 3M4 4v4h4M20 20v-4h-4\"/></svg>',",
"  edit: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M4 20h4L19 9l-4-4L4 16zM14 6l4 4\"/></svg>',",
"  del: '<svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M6 7h12l-1 14H7zM9 3h6l1 2h4v2H4V5h4z\"/></svg>',",
"  sum: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\"><path d=\"M18 4H6l7 8-7 8h12\"/></svg>',",
"  list: '<svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M4 5h2v2H4zm4 0h12v2H8zM4 11h2v2H4zm4 0h12v2H8zM4 17h2v2H4zm4 0h12v2H8z\"/></svg>',",
"  gear: '<svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm9 5v-2l-2.2-.4-.6-1.5 1.3-1.8-1.4-1.4-1.8 1.3-1.5-.6L14 3h-2l-.4 2.2-1.5.6-1.8-1.3-1.4 1.4 1.3 1.8-.6 1.5L3 11v2l2.2.4.6 1.5-1.3 1.8 1.4 1.4 1.8-1.3 1.5.6L10 21h2l.4-2.2 1.5-.6 1.8 1.3 1.4-1.4-1.3-1.8.6-1.5z\"/></svg>',",
"  q: '<svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><text x=\"12\" y=\"17\" font-size=\"14\" text-anchor=\"middle\" fill=\"#000\" font-weight=\"bold\">?</text></svg>',",
"  clock: '<svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 5h-2v6l5 3 1-1.7-4-2.3z\"/></svg>',",
"  phone: '<svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z\"/></svg>',",
"  chat: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M4 12a8 7 0 1 1 3 5.4L4 19l1-3.2A6.7 6.7 0 0 1 4 12z\"/></svg>',",
"  user: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c1-4 4-6 8-6s7 2 8 6\"/></svg>',",
"  users: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><circle cx=\"9\" cy=\"8\" r=\"3.5\"/><path d=\"M2 20c.7-3.5 3.3-5 7-5s6.3 1.5 7 5M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.4 2.2 4 5\"/></svg>',",
"  doc: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><path d=\"M8 9h8M8 13h8M8 17h5\"/></svg>',",
"  sun: '<svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2\" stroke=\"currentColor\" stroke-width=\"2\"/></svg>',",
"  moon: '<svg viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z\"/></svg>',",
"  pin: '<svg viewBox=\"0 0 24 24\" fill=\"currentColor\" width=\"13\"><path d=\"M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z\"/></svg>',",
"  dl: '<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.4\"><path d=\"M12 4v11M7 10l5 5 5-5M5 20h14\"/></svg>',",
"};",
"const fmtT = t => t ? new Date(t).toLocaleTimeString(\"ru-RU\", { hour: \"2-digit\", minute: \"2-digit\" }) : \"\";",
"const fmtDT = t => t ? new Date(t).toLocaleString(\"ru-RU\", { day: \"2-digit\", month: \"2-digit\", hour: \"2-digit\", minute: \"2-digit\" }) : \"\";",
"const fmtDur = s => { s = Math.round(s || 0); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, \"0\")}`; };",
"const fmtPhone = p => { p = String(p || \"\").replace(/\\D/g, \"\"); return p.length >= 12 ? `+${p.slice(0, 3)} ${p.slice(3, 5)} ${p.slice(5, 8)} ${p.slice(8, 10)} ${p.slice(10)}` : p; };",
"const VERD = { ready: \"Готов\", talk: \"Нужна беседа\", retrain: \"Переобучение\", nodata: \"Нет данных\" };",
"const verd = st => st.week.offered ? st.verdict : \"nodata\";",
"",
"async function api(path, opts = {}) {",
"  const r = await fetch(\"/api\" + path, { method: opts.method || (opts.body ? \"POST\" : \"GET\"), headers: { \"content-type\": \"application/json\", authorization: \"Bearer \" + S.token }, body: opts.body ? JSON.stringify(opts.body) : undefined });",
"  const d = await r.json().catch(() => ({}));",
"  if (r.status === 401 && S.me) { logout(); throw new Error(\"auth\"); }",
"  if (!r.ok) { toast(d.error || \"Ошибка\", true); throw new Error(d.error); }",
"  return d;",
"}",
"function toast(text, bad) {",
"  let w = $(\".toasts\"); if (!w) { w = document.createElement(\"div\"); w.className = \"toasts\"; document.body.append(w); }",
"  const t = document.createElement(\"div\"); t.className = \"toast\" + (bad ? \" bad\" : \"\"); t.textContent = text; w.append(t); setTimeout(() => t.remove(), 5000);",
"}",
"function modal(title, body, foot = \"\", width = 560) {",
"  closeModal();",
"  const o = document.createElement(\"div\"); o.className = \"ov\"; o.id = \"ov\";",
"  o.innerHTML = `<div class=\"modal\" style=\"width:${width}px\"><div class=\"mh\">${title}<span class=\"x\" onclick=\"closeModal()\">✕</span></div><div class=\"mb\">${body}</div>${foot ? `<div class=\"mf\">${foot}</div>` : \"\"}</div>`;",
"  o.addEventListener(\"mousedown\", e => { if (e.target === o) closeModal(); });",
"  document.body.append(o); return o;",
"}",
"function closeModal() { $(\"#ov\")?.remove(); }",
"window.closeModal = closeModal;",
"",
"// ================= Авторизация =================",
"function authView(mode = \"login\") {",
"  document.getElementById(\"app\").innerHTML = `<div class=\"auth\"><div class=\"authc\">",
"    <h1>Taxi <span class=\"logo\" style=\"width:34px;height:34px;font-size:22px\">G</span> Admin</h1>",
"    ${mode === \"login\" ? `",
"      <input id=\"l\" placeholder=\"Логин\" autocomplete=\"username\"><input id=\"p\" type=\"password\" placeholder=\"Пароль\" autocomplete=\"current-password\">",
"      <div class=\"er\" id=\"er\"></div><button class=\"btn\" id=\"go\">Войти</button>",
"      <div class=\"lnk\" id=\"sw\">Я стажёр — зарегистрироваться</div>` : `",
"      <input id=\"last\" placeholder=\"Фамилия\"><input id=\"first\" placeholder=\"Имя\"><input id=\"middle\" placeholder=\"Отчество\">",
"      <input id=\"ph\" placeholder=\"Номер телефона (+992 ...)\" value=\"+992 \"><input id=\"p\" type=\"password\" placeholder=\"Придумайте пароль\">",
"      <div class=\"er\" id=\"er\"></div><button class=\"btn\" id=\"go\">Зарегистрироваться</button>",
"      <div class=\"lnk\" id=\"sw\">У меня уже есть логин — войти</div>`}",
"  </div></div>`;",
"  $(\"#sw\").onclick = () => authView(mode === \"login\" ? \"reg\" : \"login\");",
"  const go = async () => {",
"    $(\"#er\").textContent = \"\";",
"    const body = mode === \"login\" ? { login: $(\"#l\").value, password: $(\"#p\").value } : { last: $(\"#last\").value, first: $(\"#first\").value, middle: $(\"#middle\").value, phone: $(\"#ph\").value, password: $(\"#p\").value };",
"    const r = await fetch(\"/api/\" + (mode === \"login\" ? \"login\" : \"register\"), { method: \"POST\", headers: { \"content-type\": \"application/json\" }, body: JSON.stringify(body) });",
"    const d = await r.json();",
"    if (!r.ok) return ($(\"#er\").textContent = d.error);",
"    S.token = d.token; localStorage.setItem(\"gt_token\", d.token);",
"    if (d.login) { await boot(); modal(\"Регистрация завершена\", `<p>Ваш логин для входа:</p><div style=\"font-size:24px;font-weight:700;color:var(--blue2);margin:10px 0\">${esc(d.login)}</div><p class=\"mut\">Запомните его. При следующем входе введите этот логин и ваш пароль.</p>`, `<button class=\"btn blue\" onclick=\"closeModal()\">Понятно</button>`, 380); }",
"    else boot();",
"  };",
"  $(\"#go\").onclick = go;",
"  document.querySelectorAll(\".authc input\").forEach(i => i.onkeydown = e => e.key === \"Enter\" && go());",
"}",
"function logout() { api(\"/logout\").catch(() => {}); S.token = \"\"; S.me = null; localStorage.removeItem(\"gt_token\"); try { S.ws?.close(); } catch {} location.reload(); }",
"",
"// ================= Запуск =================",
"async function boot() {",
"  if (!S.token) return authView();",
"  let d; try { d = await api(\"/me\"); } catch { S.token = \"\"; localStorage.removeItem(\"gt_token\"); return authView(); }",
"  S.me = d.user; S.meStats = d.stats; S.settings = d.settings; S.ann = d.announcements;",
"  S.tab = S.tab || \"home\";",
"  S.streets = await api(\"/streets\");",
"  connect(); render(); loadChat();",
"}",
"const TABS = {",
"  trainee: [[\"orders\", \"Заказы\"], [\"journal\", \"Журнал заказов\"], [\"breaks\", \"Очереди на перерыв\"], [\"schedule\", \"Мой график\"]],",
"  moderator: [[\"calls\", \"Звонки 777\"], [\"trainees\", \"Стажёры\"], [\"records\", \"Записи\"], [\"violations\", \"Нарушения\"], [\"allorders\", \"Журнал заказов\"]],",
"  admin: [[\"dash\", \"Панель\"], [\"trainees\", \"Стажёры\"], [\"calls\", \"Звонки 777\"], [\"records\", \"Записи\"], [\"violations\", \"Нарушения\"], [\"staff\", \"Модераторы\"], [\"queues\", \"Очереди\"], [\"streets\", \"Адреса\"], [\"allorders\", \"Журнал заказов\"], [\"settings\", \"Настройки\"]],",
"};",
"function render() {",
"  const me = S.me, tabs = TABS[me.role];",
"  const theme = localStorage.getItem(\"gt_theme\") || \"dark\"; document.documentElement.dataset.theme = theme;",
"  $(\"#app\").innerHTML = `",
"  <div class=\"rail\"><div class=\"logo\" data-tab=\"home\">G</div>",
"    <div class=\"ri ${S.tab !== \"home\" && S.tab !== \"schedule\" ? \"on\" : \"\"}\" data-tab=\"${tabs[0][0]}\" title=\"Работа\">${I.doc}</div>",
"    <div class=\"ri ${S.tab === \"schedule\" || S.tab === \"trainees\" ? \"on\" : \"\"}\" data-tab=\"${me.role === \"trainee\" ? \"schedule\" : \"trainees\"}\" title=\"${me.role === \"trainee\" ? \"Мой график\" : \"Стажёры\"}\">${I.users}</div></div>",
"  <div class=\"main\">",
"    <div class=\"top\">${tabs.map(([k, n]) => `<div class=\"tab ${S.tab === k ? \"on\" : \"\"}\" data-tab=\"${k}\">${n}</div>`).join(\"\")}<div class=\"sp\"></div>",
"      <div class=\"tools\"><span style=\"width:16px;color:#fff\" id=\"thL\">${I.sun}</span><div class=\"toggle ${theme === \"dark\" ? \"on\" : \"\"}\" id=\"theme\"></div><span style=\"width:16px;color:#fff\">${I.moon}</span>",
"      <div class=\"sq ${S.chatOpen ? \"on\" : \"\"}\" id=\"chatBtn\" title=\"Чат\">${I.chat.replace(\"<svg\", '<svg width=\"14\"')}${S.unread ? `<span class=\"badge\">${S.unread}</span>` : \"\"}</div>",
"      <div class=\"sq\" id=\"userBtn\" style=\"color:var(--blue2)\">${I.user.replace(\"<svg\", '<svg width=\"14\"')}<span class=\"dot\"></span></div>",
"      <div class=\"sq\" id=\"sideBtn\" style=\"background:none\" title=\"Телефония\">${S.side ? \"›\" : \"‹\"}</div></div>",
"      ${S.menu ? `<div class=\"menu\"><div data-tab=\"home\">Главная</div><div id=\"chPass\">Изменить пароль</div><div id=\"out\">Выход</div></div>` : \"\"}",
"    </div>",
"    <div class=\"body\"><div class=\"page\" id=\"page\"></div>${S.chatOpen ? `<div class=\"side chat\" id=\"chat\"></div>` : \"\"}${S.side ? `<div class=\"side\" id=\"phone\"></div>` : \"\"}</div>",
"  </div>`;",
"  document.querySelectorAll(\"[data-tab]\").forEach(e => e.onclick = () => { S.tab = e.dataset.tab; S.menu = false; S.sel = null; render(); });",
"  $(\"#theme\").onclick = () => { localStorage.setItem(\"gt_theme\", theme === \"dark\" ? \"light\" : \"dark\"); render(); };",
"  $(\"#chatBtn\").onclick = () => { S.chatOpen = !S.chatOpen; S.unread = 0; render(); };",
"  $(\"#userBtn\").onclick = () => { S.menu = !S.menu; render(); };",
"  $(\"#sideBtn\").onclick = () => { S.side = !S.side; render(); };",
"  if (S.menu) { $(\"#out\").onclick = logout; $(\"#chPass\").onclick = () => { S.menu = false; render(); changePass(); }; }",
"  page(); if (S.chatOpen) renderChat(); if (S.side) renderPhone();",
"}",
"function page() {",
"  const p = $(\"#page\"); if (!p) return;",
"  const f = { home, orders: () => ordersPage(false), journal: () => ordersPage(true), allorders: () => ordersPage(true, true), breaks: breaksPage, schedule: () => schedulePage(), calls: callsPage, trainees: traineesPage, records: recordsPage, violations: violationsPage, dash: dashPage, staff: staffPage, queues: queuesPage, streets: streetsPage, settings: settingsPage }[S.tab] || home;",
"  f(p);",
"}",
"function changePass() {",
"  modal(\"Изменить пароль\", `<div class=\"grid\"><div><label>Старый пароль</label><input id=\"op\" type=\"password\"></div><div><label>Новый пароль</label><input id=\"np\" type=\"password\"></div></div>`, `<button class=\"btn\" onclick=\"closeModal()\">Отмена</button><button class=\"btn blue\" id=\"ok\">Сохранить</button>`, 340);",
"  $(\"#ok\").onclick = async () => { await api(\"/password\", { body: { old: $(\"#op\").value, new: $(\"#np\").value } }); closeModal(); toast(\"Пароль изменён\"); };",
"}",
"",
"// ================= WebSocket =================",
"function connect() {",
"  if (S.ws && S.ws.readyState < 2) return;",
"  const ws = new WebSocket((location.protocol === \"https:\" ? \"wss://\" : \"ws://\") + location.host + \"/ws?token=\" + S.token);",
"  ws.binaryType = \"arraybuffer\"; S.ws = ws;",
"  ws.onopen = () => { if (S.me.role === \"trainee\" && S.tel) wsend({ t: \"tel\", on: true }); };",
"  ws.onclose = () => setTimeout(connect, 2000);",
"  ws.onmessage = e => {",
"    if (typeof e.data !== \"string\") return Audio_.play(new Uint8Array(e.data));",
"    const m = JSON.parse(e.data);",
"    if (m.t === \"toast\") toast(m.text, m.bad);",
"    if (m.t === \"orders\") { if ([\"orders\", \"journal\", \"allorders\"].includes(S.tab)) loadOrders(); }",
"    if (m.t === \"breaks\" && S.tab === \"breaks\") page();",
"    if (m.t === \"presence\" && [\"trainees\", \"dash\", \"calls\"].includes(S.tab) && !$(\"#ov\")) debounce(page, 600);",
"    if (m.t === \"liveCalls\" && [\"calls\", \"dash\"].includes(S.tab)) debounce(page, 300);",
"    if (m.t === \"chat\") onChat(m.msg);",
"    if (m.t === \"announce\") { toast(\"📢 \" + m.a.text); S.ann.push(m.a); }",
"    if (m.t === \"graduated\") { toast(\"🎉 Вам выдан доступ к рабочей системе! Откройте «Главная».\"); boot(); }",
"    if (m.t === \"incoming\") { S.call = { id: m.callId, from: m.from, phase: \"ring\" }; Ring.start(); renderPhone(); if (!S.side) { S.side = true; render(); } notifyIncoming(m.from); }",
"    if (m.t === \"call\") {",
"      S.call = { ...(S.call || {}), id: m.callId, phase: m.phase, op: m.op || S.call?.op, from: m.from || S.call?.from, orders: S.call?.orders || [] };",
"      if (m.phase === \"talk\") { Ring.stop(); S.call.start = Date.now(); Audio_.start(); }",
"      if (m.phase === \"ringing\") Ring.start(true);",
"      renderPhone(); if (S.tab === \"calls\") page();",
"      if (m.phase === \"talk\" && S.me.role === \"trainee\") openOrderModal(null, m.from);",
"    }",
"    if (m.t === \"callOrder\" && S.call) { S.call.orders = [...(S.call.orders || []), m.order]; if (S.tab === \"calls\") page(); }",
"    if (m.t === \"callEnd\") {",
"      Ring.stop(); Audio_.stop();",
"      const was = S.call; S.call = null;",
"      if (m.reason === \"missed\") toast(\"Вы пропустили звонок — это снижает вашу оценку\", true);",
"      if (S.me.role !== \"trainee\") { if (m.reason) toast(m.reason, !m.call?.answered); if (m.call?.answered) S.lastCall = { ...m.call, orders: was?.orders || [] }; if (S.tab === \"calls\") page(); }",
"      renderPhone();",
"    }",
"    if (m.t === \"listenEnd\") { Audio_.stop(); S.listening = null; if (S.tab === \"calls\") page(); }",
"  };",
"}",
"const wsend = m => S.ws?.readyState === 1 && S.ws.send(JSON.stringify(m));",
"const _deb = {}; function debounce(f, ms) { clearTimeout(_deb[f.name]); _deb[f.name] = setTimeout(f, ms); }",
"function notifyIncoming(from) { try { if (document.hidden && Notification.permission === \"granted\") new Notification(\"Входящий звонок\", { body: fmtPhone(from) }); } catch {} }",
"",
"// ================= Звук: рингтон и голос =================",
"const Ring = {",
"  ctx: null, t: null,",
"  start(back) {",
"    this.stop(); try { this.ctx = new AudioContext(); } catch { return; }",
"    const beep = () => {",
"      const c = this.ctx, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain();",
"      o.frequency.value = back ? 425 : 440; o2.frequency.value = back ? 425 : 480; g.gain.value = back ? 0.05 : 0.12;",
"      o.connect(g); o2.connect(g); g.connect(c.destination); o.start(); o2.start(); o.stop(c.currentTime + 1); o2.stop(c.currentTime + 1);",
"    };",
"    beep(); this.t = setInterval(beep, back ? 4000 : 3000);",
"  },",
"  stop() { clearInterval(this.t); try { this.ctx?.close(); } catch {} this.ctx = null; },",
"};",
"const Audio_ = {",
"  ctx: null, stream: null, proc: null, next: [0, 0], muted: false,",
"  async start(listenOnly) {",
"    this.stop();",
"    this.ctx = new AudioContext(); this.next = [0, 0];",
"    if (listenOnly) return;",
"    try { this.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }",
"    catch { toast(\"Нет доступа к микрофону. Разрешите микрофон в браузере.\", true); return; }",
"    const src = this.ctx.createMediaStreamSource(this.stream);",
"    const proc = this.ctx.createScriptProcessor(2048, 1, 1); this.proc = proc;",
"    const ratio = this.ctx.sampleRate / 16000;",
"    proc.onaudioprocess = e => {",
"      if (this.muted) return;",
"      const inp = e.inputBuffer.getChannelData(0), n = Math.floor(inp.length / ratio), out = new Int16Array(n);",
"      for (let i = 0; i < n; i++) { let s = 0, a = Math.floor(i * ratio), b = Math.floor((i + 1) * ratio); for (let j = a; j < b; j++) s += inp[j]; s /= (b - a) || 1; out[i] = Math.max(-1, Math.min(1, s)) * 32767; }",
"      if (S.ws?.readyState === 1) S.ws.send(out.buffer);",
"    };",
"    const mute = this.ctx.createGain(); mute.gain.value = 0;",
"    src.connect(proc); proc.connect(mute); mute.connect(this.ctx.destination);",
"  },",
"  play(frame) {",
"    if (!this.ctx) return;",
"    const side = frame[0], pcm = new Int16Array(frame.buffer.slice(frame.byteOffset + 1, frame.byteOffset + frame.byteLength - ((frame.byteLength - 1) % 2)));",
"    const buf = this.ctx.createBuffer(1, pcm.length, 16000), ch = buf.getChannelData(0);",
"    for (let i = 0; i < pcm.length; i++) ch[i] = pcm[i] / 32768;",
"    const s = this.ctx.createBufferSource(); s.buffer = buf; s.connect(this.ctx.destination);",
"    const now = this.ctx.currentTime;",
"    if (this.next[side] < now + 0.03 || this.next[side] > now + 0.6) this.next[side] = now + 0.08;",
"    s.start(this.next[side]); this.next[side] += buf.duration;",
"  },",
"  stop() { try { this.proc?.disconnect(); this.stream?.getTracks().forEach(t => t.stop()); this.ctx?.close(); } catch {} this.ctx = this.stream = this.proc = null; this.muted = false; },",
"};",
"",
"// ================= Правая панель: телефония =================",
"let callTimer;",
"function renderPhone() {",
"  const el = $(\"#phone\"); if (!el) return;",
"  const c = S.call, me = S.me;",
"  clearInterval(callTimer);",
"  const head = me.role === \"trainee\"",
"    ? `<div class=\"sidehead\">Телефония<div class=\"toggle ${S.tel ? \"on\" : \"\"}\" id=\"telT\" style=\"margin-left:auto\"></div></div>`",
"    : `<div class=\"sidehead\">Телефония <span class=\"mut\" style=\"font-size:10px\">модератор</span></div>`;",
"  let box = \"\";",
"  if (c) {",
"    if (me.role === \"trainee\") {",
"      box = c.phase === \"ring\"",
"        ? `<div class=\"callbox ring\"><div class=\"mut\" style=\"font-size:11px\">Входящий звонок</div><div style=\"font-size:15px;font-weight:600;margin:4px 0 10px\">${fmtPhone(c.from)}</div>",
"           <div class=\"flex\"><button class=\"btn green sm\" id=\"ans\" style=\"flex:1\">Ответить</button><button class=\"btn sm\" id=\"dec\" style=\"flex:1;background:var(--red)\">Отклонить</button></div></div>`",
"        : `<div class=\"callbox\"><div class=\"flex\"><div class=\"wave\"><i></i><i></i><i></i></div><span class=\"mut\" style=\"font-size:11px\">Разговор</span><b class=\"ml\" id=\"ctm\">0:00</b></div>",
"           <div style=\"font-size:14px;font-weight:600;margin:6px 0\">${fmtPhone(c.from)}</div>",
"           <div class=\"flex\"><button class=\"btn sm\" id=\"mute\" style=\"flex:1\">${Audio_.muted ? \"Вкл. микр.\" : \"Микрофон\"}</button><button class=\"btn sm\" id=\"hang\" style=\"flex:1;background:var(--red)\">Завершить</button></div>",
"           <button class=\"btn sm blue\" style=\"width:100%;margin-top:6px\" id=\"newOrd\">+ Создать заказ</button></div>`;",
"    } else {",
"      box = `<div class=\"callbox ${c.phase === \"ringing\" ? \"ring\" : \"\"}\"><div class=\"mut\" style=\"font-size:11px\">${c.phase === \"talk\" ? \"Разговор с оператором\" : \"Вызов 777...\"}</div>",
"        <div style=\"font-weight:600;margin:4px 0\">${c.op ? esc(c.op.fio) : \"Поиск оператора\"}</div>${c.phase === \"talk\" ? `<div class=\"flex\"><div class=\"wave\"><i></i><i></i><i></i></div><b class=\"ml\" id=\"ctm\">0:00</b></div>` : \"\"}",
"        <button class=\"btn sm\" id=\"hang\" style=\"width:100%;margin-top:8px;background:var(--red)\">Положить трубку</button></div>`;",
"    }",
"  }",
"  const pad = me.role !== \"trainee\" ? `<div class=\"dial\"><input id=\"num\" placeholder=\"Наберите 777\" value=\"${esc(S.dialNum || \"\")}\" style=\"text-align:center;font-size:16px;letter-spacing:2px\">",
"    ${[[1, 2, 3], [4, 5, 6], [7, 8, 9], [\"*\", 0, \"#\"]].map(r => `<div class=\"row\">${r.map(k => `<div class=\"k\" data-k=\"${k}\">${k}</div>`).join(\"\")}</div>`).join(\"\")}",
"    <div class=\"row\"><div class=\"k\" id=\"bs\">⌫</div><div class=\"k g\" id=\"callBtn\">${I.phone.replace(\"<svg\", '<svg width=\"16\"')}</div></div>",
"    <label style=\"margin-top:6px\">Номер «клиента» (необязательно)</label><input id=\"fromNum\" placeholder=\"случайный\" value=\"${esc(S.fromNum || \"\")}\"></div>` :",
"    `<div class=\"dial\"><input placeholder=\"Введите номер\" disabled><div class=\"row\"><div class=\"k\">☰</div><div class=\"k\">⠿</div><div class=\"k g\">${I.phone.replace(\"<svg\", '<svg width=\"14\"')}</div><div class=\"k\">${I.clock.replace(\"<svg\", '<svg width=\"14\"')}</div></div>",
"     <div class=\"row\"><div class=\"k\" id=\"pauseB\" title=\"Перерыв\">❚❚</div></div>",
"     <div class=\"mut\" style=\"font-size:11px;padding:4px\">${S.tel ? (c ? \"\" : \"✅ Вы на линии. Ожидайте звонка.\") : \"Включите «Телефонию», чтобы принимать звонки.\"}</div></div>`;",
"  el.innerHTML = head + box + pad;",
"  if (me.role === \"trainee\") {",
"    $(\"#telT\").onclick = () => { S.tel = !S.tel; wsend({ t: \"tel\", on: S.tel }); if (S.tel && Notification?.permission === \"default\") Notification.requestPermission(); if (S.tel) navigator.mediaDevices?.getUserMedia({ audio: true }).then(s => s.getTracks().forEach(t => t.stop())).catch(() => toast(\"Разрешите доступ к микрофону\", true)); renderPhone(); };",
"    $(\"#pauseB\") && ($(\"#pauseB\").onclick = () => { S.tab = \"breaks\"; render(); });",
"  } else {",
"    el.querySelectorAll(\"[data-k]\").forEach(k => k.onclick = () => { $(\"#num\").value += k.dataset.k; S.dialNum = $(\"#num\").value; });",
"    $(\"#bs\").onclick = () => { $(\"#num\").value = $(\"#num\").value.slice(0, -1); S.dialNum = $(\"#num\").value; };",
"    $(\"#num\").oninput = e => S.dialNum = e.target.value; $(\"#fromNum\").oninput = e => S.fromNum = e.target.value;",
"    $(\"#num\").onkeydown = e => e.key === \"Enter\" && $(\"#callBtn\").click();",
"    $(\"#callBtn\").onclick = () => { if (S.call) return; S.call = { phase: \"ringing\" }; wsend({ t: \"dial\", number: $(\"#num\").value, from: $(\"#fromNum\").value }); setTimeout(() => { if (S.call && !S.call.id) { S.call = null; renderPhone(); } }, 1500); renderPhone(); };",
"  }",
"  $(\"#ans\") && ($(\"#ans\").onclick = () => { Ring.stop(); wsend({ t: \"answer\", callId: c.id }); });",
"  $(\"#dec\") && ($(\"#dec\").onclick = () => { Ring.stop(); wsend({ t: \"decline\", callId: c.id }); S.call = null; renderPhone(); });",
"  $(\"#hang\") && ($(\"#hang\").onclick = () => wsend({ t: \"hangup\", callId: c.id }));",
"  $(\"#mute\") && ($(\"#mute\").onclick = () => { Audio_.muted = !Audio_.muted; renderPhone(); });",
"  $(\"#newOrd\") && ($(\"#newOrd\").onclick = () => openOrderModal(null, c.from));",
"  if (c?.start) { const tick = () => { const e = $(\"#ctm\"); if (e) e.textContent = fmtDur((Date.now() - c.start) / 1000); }; tick(); callTimer = setInterval(tick, 1000); }",
"}",
"",
"// ================= Главная =================",
"async function home(p) {",
"  const me = S.me;",
"  let st = S.meStats;",
"  if (me.role === \"trainee\") { const d = await api(\"/me\"); st = d.stats; S.me = d.user; }",
"  p.innerHTML = `<div class=\"home\"><h1 style=\"font-size:24px;margin:20px 0 40px\">Здравствуйте, ${esc(me.first)}!</h1>",
"    ${me.role === \"trainee\" ? `",
"    ${S.me.graduated ? `<div class=\"box\" style=\"border-color:var(--green);max-width:600px;width:100%;margin-bottom:20px;padding:16px;background:#12a36a18\"><div style=\"font-size:16px;font-weight:700;color:#3ddc97\">🎉 Поздравляем! Вы прошли стажировку</div>",
"      <p>Ваш доступ к настоящей рабочей системе:</p><div>Логин: <b>${esc(S.me.realLogin)}</b></div><div>Пароль: <b>${esc(S.me.realPassword)}</b></div></div>` : \"\"}",
"    <div style=\"display:grid;grid-template-columns:1fr 1fr;gap:14px;width:100%;max-width:1050px\">",
"      <div class=\"card\" style=\"text-align:center;padding:24px\"><div class=\"v\">${st.today}</div><div style=\"margin-top:12px;font-size:11px\">Звонков принято сегодня</div></div>",
"      <div class=\"card\" style=\"text-align:center;padding:24px\"><div class=\"v\">${st.month}</div><div style=\"margin-top:12px;font-size:11px\">Звонков принято за месяц</div></div></div>` :",
"    `<p class=\"mut\">Вы вошли как <b>${me.role === \"admin\" ? \"главный админ\" : \"модератор\"}</b>. Используйте вкладки сверху.</p>`}",
"    ${(S.ann || []).length ? `<div class=\"box\" style=\"max-width:600px;width:100%;margin-top:20px\"><b>📢 Объявления</b>${S.ann.slice().reverse().map(a => `<div style=\"margin-top:6px\"><span class=\"mut\">${fmtDT(a.at)}</span> — ${esc(a.text)}</div>`).join(\"\")}</div>` : \"\"}",
"    <div class=\"card\" style=\"margin-top:30px;width:240px;padding:20px\"><div style=\"font-size:32px\">📘</div><div style=\"font-size:15px;margin:10px 0\">Полезные ссылки</div>",
"      <ul style=\"margin:0;padding-left:18px;line-height:1.9;cursor:pointer\" id=\"help\"><li>Как работать с системой</li><li>Руководство пользователя</li><li>Горячие клавиши</li><li>FAQ</li></ul></div></div>`;",
"  $(\"#help\").onclick = () => modal(\"Как работать в тренажёре\", `",
"    <ol style=\"line-height:1.7;padding-left:18px\">",
"    <li>Откройте правую панель и включите <b>«Телефония»</b> — только тогда вам будут приходить звонки.</li>",
"    <li>Входящий звонок: нажмите <b>«Ответить»</b>. Автоматически откроется окно «Добавить заказ» с номером клиента.</li>",
"    <li>Спросите адрес подачи и куда ехать. Начните вводить улицу — система предложит адреса. Если улицы нет, будут показаны соседние/похожие.</li>",
"    <li>Заполните «Информация о встрече» (подъезд, ориентир), выберите тариф и надбавки, проверьте стоимость, нажмите <b>Ок</b>.</li>",
"    <li>Завершите разговор вежливо. Все звонки записываются и оцениваются модератором.</li>",
"    <li>Перерыв берите только через «Очереди на перерыв». Превышение времени — нарушение.</li></ol>",
"    <b>Горячие клавиши</b> (в окне заказа): Ctrl+F1 — телефон, Ctrl+F2 — доп. телефон, F4 — на время, F8 — тариф, F9 — надбавки, Alt+N — базовая стоимость, Alt+1/Alt+2 — комментарии, Ctrl+Enter — Ок.`, `<button class=\"btn blue\" onclick=\"closeModal()\">Закрыть</button>`, 620);",
"}",
"",
"// ================= Заказы =================",
"const SUBS = [\"0110 (Худжанд)\", \"0120 (Б. Гафуров)\", \"0130 (Бустон)\", \"0140 (Истаравшан)\"];",
"const TARIFS = { \"Эконом\": [7, 2.5, 2], \"Комфорт\": [10, 3.2, 2.6], \"Бизнес\": [18, 4.5, 3.5], \"Минивэн\": [15, 4, 3.2], \"Доставка\": [8, 2.5, 2] };",
"const EXTRAS = { \"Кондиционер\": 3, \"Багаж\": 5, \"Детское кресло\": 5, \"Животное\": 7, \"Ночной\": 5, \"Ожидание 5 мин\": 3 };",
"const STAT = { work: [\"В работе\", o => ![\"Выполнен\", \"Отменён\"].includes(o.status)], all: [\"Полный список\", () => true], done: [\"Выполненные\", o => o.status === \"Выполнен\"], cancel: [\"Отменённые\", o => o.status === \"Отменён\"] };",
"const COLS = [[\"num\", \"Id\"], [\"sub\", \"Подразделение\"], [\"park\", \"Таксопарк\"], [\"driverLogin\", \"Логин ...\"], [\"fromT\", \"Откуда\"], [\"toT\", \"Куда\"], [\"price\", \"Цена\"], [\"payType\", \"Тип оплаты\"], [\"createdT\", \"Время поступлен...\"], [\"cashless\", \"Безнал\"], [\"phone\", \"Номер телефона\"], [\"status\", \"Статус\"], [\"tariff\", \"Тариф\"], [\"driver\", \"Исполнитель\"], [\"car\", \"Автомобиль\"], [\"creator\", \"Создал\"]];",
"async function loadOrders() { S.orders = await api(\"/orders\" + (S.tab === \"allorders\" ? \"?all=1\" : \"\")); drawOrders(); }",
"function ordersPage(journal, all) {",
"  const p = $(\"#page\");",
"  if (!journal && S.ordStatus === \"all\") S.ordStatus = \"work\";",
"  if (journal && !S._jr) { S.ordStatus = \"all\"; }",
"  S._jr = journal;",
"  const tb = (ic, id, on = true, t = \"\") => `<button class=\"ib ${on ? \"\" : \"dim\"}\" id=\"${id || \"\"}\" title=\"${t}\">${ic}</button>`;",
"  p.innerHTML = `<div class=\"toolbar\">",
"    <div class=\"sel\" id=\"stSel\">${STAT[S.ordStatus][0]} <span>▾</span></div>",
"    <button class=\"ib on\" id=\"ref\" title=\"Обновить\">${I.ref}</button>",
"    <select class=\"sel ph\" id=\"subF\" style=\"width:160px;border:0\"><option value=\"\">Подразделение</option>${SUBS.map(s => `<option ${S.filter.sub === s ? \"selected\" : \"\"}>${s}</option>`).join(\"\")}</select>",
"    ${tb(I.plus, \"add\", !journal || S.me.role === \"trainee\", \"Добавить заказ\")}",
"    <div class=\"grp\"><button class=\"ib\" id=\"flt\" title=\"Фильтр\">${I.filter}</button><button class=\"ib\" title=\"Добавить фильтр\" id=\"flt2\">${I.filter}<sup>+</sup></button><button class=\"ib\" title=\"Фильтр\">${I.filter}</button><button class=\"ib\" id=\"fclr\" title=\"Сбросить\">${I.filter}<sub>x</sub></button></div>",
"    ${tb(\"<b style='font-size:11px'>N</b>\", \"\", false)}${tb(I.sum, \"sum\", true, \"Итоги\")}${tb(I.list, \"\", false)}${tb(I.edit, \"edit\", !!S.sel, \"Изменить\")}${tb(I.del, \"cancelO\", !!S.sel, \"Отменить заказ\")}",
"    ${tb(\"▭\", \"\", false)}${tb(\"▮\", \"\", false)}${tb(\"<span style='font-size:9px'>sql</span>\", \"\", false)}${tb(I.gear, \"\", false)}${tb(\"▦\", \"csv\", true, \"Экспорт CSV\")}${tb(\"🔗\", \"\", false)}${tb(I.q, \"hlp\", true, \"Помощь\")}${tb(I.clock, \"\", false)}",
"    <span class=\"pill\" id=\"cnt\">0/0</span></div>",
"    <div class=\"scroll\"><table><thead><tr><th><input type=\"checkbox\" style=\"width:auto\"></th>${COLS.map(c => `<th>${c[1]} <span class=\"mut\">≡</span></th>`).join(\"\")}</tr></thead><tbody id=\"ob\"></tbody></table></div>`;",
"  $(\"#stSel\").onclick = e => {",
"    const keys = Object.keys(STAT); S.ordStatus = keys[(keys.indexOf(S.ordStatus) + 1) % keys.length]; e.currentTarget.firstChild.textContent = STAT[S.ordStatus][0] + \" \"; drawOrders();",
"  };",
"  $(\"#ref\").onclick = loadOrders; $(\"#subF\").onchange = e => { S.filter.sub = e.target.value; drawOrders(); };",
"  $(\"#add\").onclick = () => openOrderModal();",
"  $(\"#flt\").onclick = $(\"#flt2\").onclick = filterModal; $(\"#fclr\").onclick = () => { S.filter = {}; ordersPage(journal, all); };",
"  $(\"#edit\").onclick = () => S.sel && openOrderModal(S.orders.find(o => o.id === S.sel));",
"  $(\"#cancelO\").onclick = async () => { if (!S.sel) return; if (!confirm(\"Отменить выбранный заказ?\")) return; await api(\"/orders/\" + S.sel, { method: \"PATCH\", body: { status: \"Отменён\" } }); loadOrders(); };",
"  $(\"#csv\").onclick = () => { const rows = [COLS.map(c => c[1])].concat(visibleOrders().map(o => COLS.map(c => row(o)[c[0]]))); const b = new Blob([\"﻿\" + rows.map(r => r.map(x => `\"${String(x ?? \"\").replace(/\"/g, '\"\"')}\"`).join(\";\")).join(\"\\n\")], { type: \"text/csv\" }); const a = document.createElement(\"a\"); a.href = URL.createObjectURL(b); a.download = \"zakazy.csv\"; a.click(); };",
"  $(\"#sum\").onclick = () => { const v = visibleOrders(); toast(`Заказов: ${v.length}, сумма: ${v.reduce((s, o) => s + (+o.price || 0), 0).toFixed(2)} смн`); };",
"  $(\"#hlp\").onclick = () => $(\".logo\").click();",
"  loadOrders();",
"}",
"const row = o => ({ ...o, park: \"Gram Такси\", fromT: o.from?.name ? `${o.from.city}, ${o.from.name}${o.from.house ? \", \" + o.from.house : \"\"}` : \"\", toT: (o.route || []).map(r => r.name + (r.house ? \", \" + r.house : \"\")).join(\" → \"), createdT: fmtDT(o.created), cashless: o.payType === \"Безнал\" ? \"Да\" : \"Нет\", phone: fmtPhone(o.phone), price: o.price != null ? (+o.price).toFixed(2) : \"\" });",
"function visibleOrders() {",
"  const f = S.filter;",
"  return S.orders.filter(STAT[S.ordStatus][1]).filter(o => {",
"    const r = row(o);",
"    for (const [k, v] of Object.entries(f)) { if (!v) continue; if (!String(r[k] ?? \"\").toLowerCase().includes(String(v).toLowerCase())) return false; }",
"    return true;",
"  });",
"}",
"function drawOrders() {",
"  const tb = $(\"#ob\"); if (!tb) return;",
"  const v = visibleOrders();",
"  $(\"#cnt\").textContent = `${v.length}/${S.orders.length}`;",
"  tb.innerHTML = v.length ? v.map(o => { const r = row(o); return `<tr class=\"click ${S.sel === o.id ? \"sel\" : \"\"}\" data-id=\"${o.id}\"><td><input type=\"checkbox\" style=\"width:auto\" ${S.sel === o.id ? \"checked\" : \"\"}></td>${COLS.map(c => `<td>${esc(r[c[0]])}</td>`).join(\"\")}</tr>`; }).join(\"\") : \"\";",
"  tb.querySelectorAll(\"tr\").forEach(tr => { tr.onclick = () => { S.sel = S.sel === +tr.dataset.id ? null : +tr.dataset.id; drawOrders(); $(\"#edit\").classList.toggle(\"dim\", !S.sel); $(\"#cancelO\").classList.toggle(\"dim\", !S.sel); }; tr.ondblclick = () => openOrderModal(S.orders.find(o => o.id === +tr.dataset.id)); });",
"}",
"function filterModal() {",
"  const F = [[\"num\", \"ID\"], [\"sub\", \"Подразделение\"], [\"park\", \"Таксопарк\"], [\"driverLogin\", \"Логин исполнителя\"], [\"fromT\", \"Откуда\"], [\"toT\", \"Куда\"], [\"price\", \"Цена\"], [\"payType\", \"Тип оплаты\"], [\"phone\", \"Номер телефона\"], [\"phone2\", \"Доп. номер\"], [\"driverPhone\", \"Номер исполнителя\"], [\"status\", \"Статус\"], [\"type\", \"Тип заказа\"], [\"tariff\", \"Тариф\"], [\"driver\", \"Исполнитель\"], [\"car\", \"Автомобиль\"], [\"creator\", \"Создал\"], [\"infoOperator\", \"Доп. инфо для оператора\"], [\"infoDriver\", \"Доп. инфо для исполнителя\"], [\"dist\", \"Расстояние\"], [\"createdT\", \"Дата создания\"], [\"onTime\", \"На время\"]];",
"  modal(\"Фильтр\", `<table><thead><tr><th style=\"width:50%\">Наименование поля</th><th>Условие</th></tr></thead><tbody>${F.map(([k, n]) => `<tr><td style=\"padding:3px 12px\">${n}</td><td style=\"padding:1px\"><input data-f=\"${k}\" value=\"${esc(S.filter[k] || \"\")}\" style=\"background:transparent;border-radius:0;padding:4px 8px\"></td></tr>`).join(\"\")}</tbody></table>`,",
"    `<span class=\"mut\" style=\"font-size:10px;margin-right:auto\">Кол-во записей<br>в выборке</span><button class=\"btn red\" id=\"fc\">Очистить</button><button class=\"btn\" onclick=\"closeModal()\">Отмена</button><button class=\"btn blue\" id=\"fa\">Добавить</button>`, 440);",
"  $(\"#fc\").onclick = () => document.querySelectorAll(\"[data-f]\").forEach(i => i.value = \"\");",
"  $(\"#fa\").onclick = () => { S.filter = {}; document.querySelectorAll(\"[data-f]\").forEach(i => { if (i.value) S.filter[i.dataset.f] = i.value; }); closeModal(); drawOrders(); };",
"}",
"",
"// ---- поиск адресов ----",
"const norm = s => s.toLowerCase().replace(/ё/g, \"е\").replace(/(ул\\.|улица|пр\\.|проспект|ориентир:|мкр\\.?|микрорайон)/g, \" \").replace(/[^a-zа-я0-9ӣӯқғҳҷ ]/g, \" \").replace(/\\s+/g, \" \").trim();",
"function lev(a, b) { const m = a.length, n = b.length; if (!m) return n; if (!n) return m; let p = Array.from({ length: n + 1 }, (_, i) => i); for (let i = 1; i <= m; i++) { const c = [i]; for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; } return p[n]; }",
"function searchAddr(q, cityPref) {",
"  const house = (q.match(/\\s(\\d+[а-яa-z]?(\\/\\d+)?)\\s*$/i) || [])[1] || \"\";",
"  const nq = norm(house ? q.slice(0, q.lastIndexOf(house)) : q);",
"  if (!nq) return { list: [], house };",
"  const words = nq.split(\" \");",
"  const scored = S.streets.map(s => {",
"    const n = norm(s.name), c = norm(s.city); let sc = 0;",
"    for (const w of words) {",
"      if (c.startsWith(w)) { sc += 2; continue; }",
"      if (n.split(\" \").some(x => x.startsWith(w))) sc += 10; else if (n.includes(w)) sc += 6;",
"      else { const best = Math.min(...n.split(\" \").map(x => lev(w, x.slice(0, w.length + 1)))); if (best <= Math.max(1, Math.floor(w.length / 3))) sc += 4 - best; }",
"    }",
"    if (cityPref && s.city === cityPref) sc += 1;",
"    return { s, sc };",
"  }).filter(x => x.sc > 2).sort((a, b) => b.sc - a.sc);",
"  const exact = scored.filter(x => x.sc >= 6 * words.length - 2);",
"  if (exact.length) return { list: exact.slice(0, 12).map(x => x.s), house };",
"  // не найдено — похожие и соседние улицы",
"  const near = scored.slice(0, 3).map(x => x.s);",
"  let neighbors = [];",
"  if (near[0]) neighbors = S.streets.filter(s => s.city === near[0].city && s !== near[0]).sort((a, b) => dist(a, near[0]) - dist(b, near[0])).slice(0, 5);",
"  return { list: [...near, ...neighbors.filter(n => !near.includes(n))], house, fuzzy: true };",
"}",
"function dist(a, b) { const R = 6371, dLa = (b.lat - a.lat) * Math.PI / 180, dLo = (b.lng - a.lng) * Math.PI / 180; const x = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); }",
"function addrInput(el, cityPref, onPick) {",
"  const list = document.createElement(\"div\"); list.className = \"acl\"; list.style.display = \"none\"; el.parentElement.append(list);",
"  let items = [], hi = 0;",
"  const draw = () => {",
"    const r = searchAddr(el.value, cityPref()); items = r.list.map(s => ({ ...s, house: r.house })); hi = 0;",
"    if (!el.value.trim()) return (list.style.display = \"none\");",
"    list.innerHTML = (r.fuzzy ? `<div class=\"note\">${items.length ? \"Точного адреса нет. Похожие и соседние улицы:\" : \"Адрес не найден\"}</div>` : \"\") + items.map((s, i) => `<div data-i=\"${i}\" class=\"${i === hi ? \"hi\" : \"\"}\">${I.pin} ${esc(s.name)}${s.house ? \", \" + esc(s.house) : \"\"} <span class=\"mut\" style=\"font-size:11px\">— ${esc(s.city)}</span></div>`).join(\"\");",
"    list.style.display = \"block\";",
"    list.querySelectorAll(\"[data-i]\").forEach(d => d.onmousedown = e => { e.preventDefault(); pick(+d.dataset.i); });",
"  };",
"  const pick = i => { const s = items[i]; if (!s) return; list.style.display = \"none\"; el.value = \"\"; onPick({ city: s.city, name: s.name, house: s.house, lat: s.lat, lng: s.lng }); };",
"  el.oninput = draw; el.onblur = () => setTimeout(() => list.style.display = \"none\", 150);",
"  el.onkeydown = e => {",
"    if (e.key === \"ArrowDown\" || e.key === \"ArrowUp\") { e.preventDefault(); hi = (hi + (e.key === \"ArrowDown\" ? 1 : items.length - 1)) % Math.max(1, items.length); list.querySelectorAll(\"[data-i]\").forEach((d, i) => d.classList.toggle(\"hi\", i === hi)); }",
"    if (e.key === \"Enter\") { e.preventDefault(); pick(hi); }",
"  };",
"}",
"function openOrderModal(o, phone) {",
"  const O = o ? JSON.parse(JSON.stringify(o)) : { sub: SUBS[0], phone: phone || \"\", phone2: \"\", client: \"\", onTime: false, time: \"\", date: \"\", from: null, meet: \"\", route: [], type: \"Городской\", tariff: \"Эконом\", extras: [], idle: 0, hours: 1, infoDriver: \"\", infoOperator: \"\", payType: \"Наличные\" };",
"  const ov = modal(o ? `Заказ №${o.num}` : \"Добавить заказ\", `",
"  <div class=\"flex\" style=\"margin-bottom:14px\"><select id=\"sub\" style=\"width:170px;border-radius:14px\">${SUBS.map(s => `<option ${O.sub === s ? \"selected\" : \"\"}>${s}</option>`).join(\"\")}</select>",
"    ${[\"📱\", \"✉\", \"✎\", \"📋\", \"🚕\", \"👤\", \"📞\", \"🎁\", \"🏠\", \"🕓\", \"❗\", \"?\"].map((x, i) => `<button class=\"ib ${[3, 4, 6].includes(i) ? \"on\" : \"\"}\" style=\"width:31px;height:27px;border-radius:7px;font-size:12px\">${x}</button>`).join(\"\")}",
"    <span class=\"pill ml\">${new Date().toLocaleString(\"ru-RU\", { hour: \"2-digit\", minute: \"2-digit\", day: \"2-digit\", month: \"2-digit\", year: \"numeric\" }).replace(/(.+), (.+)/, \"$2, $1\")}</span></div>",
"  <div class=\"flex\" style=\"align-items:flex-end;padding-bottom:12px;border-bottom:1px solid var(--line)\">",
"    <div style=\"width:145px\"><label class=\"req\">Телефон<span class=\"kbd\">Ctrl+F1</span></label><input id=\"ph\" value=\"${esc(O.phone)}\"></div>",
"    <div style=\"width:145px\"><label>Доп. телефон<span class=\"kbd\">Ctrl+F2</span></label><input id=\"ph2\" value=\"${esc(O.phone2)}\"></div>",
"    <div style=\"width:145px\"><label>Клиент<span class=\"kbd\">Alt+T</span></label><input id=\"cl\" value=\"${esc(O.client)}\"></div>",
"    <div class=\"ml\" style=\"width:180px\"><label class=\"flex\" style=\"gap:4px\"><input type=\"checkbox\" id=\"ot\" style=\"width:auto\" ${O.onTime ? \"checked\" : \"\"}> На время<span class=\"kbd\">F4</span></label>",
"      <div class=\"flex\"><input id=\"otT\" type=\"time\" value=\"${esc(O.time)}\" style=\"width:72px\" ${O.onTime ? \"\" : \"disabled\"}><input id=\"otD\" type=\"date\" value=\"${esc(O.date)}\" ${O.onTime ? \"\" : \"disabled\"}></div></div></div>",
"  <div style=\"display:grid;grid-template-columns:1fr 1fr;gap:0 20px;margin-top:12px\">",
"   <div style=\"border-right:1px solid var(--line);padding-right:10px\">",
"    <label>Адрес подачи</label><div class=\"ac flex\"><div class=\"ac\" style=\"flex:1\"><input id=\"fromI\" placeholder=\"Поиск: улица, дом / ориентир\"></div><button class=\"ib\" style=\"border-radius:7px\">${I.pin}</button></div><div id=\"fromV\"></div>",
"    <label class=\"req\" style=\"margin-top:10px\">Информация о встрече</label><input id=\"meet\" value=\"${esc(O.meet)}\" placeholder=\"подъезд, этаж, ориентир\">",
"    <label style=\"margin-top:10px\">Маршрут</label><div class=\"flex\"><div class=\"ac\" style=\"flex:1\"><input id=\"rtI\" placeholder=\"Поиск\"></div><button class=\"ib\" style=\"border-radius:7px\">${I.pin}</button><button class=\"ib\" style=\"border-radius:7px;background:var(--blue);border:0\">${I.plus}</button></div><div id=\"rtV\" style=\"min-height:40px;border-bottom:1px solid var(--line);padding-bottom:8px\"></div>",
"    <div class=\"grid g2\" style=\"margin-top:10px\"><div><label>Доп. информация для исполнителя <span class=\"kbd\">Alt+1</span></label><textarea id=\"iD\">${esc(O.infoDriver)}</textarea></div><div><label>Доп. информация для оператора <span class=\"kbd\">Alt+2</span></label><textarea id=\"iO\">${esc(O.infoOperator)}</textarea></div></div>",
"   </div><div>",
"    <label class=\"req\">Тип заказа</label><div class=\"radio\">${[\"Городской\", \"Почасовой\", \"Межгород\"].map(t => `<label><input type=\"radio\" name=\"tp\" value=\"${t}\" ${O.type === t ? \"checked\" : \"\"}>${t}</label>`).join(\"\")}</div>",
"    <label class=\"req\" style=\"margin-top:10px\">Тариф<span class=\"kbd\">F8</span></label><div class=\"flex\"><select id=\"tar\">${Object.keys(TARIFS).map(t => `<option ${O.tariff === t ? \"selected\" : \"\"}>${t}</option>`).join(\"\")}</select><button class=\"ib\" style=\"border-radius:7px\">🔒</button></div>",
"    <label style=\"margin-top:10px\">Надбавки<span class=\"kbd\">F9</span></label><select id=\"ext\"><option value=\"\">— добавить —</option>${Object.entries(EXTRAS).map(([k, v]) => `<option value=\"${k}\">${k} (+${v} смн)</option>`).join(\"\")}</select><div id=\"extV\"></div>",
"    <label style=\"margin-top:10px\">Расстояние и время</label><div class=\"grid g4\" style=\"font-size:11px\"><div>Город<input id=\"dC\" readonly></div><div>Межгород<input id=\"dM\" readonly></div><div>Холостой<input id=\"dI\" type=\"number\" min=\"0\" value=\"${O.idle || 0}\"></div><div>Итого<input id=\"dT\" readonly></div></div>",
"    <div id=\"hrsW\" style=\"margin-top:8px;display:none\"><label>Часы</label><input id=\"hrs\" type=\"number\" min=\"1\" value=\"${O.hours || 1}\"></div>",
"    <label style=\"margin-top:10px\">Тип оплаты</label><select id=\"pay\">${[\"Наличные\", \"Безнал\", \"Корпоратив\"].map(t => `<option ${O.payType === t ? \"selected\" : \"\"}>${t}</option>`).join(\"\")}</select>",
"    <button class=\"btn\" style=\"width:100%;margin-top:10px;background:#123a7a;color:#8fb0e8\" id=\"base\">Базовая стоимость Alt+N</button>",
"    <div style=\"margin-top:14px\">Стоимость заказа <span id=\"pr1\">0</span> смн</div><div class=\"total\">Итого к оплате: <span id=\"pr2\">0</span> смн</div>",
"   </div></div>`,",
"    `${o && o.status ? `<span class=\"mut\" style=\"margin-right:auto\">Статус: <b>${esc(o.status)}</b>${o.driver ? ` · ${esc(o.driver)} · ${esc(o.car)}` : \"\"}</span>` : \"\"}<button class=\"btn\" onclick=\"closeModal()\" style=\"width:76px\">Отмена</button><button class=\"btn blue\" id=\"ok\" style=\"width:76px\">Ок</button>`, 776);",
"  const drawAddr = () => {",
"    $(\"#fromV\").innerHTML = O.from ? `<span class=\"chip\">${I.pin} ${esc(O.from.city)}, ${esc(O.from.name)}${O.from.house ? \", \" + esc(O.from.house) : \"\"} <b id=\"fx\">✕</b></span>` : \"\";",
"    $(\"#fx\") && ($(\"#fx\").onclick = () => { O.from = null; drawAddr(); });",
"    $(\"#rtV\").innerHTML = O.route.map((r, i) => `<span class=\"chip\">${String.fromCharCode(66 + i)}: ${esc(r.city)}, ${esc(r.name)}${r.house ? \", \" + esc(r.house) : \"\"} <b data-r=\"${i}\">✕</b></span>`).join(\"\");",
"    $(\"#rtV\").querySelectorAll(\"[data-r]\").forEach(b => b.onclick = () => { O.route.splice(+b.dataset.r, 1); drawAddr(); });",
"    $(\"#extV\").innerHTML = O.extras.map((e, i) => `<span class=\"chip\">${esc(e)} <b data-e=\"${i}\">✕</b></span>`).join(\"\");",
"    $(\"#extV\").querySelectorAll(\"[data-e]\").forEach(b => b.onclick = () => { O.extras.splice(+b.dataset.e, 1); drawAddr(); });",
"    calc();",
"  };",
"  const subCity = () => ({ \"0110 (Худжанд)\": \"Худжанд\", \"0120 (Б. Гафуров)\": \"Бободжон Гафуров\", \"0130 (Бустон)\": \"Бустон\", \"0140 (Истаравшан)\": \"Истаравшан\" })[$(\"#sub\").value];",
"  const calc = () => {",
"    const pts = [O.from, ...O.route].filter(Boolean); let city = 0, inter = 0;",
"    for (let i = 1; i < pts.length; i++) { const d = dist(pts[i - 1], pts[i]) * 1.35; pts[i - 1].city === pts[i].city ? (city += d) : (inter += d); }",
"    if (inter > 0 && O.type === \"Городской\") { O.type = \"Межгород\"; ov.querySelector(`[value=\"Межгород\"]`).checked = true; }",
"    const idle = +$(\"#dI\").value || 0, t = TARIFS[$(\"#tar\").value];",
"    $(\"#dC\").value = city.toFixed(1); $(\"#dM\").value = inter.toFixed(1); $(\"#dT\").value = (city + inter + idle).toFixed(1);",
"    $(\"#hrsW\").style.display = O.type === \"Почасовой\" ? \"block\" : \"none\";",
"    let price = O.type === \"Почасовой\" ? 60 * Math.max(1, +$(\"#hrs\").value || 1) : t[0] + (city + idle) * t[1] + inter * t[2];",
"    const base = price; price += O.extras.reduce((s, e) => s + (EXTRAS[e] || 0), 0);",
"    if (!pts.length) price = 0;",
"    O.price = Math.round(price); O.dist = +(city + inter + idle).toFixed(1);",
"    $(\"#pr1\").textContent = pts.length ? Math.round(base) : 0; $(\"#pr2\").textContent = O.price;",
"  };",
"  addrInput($(\"#fromI\"), subCity, a => { O.from = a; drawAddr(); $(\"#meet\").focus(); });",
"  addrInput($(\"#rtI\"), () => O.from?.city || subCity(), a => { O.route.push(a); drawAddr(); });",
"  $(\"#ot\").onchange = e => { O.onTime = e.target.checked; $(\"#otT\").disabled = $(\"#otD\").disabled = !O.onTime; };",
"  ov.querySelectorAll(\"[name=tp]\").forEach(r => r.onchange = () => { O.type = r.value; calc(); });",
"  $(\"#tar\").onchange = $(\"#dI\").oninput = $(\"#hrs\").oninput = calc;",
"  $(\"#ext\").onchange = e => { if (e.target.value && !O.extras.includes(e.target.value)) O.extras.push(e.target.value); e.target.value = \"\"; drawAddr(); };",
"  $(\"#base\").onclick = calc;",
"  ov.onkeydown = e => {",
"    const k = e.key;",
"    if (e.ctrlKey && k === \"F1\") { e.preventDefault(); $(\"#ph\").focus(); } if (e.ctrlKey && k === \"F2\") { e.preventDefault(); $(\"#ph2\").focus(); }",
"    if (e.altKey && k.toLowerCase() === \"t\") { e.preventDefault(); $(\"#cl\").focus(); } if (k === \"F4\") { e.preventDefault(); $(\"#ot\").click(); }",
"    if (k === \"F8\") { e.preventDefault(); $(\"#tar\").focus(); } if (k === \"F9\") { e.preventDefault(); $(\"#ext\").focus(); }",
"    if (e.altKey && k.toLowerCase() === \"n\") { e.preventDefault(); calc(); } if (e.altKey && k === \"1\") { e.preventDefault(); $(\"#iD\").focus(); } if (e.altKey && k === \"2\") { e.preventDefault(); $(\"#iO\").focus(); }",
"    if (e.ctrlKey && k === \"Enter\") $(\"#ok\").click(); if (k === \"Escape\") closeModal();",
"  };",
"  $(\"#ok\").onclick = async () => {",
"    Object.assign(O, { sub: $(\"#sub\").value, phone: $(\"#ph\").value.replace(/\\D/g, \"\"), phone2: $(\"#ph2\").value, client: $(\"#cl\").value, time: $(\"#otT\").value, date: $(\"#otD\").value, meet: $(\"#meet\").value.trim(), tariff: $(\"#tar\").value, idle: +$(\"#dI\").value || 0, hours: +$(\"#hrs\").value || 1, infoDriver: $(\"#iD\").value, infoOperator: $(\"#iO\").value, payType: $(\"#pay\").value });",
"    calc();",
"    if (!O.phone) return toast(\"Введите телефон\", true); if (!O.from) return toast(\"Выберите адрес подачи из списка\", true); if (!O.meet) return toast(\"Заполните «Информация о встрече»\", true);",
"    if (o) await api(\"/orders/\" + o.id, { method: \"PATCH\", body: O }); else await api(\"/orders\", { body: O });",
"    closeModal(); toast(o ? \"Заказ изменён\" : \"Заказ создан\"); if ([\"orders\", \"journal\", \"allorders\"].includes(S.tab)) loadOrders();",
"  };",
"  drawAddr(); setTimeout(() => (O.phone ? $(\"#fromI\") : $(\"#ph\")).focus(), 50);",
"}",
"",
"// ================= Перерывы =================",
"async function breaksPage(p) {",
"  const d = await api(\"/breaks\"); const mine = d.mine;",
"  const q = mine && d.queues.find(x => x.id === mine.qid);",
"  p.innerHTML = `<div class=\"toolbar\"><div class=\"sel\">Полный список <span>▾</span></div><button class=\"ib on\" id=\"ref\">${I.ref}</button></div>",
"  <div class=\"scroll\"><div class=\"box\" style=\"border-left:3px solid ${mine ? \"var(--blue)\" : \"#888\"};margin:0 0 14px\"><div style=\"font-size:13px\">Мой перерыв</div>",
"    <div class=\"mut\" style=\"font-size:11px;margin-top:4px\">${!mine ? \"Вы не стоите в очереди. Выберите перерыв ниже — если место свободно, перерыв начнётся сразу, иначе вы встанете в очередь.\" :",
"      mine.start ? `На перерыве «${esc(q?.name)}» с ${fmtT(mine.start)} · прошло <b id=\"brT\"></b> из ${q?.minutes} мин` : `Вы в очереди на «${esc(q?.name)}» — позиция ${q?.waitList.indexOf(S.me.id) + 1}`}</div>",
"    ${mine ? `<button class=\"btn blue sm\" id=\"endB\" style=\"margin-top:8px\">${mine.start ? \"Вернуться на линию\" : \"Выйти из очереди\"}</button>` : \"\"}</div>",
"    <div style=\"margin:0 0 8px\">Открытые очереди</div>",
"    <div class=\"box\" style=\"margin:0\"><div class=\"flex\"><span style=\"font-size:15px\">${d.queues.length}</span><span class=\"ml mut\" style=\"font-size:10px\">Мест ${d.queues.reduce((s, q) => s + q.slots, 0)} · свободно ${d.queues.reduce((s, q) => s + q.free, 0)} · ожидают ${d.queues.reduce((s, q) => s + q.waiting, 0)}</span></div>",
"    <div class=\"flex\" style=\"flex-wrap:wrap;margin-top:10px;align-items:stretch\">${d.queues.map(q => `<div class=\"box\" style=\"width:262px;margin:0\"><div style=\"font-size:14px\">${esc(q.name)}</div><div class=\"mut\" style=\"font-size:10px\">${q.minutes} мин.</div>",
"      <div class=\"grid g4\" style=\"margin:10px 0;gap:4px;text-align:center\">${[[q.slots, \"Мест\", \"\"], [q.free, \"Свободно\", \"var(--green)\"], [q.busy, \"Занято\", \"var(--blue2)\"], [q.waiting, \"Ожидают\", \"\"]].map(([v, l, c]) => `<div style=\"background:var(--field);border-radius:6px;padding:5px\"><b style=\"color:${c}\">${v}</b><div class=\"mut\" style=\"font-size:9px\">${l}</div></div>`).join(\"\")}</div>",
"      <button class=\"btn blue sm\" style=\"width:100%\" data-q=\"${q.id}\" ${mine || S.me.role !== \"trainee\" ? \"disabled\" : \"\"}>Уйти на перерыв</button></div>`).join(\"\")}</div></div></div>`;",
"  $(\"#ref\").onclick = () => page();",
"  p.querySelectorAll(\"[data-q]\").forEach(b => b.onclick = async () => { await api(\"/breaks/take\", { body: { qid: +b.dataset.q } }); if (S.tel) { S.tel = false; wsend({ t: \"tel\", on: false }); renderPhone(); toast(\"Телефония выключена на время перерыва\"); } page(); });",
"  $(\"#endB\") && ($(\"#endB\").onclick = async () => { await api(\"/breaks/end\", { body: {} }); page(); });",
"  if (mine?.start) { const t = () => { const e = $(\"#brT\"); if (!e) return clearInterval(S.brT); e.textContent = fmtDur((Date.now() - mine.start) / 1000); }; clearInterval(S.brT); t(); S.brT = setInterval(t, 1000); }",
"}",
"",
"// ================= Мой график =================",
"async function schedulePage(p = $(\"#page\"), uid) {",
"  const d = await api(\"/schedule\" + (uid ? \"?uid=\" + uid : \"\")); const u = d.user;",
"  const now = new Date(), Y = now.getFullYear(), M = now.getMonth(), days = new Date(Y, M + 1, 0).getDate();",
"  const [sh] = (u.shift || \"18:00-02:00\").split(\"-\"); const [shH, shM] = sh.split(\":\").map(Number);",
"  const byDay = {};",
"  for (const w of d.work) { const k = new Date(w.start).toDateString(); (byDay[k] ||= []).push(w); }",
"  let worked = 0, late = 0, absent = 0, planned = 0, totalSec = 0, pause = 0;",
"  for (const b of d.breaks) if (new Date(b.start).getMonth() === M) pause += ((b.end || Date.now()) - b.start) / 1000;",
"  const cells = [];",
"  const first = (new Date(Y, M, 1).getDay() + 6) % 7;",
"  for (let i = 0; i < first; i++) cells.push(`<div></div>`);",
"  for (let dd = 1; dd <= days; dd++) {",
"    const date = new Date(Y, M, dd), k = date.toDateString(), ws = byDay[k] || [], off = (u.daysOff || []).includes(date.getDay());",
"    const isToday = dd === now.getDate(), past = date < new Date(Y, M, now.getDate()), beforeReg = date < new Date(new Date(u.created).toDateString());",
"    let cls = \"f\", l1 = `план ${u.shift}`, l2 = \"Запланировано\";",
"    if (!off) planned++;",
"    if (ws.length) {",
"      const st = Math.min(...ws.map(w => w.start)), en = Math.max(...ws.map(w => w.end || Date.now())), sec = ws.reduce((s, w) => s + ((w.end || Date.now()) - w.start) / 1000, 0);",
"      totalSec += sec; worked++;",
"      const isLate = !off && new Date(st).getHours() * 60 + new Date(st).getMinutes() > shH * 60 + shM + 5 && new Date(st).getHours() >= 6;",
"      if (isLate) late++;",
"      cls = off ? \"p\" : isLate ? \"r\" : \"g\"; l1 = `${fmtT(st)}–${ws.some(w => !w.end) ? \"сейчас\" : fmtT(en)}`; l2 = new Date(sec * 1000).toISOString().slice(11, 19);",
"    } else if (off) { cls = \"p\"; l1 = \"\"; l2 = \"Выходной\"; }",
"    else if (past && !beforeReg) { cls = \"r\"; l2 = \"Отсутствие\"; absent++; }",
"    else if (beforeReg && past) { l2 = \"—\"; }",
"    cells.push(`<div class=\"day ${cls} ${isToday ? \"today\" : \"\"}\"><div class=\"flex\"><span class=\"n\">${dd}</span><span class=\"ml pill\" style=\"padding:0 4px;font-size:9px;border-color:#666\">${off ? \"В\" : \"Р\"}</span></div><div>${l1}</div><div class=\"s\">${l2}</div></div>`);",
"  }",
"  const h = Math.floor(totalSec / 3600), m = Math.floor(totalSec % 3600 / 60);",
"  p.innerHTML = `<div class=\"toolbar\"><div class=\"sel\">Полный список <span>▾</span></div><button class=\"ib on\" id=\"ref\">${I.ref}</button></div><div class=\"scroll\">",
"  <div class=\"box\" style=\"margin:0\"><div style=\"font-size:12px\">${uid ? \"График стажёра\" : \"Мой график\"} · ${now.toLocaleString(\"ru-RU\", { month: \"long\", year: \"numeric\" })}</div>",
"  <div class=\"flex\" style=\"margin:10px 0\"><div class=\"logo\" style=\"width:36px;height:36px;border-radius:50%;background:#1a2a48;color:var(--blue2);font-size:13px\">${esc((u.last[0] || \"\") + (u.first[0] || \"\"))}</div>",
"    <div><b style=\"font-size:15px\">${esc(u.fio)}</b> <span class=\"pill\" style=\"border-color:var(--blue);color:var(--blue2);font-size:9px\">${u.online ? \"В системе\" : \"Не в сети\"}</span><div class=\"mut\" style=\"font-size:11px\">Стажёр · Кол-центр · с ${new Date(u.created).toLocaleDateString(\"ru-RU\")}</div></div></div>",
"  <div class=\"flex\" style=\"flex-wrap:wrap;font-size:11px\"><span class=\"pill\" style=\"border-color:#555\">📱 ${fmtPhone(u.phone)}</span><span class=\"pill\" style=\"border-color:#555\">👤 ${esc(u.login)}</span><span class=\"pill\" style=\"border-color:#555\">🕓 Смена ${esc(u.shift)}</span><span class=\"pill\" style=\"border-color:#555\">📅 Выходные: ${(u.daysOff || []).map(x => [\"Вс\", \"Пн\", \"Вт\", \"Ср\", \"Чт\", \"Пт\", \"Сб\"][x]).join(\", \") || \"нет\"}</span></div>",
"  <div class=\"grid g3\" style=\"margin:12px 0\">",
"    <div class=\"card\"><div class=\"mut\">Рабочие дни</div><div style=\"font-size:18px;font-weight:700;margin:6px 0\">${worked} <span class=\"mut\" style=\"font-size:11px\">из ${planned}</span></div><div class=\"mut\" style=\"font-size:10px;margin-bottom:6px\">отработано по плану</div><div class=\"bar\"><i style=\"width:${planned ? worked / planned * 100 : 0}%\"></i></div></div>",
"    <div class=\"card\"><div class=\"mut\">Отработано за месяц</div><div style=\"font-size:18px;font-weight:700;margin:6px 0\">${h} ч ${m} мин</div><div class=\"flex mut\" style=\"font-size:10px\">В среднем за день<span class=\"ml\">${worked ? Math.floor(totalSec / worked / 3600) + \" ч \" + Math.floor(totalSec / worked % 3600 / 60) + \" мин\" : \"0\"}</span></div><div class=\"flex mut\" style=\"font-size:10px\">Паузы<span class=\"ml\">${Math.round(pause / 60)} мин</span></div></div>",
"    <div class=\"card\"><div class=\"mut\">Дисциплина</div><div class=\"grid g4\" style=\"gap:4px;margin-top:8px;text-align:center\">${[[late, \"Опозданий\", \"var(--red)\"], [absent, \"Отсутствий\", \"var(--red)\"], [0, \"Отпуск\", \"\"], [0, \"Больничный\", \"\"]].map(([v, l, c]) => `<div style=\"background:var(--panel);border-radius:6px;padding:6px\"><b style=\"color:${c}\">${v}</b><div class=\"mut\" style=\"font-size:9px\">${l}</div></div>`).join(\"\")}</div></div></div>",
"  <div class=\"cal\" style=\"padding:0;margin-bottom:6px\">${[\"Пн\", \"Вт\", \"Ср\", \"Чт\", \"Пт\", \"Сб\", \"Вс\"].map(x => `<div class=\"mut\" style=\"font-size:10px\">${x}</div>`).join(\"\")}</div>",
"  <div class=\"cal\" style=\"padding:0\">${cells.join(\"\")}</div>",
"  <div class=\"mut\" style=\"font-size:10px;margin-top:10px\"><span style=\"color:var(--green)\">●</span> Вовремя / работал <span style=\"color:var(--red)\">●</span> Опоздание / отсутствие <span style=\"color:var(--purple)\">●</span> Выходной · Р — рабочий, В — выходной</div></div>",
"  <div class=\"box\" style=\"margin:8px 0 0\"><b>Мои сессии</b><table style=\"margin-top:6px\"><tr><th>Вход</th><th>Выход</th><th>Длительность</th></tr>${d.work.slice(-15).reverse().map(w => `<tr><td>${fmtDT(w.start)}</td><td>${w.end ? fmtDT(w.end) : \"сейчас\"}</td><td>${fmtDur(((w.end || Date.now()) - w.start) / 1000)}</td></tr>`).join(\"\")}</table></div></div>`;",
"  $(\"#ref\") && ($(\"#ref\").onclick = () => schedulePage(p, uid));",
"}",
"",
"// ================= Чат =================",
"async function loadChat() { S.chat = await api(\"/chat\"); if (S.chatOpen) renderChat(); }",
"function onChat(m) { S.chat.push(m); if (!S.chatOpen && m.from !== S.me.id) { S.unread++; const b = $(\"#chatBtn\"); if (b) b.innerHTML = I.chat.replace(\"<svg\", '<svg width=\"14\"') + `<span class=\"badge\">${S.unread}</span>`; } else renderChat(); }",
"async function renderChat() {",
"  const el = $(\"#chat\"); if (!el) return;",
"  const me = S.me.id;",
"  let body = \"\";",
"  if (S.chatMode === \"all\") body = msgs(S.chat.filter(m => !m.to));",
"  else if (S.chatWith) body = `<div class=\"flex\" style=\"padding:6px 10px;border-bottom:1px solid var(--line)\"><span style=\"cursor:pointer\" id=\"back\">‹</span><b>${esc(S.chatWith.fio)}</b></div>` + msgs(S.chat.filter(m => m.to && (m.to === S.chatWith.id && m.from === me || m.from === S.chatWith.id && m.to === me)));",
"  else { const cs = await api(\"/contacts\"); body = `<div class=\"msgs\">${cs.map(c => `<div class=\"flex\" style=\"cursor:pointer;padding:6px;border-radius:6px;background:var(--panel2)\" data-c='${esc(JSON.stringify({ id: c.id, fio: c.fio }))}'><span class=\"dotS ${c.online ? \"on\" : \"\"}\"></span>${esc(c.fio)}<span class=\"ml mut\" style=\"font-size:10px\">${{ admin: \"админ\", moderator: \"модератор\", trainee: c.login }[c.role]}</span></div>`).join(\"\")}</div>`; }",
"  el.innerHTML = `<div class=\"sidehead\"><div><div class=\"mut\" style=\"font-size:10px\">Операторы</div><b style=\"font-size:14px\">Общий чат операторов</b></div><span class=\"sq ml\" id=\"chR\">↻</span><span class=\"sq\" id=\"chX\">✕</span></div>",
"    <div class=\"seg\"><div class=\"${S.chatMode === \"all\" ? \"on\" : \"\"}\" data-m=\"all\">Общий</div><div class=\"${S.chatMode === \"pm\" ? \"on\" : \"\"}\" data-m=\"pm\">Личные</div></div>${body}",
"    ${S.chatMode === \"all\" || S.chatWith ? `<div class=\"flex\" style=\"padding:8px;border-top:1px solid var(--line)\"><textarea id=\"chI\" placeholder=\"Сообщение\" style=\"min-height:34px;height:34px\"></textarea><button class=\"btn blue\" id=\"chS\" style=\"padding:8px 10px\">➤</button></div>` : \"\"}`;",
"  el.querySelectorAll(\"[data-m]\").forEach(b => b.onclick = () => { S.chatMode = b.dataset.m; S.chatWith = null; renderChat(); });",
"  el.querySelectorAll(\"[data-c]\").forEach(b => b.onclick = () => { S.chatWith = JSON.parse(b.dataset.c); renderChat(); });",
"  $(\"#back\") && ($(\"#back\").onclick = () => { S.chatWith = null; renderChat(); });",
"  $(\"#chR\").onclick = loadChat; $(\"#chX\").onclick = () => { S.chatOpen = false; render(); };",
"  const sendM = async () => { const t = $(\"#chI\").value.trim(); if (!t) return; $(\"#chI\").value = \"\"; await api(\"/chat\", { body: { text: t, to: S.chatMode === \"pm\" ? S.chatWith.id : null } }); };",
"  $(\"#chS\") && ($(\"#chS\").onclick = sendM); $(\"#chI\") && ($(\"#chI\").onkeydown = e => { if (e.key === \"Enter\" && !e.shiftKey) { e.preventDefault(); sendM(); } });",
"  const ms = el.querySelector(\".msgs\"); if (ms) ms.scrollTop = 1e9;",
"}",
"function msgs(list) { return `<div class=\"msgs\">${list.map(m => `<div class=\"msg ${m.role !== \"trainee\" ? \"old\" : \"\"} ${m.from === S.me.id ? \"me\" : \"\"}\"><div class=\"h\">${esc(m.name)}${m.role !== \"trainee\" ? ` <span class=\"tagS\">Старший</span>` : \"\"}<span class=\"t\">${fmtT(m.at)}</span></div>${esc(m.text).replace(/\\n/g, \"<br>\")}</div>`).join(\"\") || `<div class=\"empty\">Сообщений пока нет</div>`}</div>`; }",
"",
"// ================= Модератор / Админ: звонки =================",
"async function callsPage(p) {",
"  const [liveC, calls] = await Promise.all([api(\"/calls/live\"), api(\"/calls\")]);",
"  const c = S.call, lc = S.lastCall;",
"  const mine = calls.filter(x => x.status === \"answered\").slice(0, 30);",
"  p.innerHTML = `<div class=\"scroll\" style=\"padding:12px\"><div class=\"grid g2\">",
"   <div class=\"box\" style=\"margin:0\"><b>Тренировочный звонок</b>",
"     <p class=\"mut\" style=\"font-size:12px\">Наберите <b>777</b> на панели справа и нажмите зелёную трубку. Звонок попадёт случайному стажёру, у которого включена «Телефония». Говорите как клиент. Разговор записывается автоматически.</p>",
"     ${c?.phase === \"talk\" ? `<div class=\"callbox\"><div class=\"flex\"><div class=\"wave\"><i></i><i></i><i></i></div>Разговор с <b>${esc(c.op?.fio)}</b> (${esc(c.op?.login)})</div>",
"        <div style=\"margin-top:8px\"><b>Заказы, созданные стажёром в этом звонке:</b>${(c.orders || []).map(orderMini).join(\"\") || `<div class=\"mut\">пока нет — ждите, пока стажёр оформит заказ</div>`}</div></div>` : \"\"}",
"     ${!c && lc ? `<div class=\"box\" style=\"margin:10px 0 0;border-color:var(--orange)\"><b>Оцените последний звонок</b> <span class=\"mut\">${esc(lc.opName || \"\")} · ${fmtDur(lc.duration)}</span>",
"        ${(lc.orders || []).map(orderMini).join(\"\") || `<div class=\"mut\" style=\"margin-top:4px\">Стажёр не создал заказ</div>`}",
"        <div class=\"stars\" id=\"stars\" style=\"margin:8px 0\">${[1, 2, 3, 4, 5].map(i => `<span data-s=\"${i}\">★</span>`).join(\"\")}</div>",
"        <textarea id=\"cmt\" placeholder=\"Комментарий: что было хорошо / ошибки\"></textarea>",
"        <div class=\"flex\" style=\"margin-top:8px\"><button class=\"btn blue sm\" id=\"rate\">Сохранить оценку</button><button class=\"btn sm red\" id=\"viol\">+ Нарушение</button><button class=\"btn sm\" id=\"skip\">Пропустить</button></div></div>` : \"\"}",
"   </div>",
"   <div class=\"box\" style=\"margin:0\"><b>Активные звонки (${liveC.length})</b>",
"     ${liveC.map(x => `<div class=\"flex\" style=\"margin-top:8px;padding:6px;background:var(--panel2);border-radius:8px\"><span class=\"dotS call\"></span>${esc(x.opName)} <span class=\"mut\">← ${esc(x.modName)}</span><span class=\"ml mut\">${x.status === \"answered\" ? fmtDur((Date.now() - x.answered) / 1000) : \"звонит\"}</span>",
"       ${x.status === \"answered\" && !c ? `<button class=\"btn sm ${S.listening === x.id ? \"red\" : \"\"}\" data-l=\"${x.id}\">${S.listening === x.id ? \"Стоп\" : \"🎧 Слушать\"}</button>` : \"\"}</div>`).join(\"\") || `<div class=\"mut\" style=\"margin-top:8px\">Сейчас никто не разговаривает</div>`}",
"     <div style=\"margin-top:14px\"><b>Стажёры на линии</b><div id=\"onl\" class=\"mut\">...</div></div></div></div>",
"   <div class=\"box\" style=\"margin:12px 0 0\"><b>Последние звонки</b>${callsTable(mine)}</div></div>`;",
"  api(\"/trainees\").then(ts => { const e = $(\"#onl\"); if (e) e.innerHTML = ts.filter(t => t.online).map(t => `<div class=\"flex\" style=\"margin-top:4px;color:var(--txt)\"><span class=\"dotS ${t.inCall ? \"call\" : t.onBreak ? \"br\" : t.telephony ? \"on\" : \"\"}\"></span>${esc(t.fio)}<span class=\"ml mut\" style=\"font-size:11px\">${t.inCall ? \"в звонке\" : t.onBreak ? \"перерыв\" : t.telephony ? \"готов\" : \"телефония выкл.\"}</span></div>`).join(\"\") || \"Никого нет в сети\"; });",
"  p.querySelectorAll(\"[data-l]\").forEach(b => b.onclick = async () => {",
"    const id = +b.dataset.l;",
"    if (S.listening === id) { wsend({ t: \"listen\", callId: id, on: false }); S.listening = null; Audio_.stop(); }",
"    else { if (S.listening) wsend({ t: \"listen\", callId: S.listening, on: false }); await Audio_.start(true); S.listening = id; wsend({ t: \"listen\", callId: id, on: true }); }",
"    page();",
"  });",
"  bindCallsTable(p);",
"  if (lc && !c) {",
"    let r = 0; const st = $(\"#stars\");",
"    st.querySelectorAll(\"span\").forEach(s => s.onclick = () => { r = +s.dataset.s; st.querySelectorAll(\"span\").forEach(x => x.classList.toggle(\"on\", +x.dataset.s <= r)); });",
"    $(\"#rate\").onclick = async () => { if (!r) return toast(\"Поставьте оценку 1–5\", true); await api(\"/calls/\" + lc.id, { method: \"PATCH\", body: { rating: r, comment: $(\"#cmt\").value } }); S.lastCall = null; toast(\"Оценка сохранена\"); page(); };",
"    $(\"#skip\").onclick = () => { S.lastCall = null; page(); };",
"    $(\"#viol\").onclick = () => violationModal(lc.opId);",
"  }",
"}",
"const orderMini = o => `<div style=\"background:var(--panel2);border-radius:8px;padding:6px 8px;margin-top:6px;font-size:12px\">№${o.num} · ${esc(o.from?.city)}, ${esc(o.from?.name)}${o.from?.house ? \", \" + esc(o.from.house) : \"\"} → ${(o.route || []).map(r => esc(r.name + (r.house ? \", \" + r.house : \"\"))).join(\" → \") || \"—\"}<br><span class=\"mut\">${esc(o.meet)} · ${esc(o.tariff)} · ${o.price} смн · тел ${fmtPhone(o.phone)}</span></div>`;",
"function callsTable(list, withOp = true) {",
"  return `<table style=\"margin-top:6px\"><tr><th>#</th><th>Время</th>${withOp ? \"<th>Стажёр</th>\" : \"\"}<th>Модератор</th><th>Номер клиента</th><th>Статус</th><th>Длит.</th><th>Оценка</th><th>Комментарий</th><th>Запись</th></tr>",
"  ${list.map(c => `<tr><td>${c.id}</td><td>${fmtDT(c.ring)}</td>${withOp ? `<td>${esc(c.opName)}</td>` : \"\"}<td>${esc(c.modName)}</td><td>${fmtPhone(c.from)}</td><td>${{ answered: \"✅ Принят\", missed: \"⚠ Пропущен\", declined: \"⛔ Отклонён\", nooperator: \"Нет операторов\", cancelled: \"Отменён\" }[c.status] || c.status}</td><td>${c.duration ? fmtDur(c.duration) : \"—\"}</td>",
"  <td>${c.status === \"answered\" ? `<span class=\"stars\" data-rate=\"${c.id}\">${[1, 2, 3, 4, 5].map(i => `<span data-s=\"${i}\" class=\"${c.rating >= i ? \"on\" : \"\"}\" style=\"font-size:14px\">★</span>`).join(\"\")}</span>` : \"\"}</td><td style=\"white-space:normal;max-width:220px\">${esc(c.comment)}</td>",
"  <td>${c.rec ? `<div class=\"flex\"><button class=\"btn sm\" data-play=\"${c.id}\">▶</button><a class=\"btn sm\" href=\"/rec/${c.id}.wav?dl=1&token=${S.token}\" title=\"Скачать\">${I.dl.replace(\"<svg\", '<svg width=\"12\"')}</a>${S.me.role === \"admin\" ? `<button class=\"btn sm\" data-delrec=\"${c.id}\" title=\"Удалить запись\">✕</button>` : \"\"}</div>` : \"\"}</td></tr>`).join(\"\") || `<tr><td colspan=\"10\" class=\"empty\">Звонков пока нет</td></tr>`}</table>`;",
"}",
"function bindCallsTable(root, after) {",
"  root.querySelectorAll(\"[data-play]\").forEach(b => b.onclick = () => { const tr = b.closest(\"tr\"); let a = tr.nextElementSibling; if (a?.classList.contains(\"au\")) return a.remove(); a = document.createElement(\"tr\"); a.className = \"au\"; a.innerHTML = `<td colspan=\"10\"><audio controls autoplay style=\"width:100%\" src=\"/rec/${b.dataset.play}.wav?token=${S.token}\"></audio></td>`; tr.after(a); });",
"  root.querySelectorAll(\"[data-rate] span\").forEach(s => s.onclick = async () => { const id = s.parentElement.dataset.rate; await api(\"/calls/\" + id, { method: \"PATCH\", body: { rating: +s.dataset.s } }); s.parentElement.querySelectorAll(\"span\").forEach(x => x.classList.toggle(\"on\", +x.dataset.s <= +s.dataset.s)); toast(\"Оценка сохранена\"); });",
"  root.querySelectorAll(\"[data-delrec]\").forEach(b => b.onclick = async () => { if (!confirm(\"Удалить запись разговора?\")) return; await api(\"/calls/\" + b.dataset.delrec, { method: \"DELETE\" }); after ? after() : page(); });",
"}",
"async function recordsPage(p) {",
"  const calls = await api(\"/calls\");",
"  p.innerHTML = `<div class=\"toolbar\"><input id=\"rq\" placeholder=\"Поиск по стажёру, номеру, комментарию\" style=\"max-width:320px\"><select id=\"rs\" style=\"max-width:180px\"><option value=\"\">Все звонки</option><option value=\"rec\">Только с записью</option><option value=\"unrated\">Без оценки</option><option value=\"missed\">Пропущенные</option></select><span class=\"pill ml\">${calls.length}</span></div><div class=\"scroll\" id=\"rl\"></div>`;",
"  const draw = () => {",
"    const q = $(\"#rq\").value.toLowerCase(), f = $(\"#rs\").value;",
"    const l = calls.filter(c => (!q || [c.opName, c.from, c.comment, c.modName].join(\" \").toLowerCase().includes(q)) && (!f || (f === \"rec\" ? c.rec : f === \"unrated\" ? c.status === \"answered\" && !c.rating : c.status === \"missed\")));",
"    $(\"#rl\").innerHTML = callsTable(l); bindCallsTable($(\"#rl\"));",
"  };",
"  $(\"#rq\").oninput = $(\"#rs\").onchange = draw; draw();",
"}",
"",
"// ================= Стажёры =================",
"async function traineesPage(p) {",
"  const ts = await api(\"/trainees\"); const A = S.me.role === \"admin\";",
"  p.innerHTML = `<div class=\"toolbar\"><input id=\"tq\" placeholder=\"Поиск: ФИО, телефон, логин\" style=\"max-width:300px\">",
"    <select id=\"tf\" style=\"max-width:190px\"><option value=\"\">Все стажёры</option><option value=\"online\">В сети</option><option value=\"ready\">Готовы (≥${S.settings.ready}%)</option><option value=\"talk\">Нужна беседа</option><option value=\"retrain\">Переобучение</option><option value=\"grad\">Выпущенные</option><option value=\"blocked\">Заблокированные</option></select>",
"    ${A ? `<a class=\"btn sm ml\" href=\"/api/export?token=${S.token}\">⬇ Экспорт в Excel (CSV)</a>` : \"\"}<span class=\"pill ${A ? \"\" : \"ml\"}\">${ts.length}</span></div>",
"    <div class=\"scroll\"><table><thead><tr><th>Статус</th><th>ФИО</th><th>Телефон</th><th>Логин</th>${A ? \"<th>Пароль</th>\" : \"\"}<th>Звонков сегодня</th><th>За месяц</th><th>Ср. разговор</th><th>Нарушения</th><th>Готовность (нед.)</th><th>Итог</th><th>Регистрация</th></tr></thead><tbody id=\"tb\"></tbody></table></div>`;",
"  const draw = () => {",
"    const q = $(\"#tq\").value.toLowerCase(), f = $(\"#tf\").value;",
"    const l = ts.filter(t => (!q || [t.fio, t.phone, t.login].join(\" \").toLowerCase().includes(q)) && (!f || (f === \"online\" ? t.online : f === \"grad\" ? t.graduated : f === \"blocked\" ? t.blocked : verd(t.stats) === f)));",
"    $(\"#tb\").innerHTML = l.map(t => `<tr class=\"click\" data-id=\"${t.id}\"><td><span class=\"dotS ${t.inCall ? \"call\" : t.onBreak ? \"br\" : t.online ? \"on\" : \"\"}\"></span>${t.inCall ? \"звонок\" : t.onBreak ? \"перерыв\" : t.online ? (t.telephony ? \"на линии\" : \"в сети\") : \"офлайн\"}</td>",
"      <td>${esc(t.fio)} ${t.graduated ? \"🎓\" : \"\"}${t.blocked ? \" 🚫\" : \"\"}</td><td>${fmtPhone(t.phone)}</td><td><a style=\"color:var(--blue2);cursor:pointer;text-decoration:underline\">${esc(t.login)}</a></td>${A ? `<td>${esc(t.password)}</td>` : \"\"}",
"      <td>${t.stats.today}</td><td>${t.stats.month}</td><td>${fmtDur(t.stats.monthAvgTalk)}</td><td>${t.stats.violationsTotal}</td>",
"      <td><div class=\"flex\"><div class=\"bar\" style=\"width:70px\"><i style=\"width:${t.stats.score}%;background:${t.stats.score >= S.settings.ready ? \"var(--green)\" : t.stats.score > S.settings.talk ? \"var(--orange)\" : \"var(--red)\"}\"></i></div>${t.stats.score}%</div></td>",
"      <td><span class=\"ver ${verd(t.stats)}\">${VERD[verd(t.stats)]}</span></td><td>${new Date(t.created).toLocaleDateString(\"ru-RU\")}</td></tr>`).join(\"\") || `<tr><td colspan=\"12\" class=\"empty\">Стажёров нет. Они появятся после регистрации.</td></tr>`;",
"    $(\"#tb\").querySelectorAll(\"tr[data-id]\").forEach(tr => tr.onclick = () => traineeModal(+tr.dataset.id));",
"  };",
"  $(\"#tq\").oninput = $(\"#tf\").onchange = draw; draw();",
"}",
"async function traineeModal(id) {",
"  const d = await api(\"/trainees/\" + id), u = d.user, st = d.stats, A = S.me.role === \"admin\";",
"  const v = verd(st);",
"  const verdText = { ready: \"Стажёр готов к работе. Можно выдавать рабочий логин и пароль.\", talk: \"Нужно поговорить со стажёром — провести беседу / контрольный обзвон.\", retrain: \"Стажёр направляется на переобучение.\", nodata: \"За последнюю неделю звонков не было — оценка невозможна.\" }[v];",
"  const part = (l, val, w) => `<div class=\"flex\" style=\"font-size:11px;margin-top:5px\"><span style=\"width:170px\">${l} <span class=\"mut\">(${w}%)</span></span><div class=\"bar\" style=\"flex:1\"><i style=\"width:${val}%\"></i></div><b style=\"width:38px;text-align:right\">${val}%</b></div>`;",
"  modal(`${esc(u.fio)} <span class=\"mut\" style=\"margin-left:8px;font-weight:400\">${esc(u.login)}</span>`, `",
"   <div class=\"grid\" style=\"grid-template-columns:240px 1fr;gap:14px\">",
"    <div class=\"card\" style=\"text-align:center\"><div class=\"mut\">Итог за неделю</div><div style=\"font-size:46px;font-weight:800;color:${v === \"ready\" ? \"#3ddc97\" : v === \"talk\" ? \"var(--orange)\" : \"#ff6b80\"}\">${st.score}%</div><span class=\"ver ${v}\">${VERD[v]}</span><div style=\"font-size:11px;margin-top:10px\">${verdText}</div></div>",
"    <div class=\"card\"><b>Из чего складывается оценка</b>${part(\"Принятые звонки\", st.parts.answerRate, 20)}${part(\"Оценка модератора\", st.parts.rating, 35)}${part(\"Звонок → заказ\", st.parts.orderRate, 20)}${part(\"Объём (цель \" + S.settings.weeklyTarget + \"/нед.)\", st.parts.volume, 15)}${part(\"Длительность разговора\", st.parts.talk, 10)}",
"      <div class=\"mut\" style=\"font-size:11px;margin-top:6px\">Каждое нарушение за неделю: −5%. Нарушений за неделю: <b style=\"color:var(--red)\">${st.week.violations}</b></div></div></div>",
"   <div class=\"cards\" style=\"padding:12px 0\">${[[st.today, \"Звонков сегодня\"], [st.avgPerDay, \"В среднем в день\"], [st.month, \"Звонков за месяц\"], [fmtDur(st.monthAvgTalk), \"Средний разговор\"], [st.week.avgRating ?? \"—\", \"Средняя оценка (нед.)\"], [st.week.missed + st.week.declined, \"Пропущено/отклонено (нед.)\"], [st.orders, \"Создано заказов\"], [st.violationsTotal, \"Нарушений всего\"]].map(([a, b]) => `<div class=\"card\"><div class=\"v\">${a}</div><div class=\"l\">${b}</div></div>`).join(\"\")}</div>",
"   <div class=\"box\" style=\"margin:0 0 10px\"><b>Данные стажёра</b><div class=\"grid g3\" style=\"margin-top:8px\">",
"     <div><label>Логин</label><input id=\"eL\" value=\"${esc(u.login)}\" ${A ? \"\" : \"disabled\"}></div>${A ? `<div><label>Пароль</label><input id=\"eP\" value=\"${esc(u.password)}\"></div>` : \"\"}<div><label>Телефон</label><input id=\"ePh\" value=\"${esc(u.phone)}\" ${A ? \"\" : \"disabled\"}></div>",
"     <div><label>Смена</label><input id=\"eS\" value=\"${esc(u.shift)}\" ${A ? \"\" : \"disabled\"}></div><div><label>Выходные (0=Вс … 6=Сб)</label><input id=\"eO\" value=\"${(u.daysOff || []).join(\",\")}\" ${A ? \"\" : \"disabled\"}></div></div>",
"     ${A ? `<div class=\"flex\" style=\"margin-top:10px\"><button class=\"btn blue sm\" id=\"save\">Сохранить</button><button class=\"btn sm\" id=\"blk\">${u.blocked ? \"Разблокировать\" : \"Заблокировать\"}</button><button class=\"btn sm red\" id=\"delU\">Удалить</button></div>` : \"\"}</div>",
"   ${A ? `<div class=\"box\" style=\"margin:0 0 10px;border-color:${u.graduated ? \"var(--green)\" : \"#888\"}\"><b>🎓 Выдать доступ к настоящей системе</b><div class=\"grid g3\" style=\"margin-top:8px;align-items:end\"><div><label>Рабочий логин</label><input id=\"rL\" value=\"${esc(u.realLogin)}\" placeholder=\"${esc(u.login)}\"></div><div><label>Рабочий пароль</label><input id=\"rP\" value=\"${esc(u.realPassword)}\"></div>",
"     <button class=\"btn ${u.graduated ? \"\" : \"green\"}\" id=\"grad\">${u.graduated ? \"Отозвать доступ\" : \"Выдать доступ\"}</button></div>${u.graduated ? `<div style=\"color:#3ddc97;margin-top:6px\">Доступ выдан — стажёр видит его на главной странице.</div>` : st.score < S.settings.ready ? `<div class=\"mut\" style=\"margin-top:6px\">⚠ Готовность ниже ${S.settings.ready}% — выдавайте на своё усмотрение.</div>` : \"\"}</div>` : \"\"}",
"   <div class=\"box\" style=\"margin:0 0 10px\"><div class=\"flex\"><b>Нарушения</b><button class=\"btn sm red ml\" id=\"addV\">+ Нарушение</button></div>",
"     <table style=\"margin-top:6px\">${d.violations.map(x => `<tr><td>${fmtDT(x.at)}</td><td><b>${esc(x.type)}</b></td><td style=\"white-space:normal\">${esc(x.note)}</td><td class=\"mut\">${esc(x.byName)}</td><td><button class=\"btn sm\" data-dv=\"${x.id}\">✕</button></td></tr>`).join(\"\") || `<tr><td class=\"mut\">Нарушений нет</td></tr>`}</table></div>",
"   <div class=\"box\" style=\"margin:0 0 10px\"><div class=\"flex\"><b>Звонки и записи разговоров</b><button class=\"btn sm ml\" id=\"sch\">📅 График</button></div><div id=\"tc\">${callsTable(d.calls, false)}</div></div>`, \"\", 980);",
"  bindCallsTable($(\"#tc\"), () => traineeModal(id));",
"  $(\"#addV\").onclick = () => violationModal(id, () => traineeModal(id));",
"  document.querySelectorAll(\"[data-dv]\").forEach(b => b.onclick = async () => { await api(\"/violations/\" + b.dataset.dv, { method: \"DELETE\" }); traineeModal(id); });",
"  $(\"#sch\").onclick = () => { const o = modal(\"График: \" + esc(u.fio), `<div id=\"schB\" style=\"height:70vh;display:flex;flex-direction:column\"></div>`, \"\", 980); schedulePage($(\"#schB\"), id); };",
"  if (A) {",
"    $(\"#save\").onclick = async () => { await api(\"/trainees/\" + id, { method: \"PATCH\", body: { login: $(\"#eL\").value, password: $(\"#eP\").value, phone: $(\"#ePh\").value, shift: $(\"#eS\").value, daysOff: $(\"#eO\").value.split(\",\").map(x => x.trim()).filter(x => x !== \"\").map(Number) } }); toast(\"Сохранено\"); traineeModal(id); if (S.tab === \"trainees\") page(); };",
"    $(\"#blk\").onclick = async () => { await api(\"/trainees/\" + id, { method: \"PATCH\", body: { blocked: !u.blocked } }); traineeModal(id); page(); };",
"    $(\"#delU\").onclick = async () => { if (!confirm(\"Удалить стажёра \" + u.fio + \"?\")) return; await api(\"/trainees/\" + id, { method: \"DELETE\" }); closeModal(); page(); };",
"    $(\"#grad\").onclick = async () => {",
"      if (!u.graduated && (!$(\"#rL\").value || !$(\"#rP\").value)) return toast(\"Введите рабочий логин и пароль\", true);",
"      await api(\"/trainees/\" + id, { method: \"PATCH\", body: { realLogin: $(\"#rL\").value, realPassword: $(\"#rP\").value, graduated: !u.graduated } }); toast(u.graduated ? \"Доступ отозван\" : \"Доступ выдан\"); traineeModal(id); page();",
"    };",
"  }",
"}",
"const VTYPES = [\"Пропуск звонка\", \"Грубость с клиентом\", \"Неверный адрес\", \"Неверный тариф/цена\", \"Долгое оформление\", \"Опоздание\", \"Превышение перерыва\", \"Нарушение скрипта\", \"Другое\"];",
"async function violationModal(uid, after) {",
"  const ts = uid ? null : await api(\"/trainees\");",
"  const o = document.createElement(\"div\"); o.className = \"ov\"; o.style.zIndex = 60;",
"  o.innerHTML = `<div class=\"modal\" style=\"width:400px\"><div class=\"mh\">Нарушение</div><div class=\"mb grid\">${ts ? `<div><label>Стажёр</label><select id=\"vU\">${ts.map(t => `<option value=\"${t.id}\">${esc(t.fio)} (${esc(t.login)})</option>`).join(\"\")}</select></div>` : \"\"}",
"    <div><label>Тип</label><select id=\"vT\">${VTYPES.map(t => `<option>${t}</option>`).join(\"\")}</select></div><div><label>Комментарий</label><textarea id=\"vN\"></textarea></div></div>",
"    <div class=\"mf\"><button class=\"btn\" id=\"vC\">Отмена</button><button class=\"btn red\" id=\"vS\">Выставить</button></div></div>`;",
"  document.body.append(o);",
"  o.querySelector(\"#vC\").onclick = () => o.remove();",
"  o.querySelector(\"#vS\").onclick = async () => { await api(\"/violations\", { body: { uid: uid || +o.querySelector(\"#vU\").value, type: o.querySelector(\"#vT\").value, note: o.querySelector(\"#vN\").value } }); o.remove(); toast(\"Нарушение выставлено\"); after ? after() : page(); };",
"}",
"async function violationsPage(p) {",
"  const vs = await api(\"/violations\");",
"  p.innerHTML = `<div class=\"toolbar\"><button class=\"btn red sm\" id=\"nv\">+ Выставить нарушение</button><span class=\"pill ml\">${vs.length}</span></div>",
"  <div class=\"scroll\"><table><tr><th>Дата</th><th>Стажёр</th><th>Тип</th><th>Комментарий</th><th>Кто выставил</th><th></th></tr>${vs.map(v => `<tr><td>${fmtDT(v.at)}</td><td>${esc(v.name)}</td><td><b>${esc(v.type)}</b></td><td style=\"white-space:normal\">${esc(v.note)}</td><td>${esc(v.byName)}</td><td><button class=\"btn sm\" data-d=\"${v.id}\">✕</button></td></tr>`).join(\"\") || `<tr><td colspan=\"6\" class=\"empty\">Нарушений нет</td></tr>`}</table></div>`;",
"  $(\"#nv\").onclick = () => violationModal();",
"  p.querySelectorAll(\"[data-d]\").forEach(b => b.onclick = async () => { await api(\"/violations/\" + b.dataset.d, { method: \"DELETE\" }); page(); });",
"}",
"",
"// ================= Админ =================",
"async function dashPage(p) {",
"  const d = await api(\"/dashboard\");",
"  p.innerHTML = `<div class=\"scroll\" style=\"padding:6px\"><div class=\"cards\">${[[d.trainees, \"Всего стажёров\"], [d.online, \"Сейчас в сети\"], [d.ready, \"Готовы принять звонок\"], [d.inCall, \"Идут звонки\"], [d.callsToday, \"Принято звонков сегодня\"], [d.missedToday, \"Пропущено сегодня\"], [d.ordersToday, \"Заказов сегодня\"], [d.graduated, \"Выпущено в систему\"]].map(([a, b]) => `<div class=\"card\"><div class=\"v\">${a}</div><div class=\"l\">${b}</div></div>`).join(\"\")}</div>",
"  <div class=\"grid g2\" style=\"padding:0 10px\"><div class=\"box\" style=\"margin:0\"><b>Итоги стажёров за неделю</b>",
"    ${[[\"ready\", `Готовы (≥${S.settings.ready}%)`, \"var(--green)\"], [\"talk\", `Нужна беседа (${S.settings.talk + 1}–${S.settings.ready - 1}%)`, \"var(--orange)\"], [\"retrain\", `Переобучение (≤${S.settings.talk}%)`, \"var(--red)\"], [\"nodata\", \"Нет звонков за неделю\", \"#777\"]].map(([k, l, c]) => `<div class=\"flex\" style=\"margin-top:8px\"><span style=\"width:240px\">${l}</span><div class=\"bar\" style=\"flex:1\"><i style=\"width:${d.trainees ? d.verdicts[k] / d.trainees * 100 : 0}%;background:${c}\"></i></div><b style=\"width:30px;text-align:right\">${d.verdicts[k]}</b></div>`).join(\"\")}</div>",
"   <div class=\"box\" style=\"margin:0\"><b>🏆 Лучшие стажёры</b>${d.top.map((t, i) => `<div class=\"flex\" style=\"margin-top:7px;cursor:pointer\" data-t=\"${t.id}\">${i + 1}. ${esc(t.fio)} <span class=\"mut\">${esc(t.login)}</span><b class=\"ml\">${t.score}%</b></div>`).join(\"\") || `<div class=\"mut\">Пока нет данных</div>`}</div></div>",
"  <div class=\"box\" style=\"margin:10px\"><b>📢 Объявление всем</b><div class=\"flex\" style=\"margin-top:8px\"><input id=\"an\" placeholder=\"Текст объявления — придёт всем онлайн и появится на главной\"><button class=\"btn blue\" id=\"anS\">Отправить</button></div></div>",
"  <div class=\"box\" style=\"margin:10px\"><b>Журнал действий</b><div id=\"aud\" style=\"max-height:220px;overflow:auto;font-size:12px\"></div></div></div>`;",
"  p.querySelectorAll(\"[data-t]\").forEach(e => e.onclick = () => traineeModal(+e.dataset.t));",
"  $(\"#anS\").onclick = async () => { if (!$(\"#an\").value.trim()) return; await api(\"/announce\", { body: { text: $(\"#an\").value } }); $(\"#an\").value = \"\"; };",
"  api(\"/audit\").then(a => { const e = $(\"#aud\"); if (e) e.innerHTML = a.map(x => `<div><span class=\"mut\">${fmtDT(x.at)}</span> ${esc(x.name)} — ${esc(x.action)}</div>`).join(\"\"); });",
"}",
"async function staffPage(p) {",
"  const st = await api(\"/staff\");",
"  p.innerHTML = `<div class=\"toolbar\"><button class=\"btn blue sm\" id=\"ns\">+ Добавить модератора</button></div><div class=\"scroll\"><table><tr><th>Роль</th><th>ФИО</th><th>Телефон</th><th>Логин</th><th>Пароль</th><th>Статус</th><th></th></tr>",
"  ${st.map(u => `<tr><td>${u.role === \"admin\" ? \"Главный админ\" : \"Модератор\"}</td><td>${esc(u.fio)}</td><td>${esc(u.phone)}</td><td>${esc(u.login)}</td><td>${esc(u.password)}</td><td><span class=\"dotS ${u.online ? \"on\" : \"\"}\"></span>${u.blocked ? \"заблокирован\" : u.online ? \"в сети\" : \"офлайн\"}</td>",
"   <td><button class=\"btn sm\" data-e=\"${u.id}\">Изменить</button></td></tr>`).join(\"\")}</table></div>`;",
"  $(\"#ns\").onclick = () => staffModal();",
"  p.querySelectorAll(\"[data-e]\").forEach(b => b.onclick = () => staffModal(st.find(u => u.id === +b.dataset.e)));",
"}",
"function staffModal(u) {",
"  modal(u ? \"Изменить\" : \"Новый модератор\", `<div class=\"grid g3\"><div><label>Фамилия</label><input id=\"sL\" value=\"${esc(u?.last || \"\")}\"></div><div><label>Имя</label><input id=\"sF\" value=\"${esc(u?.first || \"\")}\"></div><div><label>Отчество</label><input id=\"sM\" value=\"${esc(u?.middle || \"\")}\"></div>",
"   <div><label>Телефон</label><input id=\"sP\" value=\"${esc(u?.phone || \"\")}\"></div><div><label>Логин ${u ? \"\" : \"(пусто = авто)\"}</label><input id=\"sLg\" value=\"${esc(u?.login || \"\")}\"></div><div><label>Пароль</label><input id=\"sPw\" value=\"${esc(u?.password || \"\")}\"></div>",
"   ${u ? \"\" : `<div><label>Роль</label><select id=\"sR\"><option value=\"moderator\">Модератор</option><option value=\"admin\">Главный админ</option></select></div>`}</div>`,",
"    `${u && u.role !== \"admin\" ? `<button class=\"btn red\" id=\"sD\" style=\"margin-right:auto\">Удалить</button><button class=\"btn\" id=\"sB\">${u.blocked ? \"Разблокировать\" : \"Заблокировать\"}</button>` : \"\"}<button class=\"btn\" onclick=\"closeModal()\">Отмена</button><button class=\"btn blue\" id=\"sS\">Сохранить</button>`, 600);",
"  $(\"#sS\").onclick = async () => {",
"    const b = { last: $(\"#sL\").value, first: $(\"#sF\").value, middle: $(\"#sM\").value, phone: $(\"#sP\").value, login: $(\"#sLg\").value, password: $(\"#sPw\").value };",
"    if (u) await api(\"/trainees/\" + u.id, { method: \"PATCH\", body: b }); else await api(\"/staff\", { body: { ...b, role: $(\"#sR\").value } });",
"    closeModal(); page();",
"  };",
"  $(\"#sD\") && ($(\"#sD\").onclick = async () => { if (!confirm(\"Удалить?\")) return; await api(\"/trainees/\" + u.id, { method: \"DELETE\" }); closeModal(); page(); });",
"  $(\"#sB\") && ($(\"#sB\").onclick = async () => { await api(\"/trainees/\" + u.id, { method: \"PATCH\", body: { blocked: !u.blocked } }); closeModal(); page(); });",
"}",
"async function queuesPage(p) {",
"  const d = await api(\"/breaks\");",
"  p.innerHTML = `<div class=\"toolbar\"><b style=\"margin-right:auto\">Очереди на перерыв</b></div><div class=\"scroll\"><table><tr><th>Название</th><th>Минут</th><th>Мест</th><th>Занято</th><th>Ожидают</th><th></th></tr>",
"   ${d.queues.map(q => `<tr><td><input value=\"${esc(q.name)}\" data-n=\"${q.id}\"></td><td><input type=\"number\" value=\"${q.minutes}\" data-m=\"${q.id}\" style=\"width:80px\"></td><td><input type=\"number\" value=\"${q.slots}\" data-s=\"${q.id}\" style=\"width:80px\"></td><td>${q.busy}</td><td>${q.waiting}</td>",
"   <td><button class=\"btn sm blue\" data-sv=\"${q.id}\">Сохранить</button> <button class=\"btn sm\" data-d=\"${q.id}\">✕</button></td></tr>`).join(\"\")}",
"   <tr><td><input id=\"qN\" placeholder=\"Новая очередь\"></td><td><input id=\"qM\" type=\"number\" value=\"10\" style=\"width:80px\"></td><td><input id=\"qS\" type=\"number\" value=\"1\" style=\"width:80px\"></td><td></td><td></td><td><button class=\"btn sm green\" id=\"qA\">Добавить</button></td></tr></table>",
"   <p class=\"mut\" style=\"padding:10px\">Если стажёр превышает время перерыва больше чем на 2 минуты — автоматически выставляется нарушение «Превышение перерыва».</p></div>`;",
"  p.querySelectorAll(\"[data-sv]\").forEach(b => b.onclick = async () => { const i = b.dataset.sv; await api(\"/queues/\" + i, { method: \"PATCH\", body: { name: $(`[data-n=\"${i}\"]`).value, minutes: $(`[data-m=\"${i}\"]`).value, slots: $(`[data-s=\"${i}\"]`).value } }); toast(\"Сохранено\"); page(); });",
"  p.querySelectorAll(\"[data-d]\").forEach(b => b.onclick = async () => { if (!confirm(\"Удалить очередь?\")) return; await api(\"/queues/\" + b.dataset.d, { method: \"DELETE\" }); page(); });",
"  $(\"#qA\").onclick = async () => { await api(\"/queues\", { body: { name: $(\"#qN\").value, minutes: $(\"#qM\").value, slots: $(\"#qS\").value } }); page(); };",
"}",
"async function streetsPage(p) {",
"  S.streets = await api(\"/streets\");",
"  const cities = [...new Set(S.streets.map(s => s.city))];",
"  p.innerHTML = `<div class=\"toolbar\"><select id=\"sc\" style=\"max-width:200px\">${cities.map(c => `<option>${c}</option>`).join(\"\")}</select><input id=\"sn\" placeholder=\"ул. Новая / Ориентир: ТЦ ...\" style=\"max-width:280px\"><input id=\"sla\" placeholder=\"широта (необяз.)\" style=\"max-width:130px\"><input id=\"slo\" placeholder=\"долгота (необяз.)\" style=\"max-width:130px\"><button class=\"btn green sm\" id=\"sa\">Добавить адрес</button>",
"    <input id=\"sq\" placeholder=\"Проверить поиск: напр. «ленина 45»\" style=\"max-width:260px\" class=\"ml\"></div><div id=\"sqR\" style=\"padding:0 10px\"></div>",
"    <div class=\"scroll\"><div class=\"grid\" style=\"grid-template-columns:repeat(auto-fill,minmax(300px,1fr));padding:6px\">${cities.map(c => { const l = S.streets.filter(s => s.city === c); return `<div class=\"box\" style=\"margin:0\"><b>${c}</b> <span class=\"mut\">(${l.length})</span><div style=\"max-height:260px;overflow:auto;margin-top:6px;font-size:12px\">${l.map(s => `<div class=\"flex\">${esc(s.name)}${s.custom ? ` <span class=\"ml mut\" style=\"cursor:pointer\" data-del='${esc(JSON.stringify({ city: s.city, name: s.name }))}'>✕</span>` : \"\"}</div>`).join(\"\")}</div></div>`; }).join(\"\")}</div></div>`;",
"  $(\"#sa\").onclick = async () => { await api(\"/streets\", { body: { city: $(\"#sc\").value, name: $(\"#sn\").value, lat: $(\"#sla\").value, lng: $(\"#slo\").value } }); toast(\"Адрес добавлен\"); page(); };",
"  p.querySelectorAll(\"[data-del]\").forEach(b => b.onclick = async () => { await api(\"/streets\", { method: \"DELETE\", body: JSON.parse(b.dataset.del) }); page(); });",
"  $(\"#sq\").oninput = e => { const r = searchAddr(e.target.value); $(\"#sqR\").innerHTML = e.target.value ? `<div class=\"mut\" style=\"font-size:12px\">${r.fuzzy ? \"Не найдено точно → похожие/соседние: \" : \"Найдено: \"}${r.list.slice(0, 8).map(s => esc(s.city + \", \" + s.name)).join(\" · \")}${r.house ? ` (дом ${esc(r.house)})` : \"\"}</div>` : \"\"; };",
"}",
"async function settingsPage(p) {",
"  const s = S.settings;",
"  p.innerHTML = `<div class=\"scroll\" style=\"padding:14px;max-width:640px\"><div class=\"box\"><b>Правила итоговой оценки</b><div class=\"grid g2\" style=\"margin-top:10px\">",
"    <div><label>«Готов», если готовность ≥ (%)</label><input id=\"s1\" type=\"number\" value=\"${s.ready}\"></div><div><label>«Переобучение», если ≤ (%)</label><input id=\"s2\" type=\"number\" value=\"${s.talk}\"></div>",
"    <div><label>Цель звонков в неделю</label><input id=\"s3\" type=\"number\" value=\"${s.weeklyTarget}\"></div><div><label>Сколько секунд звонит телефон</label><input id=\"s4\" type=\"number\" value=\"${s.ringSeconds}\"></div></div>",
"    <p class=\"mut\" style=\"font-size:12px\">Между этими значениями — «Нужна беседа» (обзвон). Оценка пересчитывается автоматически по последним 7 дням:<br>принятые звонки 20% · оценка модератора 35% · звонок→заказ 20% · объём 15% · длительность разговора 10% · каждое нарушение −5%.</p>",
"    <button class=\"btn blue\" id=\"ss\">Сохранить</button></div></div>`;",
"  $(\"#ss\").onclick = async () => { S.settings = await api(\"/settings\", { body: { ready: $(\"#s1\").value, talk: $(\"#s2\").value, weeklyTarget: $(\"#s3\").value, ringSeconds: $(\"#s4\").value } }); toast(\"Сохранено\"); };",
"}",
"",
"boot();",
""
].join("\n")
};

const PORT = Number(Bun.env.PORT || 3000);
const DB_URL = Bun.env.DATABASE_URL || "";
const ADMIN_LOGIN = Bun.env.ADMIN_LOGIN || "admin";
const ADMIN_PASSWORD = Bun.env.ADMIN_PASSWORD || "admin";

// ---------- Хранилище ----------
type Any = any;
let db: Any = {
  seq: 1, users: [], tokens: {}, calls: [], orders: [], violations: [], chat: [], queues: [], breaks: [],
  work: [], customStreets: [], audit: [], announcements: [],
  settings: { ready: 70, talk: 40, weeklyTarget: 20, ringSeconds: 25 },
};
const sql: Any = DB_URL ? new (Bun as Any).SQL(DB_URL) : null;
const FILE = "./trainer-data.json";
const REC_DIR = "./trainer-rec";

async function load() {
  if (sql) {
    await sql`CREATE TABLE IF NOT EXISTS trainer_state (id int PRIMARY KEY, data jsonb NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS trainer_rec (id text PRIMARY KEY, data bytea NOT NULL, created timestamptz DEFAULT now())`;
    const r = await sql`SELECT data FROM trainer_state WHERE id = 1`;
    if (r.length) db = { ...db, ...(typeof r[0].data === "string" ? JSON.parse(r[0].data) : r[0].data) };
  } else {
    const f = Bun.file(FILE);
    if (await f.exists()) db = { ...db, ...(await f.json()) };
  }
  db.settings = { ready: 70, talk: 40, weeklyTarget: 20, ringSeconds: 25, ...db.settings };
  if (!db.users.find((u: Any) => u.role === "admin")) {
    db.users.push({ id: id(), role: "admin", last: "Главный", first: "Админ", middle: "", phone: "", login: ADMIN_LOGIN, password: ADMIN_PASSWORD, created: Date.now() });
  }
  if (!db.queues.length) db.queues.push({ id: id(), name: "Удаленка, Пауза", minutes: 10, slots: 2 }, { id: id(), name: "Обед", minutes: 30, slots: 1 });
  // закрыть «висящие» рабочие сессии после рестарта
  for (const w of db.work) if (!w.end) w.end = w.last || w.start;
  for (const b of db.breaks) if (!b.end) b.end = Date.now();
  save();
}
let saveTimer: Any = null;
function save() {
  if (saveTimer) return;
  saveTimer = setTimeout(async () => {
    saveTimer = null;
    const json = JSON.stringify(db);
    try {
      if (sql) await sql`INSERT INTO trainer_state (id, data) VALUES (1, ${json}::jsonb) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`;
      else await Bun.write(FILE, json);
    } catch (e) { console.error("save failed", e); }
  }, 800);
}
async function putRec(key: string, data: Uint8Array) {
  if (sql) await sql`INSERT INTO trainer_rec (id, data) VALUES (${key}, ${Buffer.from(data)}) ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data`;
  else await Bun.write(`${REC_DIR}/${key}.wav`, data);
}
async function getRec(key: string): Promise<Uint8Array | null> {
  if (sql) { const r = await sql`SELECT data FROM trainer_rec WHERE id = ${key}`; return r.length ? new Uint8Array(r[0].data) : null; }
  const f = Bun.file(`${REC_DIR}/${key}.wav`); return (await f.exists()) ? new Uint8Array(await f.arrayBuffer()) : null;
}
async function delRec(key: string) {
  if (sql) await sql`DELETE FROM trainer_rec WHERE id = ${key}`;
  else { try { (await import("node:fs")).unlinkSync(`${REC_DIR}/${key}.wav`); } catch {} }
}

function id() { return db.seq++; }
function audit(uid: number, action: string) { db.audit.push({ at: Date.now(), uid, action }); if (db.audit.length > 3000) db.audit.splice(0, 500); save(); }

// ---------- Транслит и логины ----------
const TR: Record<string, string> = { а:"a",б:"b",в:"v",г:"g",ғ:"gh",д:"d",е:"e",ё:"yo",ж:"zh",з:"z",и:"i",ӣ:"i",й:"y",к:"k",қ:"q",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ӯ:"u",ф:"f",х:"kh",ҳ:"h",ц:"ts",ч:"ch",ҷ:"j",ш:"sh",щ:"sch",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya" };
function translit(s: string) { return [...s.toLowerCase()].map(c => TR[c] ?? (/[a-z0-9]/.test(c) ? c : "")).join(""); }
function makeLogin(last: string, first: string, middle: string) {
  const base = translit(first) + "_" + translit(last).slice(0, 1) + translit(middle).slice(0, 1);
  let login = base, n = 2;
  while (db.users.find((u: Any) => u.login === login)) login = base + n++;
  return login;
}
const fio = (u: Any) => [u.last, u.first, u.middle].filter(Boolean).join(" ");
const pub = (u: Any, full = false) => {
  const o: Any = { id: u.id, role: u.role, last: u.last, first: u.first, middle: u.middle, fio: fio(u), phone: u.phone, login: u.login, created: u.created, blocked: !!u.blocked, shift: u.shift || "18:00-02:00", daysOff: u.daysOff || [5], graduated: !!u.graduated, online: online.has(u.id), telephony: !!state(u.id).tel, inCall: !!state(u.id).call, onBreak: !!activeBreak(u.id) };
  if (full) { o.password = u.password; o.realLogin = u.realLogin || ""; o.realPassword = u.realPassword || ""; }
  return o;
};

// ---------- Адреса ----------
function hash(s: string) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }
function streets() {
  const out: Any[] = [];
  for (const [city, c] of Object.entries(CITIES)) for (const name of c.items) {
    out.push({ city, name, lat: +(c.center[0] + (hash(city + name) - 0.5) * 2 * c.r).toFixed(5), lng: +(c.center[1] + (hash(name + city) - 0.5) * 2 * c.r * 1.3).toFixed(5) });
  }
  for (const s of db.customStreets) out.push(s);
  return out;
}

// ---------- Онлайн-состояние ----------
type St = { tel?: boolean; call?: number | null; ws?: Set<Any> };
const online = new Map<number, St>();
const state = (uid: number): St => online.get(uid) || {};
const live: Map<number, Any> = new Map(); // активные звонки: callId -> {modId, opId, chunks, start, listeners, timer}
function send(uid: number, msg: Any) { const s = online.get(uid); if (s?.ws) for (const w of s.ws) try { w.send(JSON.stringify(msg)); } catch {} }
function sendRole(roles: string[], msg: Any) { for (const [uid] of online) { const u = user(uid); if (u && roles.includes(u.role)) send(uid, msg); } }
function broadcast(msg: Any) { for (const [uid] of online) send(uid, msg); }
const user = (uid: number) => db.users.find((u: Any) => u.id === uid);
function presence() { sendRole(["admin", "moderator"], { t: "presence" }); }

// ---------- Перерывы ----------
function activeBreak(uid: number) { return db.breaks.find((b: Any) => b.uid === uid && !b.end); }
function queueInfo(q: Any) {
  const act = db.breaks.filter((b: Any) => b.qid === q.id && !b.end);
  const busy = act.filter((b: Any) => b.start).length, waiting = act.filter((b: Any) => !b.start);
  return { ...q, busy, free: Math.max(0, q.slots - busy), waiting: waiting.length, waitList: waiting.map((b: Any) => b.uid) };
}
function promoteQueue(qid: number) {
  const q = db.queues.find((x: Any) => x.id === qid); if (!q) return;
  const act = db.breaks.filter((b: Any) => b.qid === qid && !b.end);
  let busy = act.filter((b: Any) => b.start).length;
  for (const b of act.filter((b: Any) => !b.start).sort((a: Any, c: Any) => a.queued - c.queued)) {
    if (busy >= q.slots) break;
    b.start = Date.now(); busy++;
    send(b.uid, { t: "toast", text: "Ваш перерыв начался" });
  }
  save(); broadcast({ t: "breaks" });
}
setInterval(() => { // контроль превышения перерыва
  for (const b of db.breaks) if (b.start && !b.end && !b.over) {
    const q = db.queues.find((x: Any) => x.id === b.qid);
    if (q && Date.now() - b.start > (q.minutes + 2) * 60000) {
      b.over = true;
      db.violations.push({ id: id(), uid: b.uid, type: "Превышение перерыва", note: `Перерыв «${q.name}» больше ${q.minutes} мин`, by: 0, at: Date.now(), auto: true });
      send(b.uid, { t: "toast", text: "Время перерыва истекло! Вернитесь на линию.", bad: true }); save();
    }
  }
  for (const [uid] of online) { const w = db.work.findLast((w: Any) => w.uid === uid && !w.end); if (w) w.last = Date.now(); }
}, 15000);

// ---------- Звонки ----------
function pickOperator(exclude: number[]) {
  const cands = [...online.entries()].filter(([uid, s]) => {
    const u = user(uid); return u?.role === "trainee" && !u.blocked && s.tel && !s.call && !activeBreak(uid) && !exclude.includes(uid);
  }).map(([uid]) => uid);
  return cands.length ? cands[Math.floor(Math.random() * cands.length)] : null;
}
function randPhone() { const p = ["92", "93", "90", "88", "98", "55", "50", "77"]; return "992" + p[Math.floor(Math.random() * p.length)] + String(Math.floor(1000000 + Math.random() * 8999999)); }
function startCall(modId: number, from: string) {
  if (state(modId).call) return send(modId, { t: "toast", text: "Вы уже в звонке", bad: true });
  const c: Any = { id: id(), modId, opId: null, from: from || randPhone(), ring: Date.now(), answered: null, end: null, status: "ringing", duration: 0, rating: null, comment: "", orderIds: [], tried: [] };
  db.calls.push(c); save();
  online.get(modId)!.call = c.id;
  live.set(c.id, { chunks: { m: [], o: [] }, listeners: new Set<number>() });
  route(c);
}
function route(c: Any) {
  const op = pickOperator(c.tried);
  const L = live.get(c.id);
  if (!op) {
    c.opId = null;
    if (!c.tried.length) { c.status = "nooperator"; finishCall(c, "Нет свободных операторов (включённая телефония)"); }
    else { c.status = "missed"; finishCall(c, "Никто не ответил"); }
    return;
  }
  c.opId = op; c.tried.push(op);
  online.get(op)!.call = c.id;
  send(op, { t: "incoming", callId: c.id, from: c.from });
  send(c.modId, { t: "call", phase: "ringing", callId: c.id, op: pub(user(op)) });
  presence();
  L.timer = setTimeout(() => { // не ответил
    if (c.status !== "ringing" || c.opId !== op) return;
    db.calls.push({ ...c, id: id(), status: "missed", end: Date.now(), parent: c.id, tried: undefined });
    online.get(op) && (online.get(op)!.call = null);
    send(op, { t: "callEnd", callId: c.id, reason: "missed" });
    route(c);
  }, db.settings.ringSeconds * 1000);
}
function declineCall(c: Any, uid: number) {
  if (c.status !== "ringing" || c.opId !== uid) return;
  clearTimeout(live.get(c.id)?.timer);
  db.calls.push({ ...c, id: id(), status: "declined", end: Date.now(), parent: c.id, tried: undefined });
  online.get(uid) && (online.get(uid)!.call = null);
  route(c);
}
function answerCall(c: Any, uid: number) {
  if (c.status !== "ringing" || c.opId !== uid) return;
  clearTimeout(live.get(c.id)?.timer);
  c.status = "answered"; c.answered = Date.now(); save();
  const L = live.get(c.id); L.start = Date.now();
  send(uid, { t: "call", phase: "talk", callId: c.id, from: c.from });
  send(c.modId, { t: "call", phase: "talk", callId: c.id, op: pub(user(uid)) });
  presence(); sendRole(["admin", "moderator"], { t: "liveCalls" });
}
async function finishCall(c: Any, reason = "") {
  const L = live.get(c.id); if (!L) return;
  live.delete(c.id); clearTimeout(L.timer);
  c.end = Date.now();
  if (c.answered) c.duration = Math.round((c.end - c.answered) / 1000);
  for (const uid of [c.modId, c.opId]) if (uid && online.get(uid)?.call === c.id) online.get(uid)!.call = null;
  send(c.modId, { t: "callEnd", callId: c.id, reason, call: c });
  if (c.opId) send(c.opId, { t: "callEnd", callId: c.id, reason: "end" });
  for (const l of L.listeners) send(l, { t: "listenEnd", callId: c.id });
  if (c.answered && L.start) {
    try { await putRec(String(c.id), mixWav(L, c.end)); c.rec = true; } catch (e) { console.error("rec", e); }
  }
  delete c.tried; save(); presence(); sendRole(["admin", "moderator"], { t: "liveCalls" });
}
// Аудио: кадры Int16 16 кГц; запись — моно 8 кГц WAV
function mixWav(L: Any, end: number) {
  const total = Math.min(Math.ceil(((end - L.start) / 1000) * 8000) + 8000, 8000 * 60 * 40);
  const mix = new Float32Array(total);
  for (const side of ["m", "o"]) {
    let cur = 0;
    for (const ch of L.chunks[side]) {
      let pos = Math.max(cur, Math.round(((ch.at - L.start) / 1000) * 8000) - ch.data.length / 2);
      if (pos < 0) pos = 0;
      for (let i = 0; i + 1 < ch.data.length && pos < total; i += 2, pos++) mix[pos] += ((ch.data[i] + ch.data[i + 1]) / 2) / 32768;
      cur = pos;
    }
  }
  const pcm = new Int16Array(total);
  for (let i = 0; i < total; i++) pcm[i] = Math.max(-1, Math.min(1, mix[i])) * 32767;
  const buf = new ArrayBuffer(44 + pcm.byteLength), v = new DataView(buf);
  const w = (o: number, s: string) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  w(0, "RIFF"); v.setUint32(4, 36 + pcm.byteLength, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true);
  v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, pcm.byteLength, true);
  new Int16Array(buf, 44).set(pcm);
  return new Uint8Array(buf);
}
function onAudio(uid: number, data: Uint8Array) {
  const cid = state(uid).call; if (!cid) return;
  const c = db.calls.find((x: Any) => x.id === cid); if (!c || c.status !== "answered") return;
  const L = live.get(cid); if (!L) return;
  const side = uid === c.modId ? "m" : "o";
  const pcm = new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength));
  L.chunks[side].push({ at: Date.now(), data: pcm });
  const frame = new Uint8Array(data.byteLength + 1); frame[0] = side === "m" ? 0 : 1; frame.set(data, 1);
  const peer = side === "m" ? c.opId : c.modId;
  for (const w of online.get(peer)?.ws || []) try { w.send(frame); } catch {}
  for (const l of L.listeners) for (const w of online.get(l)?.ws || []) try { w.send(frame); } catch {}
}

// ---------- Оценка готовности ----------
const DAY = 86400000;
function stats(uid: number, days = 7) {
  const now = Date.now(), from = now - days * DAY;
  const mine = db.calls.filter((c: Any) => c.opId === uid && c.status !== "ringing" && c.status !== "nooperator");
  const inRange = mine.filter((c: Any) => c.ring >= from);
  const answered = inRange.filter((c: Any) => c.status === "answered");
  const rated = answered.filter((c: Any) => c.rating);
  const viol = db.violations.filter((v: Any) => v.uid === uid && v.at >= from);
  const answerRate = inRange.length ? answered.length / inRange.length : 0;
  const rating = rated.length ? rated.reduce((s: number, c: Any) => s + c.rating, 0) / rated.length / 5 : (answered.length ? 0.5 : 0);
  const orderRate = answered.length ? answered.filter((c: Any) => c.orderIds?.length).length / answered.length : 0;
  const volume = Math.min(1, answered.length / (db.settings.weeklyTarget || 20));
  const avgTalk = answered.length ? answered.reduce((s: number, c: Any) => s + (c.duration || 0), 0) / answered.length : 0;
  const talk = !answered.length ? 0 : avgTalk >= 25 && avgTalk <= 240 ? 1 : avgTalk < 25 ? avgTalk / 25 : Math.max(0, 1 - (avgTalk - 240) / 240);
  let score = inRange.length ? 100 * (0.2 * answerRate + 0.35 * rating + 0.2 * orderRate + 0.15 * volume + 0.1 * talk) - 5 * viol.length : 0;
  score = Math.max(0, Math.min(100, Math.round(score)));
  const verdict = score >= db.settings.ready ? "ready" : score > db.settings.talk ? "talk" : "retrain";
  // дневная / месячная статистика
  const d0 = new Date(); d0.setHours(0, 0, 0, 0);
  const m0 = new Date(d0); m0.setDate(1);
  const ansAll = mine.filter((c: Any) => c.status === "answered");
  const today = ansAll.filter((c: Any) => c.ring >= +d0).length;
  const monthCalls = ansAll.filter((c: Any) => c.ring >= +m0);
  const daysWithCalls = new Set(monthCalls.map((c: Any) => new Date(c.ring).toDateString())).size;
  const monthTalk = monthCalls.length ? Math.round(monthCalls.reduce((s: number, c: Any) => s + (c.duration || 0), 0) / monthCalls.length) : 0;
  return {
    score, verdict, parts: { answerRate: Math.round(answerRate * 100), rating: Math.round(rating * 100), orderRate: Math.round(orderRate * 100), volume: Math.round(volume * 100), talk: Math.round(talk * 100) },
    week: { offered: inRange.length, answered: answered.length, missed: inRange.filter((c: Any) => c.status === "missed").length, declined: inRange.filter((c: Any) => c.status === "declined").length, avgTalk: Math.round(avgTalk), avgRating: rated.length ? +(rated.reduce((s: number, c: Any) => s + c.rating, 0) / rated.length).toFixed(1) : null, violations: viol.length },
    today, month: monthCalls.length, avgPerDay: daysWithCalls ? +(monthCalls.length / daysWithCalls).toFixed(1) : 0, monthAvgTalk: monthTalk,
    orders: db.orders.filter((o: Any) => o.by === uid).length, violationsTotal: db.violations.filter((v: Any) => v.uid === uid).length,
  };
}

// ---------- Симуляция исполнения заказов ----------
const DRIVERS = ["Абдуллоев Фаррух", "Каримов Шерзод", "Рахимов Далер", "Назаров Бахтиёр", "Юсупов Сухроб", "Шарипов Аброр", "Холов Фирдавс", "Мирзоев Комрон"];
const CARS = ["Opel Astra 1234 02TJ", "Daewoo Matiz 5521 02TJ", "Toyota Camry 7788 02TJ", "Hyundai Sonata 4410 02TJ", "Chevrolet Cobalt 9012 02TJ", "Mercedes E-class 3030 02TJ"];
function simulate(o: Any) {
  const step = (status: string, ms: number, fn?: () => void) => setTimeout(() => {
    const cur = db.orders.find((x: Any) => x.id === o.id); if (!cur || ["Выполнен", "Отменён"].includes(cur.status)) return;
    cur.status = status; fn?.(cur); save(); broadcast({ t: "orders" });
  }, ms);
  const k = Math.floor(Math.random() * DRIVERS.length);
  step("Назначен", 15000, (c: Any) => { c.driver = DRIVERS[k]; c.car = CARS[k % CARS.length]; c.driverLogin = translit(DRIVERS[k].split(" ")[1]) + "_" + (100 + k); c.driverPhone = randPhone(); });
  step("На месте", 60000); step("В пути", 90000); step("Выполнен", 180000);
}

// ---------- HTTP ----------
const json = (d: Any, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { "content-type": "application/json; charset=utf-8" } });
const err = (m: string, s = 400) => json({ error: m }, s);
function auth(req: Request) {
  const t = (req.headers.get("authorization") || "").replace("Bearer ", "") || new URL(req.url).searchParams.get("token") || "";
  const uid = db.tokens[t]; const u = uid && user(uid);
  return u && !u.blocked ? u : null;
}
function newToken(uid: number) { const t = crypto.randomUUID(); db.tokens[t] = uid; save(); return t; }

async function api(req: Request, url: URL): Promise<Response> {
  const p = url.pathname.slice(4), m = req.method;
  const body: Any = m === "GET" ? {} : await req.json().catch(() => ({}));
  if (p === "/register" && m === "POST") {
    const last = String(body.last || "").trim(), first = String(body.first || "").trim(), middle = String(body.middle || "").trim();
    const phone = String(body.phone || "").replace(/\D/g, ""), password = String(body.password || "");
    if (!last || !first) return err("Введите фамилию и имя");
    if (phone.length < 9) return err("Введите номер телефона");
    if (!password) return err("Введите пароль");
    if (db.users.find((u: Any) => u.phone === phone && u.role === "trainee")) return err("Этот номер уже зарегистрирован");
    const u = { id: id(), role: "trainee", last, first, middle, phone, login: makeLogin(last, first, middle), password, created: Date.now(), shift: "18:00-02:00", daysOff: [5] };
    db.users.push(u); audit(u.id, "Регистрация"); sendRole(["admin", "moderator"], { t: "presence" });
    return json({ token: newToken(u.id), user: pub(u), login: u.login });
  }
  if (p === "/login" && m === "POST") {
    const u = db.users.find((u: Any) => u.login === String(body.login || "").trim().toLowerCase() && u.password === String(body.password || ""));
    if (!u) return err("Неверный логин или пароль", 401);
    if (u.blocked) return err("Ваш доступ заблокирован администратором", 403);
    return json({ token: newToken(u.id), user: pub(u) });
  }
  if (p === "/streets") return json(streets());
  const me = auth(req);
  if (!me) return err("Нужна авторизация", 401);
  const isAdmin = me.role === "admin", isStaff = isAdmin || me.role === "moderator";

  if (p === "/me") return json({ user: { ...pub(me), realLogin: me.realLogin || "", realPassword: me.graduated ? me.realPassword : "" }, stats: me.role === "trainee" ? stats(me.id) : null, settings: db.settings, announcements: db.announcements.slice(-5) });
  if (p === "/logout") { for (const [t, uid] of Object.entries(db.tokens)) if (uid === me.id && req.headers.get("authorization")?.endsWith(t)) delete db.tokens[t]; save(); return json({ ok: 1 }); }
  if (p === "/password" && m === "POST") { if (body.old !== me.password) return err("Старый пароль неверный"); if (!body.new) return err("Пустой пароль"); me.password = String(body.new); save(); return json({ ok: 1 }); }

  // заказы
  if (p === "/orders" && m === "GET") {
    const mine = url.searchParams.get("all") && isStaff ? db.orders : db.orders.filter((o: Any) => o.by === me.id);
    return json(mine.slice(-500).reverse().map((o: Any) => ({ ...o, creator: fio(user(o.by) || {}), creatorLogin: user(o.by)?.login })));
  }
  if (p === "/orders" && m === "POST") {
    if (!body.phone) return err("Введите телефон"); if (!body.from?.name) return err("Укажите адрес подачи"); if (!body.meet) return err("Заполните «Информация о встрече»");
    const cid = state(me.id).call;
    const o = { ...body, id: id(), num: 150000 + db.orders.length + 1, by: me.id, created: Date.now(), status: body.onTime ? "Предварительный" : "Поиск исполнителя", callId: cid || null, payType: body.payType || "Наличные" };
    db.orders.push(o);
    if (cid) { const c = db.calls.find((x: Any) => x.id === cid); if (c) { c.orderIds.push(o.id); send(c.modId, { t: "callOrder", order: o }); } }
    save(); simulate(o); broadcast({ t: "orders" }); return json(o);
  }
  const om = p.match(/^\/orders\/(\d+)$/);
  if (om && m === "PATCH") {
    const o = db.orders.find((x: Any) => x.id === +om[1]); if (!o || (o.by !== me.id && !isStaff)) return err("Нет доступа", 403);
    Object.assign(o, body); save(); broadcast({ t: "orders" }); return json(o);
  }
  if (om && m === "DELETE") { const i = db.orders.findIndex((x: Any) => x.id === +om[1] && (x.by === me.id || isStaff)); if (i >= 0) db.orders.splice(i, 1); save(); broadcast({ t: "orders" }); return json({ ok: 1 }); }

  // перерывы
  if (p === "/breaks" && m === "GET") return json({ queues: db.queues.map(queueInfo), mine: activeBreak(me.id) || null });
  if (p === "/breaks/take" && m === "POST") {
    if (activeBreak(me.id)) return err("Вы уже на перерыве или в очереди");
    if (state(me.id).call) return err("Сначала завершите звонок");
    const q = db.queues.find((x: Any) => x.id === body.qid); if (!q) return err("Очередь не найдена");
    db.breaks.push({ id: id(), uid: me.id, qid: q.id, queued: Date.now(), start: null, end: null });
    promoteQueue(q.id); presence(); return json({ ok: 1 });
  }
  if (p === "/breaks/end" && m === "POST") { const b = activeBreak(me.id); if (b) { b.end = Date.now(); promoteQueue(b.qid); } presence(); return json({ ok: 1 }); }

  // график
  if (p.startsWith("/schedule")) {
    const uid = isStaff && url.searchParams.get("uid") ? +url.searchParams.get("uid")! : me.id;
    const u = user(uid); if (!u) return err("Нет пользователя", 404);
    return json({ user: pub(u), work: db.work.filter((w: Any) => w.uid === uid && w.start > Date.now() - 62 * DAY), breaks: db.breaks.filter((b: Any) => b.uid === uid && b.start), violations: db.violations.filter((v: Any) => v.uid === uid) });
  }

  // чат
  if (p === "/chat" && m === "GET") return json(db.chat.filter((c: Any) => !c.to || c.to === me.id || c.from === me.id).slice(-300).map((c: Any) => ({ ...c, name: fio(user(c.from) || {}), role: user(c.from)?.role })));
  if (p === "/chat" && m === "POST") {
    const text = String(body.text || "").trim().slice(0, 2000); if (!text) return err("Пусто");
    const msg = { id: id(), from: me.id, to: body.to || null, text, at: Date.now() };
    db.chat.push(msg); if (db.chat.length > 5000) db.chat.splice(0, 1000); save();
    const out = { t: "chat", msg: { ...msg, name: fio(me), role: me.role } };
    if (msg.to) { send(msg.to, out); send(me.id, out); } else broadcast(out);
    return json({ ok: 1 });
  }
  if (p === "/contacts") return json(db.users.filter((u: Any) => u.id !== me.id && !u.blocked).map((u: Any) => pub(u)));

  // ====== Персонал (модератор + админ) ======
  if (!isStaff) return err("Нет доступа", 403);
  if (p === "/trainees") return json(db.users.filter((u: Any) => u.role === "trainee").map((u: Any) => ({ ...pub(u, isAdmin), stats: stats(u.id) })));
  const tm = p.match(/^\/trainees\/(\d+)$/);
  if (tm && m === "GET") {
    const u = user(+tm[1]); if (!u) return err("Нет", 404);
    return json({ user: pub(u, isAdmin), stats: stats(u.id), month: stats(u.id, 30), calls: db.calls.filter((c: Any) => c.opId === u.id).slice(-100).reverse().map(callView), violations: db.violations.filter((v: Any) => v.uid === u.id).reverse().map((v: Any) => ({ ...v, byName: v.by ? fio(user(v.by) || {}) : "Система" })) });
  }
  if (p === "/calls" && m === "GET") return json(db.calls.filter((c: Any) => c.status !== "ringing").slice(-400).reverse().map(callView));
  if (p === "/calls/live") return json([...live.keys()].map(k => callView(db.calls.find((c: Any) => c.id === k))).filter(Boolean));
  const cm = p.match(/^\/calls\/(\d+)$/);
  if (cm && m === "PATCH") {
    const c = db.calls.find((x: Any) => x.id === +cm[1]); if (!c) return err("Нет", 404);
    if (body.rating !== undefined) c.rating = Math.max(1, Math.min(5, +body.rating));
    if (body.comment !== undefined) c.comment = String(body.comment);
    save(); presence(); return json(callView(c));
  }
  if (cm && m === "DELETE" && isAdmin) { const c = db.calls.find((x: Any) => x.id === +cm[1]); if (c) { await delRec(String(c.id)); c.rec = false; save(); } return json({ ok: 1 }); }
  if (p === "/violations" && m === "GET") return json(db.violations.slice().reverse().map((v: Any) => ({ ...v, name: fio(user(v.uid) || {}), byName: v.by ? fio(user(v.by) || {}) : "Система" })));
  if (p === "/violations" && m === "POST") {
    if (!user(+body.uid)) return err("Выберите стажёра");
    const v = { id: id(), uid: +body.uid, type: String(body.type || "Другое"), note: String(body.note || ""), by: me.id, at: Date.now() };
    db.violations.push(v); save(); send(v.uid, { t: "toast", text: `Вам выставлено нарушение: ${v.type}`, bad: true }); presence(); return json(v);
  }
  const vm = p.match(/^\/violations\/(\d+)$/);
  if (vm && m === "DELETE") { db.violations = db.violations.filter((v: Any) => v.id !== +vm[1]); save(); presence(); return json({ ok: 1 }); }
  if (p === "/dashboard") {
    const tr = db.users.filter((u: Any) => u.role === "trainee");
    const st = tr.map((u: Any) => stats(u.id));
    const d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const today = db.calls.filter((c: Any) => c.ring >= +d0);
    return json({
      trainees: tr.length, online: tr.filter((u: Any) => online.has(u.id)).length, ready: tr.filter((u: Any) => state(u.id).tel && !state(u.id).call && !activeBreak(u.id)).length,
      inCall: live.size, callsToday: today.filter((c: Any) => c.status === "answered").length, missedToday: today.filter((c: Any) => c.status === "missed").length,
      ordersToday: db.orders.filter((o: Any) => o.created >= +d0).length, graduated: tr.filter((u: Any) => u.graduated).length,
      verdicts: { ready: st.filter(s => s.verdict === "ready" && s.week.offered).length, talk: st.filter(s => s.verdict === "talk").length, retrain: st.filter(s => s.verdict === "retrain" && s.week.offered).length, nodata: st.filter(s => !s.week.offered).length },
      top: tr.map((u: Any, i: number) => ({ id: u.id, fio: fio(u), login: u.login, score: st[i].score })).sort((a: Any, b: Any) => b.score - a.score).slice(0, 5),
    });
  }

  // ====== Только админ ======
  if (!isAdmin) return err("Только для главного админа", 403);
  if (tm && m === "PATCH") {
    const u = user(+tm[1]); if (!u) return err("Нет", 404);
    if (body.login !== undefined) { const l = String(body.login).trim().toLowerCase(); if (!l) return err("Пустой логин"); if (db.users.find((x: Any) => x.login === l && x.id !== u.id)) return err("Логин занят"); u.login = l; }
    for (const k of ["password", "last", "first", "middle", "phone", "shift", "realLogin", "realPassword"]) if (body[k] !== undefined) u[k] = String(body[k]);
    if (body.daysOff !== undefined) u.daysOff = body.daysOff;
    if (body.blocked !== undefined) { u.blocked = !!body.blocked; if (u.blocked) for (const [t, x] of Object.entries(db.tokens)) if (x === u.id) delete db.tokens[t]; }
    if (body.graduated !== undefined) { u.graduated = !!body.graduated; if (u.graduated) send(u.id, { t: "graduated" }); }
    audit(me.id, `Изменён пользователь ${u.login}`); presence(); return json(pub(u, true));
  }
  if (tm && m === "DELETE") { db.users = db.users.filter((u: Any) => u.id !== +tm[1] || u.role === "admin"); audit(me.id, `Удалён пользователь #${tm[1]}`); presence(); return json({ ok: 1 }); }
  if (p === "/staff" && m === "GET") return json(db.users.filter((u: Any) => u.role !== "trainee").map((u: Any) => pub(u, true)));
  if (p === "/staff" && m === "POST") {
    const last = String(body.last || "").trim(), first = String(body.first || "").trim();
    if (!last || !first || !body.password) return err("ФИО и пароль обязательны");
    const login = body.login ? String(body.login).trim().toLowerCase() : makeLogin(last, first, body.middle || "");
    if (db.users.find((u: Any) => u.login === login)) return err("Логин занят");
    const u = { id: id(), role: body.role === "admin" ? "admin" : "moderator", last, first, middle: body.middle || "", phone: body.phone || "", login, password: String(body.password), created: Date.now() };
    db.users.push(u); audit(me.id, `Создан ${u.role} ${login}`); return json(pub(u, true));
  }
  if (p === "/queues" && m === "POST") { db.queues.push({ id: id(), name: String(body.name || "Перерыв"), minutes: +body.minutes || 10, slots: +body.slots || 1 }); save(); broadcast({ t: "breaks" }); return json({ ok: 1 }); }
  const qm = p.match(/^\/queues\/(\d+)$/);
  if (qm && m === "PATCH") { const q = db.queues.find((x: Any) => x.id === +qm[1]); if (q) Object.assign(q, { name: body.name ?? q.name, minutes: +(body.minutes ?? q.minutes), slots: +(body.slots ?? q.slots) }); promoteQueue(+qm[1]); return json({ ok: 1 }); }
  if (qm && m === "DELETE") { db.queues = db.queues.filter((q: Any) => q.id !== +qm[1]); for (const b of db.breaks) if (b.qid === +qm[1] && !b.end) b.end = Date.now(); save(); broadcast({ t: "breaks" }); return json({ ok: 1 }); }
  if (p === "/streets" && m === "POST") {
    const city = String(body.city || ""), name = String(body.name || "").trim(); if (!CITIES[city] || !name) return err("Город и название обязательны");
    const c = CITIES[city]; db.customStreets.push({ city, name, lat: +body.lat || c.center[0] + (Math.random() - 0.5) * c.r, lng: +body.lng || c.center[1] + (Math.random() - 0.5) * c.r, custom: true }); save(); return json({ ok: 1 });
  }
  if (p === "/streets" && m === "DELETE") { db.customStreets = db.customStreets.filter((s: Any) => !(s.city === body.city && s.name === body.name)); save(); return json({ ok: 1 }); }
  if (p === "/settings" && m === "POST") { for (const k of ["ready", "talk", "weeklyTarget", "ringSeconds"]) if (body[k] !== undefined) db.settings[k] = +body[k]; save(); return json(db.settings); }
  if (p === "/announce" && m === "POST") { const a = { id: id(), text: String(body.text || ""), at: Date.now() }; db.announcements.push(a); save(); broadcast({ t: "announce", a }); return json(a); }
  if (p === "/audit") return json(db.audit.slice(-300).reverse().map((a: Any) => ({ ...a, name: fio(user(a.uid) || {}) })));
  if (p === "/export") {
    const rows = [["ФИО", "Телефон", "Логин", "Пароль", "Готовность %", "Вердикт", "Звонков за месяц", "Средний разговор (сек)", "Нарушений", "Выпущен", "Рабочий логин"]];
    for (const u of db.users.filter((u: Any) => u.role === "trainee")) { const s = stats(u.id); rows.push([fio(u), u.phone, u.login, u.password, s.score, { ready: "Готов", talk: "Беседа", retrain: "Переобучение" }[s.verdict], s.month, s.monthAvgTalk, s.violationsTotal, u.graduated ? "Да" : "Нет", u.realLogin || ""]); }
    const csv = "﻿" + rows.map(r => r.map(x => `"${String(x ?? "").replace(/"/g, '""')}"`).join(";")).join("\n");
    return new Response(csv, { headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": "attachment; filename=stazhery.csv" } });
  }
  return err("Не найдено", 404);
}
function callView(c: Any) {
  if (!c) return null;
  const op = user(c.opId), mod = user(c.modId);
  return { id: c.id, from: c.from, ring: c.ring, answered: c.answered, end: c.end, status: c.status, duration: c.duration, rating: c.rating, comment: c.comment, rec: !!c.rec, orderIds: c.orderIds || [], opId: c.opId, opName: op ? fio(op) : "—", opLogin: op?.login, modName: mod ? fio(mod) : "—" };
}

// ---------- Сервер ----------
await load();
Bun.serve({
  port: PORT,
  async fetch(req, server) {
    const url = new URL(req.url);
    if (url.pathname === "/ws") {
      const u = auth(req); if (!u) return new Response("unauthorized", { status: 401 });
      return server.upgrade(req, { data: { uid: u.id } }) ? undefined : new Response("upgrade failed", { status: 400 });
    }
    const rm = url.pathname.match(/^\/rec\/(\d+)\.wav$/);
    if (rm) {
      const u = auth(req); if (!u || u.role === "trainee") return new Response("forbidden", { status: 403 });
      const d = await getRec(rm[1]); if (!d) return new Response("нет записи", { status: 404 });
      return new Response(d, { headers: { "content-type": "audio/wav", ...(url.searchParams.get("dl") ? { "content-disposition": `attachment; filename=zvonok_${rm[1]}.wav` } : {}) } });
    }
    if (url.pathname.startsWith("/api/")) { try { return await api(req, url); } catch (e) { console.error(e); return err("Ошибка сервера", 500); } }
    if (url.pathname === "/health") return new Response("ok");
    const name = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    const a = ASSETS[name] ?? ASSETS["index.html"];
    const type = name.endsWith(".js") ? "text/javascript" : name.endsWith(".css") ? "text/css" : "text/html";
    return new Response(a, { headers: { "content-type": type + "; charset=utf-8", "cache-control": "no-cache" } });
  },
  websocket: {
    maxPayloadLength: 1 << 20,
    open(ws: Any) {
      const uid = ws.data.uid; const s = online.get(uid) || { tel: false, call: null, ws: new Set() };
      const wasOff = !online.has(uid);
      s.ws!.add(ws); online.set(uid, s);
      if (wasOff && user(uid)?.role === "trainee") { db.work.push({ uid, start: Date.now(), end: null }); save(); }
      ws.send(JSON.stringify({ t: "hello", tel: s.tel }));
      presence();
    },
    message(ws: Any, msg: Any) {
      const uid = ws.data.uid, u = user(uid); if (!u) return;
      if (typeof msg !== "string") return onAudio(uid, new Uint8Array(msg));
      let m: Any; try { m = JSON.parse(msg); } catch { return; }
      const s = online.get(uid)!;
      if (m.t === "tel" && u.role === "trainee") { s.tel = !!m.on; presence(); }
      if (m.t === "dial" && u.role !== "trainee") {
        if (String(m.number).replace(/\D/g, "") !== "777") return send(uid, { t: "toast", text: "Номер не обслуживается. Наберите 777", bad: true });
        startCall(uid, String(m.from || "").replace(/\D/g, ""));
      }
      const c = m.callId && db.calls.find((x: Any) => x.id === m.callId);
      if (m.t === "answer" && c) answerCall(c, uid);
      if (m.t === "decline" && c) declineCall(c, uid);
      if (m.t === "hangup" && c && (c.modId === uid || c.opId === uid)) {
        if (c.status === "ringing") { if (c.modId === uid) { c.status = "cancelled"; if (c.opId) send(c.opId, { t: "callEnd", callId: c.id }); finishCall(c, "Отменён"); } else declineCall(c, uid); }
        else finishCall(c, uid === c.opId ? "Оператор завершил звонок" : "");
      }
      if (m.t === "listen" && u.role !== "trainee") { const L = live.get(m.callId); if (L) { m.on ? L.listeners.add(uid) : L.listeners.delete(uid); } }
    },
    close(ws: Any) {
      const uid = ws.data.uid, s = online.get(uid); if (!s) return;
      s.ws!.delete(ws);
      if (s.ws!.size) return;
      setTimeout(() => { // даём 5 сек на переподключение
        const cur = online.get(uid); if (!cur || cur.ws!.size) return;
        if (cur.call) { const c = db.calls.find((x: Any) => x.id === cur.call); if (c) { if (c.status === "ringing" && c.opId === uid) declineCall(c, uid); else finishCall(c, "Связь прервалась"); } }
        online.delete(uid);
        const w = db.work.findLast((w: Any) => w.uid === uid && !w.end); if (w) w.end = Date.now();
        save(); presence();
      }, 5000);
    },
  },
});
console.log("Gram Trainer on :" + PORT, sql ? "(postgres)" : "(file)");
