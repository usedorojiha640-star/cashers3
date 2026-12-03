CASHERS.EU
В VS Code откройте эту папку. В терминале PowerShell:
npm install
npm run dev
Откройте http://127.0.0.1:5173. Для остановки нажмите Ctrl+C.
Исходники находятся в src. Для обновления готовой версии выполните npm run build.
Готовую страницу можно также открыть двойным щелчком по dist/index.html.
Cloudflare Workers: имя проекта cashers-eu, команда сборки npm run build, команда деплоя npx wrangler deploy. Для другого имени Worker измените name в wrangler.jsonc.
Продажа клиентом USDT: +2,5%. Покупка клиентом USDT: −3%. База: 1 USDT = 1 USD.
Для PLN, EUR и CNY загружаются справочные курсы. При отсутствии данных показана пометка «демонстрационный курс».
