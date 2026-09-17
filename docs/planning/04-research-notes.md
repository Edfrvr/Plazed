# Research notes (September 2026)

Findings from web research during planning. Figures are as reported at the time and may change.

## How people buy from small businesses today
- Customers find sellers on Instagram, TikTok or WhatsApp status, chat on WhatsApp, pay by MoMo and a rider delivers. A Ghanaian marketer named this "So-Mo-Del" (social, mobile money, delivery).
- Across Africa, a 2019 survey found people shop on Facebook and Instagram more than on marketplaces.
- WhatsApp Business already lets a business show a product catalog inside the chat.
- MoMo Pay lets a customer pay a business by entering its merchant ID. MTN's MoMo Business App adds QR payments, invoices and sales tracking.

## What already exists in Ghana and the region
### Store builders: give a business a link, but not customers
- **Paystack Storefront:** a free online store for Paystack merchants in Ghana, Nigeria and South Africa.
- **Bumpa (Nigerian):** brings Instagram DMs into one app so sellers can send products, create orders and request payment. Its main markets are Nigeria and Ghana, and it entered Kenya in June 2026.
- **Catlog:** a store link shared on social media, with orders arriving in WhatsApp. It has merchants in Nigeria, Ghana, Kenya and South Africa.

### Apps with customers, but no social side
- **Hubtel:** the closest local player. Businesses list and sell on its marketplace, with delivery. Hubtel claims over 11.8 million transacting users.
- **Bolt Food and Chowdeck:** in-app ordering from restaurants and shops in Accra. Bolt Food added non-food vendors, and its non-restaurant orders more than doubled (July 2026 report). Chowdeck reached 1,000 daily orders in Accra within three months. Glovo left Ghana in 2024, and Jumia Food shut down in 2023.
- **Jiji (which bought Tonaton):** seller profiles and chat, but no payments or delivery. It earns from sellers paying for visibility.

### Early Ghana startups close to this idea
- **Swypit:** a test-version app where customers swipe short vendor videos, follow vendors and buy with MoMo or card. It takes a 3% commission and pays vendors through Paystack. Installed manually, not yet on the Play Store.
- **Panta:** multi-vendor stores with MoMo checkout. It holds the money until the buyer confirms delivery. Listed on Moolre's startup competition leaderboard.
- **SoldGH:** a marketplace app released in June 2026, with verified vendors and chat. Buyer and seller arrange payment and delivery themselves.

None of these had traction we could verify.

## Versions in mature markets
- **WeChat (China):** business accounts, mini-shops and payments, all inside the chat app.
- **Venmo (US):** a business gets its own profile with a separate username, and customers pay it in the app. The fee is 1.9% + $0.10 per payment, and customers can like and comment on purchases.
- **Shopify's Shop app:** customers follow brands and local stores, check out in one tap and track orders. It has over 50 million Android installs, and it worked because millions of Shopify stores already existed.
- **ChowNow (US):** restaurants pay a flat monthly fee instead of a commission and keep their own customer data. It doesn't provide delivery.
- **Owner.com (US):** a flat monthly fee with no per-order commission. It raised $120M at a $1B valuation (2025). It started out free for restaurants, with diners paying a 5% fee, and now bundles ordering with delivery, a website, marketing and loyalty.
- **Not in Ghana yet:** TikTok Shop runs in 24 markets across the Americas, Asia and Europe, none in Africa (August 2026). WhatsApp in-chat payments run in a few markets such as India, Brazil, Singapore and Mexico, and a recent test version showed work toward more countries, with no date.

## Warnings from others
- **Meta:** launched in-app checkout on Facebook and Instagram Shops in 2020 and made it mandatory for US shops, then reversed. It ended on September 4, 2025, and Meta stopped handling payments, orders and disputes.
- **Sky.Garden (Kenya):** 20,000 vendors signed up, but only 7,000 were active. It nearly shut down in 2022 and was bought by Lipa Later, which went into administration in March 2025 after failing to raise money.
- **Delivery-app commissions:** in Nigeria, Chowdeck's commission was reported at over 25% per order, and its Chowsmart menu takes 35%. This is the pain a low-fee tool can address.

## How KFC Ghana takes online orders
- KFC Ghana's app is published by Tictuk, an ordering platform owned by Yum! Brands, KFC's parent company. KFC Ghana itself is a franchise run by Masco Foods.
- At checkout, the customer is sent to DPO Group's payment page, which shows "KFC GHANA". DPO sends the MoMo PIN prompt to the customer's phone, and each payment carries a reference that starts with the branch name.
- DPO is owned by Network International. One comparison site lists DPO's payouts at 3–7 business days (not confirmed for Ghana).
- Who delivers orders from KFC's own app was not confirmed. KFC Ghana partnered with Glovo for delivery in 2020 and also sells through other delivery apps.
- **Lesson:** even KFC's money passes through a payment company first. What matters to a business is that the payment account is in its own name.

## Payments findings
- **The "pick two" limit.** Planning found that three things can't all be true at once: (1) the business only enters its payment details, (2) the customer pays with one tap and the payment is confirmed automatically, (3) no payment company sits in the middle. Any two are possible. Edward then chose to use a payment company.
- **Paystack Ghana:** 1.95% per local transaction, paid out to a bank or MoMo account the next working day.
- **Hubtel:** says online checkout money reaches merchants every hour.
- **Moolre:** says money arrives immediately. It accepts MTN MoMo, Telecel Cash and AT Money.
- **Split payments:** one payment is divided between accounts automatically. On Paystack, the app's account is the registered merchant, and refunds come out of the app's payouts first.
- **Paystack Connect:** documentation for a product where a business onboards through a setup link, payments go into the business's own account, the business carries refund and dispute risk, and the app can add a service fee. It looked like a test version with Nigerian examples and wasn't confirmed as live in Ghana.
- **Bank of Ghana:** collecting payments for many businesses is listed as a licensed activity. A "PSP Standard" licence exists for Ghanaian-owned companies working through a larger licensed provider. Needs legal advice before choosing option B in `02-decisions-and-open-questions.md`.

## Delivery findings
- **Yango Delivery:** in Accra and Tema since 2023, and Kumasi since February 2026. Businesses can request a courier, see the price and confirm from their own system.
- **Swoove:** a delivery service for businesses in Ghana and Kenya, with delivery cost estimates and live tracking.
