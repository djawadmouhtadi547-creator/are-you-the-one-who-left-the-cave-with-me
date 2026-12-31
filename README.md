# هل أنت من خرج من الكهف معي؟ — أدوات كاميرا سينمائية وظل يمثّل لك

**Are You the One Who Left the Cave With Me?** — إضافة Minecraft Bedrock (حزمة سلوك + حزمة موارد) لتسجيل مشاهد سينمائية بأجواء رعب الكهوف، مع شخصية «الظل» السوداء التي تنسخ أداءك وتعيده أمام الكاميرا.

- الملف الجاهز للتركيب: `Are You the One Who Left the Cave With Me.mcaddon`
- الإصدار المطلوب: **Minecraft Bedrock 1.26.70 أو أحدث** (Bedrock 26.70 / 26.71)
- **بدون أي مفاتيح تجريبية** (No experimental toggles)
- واجهات برمجية: `@minecraft/server 2.12.0` و `@minecraft/server-ui 2.4.0` (أحدث إصدارين مستقرّين)

> ملاحظة: الإضافات في Minecraft لا تستطيع تسجيل الفيديو أو حفظ ملفات على جهازك، لذلك لا يوجد «تصدير MP4». بعد تجهيز اللقطة استخدم **مسجّل شاشة الجهاز** (Xbox Game Bar على Windows، أو مسجّل الشاشة المدمج في الهاتف) لتسجيل اللقطة أثناء عرضها.

---

## 1) خطوات التركيب

### Windows (بدون أي تطبيقات خارجية)
1. نزّل الملف `Are You the One Who Left the Cave With Me.mcaddon`.
2. انقر عليه نقرًا مزدوجًا — ستفتح Minecraft وتستورد الحزمتين تلقائيًا (تظهر رسالة نجاح الاستيراد).
   - إن لم يفتح تلقائيًا: انقر الملف بزر الفأرة الأيمن ← **Open with** ← **Minecraft**.
3. أنشئ عالمًا جديدًا (أو عدّل عالمًا موجودًا) ← **Behavior Packs** ← فعّل **Are You the One Who Left the Cave With Me?** (سيطلب التبعية تلقائيًا).
4. تأكد في **Resource Packs** أن الحزمة مفعّلة، ثم ادخل العالم.
5. لا تحتاج تفعيل أي مفتاح تجريبي، ولا تحتاج الأوامر (Cheats).
6. احصل على الأداتين من مخزون الإبداع: ابحث بـ **Director** أو **Shadow**، أو نفّذ:
   - `/give @s cave:directors_camera`
   - `/give @s cave:shadow_mask`

### الهاتف (Android / iOS)
1. نزّل الملف على الهاتف.
2. Android: اضغط عليه ← **Open with Minecraft**. إن لم يظهر: مدير الملفات ← مشاركة/فتح بواسطة ← Minecraft.
3. iOS: افتح الملف من تطبيق **Files** ← زر المشاركة ← **Minecraft**.
4. من داخل Minecraft: **Play** ← **Create New** (أو **Edit** للعالم) ← تبويب **Behavior Packs** ← فعّل الحزمة، ثم **Resource Packs** ← فعّل الحزمة.
5. في العالم: اختر غرض «كاميرا المخرج» من الشريط و**اضغط على الشاشة** (استخدام الغرض) لفتح القائمة.

---

## 2) الأدوات

| الغرض | المعرّف | الاستخدام |
|---|---|---|
| كاميرا المخرج | `cave:directors_camera` | اضغط استخدام الغرض (زر الفأرة الأيمن على Windows، أو الضغط على الشاشة على الهاتف) لفتح **قائمة المخرج**: كل أدوات الكاميرا والمشاهد والأداء. |
| قناع الظل | `cave:shadow_mask` | ضغطة واحدة تبدأ تسجيل الأداء (يصبح اللاعب غير مرئي والظل ينسخك في الوقت الحقيقي)، وضغطة أخرى توقفه وتحفظه. |

أول مرة تفتح فيها «كاميرا المخرج» تظهر لك شاشة اختيار اللغة (English / العربية)، ويمكنك تبديلها في أي وقت من القائمة الرئيسية.

---

## 3) الاستخدام بسرعة

1. **نقاط الكاميرا** (📷 نقاط الكاميرا ← «إضافة نقطة من هنا»): قف حيث تريد أن تكون الكاميرا، انظر في الاتجاه الذي تريد أن تصوّره، وأضف النقطة (تُحفظ الموقع + الاتجاه pitch/yaw). يمكنك: المشاهدة من النقطة (3 ثوانٍ)، تسميتها، تحديثها من موقعك الحالي، تعديل الأرقام يدويًا، أو حذفها.
2. **الأداء** (🎭 أداءات الظل ← «تسجيل أداء جديد» أو استخدم «قناع الظل»): يصبح اللاعب غير مرئي، يُستدعى «الظل» ويلتقط كل tick: الموقع، الدوران، الانخفاض (التسلّل)، القفز/الطيران، وحركة الذراع (عند الاستخدام/الضرب/الكسر/الوضع). حرّك نفسك طبيعيًا، وبعد الإيقاف يُحفظ الأداء.
   - الحد الأقصى: **60 ثانية** (1200 tick). عند الوصول إليها يتوقف التسجيل تلقائيًا ويظهر تحذير واضح في الشات.
   - نصيحة: اضغط **F5** على Windows لمشاهدة الظل من المنظور الثالث أثناء الأداء.
3. **المشاهد** (🎬 المشاهد ← «مشهد جديد»): اضبط نوع اللقطة، المدة، نوع المسار، التدرّج (Easing)، زاوية الرؤية FOV/التقريب، اهتزاز الكاميرا، والتلاشي (Fade in / Fade out)، ثم رتّب نقاط المشهد (🎞 النقاط والترتيب) واربط الأداء (🎭 الأداء).
4. **أنواع اللقطات**:
   - **مسار (Path)**: الكاميرا تنتقل بين نقاط المشهد عبر `playAnimation` مع `CatmullRomSpline` (ناعم) أو `LinearSpline` (خطّي)، ودوران الكاميرا من دوران كل نقطة.
   - **دوران حول الظل (Orbit)**: الكاميرا تدور حول الظل (نصف القطر، الارتفاع، عدد اللفّات، زاوية البداية).
   - **تتبّع الظل (Follow)**: الكاميرا تلاحق الظل من الخلف (المسافة، الارتفاع، إزاحة جانبية) مع تنعيم للحركة.
   - **تطلّع (Look-at)**: كاميرا في مكان نقطة واحدة تدور لتتابع الظل دائمًا.
   - **ثابتة (Static)**: كاميرا ثابتة في نقطة واحدة.
5. **المعاينة** (👁 معاينة): تشغّل اللقطة كاملة (مع إعادة الأداء إن كان مربوطًا) لفحصها قبل التصوير.
6. **التصوير — Action (Take)**: من المشهد أو من زر «▶ تصوير» في القائمة الرئيسية:
   - تُخفى الواجهة (HUD) فورًا، يظهر عدّ تنازلي **3 ← 2 ← 1** على الشاشة،
   - ثم في **نفس الـ tick** تبدأ لقطة الكاميرا وإعادة أداء الظل،
   - لا رسائل شات ولا واجهة أثناء اللقطة،
   - عند النهاية (أو الإلغاء، أو الموت، أو الخروج من العالم، أو إعادة تحميل السكربت) تُستعاد الكاميرا والواجهة والرؤية والتحكم.
   - **الإلغاء أثناء اللقطة**: اضغط زر **التسلّل (Sneak)** (Shift على Windows، وزر التسلّل على الهاتف — تبقى أزرار اللمس ظاهرة لهذا السبب)، أو استخدم غرض الكاميرا مرة أخرى.
7. **سجل اللقطات** (📜): يحفظ لكل لقطة **اسم المشهد + المدة + رقم اللقطة**، ويمكن مسحه.
8. **إيقاف** (⏹): زر للطوارئ يوقف أي لقطة أو تسجيل أو إعادة ويعيد كل شيء.

---

## 4) الحدود والقيم الافتراضية

| العنصر | الحد |
|---|---|
| طول الأداء | 60 ثانية (1200 إطار، إطار لكل tick) |
| عدد الأداءات المحفوظة | 5 لكل لاعب |
| نقاط الكاميرا | 24 لكل لاعب |
| المشاهد | 12 لكل لاعب |
| سجل اللقطات | آخر 20 لقطة |
| مدة اللقطة | 1 – 60 ثانية |
| FOV | 20 – 120 |
| الاهتزاز | 0 – 4 (دوراني) |
| العدّ التنازلي | 3 ثوانٍ (60 tick) |

كيف تُحفظ البيانات؟ كل شيء في **dynamic properties** على اللاعب نفسه:
- النقاط والمشاهد والأداءات (الميتاداتا) وسجل اللقطات واللغة: خصائص JSON صغيرة.
- أداء الظل: يُرمَّز كل إطار بشكل فرق (delta) إلى نص ASCII ثم يُقسَّم إلى **أجزاء (chunks) بحجم 16000 حرف** لكل خاصية، لأن حد الخاصية النصية الواحدة هو 32,767 بايت. عدد الأجزاء محفوظ في خاصية مستقلة.

---

## 5) ملاحظات وإجابات سريعة

- **الظل**: كيان `cave:shadow` أسود بالكامل، عيناه خطّان أبيضان خفيفان (مادة `entity_emissive_alpha` فلا يتأثر بالإضاءة)، بلا أي ذكاء اصطناعي، غير قابل للأذى (`damage_sensor: no`)، لا يسقط ولا يصطدم (`physics` بلا جاذبية ولا تصادم)، ويُستدعى فقط من السكربت.
- **أين يُسجَّل الأداء؟** يُحفظ الإطار بإحداثيات العالم الفعلية؛ سجّل الأداء في نفس المكان الذي وضعت فيه نقاط الكاميرا. و«الدوران» يدور حول متوسط مكان الظل في الأداء (أو حول الظل إن لم يكن هناك أداء).
- **لماذا تبقى أزرار اللمس أثناء اللقطة؟** لأنها الطريقة الوحيدة لإلغاء اللقطة على الهاتف (زر التسلّل). بقية عناصر الواجهة (الشريط، الصحة، المؤشر…) تُخفى كلها. على Windows لا تظهر أزرار لمس أصلًا، فتكون الشاشة خالية تمامًا.
- **هل يعمل على Windows والهاتف؟** نعم؛ نستخدم `player.camera` بـ `minecraft:free` و`playAnimation` مع الـ splines، و`onScreenDisplay` لإخفاء الواجهة، وكلها واجهات مستقرة لا تحتاج أي تجربة.
- **اللغة العربية داخل اللعبة**: ملفات اللغة (`texts/ar_SA.lang`) والقوائم مترجمة بالكامل. لعبة Bedrock نفسها لا تشكّل الحروف العربية افتراضيًا، لذا افتح القائمة أول مرة واختر **English** إن ظهرت الحروف مقطّعة، أو فعّل حزمة خط عربي. النصوص العربية في ملفات `.lang` جاهزة للعرض عند توفّر خط عربي.
- **اللقطة لا تخرج كملف فيديو**: استخدم مسجّل شاشة الجهاز؛ اللعبة لا تسمح لأي إضافة بالتسجيل أو حفظ الملفات.

---

## 6) بنية المشروع (للمطوّرين)

```
CaveCamera_BP/                 حزمة السلوك
  manifest.json                UUIDs فريدة + @minecraft/server 2.12.0 + @minecraft/server-ui 2.4.0
  items/                       directors_camera.json, shadow_mask.json  (format 1.26.30)
  entities/shadow.json         cave:shadow + خصائص client_sync للأنيميشن
  scripts/
    main.js                    الأحداث (الأدوات، الإلغاء، الموت، الخروج، إعادة التحميل)
    config.js                  الثوابت والحدود
    i18n.js                    نصوص القوائم (EN + AR)
    util.js                    رياضيات + دوال التدرّج (easing)
    state.js / store.js        الحالة المؤقتة و dynamic properties والتقسيم إلى أجزاء
    shadow.js                  استدعاء الظل وتوجيه الخصائص
    performer.js               ترميز/فك ترميز الأداء + التسجيل + الإعادة
    camera_rig.js              بناء اللقطات (splines + per-tick) وتشغيلها
    take.js                    العدّ التنازلي، إخفاء HUD، التزامن، الاستعادة
    director.js                كل نوافذ القوائم
    playerctl.js               إخفاء اللاعب، تجميده، الاستعادة
  texts/                       en_US.lang, ar_SA.lang, languages.json
CaveCamera_RP/                 حزمة الموارد
  manifest.json
  entity/shadow.entity.json    ربط الكيان بالنموذج والأنيميشن
  models/entity/shadow.geo.json
  animations/shadow.animation.json   (molang: query.property('cave:...'))
  render_controllers/shadow.render_controllers.json
  textures/                    item_texture.json + أيقونات + skin الظل (64×64)
  texts/                       en_US.lang, ar_SA.lang, languages.json
  pack_icon.png
tools/
  gen_assets.py                توليد كل الأيقونات والملامس (Pillow)
  validate.py                  فحص المانيفستات و JSON والاستيرادات والمفاتيح
README.md
```

### أوامر مفيدة

```bash
python3 tools/gen_assets.py      # إعادة توليد الأيقونات وملف الظل
python3 tools/validate.py        # فحص شامل: JSON، الإحالات، صياغة السكربتات، مفاتيح اللغة
```

للبناء يدويًا: اجمع `CaveCamera_BP/` و `CaveCamera_RP/` في ملف ZIP بامتداد `.mcaddon`.

---

## English summary

**Are You the One Who Left the Cave With Me?** is a Bedrock Behavior Pack + Resource Pack (single `.mcaddon`, no experimental toggles, `@minecraft/server 2.12.0` / `@minecraft/server-ui 2.4.0`).

- **Director's Camera** item opens the full director menu: camera points (add / view / edit / delete), named scenes, shot type (path / orbit / follow / look-at / static), duration, smooth (Catmull-Rom) or linear spline, easing, FOV, camera shake, fade in/out, preview, stop.
- **Shadow Mask** item starts/stops recording the performance of a pure-black, faint-white-eyed, AI-less, invulnerable shadow that mirrors (and later replays) your movement, head rotation, sneaking, jumping and arm swing, tick by tick (max 60 s, chunked in dynamic properties).
- **Action (Take)**: hides the HUD, 3-2-1 countdown, then starts the camera shot and the shadow replay on the same tick; restores camera, HUD, visibility and controls at the end, on cancel (Sneak), on death, on leaving, or on script reload. A take log keeps scene name, duration and take number.
- Video is never exported by the add-on (Bedrock does not allow it): record your screen with the device's screen recorder.
