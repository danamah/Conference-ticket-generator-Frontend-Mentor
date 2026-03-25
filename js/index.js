/* ================================================
   index.js — Conference Ticket Generator Logic
   
   المواضيع اللي هنتعلمها هنا:
   1. DOM Manipulation (getElementById, classList)
   2. Event Listeners (click, change, input)
   3. FileReader API (قراءة الصور من الجهاز)
   4. Form Validation (التحقق من البيانات)
   5. Template Literals (string interpolation)
   6. Regex (التحقق من الـ email format)
   ================================================ */

// ================================================
// 1. GET DOM ELEMENTS
// ================================================
// querySelector / getElementById → بييجيب عنصر من الـ HTML
// بنحطهم في متغيرات عشان ما نكتبش getElementById كل مرة

const formPage = document.getElementById("form-page");
const ticketPage = document.getElementById("ticket-page");
const generateBtn = document.getElementById("generate-btn");

// Form Inputs
const avatarInput = document.getElementById("avatar-input");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const githubInput = document.getElementById("github");

// Upload UI elements
const uploadZone = document.getElementById("upload-zone");
const uploadLabelText = document.getElementById("upload-label-text");
const previewImg = document.getElementById("preview-img");

// Error messages
const avatarError = document.getElementById("avatar-error");
const nameError = document.getElementById("name-error");
const emailError = document.getElementById("email-error");
const githubError = document.getElementById("github-error");

// Ticket display elements
const ticketNameHeading = document.getElementById("ticket-name-heading");
const ticketEmailDisplay = document.getElementById("ticket-email-display");
const ticketName = document.getElementById("ticket-name");
const ticketGithubText = document.getElementById("ticket-github-text");
const ticketAvatar = document.getElementById("ticket-avatar");
const ticketInitials = document.getElementById("ticket-initials");
const ticketNumber = document.getElementById("ticket-number");

// ================================================
// 2. STATE — حالة التطبيق
// ================================================
// بنحفظ الصورة كـ base64 string هنا
// ده variable عادي بس هو الـ "state" بتاعنا
let uploadedAvatarBase64 = null;

// ================================================
// 3. FILE UPLOAD — FileReader API
// ================================================
/*
  FileReader API:
  - Web API مبنية في المتصفح (مش محتاجين library)
  - بتخليك تقرأ محتوى ملف من جهاز المستخدم
  - readAsDataURL() → بتحول الصورة لـ base64 string
    شكله: "data:image/jpeg;base64,/9j/4AAQSkZJRgAB..."
  - بعد ما تخلص القراءة → بتشغّل event اسمه "load"
    ودا اللي بنستخدمه عشان نعرض الصورة
  
  ليه base64؟
  → عشان نقدر نحطه مباشرة في src الـ img
    بدون ما نحتاج upload لسيرفر
*/

avatarInput.addEventListener("change", function (event) {
  // event.target.files → FileList object (زي array من الملفات)
  // [0] → الملف الأول (وهو الوحيد في حالتنا)
  const file = event.target.files[0];

  // لو المستخدم فتح الـ dialog وقفله بدون ما يختار حاجة
  if (!file) return;

  // ================================================
  // Validation: نوع وحجم الملف
  // ================================================
  // file.type → مثلاً "image/jpeg" أو "image/png"
  // file.size → الحجم بالـ bytes (500KB = 500 * 1024)

  const allowedTypes = ["image/jpeg", "image/png"];

  if (!allowedTypes.includes(file.type)) {
    showError(avatarError, "Please upload a JPG or PNG image.");
    return;
  }

  if (file.size > 500 * 1024) {
    // 500KB = 500 × 1024 bytes
    showError(avatarError, "Image must be less than 500KB.");
    return;
  }

  // لو كل حاجة تمام → اخفي الـ error
  hideError(avatarError);

  // ================================================
  // FileReader: قرأ الصورة وحوّلها لـ base64
  // ================================================
  const reader = new FileReader();

  // reader.onload → بيشتغل لما القراءة تخلص
  // reader.result → فيه الـ base64 string
  reader.onload = function (e) {
    uploadedAvatarBase64 = e.target.result; // احفظه في الـ state

    // عرض الـ preview في الـ upload zone
    previewImg.src = uploadedAvatarBase64;
    previewImg.classList.remove("hidden");

    // اخفي النص والأيقونة
    uploadLabelText.classList.add("hidden");
    uploadZone.querySelector(".upload-icon").classList.add("hidden");

    // غيّر شكل الـ upload zone
    uploadZone.classList.add("has-image");
  };

  // ابدأ القراءة — ده async (مش بيحجب باقي الكود)
  reader.readAsDataURL(file);
});

// ================================================
// 4. DRAG AND DROP — تحسين تجربة الـ upload
// ================================================
/*
  dragover → لما المستخدم بيسحب ملف فوق العنصر
  preventDefault() → بيمنع المتصفح من فتح الملف مباشرة
  
  drop → لما المستخدم يسيّب الملف
  e.dataTransfer.files → الملفات اللي اتسحبت
*/

uploadZone.addEventListener("dragover", function (e) {
  e.preventDefault();
  uploadZone.style.borderColor = "rgba(245, 114, 97, 0.8)";
  uploadZone.style.background = "rgba(245, 114, 97, 0.08)";
});

uploadZone.addEventListener("dragleave", function () {
  uploadZone.style.borderColor = "";
  uploadZone.style.background = "";
});

uploadZone.addEventListener("drop", function (e) {
  e.preventDefault();
  uploadZone.style.borderColor = "";
  uploadZone.style.background = "";

  const file = e.dataTransfer.files[0];
  if (!file) return;

  // نعمل نفس الـ validation والـ preview
  // بس عشان ما نكررش الكود → بنستخدم technique اسمه
  // "programmatic trigger": بنحط الملف في الـ input ونطلق event عليه

  // إنشاء DataTransfer جديد وإضافة الملف ليه
  const dt = new DataTransfer();
  dt.items.add(file);
  avatarInput.files = dt.files;

  // طلّق الـ change event يدوياً على الـ input
  // ده بيشتغل كأن المستخدم اختار الملف عادي
  avatarInput.dispatchEvent(new Event("change"));
});

// ================================================
// 5. REAL-TIME VALIDATION
// ================================================
/*
  'input' event → بيشتغل كل ما المستخدم يكتب حرف
  ده أفضل من 'change' (اللي بيشتغل لما الـ focus يتحول)
  عشان بنوضح الـ error فوراً لما المستخدم يصلح
*/

nameInput.addEventListener("input", function () {
  if (this.value.trim()) {
    this.classList.remove("input-error");
    hideError(nameError);
  }
});

emailInput.addEventListener("input", function () {
  if (isValidEmail(this.value.trim())) {
    this.classList.remove("input-error");
    hideError(emailError);
  }
});

githubInput.addEventListener("input", function () {
  if (this.value.trim()) {
    this.classList.remove("input-error");
    hideError(githubError);
  }
});

// ================================================
// 6. FORM VALIDATION HELPERS
// ================================================

/*
  Regex (Regular Expression) للـ email:
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  
  - ^ → بداية النص
  - [^\s@]+ → أي حرف مش space أو @، مرة أو أكتر
  - @ → علامة الـ @
  - [^\s@]+ → domain name
  - \. → النقطة (لازم نـ escape ها لأنها special في regex)
  - [^\s@]+ → TLD زي com أو net
  - $ → نهاية النص
  
  .test() → بترجع true أو false
*/
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/*
  showError و hideError:
  - دول helper functions بنستخدمهم بدل تكرار نفس الكود
  - classList.remove('hidden') → يظهر العنصر
  - classList.add('hidden') → يخفيه
  - textContent → بنغير النص جوا الـ element
*/
function showError(element, message) {
  element.textContent = message;
  element.classList.remove("hidden");
}

function hideError(element) {
  element.classList.add("hidden");
  element.textContent = "";
}

/*
  validateForm:
  - بتتحقق من كل الـ inputs
  - بترجع true لو كل حاجة تمام، false لو في error
  - isValid = false → بيبدأ بالافتراض إن في مشكلة
    وبيبقى true بس لو كل حاجة اتأكدت
*/
function validateForm() {
  let isValid = true;

  // Name validation
  if (!nameInput.value.trim()) {
    showError(nameError, "Full name is required.");
    nameInput.classList.add("input-error");
    isValid = false;
  }

  // Email validation
  const emailVal = emailInput.value.trim();
  if (!emailVal) {
    showError(emailError, "Email address is required.");
    emailInput.classList.add("input-error");
    isValid = false;
  } else if (!isValidEmail(emailVal)) {
    showError(emailError, "Please enter a valid email (e.g. name@email.com).");
    emailInput.classList.add("input-error");
    isValid = false;
  }

  // GitHub validation
  if (!githubInput.value.trim()) {
    showError(githubError, "GitHub username is required.");
    githubInput.classList.add("input-error");
    isValid = false;
  }

  return isValid;
}

// ================================================
// 7. GENERATE TICKET — الحدث الرئيسي
// ================================================
generateBtn.addEventListener("click", function () {
  // أولاً: تحقق من الـ form
  if (!validateForm()) return; // لو في error → وقف هنا

  // ================================================
  // ملء الـ ticket بالبيانات
  // ================================================
  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  let github = githubInput.value.trim();

  // لو المستخدم كتب الاسم بدون @ → ضيفها إنت
  if (!github.startsWith("@")) {
    github = "@" + github;
  }

  // textContent → بيغير النص جوا العنصر بأمان
  // (أأمن من innerHTML لأنه ما بينفذش HTML أو JS)
  ticketNameHeading.textContent = name;
  ticketEmailDisplay.textContent = email;
  ticketName.textContent = name;
  ticketGithubText.textContent = github;

  // ================================================
  // الأفاتار على الـ ticket
  // ================================================
  if (uploadedAvatarBase64) {
    // المستخدم رفع صورة → عرضها
    ticketAvatar.src = uploadedAvatarBase64;
    ticketAvatar.classList.remove("hidden");
    ticketInitials.classList.add("hidden");
  } else {
    // مرفعش صورة → عرض الأحرف الأولى من الاسم
    // split(' ') → بتقسم الاسم لكلمات
    // map(w => w[0]) → بتاخد الحرف الأول من كل كلمة
    // join('') → بتجمعهم
    const initials = name
      .split(" ")
      .map((word) => word[0])
      .join("")
      .toUpperCase()
      .slice(0, 2); // أقصى حرفين

    ticketInitials.textContent = initials || "?";
    ticketInitials.classList.remove("hidden");
    ticketAvatar.classList.add("hidden");
  }

  // ================================================
  // رقم التذكرة العشوائي
  // ================================================
  /*
    Math.random() → رقم عشري بين 0 و 1 (مثلاً 0.7234)
    × 99999 → بين 0 و 99999
    Math.floor() → تقريب لأقرب رقم صحيح أصغر
    + 1 → عشان ما يبقاش صفر
    
    String().padStart(5, '0') → 
    لو الرقم 42 → يبقى "00042"
    padStart(5, '0') يعني: الطول الكلي 5، واملأ من الشمال بـ '0'
  */
  const randomNum = Math.floor(Math.random() * 99999) + 1;
  ticketNumber.textContent = "#" + String(randomNum).padStart(5, "0");

  // ================================================
  // إخفاء الـ form وإظهار الـ ticket
  // ================================================
  /*
    classList.add('hidden') → بيضيف class "hidden" للعنصر
    في الـ CSS: .hidden { display: none !important; }
    يعني العنصر بيختفي من الـ DOM flow خالص

    classList.remove('hidden') → بيشيل الـ class
    فالعنصر بيظهر تاني

    ده أفضل من:
    element.style.display = 'none' 
    لأنه بيفصل الـ logic عن الـ styling
  */
  formPage.classList.add("hidden");
  ticketPage.classList.remove("hidden");

  // Scroll للأعلى عشان المستخدم يشوف أول الصفحة
  window.scrollTo({ top: 0, behavior: "smooth" });
});
