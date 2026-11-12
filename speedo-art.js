/* আমার কাজ · speedo-art.js — জিপিএস স্পিডোমিটারের নকশা (শুধু দেখানোর কাজ, কোনো হিসাব বা সংরক্ষণ নেই)
   ধাপ ৭.৯.২: বড় গোল গতিমিটার (SVG): দাগ, সংখ্যা ও কাঁটা।
   নির্ভর করে: speedo.js-এর spEl নয়, শুধু document। SP_MODES-এর মোড-নাম (walk, bus...) এখানে নিজের তালিকায় আছে, তাই speedo.js ছাড়াও এই ফাইল চলে (পরীক্ষা সহজ)।
   লোড হয় speedo.js-এর পরে (index.html ও sw.js-এ); speedo.js-এর spPage প্রথম ডাকের সময় sgMake আছে কি না দেখে, না থাকলে গতিমিটারের জায়গা খালিই থাকে। */

/* ───── ধাপ ৭.৯.২: বড় গোল গতিমিটার ─────
   ছবি: viewBox ২০০×২০০, কেন্দ্র (১০০,১০০), SVG (ক্যানভাস নয়): যেকোনো মাপে ঝকঝকে, থিমের রং CSS ভ্যারিয়েবল থেকে (আলো/অন্ধকার নিজে বদলায়), আর কাঁটা ঘোরাতে শুধু একটি transform বদলায়, পুরো ছবি আবার আঁকতে হয় না।
   কোণ: ওপর (উত্তর) থেকে ঘড়ির কাঁটার দিকে ডিগ্রি। স্কেল ২৭০° জুড়ে: শূন্য নিচের বাঁ দিকে (-১৩৫°), সর্বোচ্চ নিচের ডান দিকে (+১৩৫°), নিচের ৯০° খালি (ওখানে বড় সংখ্যা বসবে, ৭.৯.৬)।
   স্কেলের সর্বোচ্চ মান (sgMax): মোড ও এককভেদে, যাতে হাঁটার গতি (৫ কিমি/ঘণ্টা) ১২০-র স্কেলে নড়ে না ওঠে আর গাড়ির ১০০ কিমি/ঘণ্টা ১২-র স্কেলে ছিটকে না যায়:
     কিমি/ঘণ্টা: হাঁটা ১২ · দৌড় ২৪ · সাইকেল ৪৮ · মোটরসাইকেল ১২০ · বাস ১২০ · গাড়ি ১৬০ · ট্রেন ১৬০ · লঞ্চ ৬০ · মোড ঠিক হয়নি ১২০
     মাইল/ঘণ্টা: ৮ · ১৬ · ৩২ · ৮০ · ৮০ · ১০০ · ১০০ · ৪০ · ৮০
   দুই এককের সংখ্যাই "গোল", তাই দাগ ও সংখ্যা সবসময় পূর্ণসংখ্যা। স্কেলের চেয়ে বেশি গতি এলে কাঁটা শেষ দাগে আটকে থাকে (ছাড়ায় না), বড় সংখ্যায় আসল গতিই দেখাবে (৭.৯.৬)।
   বড় দাগ (সংখ্যাসহ) সর্বোচ্চ ৮ ঘরের মধ্যে (sgStep): ১২→২, ২৪→৪, ৪৮→৮, ১২০→২০, ১৬০→২০, ৬০→১০, ৮→১, ১৬→২, ৩২→৪, ৮০→১০, ১০০→২০, ৪০→৫। ছোট দাগ প্রতি বড় ঘরে ২টি বা ৫টি (ধাপ ৫-এর গুণিতক হলে ৫, নইলে ২, ধাপ ১ হলে ছোট দাগ নেই)।
   সংখ্যা বাংলা অঙ্কে (sgBn)।
   ফাংশন (সবই কিছু লেখে না, ত্রুটি ছোড়ে না; সরল ফাংশন document ছাড়াও চলে):
     sgMax(মোড, একক) → স্কেলের সর্বোচ্চ। মোড অচেনা বা না থাকলে "ঠিক হয়নি"-র মান, একক অচেনা হলে "kmh"।
     sgStep(max) → {major, per} (বড় দাগের ব্যবধান, প্রতি বড় ঘরে কয় ঘর)।
     sgTicks(max) → [{v, a, major}] ০ থেকে max পর্যন্ত সব দাগ (শুরু ও শেষ সহ), a = কোণ।
     sgAngle(v, max) → কোণ -১৩৫..১৩৫। v অবৈধ (সংখ্যা না, ঋণাত্মক, NaN) হলে -১৩৫ (শূন্য), v>max হলে ১৩৫।
     sgPolar(r, a) → [x, y] (২ দশমিক ঘরে), sgArc(r, a0, a1) → SVG পথের লেখা।
     sgBn(n) → বাংলা অঙ্কের লেখা।
     sgMake(opts) → গতিমিটারের হাতিয়ার {el, set(v), setScale(max), max(), angle(), value()}; el = SVG উপাদান (পাতার .sp-gauge-এ বসানো ডাকনেওয়ালার কাজ, speedo.js-এর spPage করে)।
        opts.max (ধনাত্মক সংখ্যা) নয়তো opts.mode ও opts.unit দিয়ে sgMax; opts.value শুরুর গতি (এককে, শুরুর মান ০)।
        set(v) কাঁটা সরায় (কোনো অ্যানিমেশন নেই, মসৃণ চলা ৭.৯.৪-এ)। setScale(max) দাগ ও সংখ্যা নতুন করে আঁকে, কাঁটা একই গতিতে থাকে (নতুন স্কেলে নতুন কোণে)। অবৈধ max হলে কিছু বদলায় না।
        document না থাকলে বা SVG বানানো না গেলে null (ত্রুটি logErr-এ)।
   ধাপ ৭.৯.৩: ঝকঝকে গ্রেডিয়েন্টের পটভূমি, মোডের রঙে বদলায়। ছবি আঁকা CSS-এ (.sp-hero ও .sp-gauge::before/::after, styles.css), এখানে শুধু রং বসানো:
     sgRgb("#rrggbb") → "r,g,b" (০..২৫৫), অবৈধ হলে null (শুধু ৬ অঙ্কের হেক্স, বড়-ছোট দুই হাতের)।
     sgSkin(উপাদান, রং) → রং বৈধ হলে উপাদানে CSS ভ্যারিয়েবল --sp-c (রং) ও --sp-rgb (r,g,b) বসায় ও data-skin="1", true ফেরে; অবৈধ বা না থাকলে (মোড ঠিক হয়নি) দুটিই সরায় ও data-skin="0" (তখন CSS থিমের নিজের রং নেয়, কোনো মোডের রং ধার করা হয় না), false ফেরে। উপাদান ভুল হলে false। ত্রুটি ছোড়ে না।
     রং বসে পাতার মূল উপাদানে (.sp-page), তাই ভেতরের সব (পটভূমি, ঝলক, কাঁটা) একসঙ্গে বদলায়। মোড বদলের পর spPaintPage(spUi) আবার ডাকলেই রং ও স্কেল মেলে।
   ধাপ ৭.৯.৪: কাঁটার মসৃণ ছুটে চলা (ধীরে বাড়ে/কমে, লাফায় না)।
     দুটি মান আলাদা রাখা হয়: লক্ষ্য (শেষ জানানো গতি) আর দেখানো (কাঁটা এখন যেখানে)। হাতিয়ার:
       glide(v)    লক্ষ্য বদলায়, কাঁটা মসৃণভাবে সেদিকে চলে (জিপিএসের প্রতিটি নতুন গতিতে এটি ডাকা হবে)। নড়াচড়া কমানো চালু থাকলে বা নড়াচড়ার ব্যবস্থা (requestAnimationFrame) না থাকলে set-এর মতো সঙ্গে সঙ্গে পৌঁছায়।
       set(v)      লক্ষ্য ও দেখানো দুটোই সঙ্গে সঙ্গে বসায়, চলতি নড়াচড়া বাতিল (শুরুতে বা পাতা খোলায়)।
       stop()      নড়াচড়া থামায় (পাতা ছাড়ার সময়), কাঁটা সঙ্গে সঙ্গে লক্ষ্যে বসে, অবস্থা ঠিক থাকে।
       value()     লক্ষ্য গতি · shown() দেখানো গতি (কাঁটা এখন যে গতির দাগে) · angle() দেখানো কোণ · animating() নড়াচড়া চলছে কি না।
     গতির নিয়ম sgEase(দেখানো, লক্ষ্য, dt, max): প্রতি ফ্রেমে ফাঁকের একটি অংশ পেরোয় (e-র ঘাত): অংশ = ১ − e^(−dt/SG_TAU), SG_TAU = ২২০ ms, তাই ফ্রেমের হার যা-ই হোক একই গতি (৬০ বা ৩০ ফ্রেমে একই সময়ে পৌঁছায়), শুরুতে দ্রুত, শেষে ধীর। ফাঁক স্কেলের ০.০৫%-এর কম হলে সরাসরি লক্ষ্যে বসে (অনন্ত কাছাকাছি ঘোরা থামাতে)। dt সর্বোচ্চ SG_DT_MAX (১০০ ms) ধরা হয়, নইলে পাতা লুকিয়ে ফিরলে কাঁটা এক লাফে চলে যেত। স্কেল বদলালে (setScale) দেখানো ও লক্ষ্য গতি একই থাকে, কাঁটা নতুন কোণে বসে, নড়াচড়া চললে চলতে থাকে।
     নড়াচড়া কমানো: html-এ data-lite থাকলে বা ডিভাইসের prefers-reduced-motion: reduce চালু থাকলে (sgMotionOff, namaz-এর pzMotionOff-এর মতো) glide লাফিয়ে বসে। সেটিংয়ে আলাদা সুইচ (rm) ৭.৯.১২-এ হয়েছে: speedo.js-এর spMotionApply sgCalmSet(true) ডাকলে এখানেও নড়াচড়া বন্ধ।
     opts.raf / opts.caf (পরীক্ষার জন্য, না দিলে window-এর requestAnimationFrame / cancelAnimationFrame)। ত্রুটি ছোড়ে না (লগে যায়, নড়াচড়া থামে ও কাঁটা লক্ষ্যে বসে)।
   ধাপ ৭.৯.৫: গতি বাড়লে রঙ নীল → সবুজ → কমলা → লাল।
     রং ঠিক হয় স্কেলের কত অংশে কাঁটা আছে তা দিয়ে (গতি ÷ সর্বোচ্চ), তাই হাঁটার স্কেলে ১২ আর ট্রেনের স্কেলে ১৬০ দুটোই লাল, আর দুই এককে একই। চার থামে (০, ⅓, ⅔, ১): নীল #3b82f6, সবুজ #22c55e, কমলা #f97316, লাল #ef4444; মাঝের মান RGB-তে মসৃণ মেশানো (ঝটকা নেই)। আলো ও অন্ধকার দুই থিমেই পড়া যায় এমন মাঝারি রং।
     sgSpeedColor(v, max) → "#rrggbb"। v অবৈধ বা ≤ ০ হলে নীল, v ≥ max হলে লাল; max অবৈধ হলে নীল। কিছু লেখে না, ত্রুটি ছোড়ে না।
     sgMake-এর হাতিয়ারে color() = দেখানো গতির (shown) রং। প্রতিটি আঁকার সময় (set, glide-এর প্রতি ফ্রেম, stop, setScale) রং ও "গতির চাপ" (.sp-g-val, শূন্য থেকে কাঁটার কোণ পর্যন্ত ট্র্যাকের ওপর রঙিন রেখা) নতুন হয়: CSS ভ্যারিয়েবল --sp-s বসে SVG-তে ও তার মূল উপাদানে (.sp-gauge, যাতে বড় সংখ্যাও একই রঙে হয়)। কাঁটা, হাব, চাপ ও বড় সংখ্যা var(--sp-s)-এ, না থাকলে আগের মতো মোডের রং (--sp-c) বা থিমের (--accent)। পটভূমি (৭.৯.৩) মোডের রঙেই থাকে, গতির রঙ শুধু কাঁটা ও সংখ্যায়।
     চাপ SVG-র শেষ সন্তান (কাঁটার ওপরে নয়, কারণ ব্যাসার্ধ ৯৪, কাঁটা ও সংখ্যার বলয়ের অনেক বাইরে), যাতে আগের সন্তানের ক্রম বদলায় না। কাঁটা শূন্যে থাকলে চাপ লুকানো (data-on="0")।
   ধাপ ৭.৯.৬: মাঝে বড় ডিজিটাল গতির সংখ্যা (বাংলা অঙ্কে, বদলের অ্যানিমেশনসহ)।
     sgShow(v) → দেখানোর পূর্ণসংখ্যা (কাছের পূর্ণসংখ্যায় গোল; অবৈধ, NaN বা ≤ ০ হলে ০, "-০" কখনো নয়)। sgNumText(v) = sgBn(sgShow(v)), যেমন ৪৬.৭ → "৪৭"।
     sgMake-এর opts.num (একটি উপাদান, speedo.js-এ P.num) থাকলে প্রতিবার আঁকার সময় তার লেখা বসে দেখানো (shown) গতির সংখ্যা। কাঁটা মসৃণ ছুটলে (৭.৯.৪) সংখ্যাও একই ছন্দে গুনে গুনে বদলায় (অ্যানিমেশন আলাদা নেই, তাই কাঁটা ও সংখ্যা কখনো আলাদা হয় না)। লেখা না বদলালে আবার লেখা হয় না। নড়াচড়া কমানো চালু থাকলে সঙ্গে সঙ্গে লক্ষ্যে বসে। রং ৭.৯.৫-এর --sp-s। ত্রুটি ছোড়ে না।
   ধাপ ৭.৯.৭: নিচের ছোট তথ্যের সারি (সর্বোচ্চ গতি, দূরত্ব, সময়, গড় গতি): এখানে শুধু দেখানোর লেখা বানানো (সংখ্যা বাংলা অঙ্কে, দশমিক বিন্দু "."), হিসাব নয়; ঘরে বসানো speedo.js-এর spStatsPaint-এ।
     sgFmtSpeed(মি/সে, একক) → {n, u} বা null। n = এককে বদলানো গতি (কিমি/ঘণ্টা ×৩.৬, মাইল/ঘণ্টা ×৩৬০০÷১৬০৯.৩৪৪; একক অচেনা হলে কিমি/ঘণ্টা), ১০০-র নিচে ১ দশমিক ঘর ("২২.৫"), ১০০ বা বেশি হলে পূর্ণসংখ্যা। u = "কিমি/ঘণ্টা" বা "মাইল/ঘণ্টা"। মান অবৈধ (সংখ্যা না, ঋণাত্মক, অসীম) হলে null।
     sgFmtDist(মিটার, একক) → {n, u} বা null। কিমি-এককে: ৯৯৯.৫ মিটারের নিচে পূর্ণ মিটার (u "মিটার"), তার ওপরে কিমি (১০-র নিচে ২ দশমিক ঘর, ১০০-র নিচে ১, নইলে পূর্ণ; u "কিমি")। মাইল-এককে: সবসময় মাইল (একই দশমিক নিয়ম; u "মাইল")। অবৈধ হলে null।
     sgFmtTime(সেকেন্ড) → "মিমি:সেসে" (এক ঘণ্টার নিচে, "০৫:২০") বা "ঘ:মিমি:সেসে" ("১:০৫:২০"), পূর্ণ সেকেন্ডে নামানো। অবৈধ বা ঋণাত্মক হলে null।
   ধাপ ৭.৯.৮: দিকের কম্পাস: ঘুরে যাওয়া তীর ও বাংলায় দিকের নাম (উত্তর, উত্তর-পূর্ব ... ৮ দিক)।
     sgDirName(ডিগ্রি) → বাংলা নাম বা null (সংখ্যা না/অসীম হলে)। ডিগ্রি যেকোনো সংখ্যা (৩৬০-এর বেশি বা ঋণাত্মকও চলে), উত্তর = ০°, পূর্ব = ৯০° (ঘড়ির কাঁটার দিকে)। ৮ দিক, প্রতিটি ৪৫° জুড়ে (উত্তর = ৩৩৭.৫° থেকে ২২.৫° এর আগে পর্যন্ত)। speedo-core.js-এর scDirBn-এর সঙ্গে একই ফল, কিন্তু এই ফাইল একা চলে।
     sgCompassMake(opts) → {el, set(ডিগ্রি), deg(), name(), angle(), has()} বা null (document না থাকলে)। el = .sp-cmp (ছোট গোল SVG: বলয়, উত্তরের চিহ্ন "উ", তীর, আর পাশে দিকের নাম); পাতার .sp-compass-এ বসানো ডাকনেওয়ালার কাজ।
       set(ডিগ্রি): দিক জানা থাকলে তীর ওই দিকে ঘোরে আর নাম বদলায়। তীর সবসময় ছোট পথে ঘোরে (৩৫৮° থেকে ২°-এ গেলে ৪° এগোয়, ৩৫৬° পিছোয় না), তাই angle() একটানা বাড়ে-কমে (০..৩৬০-এ আটকে নয়)। ঘোরার মসৃণতা CSS-এর transition (প্রায় ০.৩ সে); নড়াচড়া কমানো চালু থাকলে (prefers-reduced-motion বা html-এ data-lite) transition বন্ধ, তীর লাফিয়ে বসে। অবৈধ (null, NaN, সংখ্যা না) হলে "দিক জানা নেই": তীর ঝাপসা (data-on="0"), নাম "—", তীর শেষ জায়গাতেই থাকে (ছিটকে ০-তে যায় না), নতুন বৈধ দিক এলে আবার সেখান থেকেই ঘোরে।
       deg() = শেষ বৈধ দিক (০..৩৬০-এর মধ্যে, গোল করা নয়) বা null · name() = এখনকার নাম বা null · angle() = তীরের একটানা কোণ · has() = দিক জানা আছে কি না।
     থেমে থাকলে বা খুব ধীরে গেলে জিপিএসের heading ভরসার নয়: কখন set(null) ডাকা হবে তা ডাকনেওয়ালার কাজ (পরের ধাপে সংযোগের সময়, ধীর গতিতে শেষ দিক রাখা হবে)।
   ধাপ ৭.৯.৯: সিগন্যালের মানের ছোট সূচক (তিন দাগ ও পাশে নাম)।
     sgSignalMake() → {el, set(q), bars(), code(), name()} বা null (document না থাকলে)। el = .sp-sig (তিনটি দাগ, ছোট থেকে বড়, আর পাশে নাম); পাতার .sp-signal-এ বসানো ডাকনেওয়ালার কাজ।
       set(q): q = speedo.js-এর spSigQ-র ফল {code, bn, bars}। code "good" → ৩ দাগ জ্বলে, "fair" → ২, "weak" → ১ (নাম "ভালো", "মোটামুটি", "দুর্বল", রং সবুজ, কমলা, লাল, CSS-এর data-q দিয়ে)। কোড বা bars অবৈধ বা q না থাকলে "সিগন্যালের খবর নেই": ০ দাগ, নাম "—", ধূসর (data-q="none")। bars ০..৩-এ সীমিত (পূর্ণসংখ্যা), নাম code থেকে এই ফাইলের নিজের তালিকা থেকে (q.bn অবিশ্বাস্য হলে)।
       bars() = জ্বলা দাগ (০..৩) · code() = "good"/"fair"/"weak" বা null · name() = নাম বা null।
       অ্যাক্সেসিবিলিটি: el-এ role="img" ও aria-label "সিগন্যাল: <নাম>" (খবর না থাকলে "সিগন্যাল: জানা নেই")।
   ধাপ ৭.৯.১০: শুরু/থামা বাটনে স্পন্দনের (pulse) অ্যানিমেশন।
     sgCtlMake(opts) → {el, set(অবস্থা, o), state(), on(h), tapMain(), tapEnd(), ask()} বা null (document না থাকলে)। el = .sp-ctl-row: বড় গোল মূল বাটন (.sp-go) আর পাশে ছোট "শেষ" বাটন (.sp-end)। পাতার .sp-ctl-এ বসানো ডাকনেওয়ালার কাজ।
       অবস্থা (ট্রিপের অবস্থার সঙ্গে মেলানো, ৭.৬.১): "idle" ট্রিপ নেই → মূল বাটনে "শুরু", ধীর স্পন্দন (ডাকছে); "run" চলছে → "বিরতি", দ্রুত স্পন্দন (রেকর্ড চলছে, জীবন্ত); "pause" বিরতি → "আবার শুরু", স্পন্দন নেই (শান্ত); "off" বন্ধ (জিপিএস চালানো যাচ্ছে না, ৭.২) → "শুরু", ধূসর, disabled, চাপলে কিছু হয় না। অবৈধ অবস্থা "off" ধরা হয় (ভুল হলে নিরাপদ দিকে)।
       "শেষ" বাটন শুধু "run" ও "pause"-এ দেখা যায় (hidden নইলে)। set(অবস্থা, {ask: true}) হলে সে বাটনে "নিশ্চিত করুন" (দুই ধাপে শেষ, ৭.৬.৪-এর spEndGuard-এর "ask" অবস্থার সঙ্গে মেলে) ও data-ask="1" (লাল)। ask অন্য অবস্থায় বা না দিলে মোছা।
       on({main, end}): চাপলে ডাকার ফাংশন। main(অবস্থা) = চাপার সময়ের অবস্থা সহ, end() = শেষ চাপ। opts.onMain/opts.onEnd দিয়েও একই। বাটন চাপলে tapMain()/tapEnd() ডাকে (পরীক্ষায় সরাসরিও ডাকা যায়); "off"-এ বা "শেষ" লুকানো অবস্থায় কিছু ডাকে না। ফাংশনের ত্রুটি লগে যায়, ছোড়ে না। ফাংশন না থাকলে চুপচাপ।
       স্পন্দন শুধু CSS-এর (গোল বলয় ছড়িয়ে মিলিয়ে যায়, transform ও opacity, ব্যাটারি-বান্ধব)। নড়াচড়া কমানো চালু থাকলে (prefers-reduced-motion বা html-এ data-lite) স্পন্দন নেই। রং মোডের রঙে (--sp-c, না থাকলে --accent)। অ্যাক্সেসিবিলিটি: বাটনের aria-label ও লেখা একই, "শুরু"-তে aria-pressed নেই (ক্রিয়া বাটন)।
   ধাপ ৭.৯.১১: নতুন সর্বোচ্চ গতি হলে ঝলক ও ছোট কম্পন।
     সিদ্ধান্ত নেয় sgRecMake (কখন "নতুন রেকর্ড"), দেখায় sgFlash (ঝলক), কাঁপায় sgBuzz।
     sgRecMake(opts) → {feed(v, now), best(), reset(best)}। v = মি/সে, now = ms (না দিলে Date.now())।
       feed true ফেরে (রেকর্ড-ঘটনা) যখন সবগুলো মেলে: v বৈধ (সংখ্যা, ≥০, সসীম) · v > এখনকার সর্বোচ্চ (best) · আগের সর্বোচ্চ ≥ minV (শুরুতে ০ থেকে ওঠার সময় প্রতিটি বাড়তি গতিই "রেকর্ড", তাই ঝলক নয়; শুরুর মান ১ মি/সে ≈ ৩.৬ কিমি/ঘণ্টা) · শেষ ঘটনার পর অন্তত gapMs (শুরুর মান ৮ সেকেন্ড, নইলে টানা গতি বাড়ার সময় প্রতি সেকেন্ডে ঝলকাত)। best সবসময় বাড়ে (ঘটনা না হলেও), তাই ঝলক চাপা পড়লেও রেকর্ড হারায় না। অবৈধ v-তে কিছু বদলায় না, false।
       best() = এখনকার সর্বোচ্চ (মি/সে, শুরুতে opts.best বা ০) · reset(best) = নতুন ট্রিপে শূন্য থেকে (বা চলতি ট্রিপ ফেরানোর সময় ট্রিপের সর্বোচ্চ t.x থেকে), শেষ ঘটনার সময়ও মোছে। opts: minV, gapMs (ধনাত্মক সংখ্যা, অবৈধ হলে শুরুর মান), best। ত্রুটি ছোড়ে না।
     sgFlash(উপাদান) → true/false। একবারের ঝলক (CSS animation): data-flash "a" ও "b"-তে পালা করে বদলায় (দুটি আলাদা keyframes, তাই সঙ্গে সঙ্গে দুবার ডাকলেও অ্যানিমেশন নতুন করে শুরু হয়, জোর করে reflow লাগে না)। উপাদান ভুল হলে false। নড়াচড়া কমানো চালু থাকলে CSS ঝলক দেখায় না (বদল তবুও বসে)।
     sgBuzz() → true/false: navigator.vibrate([৩০, ৪০, ৩০]) (ছোট দুই কম্পন)। vibrate না থাকলে, নড়াচড়া কমানো চালু থাকলে (sgMotionOff), বা ত্রুটি হলে false (কিছু ছোড়ে না)। iPhone-এ কম্পন নেই, ঝলক একাই।
     speedo.js-এর spRecordFeed(P, v, now): জিপিএসের প্রতিটি নতুন গতিতে ডাকা হবে; ঘটনা হলে সর্বোচ্চ-গতির ঘর (P.stats.max) ও গতিমিটারে (P.gauge) ঝলক ও কম্পন।
   রং ও চেহারা styles.css-এ (.sp-g-*, .sp-cmp, .sp-c-*, .sp-sig, .sp-sg-*, .sp-ctl-row, .sp-go, .sp-end, [data-flash])। কাঁটার রং var(--sp-c), না থাকলে var(--accent): মোডের রঙে বদলানো (৭.৯.৩) ও গতির রঙে (৭.৯.৫) পরে এই এক ভ্যারিয়েবল বদলালেই হবে। */
var SG_A0=-135,SG_SPAN=270,SG_C=100;
var SG_MAX={
kmh:{walk:12,run:24,cycle:48,moto:120,bus:120,car:160,train:160,boat:60,none:120},
mph:{walk:8,run:16,cycle:32,moto:80,bus:80,car:100,train:100,boat:40,none:80}};
var SG_STEPS=[1,2,4,5,8,10,20,25,40];
var SG_MAJOR_MAX=8;
/* ব্যাসার্ধ (১০০ এককের ছবিতে): বাইরে থেকে ভেতরে খোলা পথ → দাগ → সংখ্যা → কাঁটার ডগা। কাঁটা সংখ্যার বলয়ের ভেতরে থামে, তাই কখনো সংখ্যা ঢাকে না (শূন্যের সময় "০" পড়া যায়) */
var SG_TAU=220,SG_DT_MAX=100,SG_EPS=0.0005;
var SG_R={track:94,tickOut:86,majIn:76,minIn:81,label:66,tip:56,tail:12};

/* ───── ধাপ ৭.৯.৫: গতির রং ───── */
var SG_RAMP=[[59,130,246],[34,197,94],[249,115,22],[239,68,68]];
function sgHex2(n){var h=Math.round(n).toString(16);return h.length<2?"0"+h:h}
function sgSpeedColor(v,max){
var f=!sgOkMax(max)||typeof v!=="number"||!isFinite(v)||v<=0?0:(v>=max?1:v/max);
var x=f*(SG_RAMP.length-1),i=Math.min(Math.floor(x),SG_RAMP.length-2),u=x-i,a=SG_RAMP[i],b=SG_RAMP[i+1];
return "#"+sgHex2(a[0]+(b[0]-a[0])*u)+sgHex2(a[1]+(b[1]-a[1])*u)+sgHex2(a[2]+(b[2]-a[2])*u)}

function sgErr(w,e){if(typeof logErr==="function")logErr(w,e)}

function sgMax(mode,unit){
var u=unit==="mph"?"mph":"kmh";
var t=SG_MAX[u];
return Object.prototype.hasOwnProperty.call(t,mode)&&mode!=="none"?t[mode]:t.none}

function sgOkMax(m){return typeof m==="number"&&isFinite(m)&&m>0}

function sgStep(max){
if(!sgOkMax(max))return {major:1,per:1};
for(var i=0;i<SG_STEPS.length;i++){
var s=SG_STEPS[i];
if(max%s===0&&max/s<=SG_MAJOR_MAX)return {major:s,per:s===1?1:(s%5===0?5:2)}}
return {major:max/4,per:1}}

function sgAngle(v,max){
if(!sgOkMax(max)||typeof v!=="number"||!isFinite(v)||v<=0)return SG_A0;
return v>=max?SG_A0+SG_SPAN:SG_A0+SG_SPAN*v/max}

function sgTicks(max){
var out=[];
if(!sgOkMax(max))return out;
var st=sgStep(max),n=Math.round(max/st.major*st.per);
for(var i=0;i<=n;i++){
var v=i*st.major/st.per;
out.push({v:v,a:sgAngle(v,max),major:i%st.per===0})}
return out}

function sgR2(x){return Math.round(x*100)/100}
function sgPolar(r,a){
var t=a*Math.PI/180;
return [sgR2(SG_C+r*Math.sin(t)),sgR2(SG_C-r*Math.cos(t))]}

function sgArc(r,a0,a1){
var p=sgPolar(r,a0),q=sgPolar(r,a1);
return "M"+p[0]+" "+p[1]+" A"+r+" "+r+" 0 "+(Math.abs(a1-a0)>180?1:0)+" 1 "+q[0]+" "+q[1]}

var SG_DIG="০১২৩৪৫৬৭৮৯";
function sgBn(n){return String(n).replace(/[0-9]/g,function(d){return SG_DIG.charAt(+d)})}

/* ছবির উপাদান (SVG নামস্থানে) */
function sgNode(tag,attrs,cls){
var e=document.createElementNS("http://www.w3.org/2000/svg",tag),k;
if(cls)e.setAttribute("class",cls);
if(attrs)for(k in attrs)if(Object.prototype.hasOwnProperty.call(attrs,k))e.setAttribute(k,String(attrs[k]));
return e}

/* এক ফ্রেমের চলা: দেখানো মান d লক্ষ্য t-র দিকে dt ms-এ কতটা এগোয়। বৈধ না হলে t (লাফিয়ে বসা)। ফেরত নতুন দেখানো মান */
function sgEase(d,t,dt,max){
if(typeof t!=="number"||!isFinite(t)||!sgOkMax(max)||typeof d!=="number"||!isFinite(d))return typeof t==="number"&&isFinite(t)?t:0;
if(typeof dt!=="number"||!isFinite(dt)||dt<0)dt=0;
if(dt>SG_DT_MAX)dt=SG_DT_MAX;
var n=d+(t-d)*(1-Math.exp(-dt/SG_TAU));
return Math.abs(t-n)<=max*SG_EPS?t:n}

/* ৭.৯.১২: স্পিডোমিটারের নিজের \"সবসময় কম\" সুইচ (সেটিংয়ের rm)। speedo.js-এর spMotionApply sgCalmSet(true/false) ডেকে মনে রাখায়, যাতে প্রতি ফ্রেমে ফোনের সেটিং পড়তে না হয়। true ছাড়া যেকোনো মান = false */
var sgCalm=false;
function sgCalmSet(v){sgCalm=(v===true)}

function sgMotionOff(){
try{
if(sgCalm)return true;
if(typeof document!=="undefined"&&document&&document.documentElement&&typeof document.documentElement.hasAttribute==="function"&&document.documentElement.hasAttribute("data-lite"))return true;
return !!(typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches)}
catch(e){return false}}

/* গতির রং উপাদানে বসানো (--sp-s); style না থাকলে (নকল/অদ্ভুত উপাদান) চুপচাপ বাদ */
function sgTint(el,c){try{if(el&&el.style&&typeof el.style.setProperty==="function")el.style.setProperty("--sp-s",c)}catch(e){}}

function sgShow(v){var n=typeof v==="number"&&isFinite(v)&&v>0?Math.round(v):0;return n>0?n:0}
function sgNumText(v){return sgBn(sgShow(v))}

/* ───── ধাপ ৭.৯.৭: তথ্যের সারির লেখা ───── */
function sgFx(n,dp){return sgBn(n.toFixed(dp))}
function sgDec(n){return n<10?sgFx(n,2):n<100?sgFx(n,1):sgFx(n,0)}
function sgOkNum(v){return typeof v==="number"&&isFinite(v)&&v>=0}
function sgFmtSpeed(ms,unit){
if(!sgOkNum(ms))return null;
var mph=unit==="mph",v=ms*(mph?3600/1609.344:3.6);
return {n:v<100?sgFx(v,1):sgFx(v,0),u:mph?"মাইল/ঘণ্টা":"কিমি/ঘণ্টা"}}
function sgFmtDist(m,unit){
if(!sgOkNum(m))return null;
if(unit==="mph")return {n:sgDec(m/1609.344),u:"মাইল"};
if(m<999.5)return {n:sgBn(Math.round(m)),u:"মিটার"};
return {n:sgDec(m/1000),u:"কিমি"}}
function sgFmtTime(s){
if(!sgOkNum(s))return null;
s=Math.floor(s);
var h=Math.floor(s/3600),mi=Math.floor(s%3600/60),se=s%60;
function p(n){return n<10?"0"+n:String(n)}
return sgBn(h>0?h+":"+p(mi)+":"+p(se):p(mi)+":"+p(se))}

function sgClear(g){while(g.firstChild)g.removeChild(g.firstChild)}

/* দাগ ও সংখ্যা আঁকা (g খালি করে নতুন করে) */
function sgDrawScale(g,max){
sgClear(g);
sgTicks(max).forEach(function(t){
var p=sgPolar(SG_R.tickOut,t.a),q=sgPolar(t.major?SG_R.majIn:SG_R.minIn,t.a);
g.appendChild(sgNode("line",{x1:p[0],y1:p[1],x2:q[0],y2:q[1]},t.major?"sp-g-tk maj":"sp-g-tk min"));
if(t.major){
var l=sgPolar(SG_R.label,t.a),tx=sgNode("text",{x:l[0],y:l[1],dy:"0.35em"},"sp-g-lb");
tx.textContent=sgBn(t.v);g.appendChild(tx)}})}

function sgMake(opts){
try{
if(typeof document==="undefined"||!document||typeof document.createElementNS!=="function")return null;
var o=opts&&typeof opts==="object"?opts:{};
var max=sgOkMax(o.max)?o.max:sgMax(o.mode,o.unit);
var val=typeof o.value==="number"&&isFinite(o.value)&&o.value>0?o.value:0;
var svg=sgNode("svg",{viewBox:"0 0 200 200",preserveAspectRatio:"xMidYMid meet","aria-hidden":"true"},"sp-g-svg");
svg.appendChild(sgNode("path",{d:sgArc(SG_R.track,SG_A0,SG_A0+SG_SPAN)},"sp-g-track"));
var scale=sgNode("g",null,"sp-g-scale");svg.appendChild(scale);
var needle=sgNode("g",null,"sp-g-needle");
needle.appendChild(sgNode("polygon",{points:(SG_C-3.2)+","+SG_C+" "+SG_C+","+(SG_C-SG_R.tip)+" "+(SG_C+3.2)+","+SG_C+" "+SG_C+","+(SG_C+SG_R.tail)},"sp-g-hand"));
svg.appendChild(needle);
svg.appendChild(sgNode("circle",{cx:SG_C,cy:SG_C,r:7},"sp-g-hub"));
var vArc=sgNode("path",{d:"","data-on":"0"},"sp-g-val");svg.appendChild(vArc);
var numEl=o.num&&typeof o.num==="object"?o.num:null;
var cur={max:max,v:val,d:val,a:SG_A0,c:sgSpeedColor(val,max)},id=null,last=null;
var raf=typeof o.raf==="function"?o.raf:(typeof requestAnimationFrame==="function"?requestAnimationFrame:null);
var caf=typeof o.caf==="function"?o.caf:(typeof cancelAnimationFrame==="function"?cancelAnimationFrame:null);
function halt(){if(id!==null){try{if(caf)caf(id)}catch(e){}id=null}last=null}
function tick(ts){
id=null;
try{
var dt=typeof ts==="number"&&isFinite(ts)&&last!==null?ts-last:16;
last=typeof ts==="number"&&isFinite(ts)?ts:null;
cur.d=sgEase(cur.d,cur.v,dt,cur.max);paint();
if(cur.d!==cur.v)id=raf(tick);else last=null}
catch(e){sgErr("কাঁটার নড়াচড়া",e);halt();cur.d=cur.v;try{paint()}catch(x){}}}
function paint(){
cur.a=sgAngle(cur.d,cur.max);
needle.setAttribute("transform","rotate("+sgR2(cur.a)+" "+SG_C+" "+SG_C+")");
cur.c=sgSpeedColor(cur.d,cur.max);
if(cur.a>SG_A0){vArc.setAttribute("d",sgArc(SG_R.track,SG_A0,cur.a));vArc.setAttribute("data-on","1")}else vArc.setAttribute("data-on","0");
sgTint(svg,cur.c);if(svg.parentNode)sgTint(svg.parentNode,cur.c);
if(numEl){var tx=sgNumText(cur.d);if(numEl.textContent!==tx)numEl.textContent=tx}}
sgDrawScale(scale,max);paint();
return {
el:svg,
set:function(v){
try{halt();cur.v=cur.d=typeof v==="number"&&isFinite(v)&&v>0?v:0;paint()}catch(e){sgErr("গতিমিটারের কাঁটা",e)}},
glide:function(v){
try{
cur.v=typeof v==="number"&&isFinite(v)&&v>0?v:0;
if(!raf||sgMotionOff()){halt();cur.d=cur.v;paint();return}
if(cur.d===cur.v){halt();paint();return}
if(id===null)id=raf(tick)}
catch(e){sgErr("গতিমিটারের কাঁটা (মসৃণ)",e);halt();cur.d=cur.v;try{paint()}catch(x){}}},
stop:function(){
try{halt();cur.d=cur.v;paint()}catch(e){sgErr("কাঁটা থামানো",e)}},
shown:function(){return cur.d},
animating:function(){return id!==null},
setScale:function(m){
try{if(!sgOkMax(m))return;cur.max=m;sgDrawScale(scale,m);paint()}catch(e){sgErr("গতিমিটারের স্কেল",e)}},
max:function(){return cur.max},
angle:function(){return cur.a},
color:function(){return cur.c},
value:function(){return cur.v}}}
catch(e){sgErr("গতিমিটার বানানো",e);return null}}

/* ───── ধাপ ৭.৯.৮: দিকের কম্পাস ───── */
var SG_DIR=["উত্তর","উত্তর-পূর্ব","পূর্ব","দক্ষিণ-পূর্ব","দক্ষিণ","দক্ষিণ-পশ্চিম","পশ্চিম","উত্তর-পশ্চিম"];
function sgDirName(deg){
if(typeof deg!=="number"||!isFinite(deg))return null;
var d=((deg%360)+360)%360;
return SG_DIR[Math.floor((d+22.5)/45)%8]}

function sgCompassMake(opts){
try{
if(typeof document==="undefined"||!document||typeof document.createElement!=="function"||typeof document.createElementNS!=="function")return null;
var el=document.createElement("div");el.setAttribute("class","sp-cmp");
var svg=sgNode("svg",{viewBox:"0 0 100 100","aria-hidden":"true"},"sp-c-svg");
svg.appendChild(sgNode("circle",{cx:50,cy:50,r:46},"sp-c-ring"));
var n=sgNode("text",{x:50,y:17,dy:"0.35em"},"sp-c-n");n.textContent="উ";svg.appendChild(n);
var rot=sgNode("g",null,"sp-c-rot");
rot.appendChild(sgNode("polygon",{points:"50,24 59,56 50,50 41,56"},"sp-c-arrow"));
rot.appendChild(sgNode("polygon",{points:"50,76 59,56 50,50 41,56"},"sp-c-tail"));
svg.appendChild(rot);el.appendChild(svg);
var lb=document.createElement("span");lb.setAttribute("class","sp-c-name");lb.textContent="—";el.appendChild(lb);
el.setAttribute("data-on","0");
var cur={d:null,a:0,name:null};
function apply(){
var t="rotate("+sgR2(cur.a)+"deg)";
if(rot.style)rot.style.transform=t;else rot.setAttribute("transform","rotate("+sgR2(cur.a)+" 50 50)")}
apply();
return {
el:el,
set:function(deg){
try{
if(typeof deg!=="number"||!isFinite(deg)){el.setAttribute("data-on","0");lb.textContent="—";cur.name=null;return}
var t=((deg%360)+360)%360;
if(cur.d===null)cur.a=t;
else cur.a+=((t-cur.d+540)%360)-180;
cur.d=t;cur.name=sgDirName(t);
lb.textContent=cur.name;el.setAttribute("data-on","1");apply()}
catch(e){sgErr("কম্পাস",e)}},
deg:function(){return cur.d},
name:function(){return cur.name},
angle:function(){return cur.a},
has:function(){return cur.name!==null}}}
catch(e){sgErr("কম্পাস বানানো",e);return null}}

/* ───── ধাপ ৭.৯.৯: সিগন্যালের সূচক ───── */
var SG_SIG={good:{bn:"ভালো",bars:3},fair:{bn:"মোটামুটি",bars:2},weak:{bn:"দুর্বল",bars:1}};
function sgSignalMake(){
try{
if(typeof document==="undefined"||!document||typeof document.createElement!=="function")return null;
var el=document.createElement("div");el.setAttribute("class","sp-sig");el.setAttribute("role","img");
var box=document.createElement("span");box.setAttribute("class","sp-sg-bars");
var bs=[],i,b;
for(i=0;i<3;i++){b=document.createElement("i");b.setAttribute("class","sp-sg-b");box.appendChild(b);bs.push(b)}
el.appendChild(box);
var lb=document.createElement("span");lb.setAttribute("class","sp-sg-name");el.appendChild(lb);
var cur={code:null,bars:0,name:null};
function paint(){
el.setAttribute("data-q",cur.code||"none");
for(var k=0;k<3;k++)bs[k].setAttribute("class",k<cur.bars?"sp-sg-b on":"sp-sg-b");
lb.textContent=cur.name||"—";
el.setAttribute("aria-label","সিগন্যাল: "+(cur.name||"জানা নেই"))}
paint();
return {
el:el,
set:function(q){
try{
var c=q&&typeof q==="object"&&typeof q.code==="string"&&Object.prototype.hasOwnProperty.call(SG_SIG,q.code)?q.code:null;
if(c===null){cur.code=null;cur.bars=0;cur.name=null}
else{
var n=typeof q.bars==="number"&&isFinite(q.bars)?Math.max(0,Math.min(3,Math.floor(q.bars))):SG_SIG[c].bars;
cur.code=c;cur.bars=n;cur.name=SG_SIG[c].bn}
paint()}
catch(e){sgErr("সিগন্যালের সূচক",e)}},
bars:function(){return cur.bars},
code:function(){return cur.code},
name:function(){return cur.name}}}
catch(e){sgErr("সিগন্যালের সূচক বানানো",e);return null}}

/* ───── ধাপ ৭.৯.১০: শুরু/থামা বাটন ───── */
var SG_CTL={idle:"শুরু",run:"বিরতি",pause:"আবার শুরু",off:"শুরু"};
var SG_END_TXT={end:"শেষ",ask:"নিশ্চিত করুন"};
function sgCtlMake(opts){
try{
if(typeof document==="undefined"||!document||typeof document.createElement!=="function")return null;
var o=opts&&typeof opts==="object"?opts:{};
var row=document.createElement("div");row.setAttribute("class","sp-ctl-row");
var go=document.createElement("button");go.setAttribute("class","sp-go");go.setAttribute("type","button");
var en=document.createElement("button");en.setAttribute("class","sp-end");en.setAttribute("type","button");
row.appendChild(go);row.appendChild(en);
var cur={st:"off",ask:false},h={main:typeof o.onMain==="function"?o.onMain:null,end:typeof o.onEnd==="function"?o.onEnd:null};
function paint(){
go.setAttribute("data-st",cur.st);
go.textContent=SG_CTL[cur.st];go.setAttribute("aria-label",SG_CTL[cur.st]);
var off=cur.st==="off",show=cur.st==="run"||cur.st==="pause";
go.disabled=off;go.setAttribute("aria-disabled",off?"true":"false");
en.hidden=!show;
var t=cur.ask&&show?SG_END_TXT.ask:SG_END_TXT.end;
en.textContent=t;en.setAttribute("aria-label",t);en.setAttribute("data-ask",cur.ask&&show?"1":"0")}
function call(f,a){try{if(f)f(a)}catch(e){sgErr("বাটনের কাজ",e)}}
var self={
el:row,
set:function(st,x){
try{
cur.st=Object.prototype.hasOwnProperty.call(SG_CTL,st)?st:"off";
cur.ask=!!(x&&typeof x==="object"&&x.ask===true);
paint()}
catch(e){sgErr("শুরু বাটন",e)}},
state:function(){return cur.st},
ask:function(){return cur.ask&&(cur.st==="run"||cur.st==="pause")},
on:function(x){
try{if(x&&typeof x==="object"){h.main=typeof x.main==="function"?x.main:null;h.end=typeof x.end==="function"?x.end:null}}
catch(e){sgErr("বাটনের কাজ বসানো",e)}},
tapMain:function(){if(cur.st==="off")return false;call(h.main,cur.st);return true},
tapEnd:function(){if(cur.st!=="run"&&cur.st!=="pause")return false;call(h.end);return true}};
if(typeof go.addEventListener==="function")go.addEventListener("click",function(){self.tapMain()});
if(typeof en.addEventListener==="function")en.addEventListener("click",function(){self.tapEnd()});
paint();
return self}
catch(e){sgErr("শুরু বাটন বানানো",e);return null}}

/* ───── ধাপ ৭.৯.১১: নতুন সর্বোচ্চ গতির ঝলক ও কম্পন ───── */
function sgPos(v,d){return typeof v==="number"&&isFinite(v)&&v>0?v:d}
function sgRecMake(opts){
var o=opts&&typeof opts==="object"?opts:{};
var minV=sgPos(o.minV,1),gap=sgPos(o.gapMs,8000);
var s={best:typeof o.best==="number"&&isFinite(o.best)&&o.best>0?o.best:0,last:null};
return {
feed:function(v,now){
try{
if(typeof v!=="number"||!isFinite(v)||v<0)return false;
var t=typeof now==="number"&&isFinite(now)?now:Date.now();
var ev=v>s.best&&s.best>=minV&&(s.last===null||t-s.last>=gap||t<s.last);
if(v>s.best)s.best=v;
if(ev)s.last=t;
return ev}
catch(e){sgErr("রেকর্ডের হিসাব",e);return false}},
best:function(){return s.best},
reset:function(b){s.best=typeof b==="number"&&isFinite(b)&&b>0?b:0;s.last=null}}}

function sgFlash(e){
try{
if(!e||typeof e.setAttribute!=="function")return false;
var c=typeof e.getAttribute==="function"?e.getAttribute("data-flash"):null;
e.setAttribute("data-flash",c==="a"?"b":"a");
return true}
catch(x){sgErr("ঝলক",x);return false}}

function sgBuzz(){
try{
if(sgMotionOff())return false;
if(typeof navigator==="undefined"||!navigator||typeof navigator.vibrate!=="function")return false;
return navigator.vibrate([30,40,30])!==false}
catch(e){return false}}

/* ───── ধাপ ৭.৯.৩: পটভূমির রং ───── */
function sgRgb(c){
if(typeof c!=="string"||!/^#[0-9a-fA-F]{6}$/.test(c))return null;
return parseInt(c.slice(1,3),16)+","+parseInt(c.slice(3,5),16)+","+parseInt(c.slice(5,7),16)}

function sgSkin(el,color){
try{
if(!el||!el.style||typeof el.style.setProperty!=="function"||typeof el.setAttribute!=="function")return false;
var rgb=sgRgb(color);
if(!rgb){el.style.removeProperty("--sp-c");el.style.removeProperty("--sp-rgb");el.setAttribute("data-skin","0");return false}
el.style.setProperty("--sp-c",color);el.style.setProperty("--sp-rgb",rgb);el.setAttribute("data-skin","1");
return true}
catch(e){sgErr("গতিমিটারের রং",e);return false}}

/* ───── ধাপ ৭.১০.১: পথের বিন্দু থেকে ক্যানভাসে রেখা আঁকা (ম্যাপ ছাড়া) ─────
   ইন্টারনেট বা ম্যাপের ছবি লাগে না: শুধু বিন্দুর অক্ষাংশ-দ্রাঘিমাংশ থেকে নিজেরাই রেখা আঁকা হয়। রাস্তার নাম নেই, শুধু আকার (উত্তর ওপরে)।
   sgRouteMake(opts) → {el, draw(pts,gaps), redraw(), clear(), count()}
     opts.w, opts.h  ক্যানভাসের নিজস্ব মাপ (px), শুরুর মান ৩০০×২২০; CSS-এ চওড়ায় পুরো ফ্রেম, উচ্চতা অনুপাত মেনে
     opts.dpr        পিক্সেল ঘনত্ব (১..৩), না দিলে ডিভাইসের (সর্বোচ্চ ৩); ঘন পর্দায় রেখা ধারালো থাকে
     opts.color      #rrggbb; না দিলে ক্যানভাসের CSS চলক --sp-c (মোডের রং), না পেলে --accent, না পেলে #6b4fd8। প্রতিবার আঁকার সময় পড়া হয়, তাই থিম বা মোড বদলালে redraw() ডাকলেই মেলে
     el              <canvas class="sp-route" role="img" aria-label="পথের রেখা">
   draw(pts,gaps) → যতগুলো বিন্দু আঁকা হলো (সংখ্যা)। pts = [[lat,lng,t,(v)], ...] (৭.১.২-এর গঠন, t = ট্রিপের শুরু থেকে সেকেন্ড), gaps = [[শুরু,শেষ], ...] (৭.৬.৮, সেকেন্ড; না দিলে নেই)।
     পুরোনো ছবি মুছে নতুন করে আঁকে। অবৈধ বিন্দু (সংখ্যা না, সীমার বাইরে, ০,০, আগের t-র সমান বা কম) বাদ। যে দুই বিন্দুর মাঝের সময়ে ফাঁক পড়েছে সেখানে রেখা কাটা: ফাঁকে সোজা টান পড়ে না (৭.৬.৮-এর উদ্দেশ্য), দুই অংশ আলাদা আঁকা হয়।
     এক বিন্দুর অংশ (বা পুরো পথে একটি জায়গা, থেমে থাকা) ছোট গোল ফোঁটা। কিছু আঁকার নেই বা ক্যানভাস পাওয়া না গেলে ০, ত্রুটি ছোড়ে না (লগে যায়)।
   মাপে বসানো এই ধাপে সরল: সব বিন্দুর সীমানার বাক্স ফ্রেমে (চারপাশে ১৪px ফাঁক) একই অনুপাতে ঠিক মাঝখানে, দ্রাঘিমাংশ cos(অক্ষাংশ) দিয়ে ছোট করা (নইলে পথ চওড়া দেখায়)। এর সূক্ষ্ম রূপ (খুব ছোট পথ, ফ্রেম স্থির রাখা) ৭.১০.২-এর কাজ। রেখার রং গতি অনুযায়ী (৭.১০.৩), শুরু-এখনের চিহ্ন (৭.১০.৪), অ্যানিমেশন (৭.১০.৫) পরের ধাপে; এখানে একরঙা মোটা গোল-মাথার রেখা।
   sgRtSegs(pts,gaps) → [[ [lat,lng], ... ], ...] (কাটা অংশ), sgRtFit(segs,w,h,pad) → {segs:[[ [x,y],... ]], scale, n} বা null (কিছু নেই) হলো ভেতরের হিসাব, পরীক্ষার জন্য আলাদা। */
var SG_RT_W=300,SG_RT_H=220,SG_RT_PAD=14,SG_RT_LW=4;

function sgRtOk(v,max){return typeof v==="number"&&isFinite(v)&&v>=-max&&v<=max}
function sgRtPt(p){return Array.isArray(p)&&p.length>=3&&sgRtOk(p[0],90)&&sgRtOk(p[1],180)&&typeof p[2]==="number"&&isFinite(p[2])&&!(p[0]===0&&p[1]===0)}
function sgRtGap(g){return Array.isArray(g)&&g.length>=2&&typeof g[0]==="number"&&typeof g[1]==="number"&&isFinite(g[0])&&isFinite(g[1])&&g[1]>g[0]}
function sgRtCut(gp,t0,t1){for(var i=0;i<gp.length;i++)if(gp[i][0]<t1&&gp[i][1]>t0)return true;return false}

function sgRtSegs(pts,gaps){
var segs=[],cur=[],prev=null;
if(!Array.isArray(pts))return segs;
var gp=Array.isArray(gaps)?gaps.filter(sgRtGap):[];
for(var i=0;i<pts.length;i++){
var p=pts[i];
if(!sgRtPt(p))continue;
if(prev&&p[2]<=prev[2])continue;
if(prev&&gp.length&&sgRtCut(gp,prev[2],p[2])){if(cur.length)segs.push(cur);cur=[]}
cur.push([p[0],p[1]]);prev=p}
if(cur.length)segs.push(cur);
return segs}

function sgRtFit(segs,w,h,pad){
var n=0,la0=90,la1=-90,lo0=180,lo1=-180,i,j;
for(i=0;i<segs.length;i++)for(j=0;j<segs[i].length;j++){
var p=segs[i][j];n++;
if(p[0]<la0)la0=p[0];if(p[0]>la1)la1=p[0];
if(p[1]<lo0)lo0=p[1];if(p[1]>lo1)lo1=p[1]}
if(!n)return null;
var k=Math.cos((la0+la1)/2*Math.PI/180);if(k<0.01)k=0.01;
var dx=(lo1-lo0)*k,dy=la1-la0;
var aw=Math.max(1,w-2*pad),ah=Math.max(1,h-2*pad);
var s=(dx<=0&&dy<=0)?0:Math.min(dx>0?aw/dx:Infinity,dy>0?ah/dy:Infinity);
var ox=(w-dx*s)/2,oy=(h-dy*s)/2,out=[];
for(i=0;i<segs.length;i++){
var q=[];
for(j=0;j<segs[i].length;j++){var c=segs[i][j];q.push([sgR2(ox+(c[1]-lo0)*k*s),sgR2(oy+(la1-c[0])*s)])}
out.push(q)}
return {segs:out,scale:s,n:n}}

function sgRtColor(el,c){
if(typeof c==="string"&&/^#[0-9a-fA-F]{6}$/.test(c))return c;
try{
if(el&&typeof getComputedStyle==="function"){
var cs=getComputedStyle(el),v=String(cs.getPropertyValue("--sp-c")||cs.getPropertyValue("--accent")||"").trim();
if(v)return v}}
catch(e){}
return "#6b4fd8"}

function sgRouteMake(opts){
var o=opts&&typeof opts==="object"?opts:{};
var w=sgPos(o.w,SG_RT_W),h=sgPos(o.h,SG_RT_H);
var dpr=typeof o.dpr==="number"&&isFinite(o.dpr)&&o.dpr>=1?Math.min(o.dpr,3):(typeof devicePixelRatio==="number"&&isFinite(devicePixelRatio)&&devicePixelRatio>=1?Math.min(devicePixelRatio,3):1);
var el=document.createElement("canvas");
el.className="sp-route";
el.setAttribute("role","img");el.setAttribute("aria-label","পথের রেখা");
el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);
var last=null,shown=0;
function ctx2(){try{return el.getContext("2d")||null}catch(e){return null}}
function clear(){
var c=ctx2();shown=0;
if(!c)return false;
try{c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);return true}
catch(e){sgErr("পথের ক্যানভাস মোছা",e);return false}}
function draw(pts,gaps){
last=[pts,gaps];
try{
if(!clear())return 0;
var f=sgRtFit(sgRtSegs(pts,gaps),w,h,SG_RT_PAD);
if(!f)return 0;
var c=ctx2(),col=sgRtColor(el,o.color);
c.strokeStyle=col;c.fillStyle=col;c.lineWidth=SG_RT_LW;c.lineCap="round";c.lineJoin="round";
for(var i=0;i<f.segs.length;i++){
var s=f.segs[i];
c.beginPath();
if(s.length===1){c.arc(s[0][0],s[0][1],SG_RT_LW,0,Math.PI*2);c.fill();continue}
c.moveTo(s[0][0],s[0][1]);
for(var j=1;j<s.length;j++)c.lineTo(s[j][0],s[j][1]);
c.stroke()}
shown=f.n;return f.n}
catch(e){sgErr("পথের রেখা আঁকা",e);shown=0;return 0}}
return {el:el,draw:draw,
redraw:function(){return last?draw(last[0],last[1]):0},
clear:function(){last=null;return clear()},
count:function(){return shown}}}

