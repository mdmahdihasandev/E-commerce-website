# FunGearBD — Project Audit: Unused Code & Frontend-to-Backend Migration List

এই ডকুমেন্টে প্রজেক্টের দুটি মূল বিষয় তালিকাভুক্ত করা হয়েছে:
1. **অব্যবহৃত কোড, ফাইল, ডিপেন্ডেন্সি ও অ্যাসেট (Unused Code & Assets)**
2. **যে কাজগুলো Backend-এ হওয়া উচিত কিন্তু বর্তমানে Frontend-এ হচ্ছে (Frontend vs Backend Responsibilities)**

---

## ১. অব্যবহৃত কোড ও ফাইল (Unused Code, Files & Assets)

> **নোট:** অব্যবহৃত ৩টি npm প্যাকেজ (`axios`, `framer-motion`, `sharp`) এবং পুরোনো `src/services/productApi.js` ইতিমধ্যেই `package.json` / কোডবেস থেকে সরিয়ে ফেলা হয়েছে (এবং API সার্ভিসটি `src/api/api.js`-এ একত্রিত করা হয়েছে)। নিচে থাকা ফাইলগুলো মূল রিপোজিটরি থেকে রয়ে যাওয়া অব্যবহৃত ফাইল, যেগুলো নিরাপদে ডিলিট করা যাবে:

### ক. অব্যবহৃত React কম্পোনেন্ট, পেজ, হুক ও স্লাইস
| ফাইল পাথ (`frontend/...`) | সাইজ | কেন অব্যবহৃত |
|---|---:|---|
| `src/components/DashboardLayout.jsx` | 1.7 KB | পুরোনো `/dashboard` লেআউট। `src/App.jsx`-এ `/dashboard/*` রুটগুলো এখন `/account`-এ রিডাইরেক্ট করা হয়, তাই এটি কোথাও ইমপোর্ট করা হয়নি। |
| `src/pages/dashboard/UserDashboard.jsx` | 2.6 KB | পুরোনো ইউজার ড্যাশবোর্ড পেজ; এর বদলে `src/pages/account/CustomerOverview.jsx` ব্যবহৃত হচ্ছে। |
| `src/pages/dashboard/OrderHistory.jsx` | 1.7 KB | পুরোনো অর্ডার পেজ; এর বদলে `src/pages/account/CustomerOrders.jsx` ব্যবহৃত হচ্ছে। |
| `src/pages/dashboard/OrderDetails.jsx` | 3.7 KB | পুরোনো অর্ডার ডিটেইলস; এর বদলে `src/pages/account/CustomerOrderDetails.jsx` ব্যবহৃত হচ্ছে। |
| `src/pages/dashboard/Setting.jsx` | 1.9 KB | পুরোনো সেটিংস পেজ; এর বদলে `CustomerProfile.jsx` / `CustomerPassword.jsx` ব্যবহৃত হচ্ছে। |
| `src/hooks/useDropdown.js` | 0.4 KB | কোনো কম্পোনেন্টেই ইমপোর্ট করা হয়নি। |
| `src/slices/counterSlice.js` | 0.8 KB | Redux Toolkit-এর ডিফল্ট টেমপ্লেট স্লাইস; `src/store.js`-এ রেজিস্টার করা নেই। |

### খ. অব্যবহৃত স্ট্যাটিক/অ্যাসেট ফাইল
> **নোট:** অব্যবহৃত ৫টি ইমেজ ফাইল (`public/icons.svg`, `public/favicon.svg`, `Fun Gear BD-02-01.png`, `Fun Gear BD-dark.png`, `Fun Gear BD-trimmed.png`) ইতিমধ্যেই ডিলিট করা হয়েছে।

| ফাইল পাথ (`frontend/...`) | সাইজ | মন্তব্য |
|---|---:|---|
| `src/assets/images/font/Poppins/` (১৩টি অব্যবহৃত `.ttf` ফাইল) | ~2.14 MB | `src/index.css`-এ শুধু `Regular (400)`, `Medium (500)`, `SemiBold (600)`, `Bold (700)`, `ExtraBold (800)` লোড করা আছে। বাকি `Thin`, `ExtraLight`, `Light`, `Black` এবং সব `Italic` ফাইল (`Poppins-*Italic.ttf`) অব্যবহৃত। |
| `src/assets/images/font/TiroBangla/TiroBangla-Italic.ttf` | 320.4 KB | `src/index.css`-এ শুধু `TiroBangla-Regular.ttf` লোড করা আছে। |

### গ. সাময়িক অফলাইন ফলব্যাক ফাইল (Backend যুক্ত হলে ডিলিট করা যাবে)
| ফাইল পাথ (`frontend/...`) | সাইজ | অবস্থা |
|---|---:|---|
| `src/data/dummyProducts.json` | 360.0 KB | বর্তমানে `src/api/api.js`-এ শুধু API ফেইল হলে ডায়নামিকভাবে লোড হয়। রিয়েল ব্যাকএন্ড ডাটাবেজ যুক্ত হলে এটি ডিলিট করা যাবে। |

### ঘ. রেফারেন্সে থেকে যাওয়া অব্যবহৃত এক্সপোর্ট
- `src/hooks/useTranslation.js` -> `getT(state)`: কোনো পেজ বা স্লাইসে বর্তমানে কল করা হচ্ছে না।
- `src/slices/storeDataSlice.js` -> `selectApprovedReviewsByProduct`: `Details.jsx` সরাসরি `selectReviews` দিয়ে ফিল্টার করে, এই সিলেক্টরটি অব্যবহৃত।

---

## ২. যে কাজগুলো Backend-এ হওয়া উচিত, কিন্তু এখন Frontend-এ হচ্ছে

বর্তমানে প্রজেক্টটি সম্পূর্ণ Frontend (`React + Redux + localStorage`) নির্ভর। ফলে ডেটা শুধু ব্যবহারকারীর নিজের ব্রাউজারে সেভ থাকে এবং সিকিউরিটি চেকগুলো ক্লায়েন্ট-সাইডে হয়। প্রোডাকশনে নেওয়ার আগে নিচের কাজগুলো অবশ্যই **Backend Server + Database (Node/Express/NestJS + PostgreSQL/MongoDB বা Supabase/Firebase)**-এ স্থানান্তর করতে হবে:

### ১. Authentication, Password Hashing ও Session Token
- **বর্তমানে যেখানে হচ্ছে:** `src/services/authService.js`, `src/services/storageService.js`, `src/slices/authSlice.js`
- **সমস্যা:**
  - `storageService.js`-এ ডেমো অ্যাডমিন ও ক্রেতার পাসওয়ার্ড (`Admin@123`, `Customer@123`) সরাসরি ক্লায়েন্ট কোডে সিড করা আছে।
  - `hashPassword()` একটি সাধারণ নন-ক্রিপ্টোগ্রাফিক হ্যাশ এবং `fg_jwt_*` একটি নকল টোকেন, যা `localStorage`-এ থাকে।
- **Backend-এ যা হতে হবে:**
  - `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`
  - সার্ভারে `bcrypt` / `argon2` দিয়ে পাসওয়ার্ড হ্যাশ করা এবং `HttpOnly Secure Cookie` বা আসল স্বাক্ষরিত JWT টোকেন ইস্যু করা।

### ২. Role-Based Access Control (RBAC) ও Admin সুরক্ষা
- **বর্তমানে যেখানে হচ্ছে:** `src/components/ProtectedRoute.jsx`, `src/slices/orderSlice.js` (`selectAdminOrders`), `src/services/authService.js` (`requireRole`)
- **সমস্যা:** ব্রাউজার DevTools থেকে `localStorage`-এর `user.role` পরিবর্তন করে `"admin"` বসালেই অ্যাডমিন ড্যাশবোর্ডে প্রবেশ করা সম্ভব।
- **Backend-এ যা হতে হবে:** প্রতিটি অ্যাডমিন API রাউটে (`/api/admin/*`) সার্ভার-সাইড মিডলওয়্যার দিয়ে JWT ভেরিফাই করে রোল (`admin` / `customer`) এবং অ্যাকাউন্ট স্ট্যাটাস (`active` / `blocked`) যাচাই করতে হবে।

### ৩. অর্ডার তৈরি, মূল্য হিসাব ও পেমেন্ট গেটওয়ে ভেরিফিকেশন
- **বর্তমানে যেখানে হচ্ছে:** `src/pages/Checkout.jsx`, `src/slices/orderSlice.js`, `src/pages/admin/AdminOrders.jsx`, `src/pages/admin/AdminPayments.jsx`
- **সমস্যা:**
  - অর্ডারের দাম (`subtotal`, `shippingFee`, `discount`, `total`) ব্রাউজারে হিসাব হচ্ছে — ফলে ক্লায়েন্ট সাইড থেকে দাম ম্যানিপুলেট করার ঝুঁকি থাকে।
  - bKash / Nagad / Card পেমেন্টের ক্ষেত্রে কোনো আসল গেটওয়ে কল না করেই `TXN-*` আইডি জেনারেট হয়ে `Paid` দেখাচ্ছে।
  - অর্ডার শুধু ব্যবহারকারীর নিজের ব্রাউজারের `localStorage`-এ সেভ হয়, অ্যাডমিন অন্য ডিভাইস থেকে সেই অর্ডার দেখতে পাবেন না।
- **Backend-এ যা হতে হবে:**
  - `POST /api/orders` — সার্ভারে ডাটাবেজের আসল দাম, ডেলিভারি চার্জ ও কুপন মিলিয়ে টোটাল হিসাব করতে হবে।
  - **SSLCommerz / bKash / Nagad** API ইন্টিগ্রেশন এবং Webhook / IPN ভেরিফিকেশনের মাধ্যমে `paymentStatus` আপডেট করতে হবে।
  - Steadfast / Pathao / RedX কুরিয়ার API-এর সাথে ট্র্যাকিং সিঙ্ক করা।

### ৪. কুপন ভ্যালিডেশন ও ব্যবহার সীমা নিয়ন্ত্রণ
- **বর্তমানে যেখানে হচ্ছে:** `src/slices/storeDataSlice.js` (`validateCouponCode`, `incrementCouponUsage`), `src/pages/admin/AdminCoupons.jsx`
- **সমস্যা:** সব কুপন কোড ও ডিসকাউন্ট রুল ব্রাউজারে চলে, এবং `usedCount` শুধু একটি ব্রাউজারের ভেতর বাড়ে।
- **Backend-এ যা হতে হবে:** `POST /api/coupons/validate` এবং অর্ডার কমপ্লিট হওয়ার সময় ডাটাবেজ ট্রানজ্যাকশনের ভেতর অ্যাটমিকভাবে `usedCount` বাড়ানো।

### ৫. ইনভেন্টরি ও স্টক কন্ট্রোল (Stock Concurrency)
- **বর্তমানে যেখানে হচ্ছে:** `src/slices/productSlice.js` (`decrementStockAfterOrder`, `updateProductStock`), `src/pages/admin/AdminInventory.jsx`
- **সমস্যা:** স্টক কমানো-বাড়ানো শুধু `localStorage`-এর `fg_product_overrides`-এ সেভ হয়। একই সাথে দুইজন ক্রেতা শেষ ১টি পণ্য অর্ডার করলে রেস কন্ডিশন হবে।
- **Backend-এ যা হতে হবে:** ডাটাবেজে অ্যাটোমিক স্টক ডিক্রিমেন্ট (`stock >= qty` চেকসহ ট্রানজ্যাকশন) এবং অ্যাডমিন ইনভেন্টরি API (`PATCH /api/admin/products/:id/stock`)।

### ৬. প্রোডাক্ট ক্যাটালগ, ক্যাটাগরি, ব্যানার ও স্টোর সেটিংস CMS
- **বর্তমানে যেখানে হচ্ছে:** `src/api/api.js`, `src/slices/productSlice.js`, `src/slices/storeDataSlice.js`, `src/pages/admin/*`
- **সমস্যা:** প্রোডাক্ট ডেটা থার্ড-পার্টি `dummyjson.com` থেকে আসে এবং অ্যাডমিন প্যানেল থেকে প্রোডাক্ট, ক্যাটাগরি, ব্যানার বা স্টোর সেটিংস এডিট করলে তা কেবল অ্যাডমিনের নিজস্ব ব্রাউজারে সেভ থাকে (অন্য ক্রেতারা দেখতে পান না)।
- **Backend-এ যা হতে হবে:**
  - প্রোডাক্ট, ক্যাটাগরি, হিরো ব্যানার ও স্টোর সেটিংস ডাটাবেজে সংরক্ষণ ও CRUD API (`GET/POST/PATCH/DELETE /api/products`, `/api/categories`, `/api/banners`, `/api/settings`)।
  - প্রোডাক্ট ইমেজ আপলোডের জন্য ক্লাউড স্টোরেজ (Cloudinary / AWS S3)।

### ৭. প্রোডাক্ট রিভিউ ও প্রশ্নোত্তর (Q&A) সংরক্ষণ ও মডারেশন
- **বর্তমানে যেখানে হচ্ছে:** `src/pages/Details.jsx`, `src/slices/storeDataSlice.js` (`addReview`, `addQuestion`), `src/pages/admin/AdminReviews.jsx`
- **সমস্যা:**
  - রিভিউ ও প্রশ্ন শুধু নিজস্ব ব্রাউজারে সেভ হয় (`fg_reviews`, `fg_questions`), অন্য ইউজাররা দেখতে পান না।
  - রিভিউ স্বয়ংক্রিয়ভাবে `approved` হয়ে যাচ্ছে এবং প্রশ্নের উত্তর (`answer`) দেওয়ার জন্য অ্যাডমিন API নেই।
- **Backend-এ যা হতে হবে:** `POST /api/products/:id/reviews`, `POST /api/products/:id/questions`, এবং অ্যাডমিন অ্যাপ্রুভাল/রিপ্লাই এন্ডপয়েন্ট।

### ৮. OTP যাচাই, পাসওয়ার্ড রিসেট ও Contact ফর্ম ইমেইল/SMS
- **বর্তমানে যেখানে হচ্ছে:** `src/pages/Forgot.jsx`, `src/pages/Reset.jsx`, `src/pages/Otp.jsx`, `src/pages/Contact.jsx`
- **সমস্যা:** এগুলো বর্তমানে শুধু স্ক্রিনে টোস্ট মেসেজ দেখায় — আসল ইমেইল/SMS OTP যায় না এবং Contact ফর্মের মেসেজ কোথাও সংরক্ষণ বা ইমেইল হয় না।
- **Backend-এ যা হতে হবে:**
  - `POST /api/auth/forgot-password`, `POST /api/auth/verify-otp`, `POST /api/auth/reset-password` (SMTP / Resend / SendGrid বা SMS গেটওয়ে সহ)।
  - `POST /api/contact` — সাপোর্ট টিকিট ডাটাবেজে সেভ ও অ্যাডমিনের কাছে নোটিফিকেশন পাঠানো।

### ৯. ক্রেতার কার্ট, উইশলিস্ট ও সেভড অ্যাড্রেস সিঙ্ক
- **বর্তমানে যেখানে হচ্ছে:** `src/slices/cartSlice.js`, `src/slices/wishlistSlice.js`, `src/pages/account/CustomerAddresses.jsx`
- **সমস্যা:** ডিভাইস বা ব্রাউজার বদলালে লগইন করা ক্রেতা তার কার্ট, উইশলিস্ট বা সেভ করা ডেলিভারি ঠিকানা দেখতে পাবেন না।
- **Backend-এ যা হতে হবে:** লগইন করা ইউজারের জন্য `/api/account/cart`, `/api/account/wishlist`, `/api/account/addresses` ডাটাবেজে সিঙ্ক রাখা।

### ১০. অ্যানালিটিক্স ও CSV রিপোর্ট জেনারেশন
- **বর্তমানে যেখানে হচ্ছে:** `src/pages/admin/AdminAnalytics.jsx`, `src/pages/admin/AdminOverview.jsx`, `src/pages/admin/AdminPayments.jsx`
- **সমস্যা:** সব রেভিনিউ, ক্যাটাগরি সেলস ও টপ-সেলিং হিসাব ব্রাউজারে লোকাল অর্ডার থেকে ক্যালকুলেট হচ্ছে — বড় ডাটাবেজে এটি ধীর হয়ে যাবে।
- **Backend-এ যা হতে হবে:** `GET /api/admin/analytics/summary` — সার্ভারে SQL/Mongo Aggregation কোয়েরির মাধ্যমে রিপোর্ট তৈরি করা।
