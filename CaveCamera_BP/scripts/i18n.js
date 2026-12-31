// In-game menu strings (English + Arabic).
// Language files for item / pack names live in texts/en_US.lang and texts/ar_SA.lang.

const STR = {
  // ---------------------------------------------------------------- common
  "common.back": { en: "◀ Back", ar: "◀ رجوع" },
  "common.yes": { en: "Yes", ar: "نعم" },
  "common.no": { en: "No", ar: "لا" },
  "common.ok": { en: "OK", ar: "حسنًا" },
  "common.none": { en: "none", ar: "لا شيء" },

  // -------------------------------------------------------------- language
  "lang.picker.title": { en: "🌐 Choose menu language", ar: "🌐 اختر لغة القائمة" },
  "lang.picker.body": {
    en: "Pick the language used by the Director's Camera menus. You can switch it later from the main menu.",
    ar: "اختر لغة قوائم كاميرا المخرج. يمكنك تغييرها لاحقًا من القائمة الرئيسية.",
  },
  "lang.btn.en": { en: "English", ar: "English" },
  "lang.btn.ar": { en: "العربية", ar: "العربية" },

  // -------------------------------------------------------------- main menu
  "menu.title": { en: "🎥 Director's Camera", ar: "🎥 كاميرا المخرج" },
  "menu.body": {
    en: "Scenes: {0}  •  Points: {1}  •  Performances: {2}",
    ar: "المشاهد: {0}  •  النقاط: {1}  •  الأداءات: {2}",
  },
  "menu.take": { en: "▶ Action (Take)", ar: "▶ تصوير (Take)" },
  "menu.scenes": { en: "🎬 Scenes", ar: "🎬 المشاهد" },
  "menu.points": { en: "📷 Camera points", ar: "📷 نقاط الكاميرا" },
  "menu.perfs": { en: "🎭 Shadow performances", ar: "🎭 أداءات الظل" },
  "menu.log": { en: "📜 Take log", ar: "📜 سجل اللقطات" },
  "menu.lang": { en: "🌐 Language: switch to {0}", ar: "🌐 اللغة: التبديل إلى {0}" },
  "menu.help": { en: "❓ How to use", ar: "❓ طريقة الاستخدام" },
  "menu.stop": { en: "⏹ Stop current shot / recording", ar: "⏹ إيقاف اللقطة / التسجيل الحالي" },
  "menu.pick.take": { en: "▶ Choose a scene to shoot", ar: "▶ اختر مشهدًا للتصوير" },

  // ----------------------------------------------------------------- scenes
  "scenes.title": { en: "🎬 Scenes", ar: "🎬 المشاهد" },
  "scenes.body": {
    en: "Scenes: {0} / {1}\nEach scene stores its shot type, duration, easing, FOV, shake, fade, points and performance.",
    ar: "المشاهد: {0} / {1}\nيحفظ كل مشهد نوع اللقطة والمدة والتدرّج وزاوية الرؤية والاهتزاز والتلاشي والنقاط والأداء.",
  },
  "scenes.new": { en: "➕ New scene", ar: "➕ مشهد جديد" },
  "scenes.entry": {
    en: "🎬 {0}  §7· {1} · {2}s§r",
    ar: "🎬 {0}  §7· {1} · {2} ث§r",
  },
  "scenes.empty": {
    en: "No scenes yet. Tap \"New scene\" to create your first shot.",
    ar: "لا توجد مشاهد بعد. اضغط «مشهد جديد» لإنشاء أول لقطة.",
  },
  "scenes.full": { en: "Scene limit reached ({0}). Delete one first.", ar: "بلغت حد المشاهد ({0}). احذف واحدًا أولًا." },
  "scene.title": { en: "🎬 {0}", ar: "🎬 {0}" },
  "scene.body": {
    en: "Type: {0}\nDuration: {1}s · Path: {2} · Easing: {3}\nFOV: {4} · Shake: {5} · Fade in {6} / out {7}\nPoints: {8} · Performance: {9}",
    ar: "النوع: {0}\nالمدة: {1} ث · المسار: {2} · التدرّج: {3}\nزاوية الرؤية: {4} · الاهتزاز: {5} · تلاشي الدخول {6} / الخروج {7}\nالنقاط: {8} · الأداء: {9}",
  },
  "scene.take": { en: "▶ Take (3-2-1 countdown)", ar: "▶ تصوير (عدّ 3-2-1)" },
  "scene.preview": { en: "👁 Preview", ar: "👁 معاينة" },
  "scene.edit": { en: "✏ Shot settings", ar: "✏ إعدادات اللقطة" },
  "scene.points": { en: "🎞 Points & order ({0})", ar: "🎞 النقاط والترتيب ({0})" },
  "scene.perf": { en: "🎭 Performance: {0}", ar: "🎭 الأداء: {0}" },
  "scene.motion": { en: "🏃 Orbit / follow settings", ar: "🏃 إعدادات الدوران / التتبع" },
  "scene.delete": { en: "🗑 Delete scene", ar: "🗑 حذف المشهد" },
  "scene.delete.title": { en: "Delete scene?", ar: "حذف المشهد؟" },
  "scene.delete.body": { en: "Delete scene \"{0}\"? This cannot be undone.", ar: "حذف المشهد «{0}»؟ لا يمكن التراجع." },
  "scene.deleted": { en: "Deleted scene \"{0}\".", ar: "حُذف المشهد «{0}»." },
  "scene.saved": { en: "Saved scene \"{0}\".", ar: "حُفظ المشهد «{0}»." },
  "scene.created": { en: "Created scene \"{0}\".", ar: "أُنشئ المشهد «{0}»." },
  "scene.new.title": { en: "➕ New scene", ar: "➕ مشهد جديد" },
  "scene.edit.title": { en: "✏ Shot settings", ar: "✏ إعدادات اللقطة" },
  "scene.name": { en: "Scene name", ar: "اسم المشهد" },
  "scene.name.default": { en: "Scene {0}", ar: "مشهد {0}" },
  "scene.type": { en: "Shot type", ar: "نوع اللقطة" },
  "scene.duration": { en: "Duration (seconds)", ar: "المدة (ثانية)" },
  "scene.path": { en: "Camera path", ar: "مسار الكاميرا" },
  "scene.easing": { en: "Easing", ar: "التدرّج" },
  "scene.fov": { en: "FOV / zoom", ar: "زاوية الرؤية / التقريب" },
  "scene.shake": { en: "Camera shake", ar: "اهتزاز الكاميرا" },
  "scene.fadein": { en: "Fade in from black", ar: "تلاشي دخول من الأسود" },
  "scene.fadeout": { en: "Fade out to black", ar: "تلاشي خروج إلى الأسود" },
  "scene.type.path": { en: "Path (through camera points)", ar: "مسار (عبر نقاط الكاميرا)" },
  "scene.type.orbit": { en: "Orbit around the shadow", ar: "دوران حول الظل" },
  "scene.type.follow": { en: "Follow the shadow", ar: "تتبّع الظل" },
  "scene.type.lookat": { en: "Look-at (fixed spot, tracks shadow)", ar: "تطلّع (مكان ثابت يتابع الظل)" },
  "scene.type.static": { en: "Static (fixed camera)", ar: "ثابتة (كاميرا ثابتة)" },
  "scene.path.smooth": { en: "Smooth (Catmull-Rom spline)", ar: "ناعم (Catmull-Rom spline)" },
  "scene.path.linear": { en: "Linear (Linear spline)", ar: "خطّي (Linear spline)" },
  "scene.perfPicker.title": { en: "🎭 Performance for \"{0}\"", ar: "🎭 أداء المشهد «{0}»" },
  "scene.perfPicker.none": { en: "🚫 No performance (shadow stays idle)", ar: "🚫 بلا أداء (يبقى الظل ساكنًا)" },
  "scene.perfPicked": { en: "Performance attached.", ar: "تم ربط الأداء." },

  // ----------------------------------------------------------------- motion
  "motion.orbit.title": { en: "🏃 Orbit settings", ar: "🏃 إعدادات الدوران" },
  "motion.orbit.radius": { en: "Orbit radius (blocks)", ar: "نصف قطر الدوران (بلوك)" },
  "motion.orbit.height": { en: "Orbit height (blocks)", ar: "ارتفاع الدوران (بلوك)" },
  "motion.orbit.turns": { en: "Number of turns", ar: "عدد اللفّات" },
  "motion.orbit.start": { en: "Start angle (degrees)", ar: "زاوية البداية (درجة)" },
  "motion.follow.title": { en: "🏃 Follow settings", ar: "🏃 إعدادات التتبّع" },
  "motion.follow.distance": { en: "Distance behind the shadow", ar: "المسافة خلف الظل" },
  "motion.follow.height": { en: "Height above the shadow", ar: "الارتفاع فوق الظل" },
  "motion.follow.side": { en: "Side offset (left / right)", ar: "إزاحة جانبية (يسار / يمين)" },
  "motion.saved": { en: "Motion settings saved.", ar: "حُفظت إعدادات الحركة." },

  // ----------------------------------------------------------------- points
  "points.title": { en: "📷 Camera points", ar: "📷 نقاط الكاميرا" },
  "points.body": {
    en: "Points: {0} / {1}\nA point = camera position + rotation. Stand where the camera should be, look where it should look, then add the point.",
    ar: "النقاط: {0} / {1}\nالنقطة = موضع الكاميرا + اتجاهها. قف حيث تريد الكاميرا، وانظر حيث تريد أن تنظر، ثم أضف النقطة.",
  },
  "points.empty": {
    en: "No camera points yet. Stand where the camera should be, look in the wanted direction, then tap \"Add point from here\".",
    ar: "لا توجد نقاط بعد. قف حيث تريد الكاميرا، انظر في الاتجاه المطلوب، ثم اضغط «إضافة نقطة من هنا».",
  },
  "points.add": { en: "➕ Add point from here", ar: "➕ إضافة نقطة من هنا" },
  "points.entry": {
    en: "📍 {0}  §7({1}, {2}, {3})§r",
    ar: "📍 {0}  §7({1}, {2}, {3})§r",
  },
  "points.added": { en: "Added point \"{0}\".", ar: "أُضيفت النقطة «{0}»." },
  "points.full": { en: "Point limit reached ({0}). Delete a point first.", ar: "بلغت حد النقاط ({0}). احذف نقطة أولًا." },
  "points.default": { en: "P{n}", ar: "P{n}" },
  "point.title": { en: "📍 {0}", ar: "📍 {0}" },
  "point.body": {
    en: "Position: {0}, {1}, {2}\nRotation: pitch {3}°, yaw {4}°",
    ar: "الموضع: {0}, {1}, {2}\nالاتجاه: pitch {3}°، yaw {4}°",
  },
  "point.view": { en: "👁 View from this point (3s)", ar: "👁 مشاهدة من هذه النقطة (3 ث)" },
  "point.viewing": { en: "👁 Viewing from \"{0}\" for 3 seconds...", ar: "👁 مشاهدة من «{0}» لمدة 3 ثوانٍ..." },
  "point.rename": { en: "✏ Rename", ar: "✏ إعادة تسمية" },
  "point.redefine": { en: "🔄 Redefine from my current view", ar: "🔄 تحديث من موقعي الحالي" },
  "point.coords": { en: "🔢 Edit numbers", ar: "🔢 تعديل الأرقام" },
  "point.delete": { en: "🗑 Delete point", ar: "🗑 حذف النقطة" },
  "point.delete.title": { en: "Delete point?", ar: "حذف النقطة؟" },
  "point.delete.body": { en: "Delete point \"{0}\"? It is also removed from every scene.", ar: "حذف النقطة «{0}»؟ ستُزال أيضًا من كل المشاهد." },
  "point.deleted": { en: "Deleted point \"{0}\".", ar: "حُذفت النقطة «{0}»." },
  "point.renamed": { en: "Renamed.", ar: "تم التغيير." },
  "point.redefined": { en: "Point \"{0}\" updated from your current view.", ar: "حُدّثت النقطة «{0}» من موقعك الحالي." },
  "point.name": { en: "Point name", ar: "اسم النقطة" },
  "point.x": { en: "X", ar: "X" },
  "point.y": { en: "Y", ar: "Y" },
  "point.z": { en: "Z", ar: "Z" },
  "point.pitch": { en: "Pitch (positive = down)", ar: "pitch (الموجب = للأسفل)" },
  "point.yaw": { en: "Yaw", ar: "yaw" },
  "point.bad": { en: "Invalid numbers — the point was not changed.", ar: "أرقام غير صالحة — لم تتغيّر النقطة." },
  "point.notfound": { en: "Point not found.", ar: "النقطة غير موجودة." },
  "point.saved": { en: "Point saved.", ar: "حُفظت النقطة." },

  // ----------------------------------------------------- scene point picker
  "sp.title": { en: "🎞 Points of \"{0}\"", ar: "🎞 نقاط المشهد «{0}»" },
  "sp.body": { en: "Order: {0}", ar: "الترتيب: {0}" },
  "sp.item": { en: "🔹 {0}. {1}", ar: "🔹 {0}. {1}" },
  "sp.ptitle": { en: "🔹 {0}", ar: "🔹 {0}" },
  "sp.add": { en: "➕ Add a point", ar: "➕ إضافة نقطة" },
  "sp.add.title": { en: "Add point to scene", ar: "إضافة نقطة إلى المشهد" },
  "sp.remove": { en: "❌ Remove from scene", ar: "❌ إزالة من المشهد" },
  "sp.up": { en: "⬆ Move up", ar: "⬆ أعلى" },
  "sp.down": { en: "⬇ Move down", ar: "⬇ أسفل" },
  "sp.none": { en: "none", ar: "لا شيء" },
  "sp.noUnused": { en: "Every camera point is already in this scene.", ar: "كل نقاط الكاميرا موجودة في هذا المشهد." },
  "sp.need": { en: "Add camera points first from the Camera points menu.", ar: "أضف نقاط كاميرا أولًا من قائمة نقاط الكاميرا." },

  // ----------------------------------------------------------- performances
  "perfs.title": { en: "🎭 Shadow performances", ar: "🎭 أداءات الظل" },
  "perfs.body": {
    en: "Performances: {0} / {1}\nRecorded on the shadow tick by tick and stored in chunks. Maximum length: {2} seconds.",
    ar: "الأداءات: {0} / {1}\nتُسجَّل على الظل لكل tick وتُحفظ على شكل أجزاء. الحد الأقصى للمدة: {2} ثانية.",
  },
  "perfs.entry": { en: "🎭 {0}  §7— {1}s§r", ar: "🎭 {0}  §7— {1} ث§r" },
  "perfs.record": { en: "⏺ Record new performance", ar: "⏺ تسجيل أداء جديد" },
  "perfs.empty": {
    en: "No performances yet. Tap \"Record new performance\", then act: you turn invisible and the shadow copies you in real time.",
    ar: "لا توجد أداءات بعد. اضغط «تسجيل أداء جديد» ثم تصرّف: تصبح غير مرئي وينسخ الظل حركاتك في الوقت الحقيقي.",
  },
  "perfs.full": { en: "Performance storage is full ({0}). Delete one first.", ar: "ذخيرة الأداءات ممتلئة ({0}). احذف واحدًا أولًا." },
  "perf.title": { en: "🎭 {0}", ar: "🎭 {0}" },
  "perf.replay": { en: "▶ Replay on the shadow", ar: "▶ إعادة على الظل" },
  "perf.rename": { en: "✏ Rename", ar: "✏ إعادة تسمية" },
  "perf.info": { en: "ℹ Info", ar: "ℹ معلومات" },
  "perf.delete": { en: "🗑 Delete", ar: "🗑 حذف" },
  "perf.delete.title": { en: "Delete performance?", ar: "حذف الأداء؟" },
  "perf.delete.body": { en: "Delete \"{0}\"? Its recording will be lost.", ar: "حذف «{0}»؟ سيضيع تسجيله." },
  "perf.deleted": { en: "Deleted performance \"{0}\".", ar: "حُذف الأداء «{0}»." },
  "perf.name": { en: "Performance name", ar: "اسم الأداء" },
  "perf.default": { en: "Performance {0}", ar: "أداء {0}" },
  "perf.renamed": { en: "Renamed.", ar: "تم التغيير." },
  "perf.info.title": { en: "ℹ {0}", ar: "ℹ {0}" },
  "perf.info.body": {
    en: "Frames: {0}\nDuration: {1} s\nStored in {2} chunks ({3} chars)\nMaximum: {4} s",
    ar: "الإطارات: {0}\nالمدة: {1} ث\nمحفوظ في {2} جزء ({3} حرفًا)\nالحد الأقصى: {4} ث",
  },
  "perf.replaying": { en: "▶ Replaying \"{0}\" on the shadow...", ar: "▶ إعادة «{0}» على الظل..." },
  "perf.replayDone": { en: "Replay finished.", ar: "انتهت الإعادة." },
  "perf.notfound": { en: "Performance not found.", ar: "الأداء غير موجود." },

  // -------------------------------------------------------------- recording
  "rec.started": {
    en: "🔴 Recording performance... Act naturally: the shadow mirrors you in real time. Use the Shadow Mask again to stop. Tip: press F5 to watch the shadow from third person.",
    ar: "🔴 جارٍ تسجيل الأداء... تصرّف بطبيعتك: الظل ينسخك في الوقت الحقيقي. استخدم «قناع الظل» مرة أخرى للإيقاف. نصيحة: اضغط F5 لمشاهدة الظل من المنظور الثالث.",
  },
  "rec.stopped": {
    en: "⏹ Recording saved: \"{0}\" — {1}s ({2} frames).",
    ar: "⏹ حُفظ التسجيل: «{0}» — {1} ث ({2} إطارًا).",
  },
  "rec.max": {
    en: "⛔ Maximum length reached ({0}s): recording stopped and saved as \"{1}\".",
    ar: "⛔ وصل التسجيل إلى الحد الأقصى ({0} ث): أُوقف وحُفظ باسم «{1}».",
  },
  "rec.busy": { en: "Finish the current shot first.", ar: "أنهِ اللقطة الحالية أولًا." },
  "rec.cannot": { en: "Could not start recording.", ar: "تعذّر بدء التسجيل." },

  // ------------------------------------------------------------------- take
  "take.need2": {
    en: "This path shot needs at least 2 camera points in the scene.",
    ar: "تحتاج لقطة المسار إلى نقطتَي كاميرا على الأقل في المشهد.",
  },
  "take.busy": { en: "A shot is already running. Stop it first.", ar: "هناك لقطة قيد التشغيل. أوقفها أولًا." },
  "take.begin": {
    en: "🎬 Take #{0} — \"{1}\" · {2}s · press Sneak to cancel",
    ar: "🎬 اللقطة #{0} — «{1}» · {2} ث · اضغط Sneak للإلغاء",
  },
  "take.done": {
    en: "✅ Take #{0} saved to the log: \"{1}\", {2}s.",
    ar: "✅ حُفظت اللقطة #{0} في السجل: «{1}»، {2} ث.",
  },
  "take.canceled": {
    en: "⏹ Take canceled — camera, HUD and controls restored.",
    ar: "⏹ أُلغيت اللقطة — أُعيدت الكاميرا والواجهة والتحكم.",
  },
  "take.previewDone": { en: "Preview finished.", ar: "انتهت المعاينة." },
  "take.previewCanceled": { en: "Preview stopped.", ar: "أُوقفت المعاينة." },
  "take.error": { en: "Could not start the shot.", ar: "تعذّر بدء اللقطة." },

  // -------------------------------------------------------------------- log
  "log.title": { en: "📜 Take log", ar: "📜 سجل اللقطات" },
  "log.body": { en: "Logged takes: {0}", ar: "اللقطات المسجلة: {0}" },
  "log.entry": { en: "🎬 Take #{0} — {1} — {2}s", ar: "🎬 اللقطة #{0} — {1} — {2} ث" },
  "log.empty": {
    en: "No takes yet. Use \"Action (Take)\" on a scene.",
    ar: "لا لقطات بعد. استخدم «تصوير (Take)» على مشهد.",
  },
  "log.clear": { en: "🗑 Clear log", ar: "🗑 مسح السجل" },
  "log.cleared": { en: "Take log cleared.", ar: "مُسح السجل." },

  // ------------------------------------------------------------------- help
  "help.title": { en: "❓ How to use", ar: "❓ طريقة الاستخدام" },
  "help.body": {
    en: [
      "1) Hold the Director's Camera and use it to open this menu.",
      "2) Camera points: stand where the camera should be, look the right way, tap \"Add point from here\".",
      "3) Scenes: create a scene, choose type (path / orbit / follow / look-at / static), duration, easing, FOV, shake, fade, and order its points.",
      "4) Shadow performance: use the Shadow Mask (or record here). You turn invisible and the shadow copies your move, look, sneak, jump and arm swing — up to 60 seconds.",
      "5) Attach a performance to the scene, then tap \"Action (Take)\": HUD hides, 3-2-1 countdown, then the camera shot and the shadow replay start on the same tick. Press Sneak (or use the camera item) to cancel.",
      "6) The take log keeps scene name, duration and take number.",
      "Use your device screen recorder to save the shot as a video — add-ons cannot record video themselves.",
    ].join("\n"),
    ar: [
      "1) أمسك «كاميرا المخرج» واستخدمها لفتح هذه القائمة.",
      "2) نقاط الكاميرا: قف حيث تريد الكاميرا، انظر في الاتجاه الصحيح، ثم «إضافة نقطة من هنا».",
      "3) المشاهد: أنشئ مشهدًا واختر النوع (مسار / دوران / تتبّع / تطلّع / ثابتة) والمدة والتدرّج وزاوية الرؤية والاهتزاز والتلاشي ورتّب نقاطه.",
      "4) أداء الظل: استخدم «قناع الظل» (أو سجّل من هنا). تصبح غير مرئي وينسخ الظل حركتك ونظرك وتسلّلك وقفزك وحركة ذراعك — حتى 60 ثانية.",
      "5) اربط الأداء بالمشهد ثم اضغط «تصوير (Take)»: تُخفى الواجهة، عدّ 3-2-1، ثم تبدأ لقطة الكاميرا وإعادة الظل في نفس الـ tick. اضغط Sneak (أو استخدم غرض الكاميرا) للإلغاء.",
      "6) سجل اللقطات يحفظ اسم المشهد والمدة ورقم اللقطة.",
      "استخدم مسجّل شاشة جهازك لحفظ اللقطة كفيديو — الإضافات لا تستطيع التسجيل بنفسها.",
    ].join("\n"),
  },

  // ------------------------------------------------------------------- stop
  "stop.none": { en: "Nothing is running right now.", ar: "لا شيء قيد التشغيل الآن." },
  "stop.done": { en: "Stopped — camera, HUD and controls restored.", ar: "أُوقف — أُعيدت الكاميرا والواجهة والتحكم." },
};

export function t(lang, key, ...args) {
  const entry = STR[key];
  let s;
  if (!entry) s = key;
  else s = lang === "ar" ? entry.ar : entry.en;
  for (let i = 0; i < args.length; i++) {
    s = s.split("{" + i + "}").join(String(args[i]));
  }
  return s;
}

export function hasKey(key) {
  return Object.prototype.hasOwnProperty.call(STR, key);
}

export function allKeys() {
  return Object.keys(STR);
}
