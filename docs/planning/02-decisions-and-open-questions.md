# Decisions and open questions

## Decided
- **Name:** Plazed. Domains and trademarks have not been checked yet.
- **What it is:** an app plus a web version that replaces the website for small and medium businesses.
- **Core flow:** a business sets up an account, customers find it by username, then order and pay inside the app with tap and confirm.
- **Money:** goes to the business's own account. The app never holds it.
- **Payment company:** will use one, such as Paystack, Moolre or Hubtel. (Edward first wanted no payment company, because Paystack holds the money and pays out the next day. He changed his mind after seeing that KFC Ghana's own checkout also runs through a payment company, DPO, in KFC's name. See `04-research-notes.md`.)
- **Setup:** must be very easy. For payments, a business only enters its payment details.
- **Trust:** customers order from businesses they already know.
- **Business pages:** each business picks a layout made for its category and selects what shows.
- **Everything in the app:** customers never have to leave it.
- **Shared links:** open in the web version, with a download banner at the top.
- **Categories:** food, clothing, beauty and grooming, cakes and caterers, cosmetics and accessories. Phones and electronics likely.
- **Market:** Ghana first.
- **Building:** Edward will build with Claude Code.

## Suggested in planning (not confirmed)
- **Shared checkout:** each business designs its own page, but the cart, checkout, payment, chat, order tracking and reviews work the same in every shop, so customers learn them once.
- **Phones and electronics:** stricter rules from day one, because the category attracts scams (fake or stolen phones, used phones sold as new). These are a verified seller, the condition (new, UK-used or refurbished), warranty terms, and the phone's unique ID number (IMEI) for used phones.
- **Web version:** a first-time visitor can complete an order on the web without installing the app, so the download banner must not block ordering. Shared links should show the business's name and photo in previews.
- **Launch:** start in one busy area near campus and set up the first businesses personally.
- **Delivery at first:** each business handles it, with its own rider or pickup.
- **Pricing:** free setup, a small percentage on each paid order, and a paid plan later for extras such as the business's own web address, promotions and sales stats.

## Open
1. **Payment company:** Paystack, Moolre or Hubtel. What we found:
   - Paystack Ghana charges 1.95% and pays out the next working day.
   - Hubtel says online checkout money reaches merchants every hour.
   - Moolre says money arrives immediately.

2. **How payment accounts are set up.** There are two options.
   - **A. Each business has its own account with the payment company**, like KFC Ghana. The money is fully in the business's name, and refunds and disputes are the business's. Each business must be verified by the payment company once. Paystack has documentation for a "Connect" product that lets an app onboard businesses through a setup link, but it looked like a test version and was not confirmed as live in Ghana. Paystack also has "starter" accounts for businesses that aren't registered.
   - **B. Payments run through the app's account and are split to each business automatically.** Setup is simplest, since the business only enters its payment details. But the app becomes the registered merchant, refunds come out of the app's payouts first, and it raises whether a Bank of Ghana licence is needed. Bank of Ghana lists collecting payments for many businesses as a licensed activity. This needs legal advice.

3. **How the app makes money:** a percentage of each order or a monthly fee. A percentage can be taken automatically when payments run through a payment company set up for it; a monthly fee fits if the app stays out of the payment flow.

4. **Delivery:** businesses use their own riders or pickup, or the app lets businesses book couriers from delivery companies. Yango Delivery and Swoove both work with businesses in Ghana.

5. **Phones and electronics:** in the first version or later, and which seller checks apply.

6. **Seller checks:** how to confirm who is behind each business account.

7. **Launch:** which area to start in, and how to get the first businesses on.
