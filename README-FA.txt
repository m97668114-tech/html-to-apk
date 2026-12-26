پروژه آزمایشی تبدیل یک فایل HTML به APK

مهم:
- این نسخه فقط یک HTML مستقل را می‌پذیرد؛ CSS/JS/تصاویر باید داخل همان فایل باشند.
- حداکثر حجم فعلی 45KB است، چون فایل از GitHub repository_dispatch ارسال می‌شود.
- APK خروجی فعلاً Debug است و برای انتشار عمومی/مایکت باید امضای اختصاصی Release اضافه شود.
- توکن GitHub را هرگز داخل index.html قرار ندهید. فقط به عنوان Secret در Cloudflare Worker ذخیره شود.

فایل‌های مخزن:
1) همه فایل‌های این پوشه را در ریشه مخزن GitHub آپلود کنید.
2) در GitHub > Settings > Actions > General، گزینه Workflow permissions را روی Read repository contents بگذارید (برای این workflow کافی است).
3) در Cloudflare یک Worker بسازید و محتوای worker.js را در آن قرار دهید.
4) در Worker > Settings > Variables and Secrets این موارد را اضافه کنید:
   REPO_OWNER = نام کاربری GitHub
   REPO_NAME = html-to-apk
   GITHUB_TOKEN = یک Fine-grained Personal Access Token فقط برای همین مخزن با Contents: Read and write
5) آدرس Worker را در index.html به جای PASTE_YOUR_CLOUDFLARE_WORKER_URL_HERE قرار دهید.
6) index.html را با GitHub Pages منتشر کنید یا در سایت خودتان قرار دهید.
7) کاربر فایل HTML را انتخاب می‌کند؛ Worker فرایند GitHub Actions را آغاز می‌کند.
8) پس از پایان، در GitHub > Actions > آخرین اجرا > Artifacts فایل html-to-apk را دانلود کنید.

نکته امنیتی: مخزن Public است؛ هیچ توکنی را در فایل‌های مخزن قرار ندهید. اگر توکن لو رفت فوراً آن را باطل کنید.
