"""Открытие приложений на устройстве пользователя голосом/текстом («открой Инстаграм»).

Браузер/PWA не видит список установленных приложений, но может открыть их через ссылки-схемы (deep links).
Для каждого приложения: iOS-схема, Android-intent (откроет приложение или Play Market), десктоп-схема и запасная веб-страница.
"""
from __future__ import annotations

import json
import re

# ключ: (название, алиасы, ios, android-package|None, android-scheme, desktop, web)
_A = [
    ("instagram", "Instagram", "инстаграм инстаграмм инста instagram", "instagram://app", "com.instagram.android", "instagram", "", "https://instagram.com"),
    ("youtube", "YouTube", "ютуб youtube ютьюб", "youtube://", "com.google.android.youtube", "vnd.youtube", "", "https://youtube.com"),
    ("telegram", "Telegram", "телеграм телеграмм телега telegram тг", "tg://", "org.telegram.messenger", "tg", "tg://", "https://web.telegram.org"),
    ("whatsapp", "WhatsApp", "ватсап вотсап whatsapp ватсапп вацап", "whatsapp://", "com.whatsapp", "whatsapp", "whatsapp://", "https://web.whatsapp.com"),
    ("facebook", "Facebook", "фейсбук facebook фб", "fb://", "com.facebook.katana", "fb", "", "https://facebook.com"),
    ("messenger", "Messenger", "мессенджер messenger", "fb-messenger://", "com.facebook.orca", "fb-messenger", "", "https://messenger.com"),
    ("tiktok", "TikTok", "тикток tiktok тик ток", "snssdk1233://", "com.zhiliaoapp.musically", "snssdk1233", "", "https://tiktok.com"),
    ("twitter", "X (Twitter)", "твиттер twitter икс", "twitter://", "com.twitter.android", "twitter", "", "https://x.com"),
    ("snapchat", "Snapchat", "снапчат snapchat снап", "snapchat://", "com.snapchat.android", "snapchat", "", "https://snapchat.com"),
    ("spotify", "Spotify", "спотифай spotify", "spotify://", "com.spotify.music", "spotify", "spotify://", "https://open.spotify.com"),
    ("netflix", "Netflix", "нетфликс netflix", "nflx://", "com.netflix.mediaclient", "nflx", "", "https://netflix.com"),
    ("gmail", "Gmail", "гмейл gmail почта джимейл", "googlegmail://", "com.google.android.gm", "googlegmail", "mailto:", "https://mail.google.com"),
    ("maps", "Google Карты", "карты карта навигатор google maps гугл карты", "comgooglemaps://", "com.google.android.apps.maps", "geo", "", "https://maps.google.com"),
    ("chrome", "Chrome", "хром chrome браузер", "googlechrome://", "com.android.chrome", "googlechrome", "", "https://google.com"),
    ("google", "Google", "гугл google поиск", "", "com.google.android.googlequicksearchbox", "https", "", "https://google.com"),
    ("vk", "ВКонтакте", "вк вконтакте vk контакт", "vk://", "com.vkontakte.android", "vkontakte", "", "https://vk.com"),
    ("ok", "Одноклассники", "одноклассники ок ok.ru", "ok://", "ru.ok.android", "odnoklassniki", "", "https://ok.ru"),
    ("viber", "Viber", "вайбер viber", "viber://", "com.viber.voip", "viber", "viber://", "https://viber.com"),
    ("skype", "Skype", "скайп skype", "skype://", "com.skype.raider", "skype", "skype:", "https://web.skype.com"),
    ("zoom", "Zoom", "зум zoom", "zoomus://", "us.zoom.videomeetings", "zoomus", "zoommtg://", "https://zoom.us"),
    ("discord", "Discord", "дискорд discord", "discord://", "com.discord", "discord", "discord://", "https://discord.com/app"),
    ("linkedin", "LinkedIn", "линкедин linkedin", "linkedin://", "com.linkedin.android", "linkedin", "", "https://linkedin.com"),
    ("pinterest", "Pinterest", "пинтерест pinterest", "pinterest://", "com.pinterest", "pinterest", "", "https://pinterest.com"),
    ("reddit", "Reddit", "реддит reddit", "reddit://", "com.reddit.frontpage", "reddit", "", "https://reddit.com"),
    ("yandex", "Яндекс", "яндекс yandex", "yandexsearch://", "ru.yandex.searchplugin", "yandexsearch", "", "https://yandex.ru"),
    ("yandexmaps", "Яндекс Карты", "яндекс карты yandex maps", "yandexmaps://", "ru.yandex.yandexmaps", "yandexmaps", "", "https://yandex.ru/maps"),
    ("2gis", "2ГИС", "2гис 2gis дубльгис", "dgis://", "ru.dublgis.dgismobile", "dgis", "", "https://2gis.ru"),
    ("wechat", "WeChat", "вичат вечат wechat", "weixin://", "com.tencent.mm", "weixin", "", "https://web.wechat.com"),
    ("line", "LINE", "лайн line", "line://", "jp.naver.line.android", "line", "", "https://line.me"),
    ("signal", "Signal", "сигнал signal", "sgnl://", "org.thoughtcrime.securesms", "sgnl", "", "https://signal.org"),
    ("amazon", "Amazon", "амазон amazon", "amazon://", "com.amazon.mShop.android.shopping", "amazon", "", "https://amazon.com"),
    ("uber", "Uber", "убер uber", "uber://", "com.ubercab", "uber", "", "https://m.uber.com"),
    ("yandexgo", "Яндекс Go", "яндекс го такси яндекс такси такси", "yandextaxi://", "ru.yandex.taxi", "yandextaxi", "", "https://taxi.yandex.ru"),
    ("gdrive", "Google Диск", "диск google drive гугл диск", "googledrive://", "com.google.android.apps.docs", "googledrive", "", "https://drive.google.com"),
    ("photos", "Фото", "галерея фото photos фотографии", "photos-redirect://", "com.google.android.apps.photosgo", "googlephotos", "", "https://photos.google.com"),
    ("calendar", "Календарь", "календарь calendar", "calshow://", "com.google.android.calendar", "content", "outlookcal:", "https://calendar.google.com"),
    ("calculator", "Калькулятор", "калькулятор calculator", "calc://", "com.google.android.calculator", "", "calculator:", "https://www.google.com/search?q=calculator"),
    ("settings", "Настройки", "настройки settings", "App-Prefs:", "", "", "ms-settings:", ""),
    ("camera", "Камера", "камеру камера camera", "camera://", "", "", "microsoft.windows.camera:", ""),
    ("phone", "Телефон", "телефон набор номера звонилка", "tel:", "", "", "", ""),
    ("sms", "Сообщения", "смс sms сообщения", "sms:", "", "", "", ""),
    ("play", "Play Маркет", "плей маркет play market гугл плей", "itms-apps://", "com.android.vending", "market", "ms-windows-store:", "https://play.google.com"),
    ("appstore", "App Store", "апп стор app store аппстор", "itms-apps://", "", "", "", "https://apps.apple.com"),
]
APPS: dict[str, dict] = {}
for key, label, aliases, ios, pkg, scheme, desk, web in _A:
    APPS[key] = {"key": key, "label": label, "aliases": aliases.split(), "ios": ios, "pkg": pkg, "scheme": scheme, "desktop": desk, "web": web}

_OPEN = re.compile(r"^(?:пожалуйста\s+)?(?:открой|открыть|запусти|запустить|включи|зайди\s+(?:в|на)|заходи\s+(?:в|на)|перейди\s+(?:в|на)|покажи|open|launch|start|go\s+to)\s+(?:мне\s+|приложение\s+|app\s+|программу\s+|сайт\s+)?(.{2,40})$", re.I)


def _norm(t: str) -> str:
    return re.sub(r"[^a-zа-я0-9 .]", " ", t.lower().replace("ё", "е")).strip()


def find_app(name: str) -> dict | None:
    n = _norm(name)
    n = re.sub(r"\b(пожалуйста|плиз|мне|сейчас|быстро|в\s+телефоне|на\s+телефоне|на\s+устройстве)\b", " ", n).strip()
    n = re.sub(r"\s+", " ", n)
    if not n:
        return None
    for app in APPS.values():
        for al in app["aliases"] + [app["label"].lower()]:
            if n == al or n == al + "е" or n == al + "а":
                return app
    for app in APPS.values():  # «открой инстаграм и покажи» / «ютуб музыку»
        for al in sorted(app["aliases"], key=len, reverse=True):
            if len(al) >= 3 and re.search(rf"(?<![а-яa-z0-9]){re.escape(al)}(?![а-яa-z0-9])", n):
                return app
    return None


def parse_open(text: str) -> dict | None:
    m = _OPEN.match(_norm(text).replace("вуди", "").replace("woody", "").strip())
    if not m:
        return None
    return find_app(m.group(1))


def action_value(app: dict) -> str:
    return json.dumps({k: app[k] for k in ("key", "label", "ios", "pkg", "scheme", "desktop", "web")}, ensure_ascii=False)
