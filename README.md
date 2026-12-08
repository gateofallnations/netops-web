# NetOps Hub — نسخه وب

نسخه‌ی وب بر اساس نسخه‌ی اندروید، **بدون Service Worker** — بنابراین مشکل کش قدیمی وجود ندارد و هر بار نسخه‌ی تازه از سرور می‌آید. روی iPhone با «Add to Home Screen» به‌صورت اپ تمام‌صفحه اجرا می‌شود.

**آدرس:** https://gateofallnations.github.io/netops-web/

## چرا این نسخه؟

- فاقد `sw.js` است؛ عمداً کش آفلاین ندارد تا همیشه نسخه‌ی تازه بیاید.
- روی iOS با متادیتای `apple-mobile-web-app-*`، آیکون ۱۸۰ پیکسلی و تصاویر Launch نصب می‌شود.
- از همان Worker امن اندروید/PWA استفاده می‌کند: `netops-pwa-api` with KV binding.

## امکانات (معادل اندروید)

| صفحه | محتوا |
|---|---|
| Dashboard | هدر NetOps Hub، چیپهای سریع، KPI چهارتایی، FeatureCardها |
| Company Information | موجودی IP / vCenter / Rahkaran |
| Servers | لیست و جستجوی سرورها |
| Academy | ۸ رشته + ۱۶۵ مرجع CMD/CPL/Keywords/Quick Sheets |
| Helpdesk | دانشنامه (cheats)، تیکتها،reports، **عیبیابی شبکه (۵۳ سناریو)** |
| Phonebook | ۱۷۰ مخاطب + تماس مستقیم |
| Tools | ماشینحساب سابنت و پهنای باند |
| Users | کاربران، تغییر پسورد، حذف، لاگ ممیزی (Creator/Admin) |
| ویرایش | دفتر تلفن **همه نقشها** · Company Information **Creator/Admin** · سرورها ویرایش Editor+، حذف Creator/Admin |

## قواعد دسترسی (عین اندروید)

| عمل | Creator | Admin | Editor | Viewer |
|---|---|---|---|---|
| دفتر تلفن (add/edit/delete) | ✅ | ✅ | ✅ | ✅ |
| Company Information (IP/vCenter/Rahkaran) | ✅ | ✅ | ❌ | ❌ |
| سرورها — ویرایش | ✅ | ✅ | ✅ | ❌ |
| سرورها — حذف | ✅ | ✅ | ❌ | ❌ |
| دانشنامه/چیتشیت | ✅ | ✅ | ✅ | ❌ |
| تیکت — ساخت | ✅ | ✅ | ✅ | ✅ |
| تیکت — کامنت/وضعیت | ✅ | ✅ | ✅ | ❌ |
| تیکت — حذف | ✅ | ✅ | ❌ | ❌ |
| کاربران | ✅ | ✅ | ❌ | ❌ |
| حذف کاربر / لاگ / Cloudflare | ✅ | ❌ | ❌ | ❌ |
| تغییر پسورد خود | ✅ | ✅ | ✅ | ✅ |
| تغییر پسورد بقیه | ✅ | ❌ | ❌ | ❌ |
| Favorites / Search | علاقهمندیها، یادداشتها، جستجوی سراسری |
| Settings | ۵ پالت،glass ۱۰–۹۵٪، زبان FA/EN، صدا، موشن |

## استقرار

مخزن `gateofallnations/netops-web` روی GitHub Pages (branch `main`) است.

## فایلها

```
index.html          رابط
styles.css          توکنهای APK + والپیپر واقعی
app.js             全部 صفحهها و منطق
reference_library.json   ۱۶۵ مطلب مرجع
diagnostics.json    ۵۳ سناریوی عیبیابی (استخراج از NetworkProblems.kt اندروید)
wallpaper.jpg       والپیپر APK
```

> نکته: Data updates through the Cloudflare Worker; the website itself is static and always fresh.

## نصب روی iPhone

1. آدرس سایت را در **Safari** باز کن (Chrome روی iOS گزینه‌ی Add to Home Screen نمی‌دهد).
2. دکمه‌ی Share → **Add to Home Screen** → نام «NetOps Hub» → Add.
3. از آیکون صفحه‌ی خانه باز کن؛ تمام‌صفحه و بدون نوار آدرس اجرا می‌شود.

آیکون‌ها در `icons/` و تصاویر Launch در `splash/` هستند. بازتولید آن‌ها:

```powershell
pwsh -File tools/make-ios-assets.ps1 -WebDir . -SourceIcon <path-to-icon.jpg>
```

راهنمای کامل iOS و عیب‌یابی در `README-IOS.md` بسته‌ی تحویل آمده است.
