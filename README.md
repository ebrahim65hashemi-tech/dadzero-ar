# DADZERO · AR

Public page for viewing the DADZERO vessel model in augmented reality, opened by QR code.

- iPhone / iPad: AR Quick Look (`.usdz`)
- Android: Google Scene Viewer (`.glb`)
- Computer: shows the QR code (`qr.svg`; `qr-print.png` for print)

Versions (pick one on the page, or open `#<name>` directly):

| Name | Content | Scale |
|---|---|---|
| `dadzero` | Whole ship floating on the water, with interior | 1:100 |
| `dadzero-decks` | Decks lifted apart | 1:100 |
| `deck-lower` | Below deck: engine room, generators, galley, stores | 1:75 |
| `deck-main` | Main deck: event hall with stage, lighting and seating | 1:75 |
| `deck-1` | Deck 1: VIP boxes, café, wheelhouse | 1:75 |
| `deck-2` | Deck 2: restaurant and VIP dining | 1:75 |
| `deck-roof` | Roof and Sun Deck | 1:75 |

The interior layout, colours and lighting are a proposal, not taken from interior drawings.
Model files and posters are generated with `tools/build-ar` in the main project (`node build-ar.mjs`, then `./make-posters.sh`).

## نمای سه‌بعدی با فلش و زوم

زیر تصویر کشتی هفت دکمه هست: چرخش به چپ و راست، نما از بالاتر و پایین‌تر، دورتر، نزدیک‌تر و برگشت به نمای اول. با باز شدن صفحه، روی هر دستگاهی، `viewer.js` و three.js (پوشه‌ی `vendor/`) و فایل `.glb` همان نسخه هم‌زمان بارگیری می‌شوند (کد با `modulepreload` و مدل با یک `fetch` از خودِ صفحه) و مدل زنده جای تصویر را می‌گیرد. روی آیفون، بعد از بالا آمدن نمای سه‌بعدی فایل `.usdz` همان نسخه هم در پس‌زمینه گرفته می‌شود تا «مشاهده در AR» از حافظه‌ی مرورگر باز شود. روی مدل می‌شود کشید؛ با صفحه‌کلید هم فلش‌ها، `+`، `-` و `0` کار می‌کنند.

دکمه‌ی گوشه‌ی تصویر نمای سه‌بعدی را تمام‌صفحه می‌کند (با همان فلش‌ها و زوم؛ `Esc` یا همان دکمه آن را می‌بندد). در حالت تمام‌صفحه با یک انگشت می‌شود مدل را به هر طرف چرخاند. زوم دوانگشتی در هر دو حالت کار می‌کند.

داخل خودِ نمای دوربین (AR Quick Look در آیفون و Scene Viewer در اندروید) نمی‌شود دکمه گذاشت، چون آن صفحه مال سیستم‌عامل است. آن‌جا چرخش و بزرگ‌نمایی با دو انگشت است.

three.js r170 با مجوز MIT در `vendor/` است (`vendor/LICENSE-three.txt`).

## تشخیص گوشی و مرورگر

- **Safari روی آیفون و آیپد:** دکمه‌ی «مشاهده در AR» مدل را در AR Quick Look باز می‌کند.
- **Chrome، Edge، Firefox، برنامه‌ی Google و DuckDuckGo روی آیفون:** همان دکمه کار می‌کند. این مرورگرها پشتیبانی `rel="ar"` را اعلام نمی‌کنند، برای همین از روی نامشان شناخته می‌شوند.
- **مرورگر داخل برنامه‌های دیگر روی آیفون (تلگرام، اینستاگرام و مانند آن‌ها):** آن‌جا آیفون مدل را بدون حالت AR باز می‌کند. صفحه به‌جای دکمه‌ی AR یک کادر نشان می‌دهد: «باز کردن در Safari» (نشانی `x-safari-https://`، از iOS 17) و «کپی لینک».
- **اندروید:** Scene Viewer گوگل.
- **کامپیوتر:** QR، لینک صفحه و فایل‌های مدل. فایل USDZ روی مک در Preview باز می‌شود و AR ندارد.

## وب‌اپ (نصب روی اندروید و آیفون)

صفحه یک وب‌اپ قابل‌نصب است: آیکن روی صفحه‌ی اصلی گوشی، باز شدن تمام‌صفحه و کار کردن بدون اینترنت.

- `manifest.webmanifest`: نام، رنگ‌ها و آیکن‌ها (`icon-192.png`، `icon-512.png`، `icon-maskable-512.png`). `apple-touch-icon.png` آیکن آیفون است.
- `sw.js`: حافظه‌ی آفلاین. خودِ صفحه از شبکه می‌آید تا تغییرها فوری دیده شوند، و اگر شبکه نبود یا بیش از ۳ ثانیه طول کشید نسخه‌ی ذخیره‌شده باز می‌شود. بقیه‌ی فایل‌ها (کد نمایشگر، مدل‌ها، تصویرها) اول از حافظه می‌آیند و در پس‌زمینه تازه می‌شوند. هر نسخه‌ی مدل بعد از اولین بار دیدن ذخیره می‌شود.
- بخش «نصب روی گوشی» در پایین صفحه: در اندروید دکمه‌ی نصب (اگر مرورگر اجازه بدهد) و در آیفون راهنمای Share ← Add to Home Screen. بعد از نصب این بخش دیده نمی‌شود.
- **اگر `viewer.js` را عوض کردید**، عدد `BUILD` در `index.html` و همان عدد در خط `modulepreload` بالای صفحه را یکی بالا ببرید؛ وگرنه نسخه‌ی قدیمی از حافظه می‌آید.
- برای دور ریختن همه‌ی فایل‌های ذخیره‌شده روی گوشی‌ها، نام `CACHE` در `sw.js` را عوض کنید.
- روی آیفون، داخل برنامه‌ی نصب‌شده ممکن است AR باز نشود؛ در آن صورت صفحه دکمه‌ی «باز کردن در Safari» را نشان می‌دهد (روی گوشی واقعی امتحان نشده).
