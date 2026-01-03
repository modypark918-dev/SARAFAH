// =================== Imports & Config ===================
const express = require("express");
require("dotenv").config();
const path = require("path");
const app = express();
const PORT = process.env.PORT || 3000;
const mongoose = require("mongoose");
mongoose.connect(process.env.DB_URI);
const MongoStore = require("connect-mongo");
const session = require("express-session");
const flash = require("connect-flash");
const cron = require("node-cron");
const https = require("https");
const domain = process.env.DOMAIN
const helmet = require("helmet");
const mongoSanitize = require("@exortek/express-mongo-sanitize");
// ====== Models ======
const WesternReceipt = require("./models/WesternReceipt");
const WesternEdit = require("./models/WesternEdit");
const ExchangeRate = require("./models/ExchangeRate");
const ReserveEdit = require("./models/ReserveEdit");
const Reserve = require("./models/Reserve");
const WesternData = require("./models/WesternData");
const Home = require("./models/Home");
const Reservereceipt = require("./models/ConFirmFlash");
const MiniBar = require("./models/MiniBar");
const Contact = require("./models/Contact");
const Apply = require("./models/Apply");
// ====== Upload & Controllers ======
const upload = require("./upload");
const {
  Join,
  westernHandler,
  sendReserve,
  renderConfirmReserve,
} = require("./controller/controller");

// ====== Constants ======
const PASS = process.env.PASS || "admin123";
const store = MongoStore.create({
  mongoUrl: process.env.DB_URI,
  touchAfter: 24 * 60 * 60,
  crypto: {
    secret: process.env.SESSION_SECRET,
  },
});
const sessionConfig = {
  store,
  secret: process.env.SESSION_SECRET,
  name: "sessionN",
  cookie: {
    httpOnly: true,
    expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
    maxAge: 1000 * 60 * 60 * 24 * 7,
    secure: true,
  },
  resave: false,
  saveUninitialized: true,
};
app.set("trust proxy", true);

// =================== Middleware ===================
app.use(session(sessionConfig));
app.use(flash());
app.use(async(req, res, next) => {
  res.locals.currentPage = req.url;
  res.locals.reserveConfirm = req.flash("reserveConfirm");
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
    const data = await WesternEdit.findOne({});
  res.locals.whats = data.WHATS
  res.locals.domain = domain
  res.locals.phone = data.PHONE
  res.locals.PASS = PASS;
  next();
});
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(mongoSanitize());
// app.use(helmet());
const scriptSrcUrls = [
  "https://stackpath.bootstrapcdn.com/",
  "https://kit.fontawesome.com/",
  "https://cdnjs.cloudflare.com/",
  "https://cdn.jsdelivr.net",
  "https://unpkg.com/leaflet/", // <-- Add this
];
const styleSrcUrls = [
  "https://kit-free.fontawesome.com/",
  "https://stackpath.bootstrapcdn.com/",
  "https://fonts.googleapis.com/",
  "https://use.fontawesome.com/",
  "https://cdnjs.cloudflare.com/",
  "https://cdn.jsdelivr.net",
  "https://unpkg.com/leaflet/", // <-- Add this
];
const fontSrcUrls = [
  "https://fonts.gstatic.com/",
  "https://cdnjs.cloudflare.com/",
  "https://use.fontawesome.com/",
  "https://cdn.jsdelivr.net",
];

// app.use(
//   helmet.contentSecurityPolicy({
//     directives: {
//       defaultSrc: ["'self'"],
//       scriptSrc: [
//         "'self'",
//         "'unsafe-inline'",
//         "https://unpkg.com",
//         "https://cdn.jsdelivr.net",
//         "https://kit.fontawesome.com",
//         "https://cdnjs.cloudflare.com",
//         "https://stackpath.bootstrapcdn.com",
//       ],
//       styleSrc: [
//         "'self'",
//         "'unsafe-inline'",
//         "https://unpkg.com",
//         "https://fonts.googleapis.com",
//         "https://cdn.jsdelivr.net",
//         "https://cdnjs.cloudflare.com",
//         "https://use.fontawesome.com",
//         "https://kit-free.fontawesome.com",
//       ],
//       styleSrcElem: [
//         "'self'",
//         "'unsafe-inline'",
//         "https://unpkg.com",
//         "https://fonts.googleapis.com",
//         "https://cdn.jsdelivr.net",
//         "https://cdnjs.cloudflare.com",
//         "https://use.fontawesome.com",
//         "https://kit-free.fontawesome.com",
//       ],
//       fontSrc: [
//         "'self'",
//         "data:",
//         "https://fonts.gstatic.com",
//         "https://cdnjs.cloudflare.com",
//         "https://use.fontawesome.com",
//         "https://cdn.jsdelivr.net",
//       ],
// imgSrc: ["'self'", "data:", "blob:", "*"],

//       connectSrc: [
//         "'self'",
//         "https://a.tile.openstreetmap.org",
//         "https://b.tile.openstreetmap.org",
//         "https://c.tile.openstreetmap.org",
//       ],
//       workerSrc: ["'self'", "blob:"],
//       objectSrc: [],
//     },
//   })
// );
const checkPass = (req, res, next) => {
  const {PASS} = req.params
  if(PASS !== process.env.PASS) {
    return res.redirect("/home")
  }
  next()
}
// =================== Utility Functions ===================
function GetExchangeRates() {
  const currencyFlags = {
    USD: "🇺🇸",
    EUR: "🇪🇺",
    GBP: "🇬🇧",
    SAR: "🇸🇦",
    AED: "🇦🇪",
    QAR: "🇶🇦",
    OMR: "🇴🇲",
    BHD: "🇧🇭",
    KWD: "🇰🇼",
    JOD: "🇯🇴",
    TRY: "🇹🇷",
  };

  const currencyNames = {
    USD: "دولار أمريكي",
    EUR: "يورو",
    GBP: "جنيه إسترالي",
    SAR: "ريال سعودي",
    AED: "درهم إماراتي",
    QAR: "ريال قطري",
    OMR: "ريال عماني",
    BHD: "دينار بحريني",
    KWD: "دينار كويتي",
    JOD: "دينار أردني",
    TRY: "ليرة تركية",
  };

  const displayCurrencies = Object.keys(currencyFlags);

  return new Promise((resolve, reject) => {
    https
      .get("https://open.er-api.com/v6/latest/USD", (res) => {
        let data = "";

        res.on("data", (chunk) => {
          data += chunk;
        });

        res.on("end", () => {
          try {
            const json = JSON.parse(data);
            if (json.result !== "success") return reject("API error");

            const rates = json.rates;
            if (!rates.IQD) return reject("IQD not in API response");

            const exchangeData = [];

            displayCurrencies.forEach((code) => {
              const usdToCurrency = rates[code];
              if (!usdToCurrency) return;

              const iqdRate = rates.IQD / usdToCurrency;
              exchangeData.push({
                code,
                name: currencyNames[code],
                flag: currencyFlags[code],
                buy: Math.round(iqdRate * 0.98),
                sell: Math.round(iqdRate * 1.02),
              });
            });

            resolve(exchangeData);
          } catch (err) {
            reject(err);
          }
        });
      })
      .on("error", reject);
  });
}
const multerFields = [
  { name: "carouselImage1", maxCount: 1 },
  { name: "carouselImage2", maxCount: 1 },
  { name: "carouselImage3", maxCount: 1 },
  { name: "carouselImage4", maxCount: 1 }, // <-- add
  { name: "carouselImage5", maxCount: 1 }, // <-- add
  { name: "carouselImage6", maxCount: 1 }, // <-- add
  { name: "carouselImage7", maxCount: 1 }, // <-- add
  { name: "serviceImage1", maxCount: 1 },
  { name: "serviceImage2", maxCount: 1 },
  { name: "serviceImage3", maxCount: 1 },
  { name: "serviceImage4", maxCount: 1 },
  { name: "partnerLogo1", maxCount: 1 },
  { name: "partnerLogo2", maxCount: 1 },
  { name: "partnerLogo3", maxCount: 1 },
  { name: "partnerLogo4", maxCount: 1 },
];
async function updateExchangeRates() {
  try {
    const rates = await GetExchangeRates();

    await ExchangeRate.deleteMany();
    await ExchangeRate.create({ rates });

    console.log("✅ Exchange rates updated successfully");
  } catch (err) {
    console.error("❌ Error updating rates:", err.message || err);
  }
}
cron.schedule("0 0 * * *", () => {
  console.log("⏰ Running exchange rate update...");
  updateExchangeRates();
});

// =================== Public Pages ===================

// Home
app.get("/home", async (req, res, next) => {
  try {
    const getExchangeRates = await ExchangeRate.findOne().sort({
      updatedAt: -1,
    });
    const homeData = await Home.findOne({});
    const minibar = await MiniBar.findOne({});
    res.render("home", {
      getExchangeRates: getExchangeRates?.rates || [],
      homeData,
      minibar,
    });
  } catch (error) {
    next(error);
  }
});
app.get("/check/reserve", (req, res) => {
  res.render("check-reserve");
});
app.get("/api/check-reserve/:id", async (req, res) => {
  const { id } = req.params;
  const reserve = await Reserve.findOne({ order_id: id });
  if (!reserve) return res.json({ status: "notfound" });
  if (reserve.state === "تم الدفع")
    return res.json({ status: "تم الدفع", name: reserve.name });
  if (reserve.state === "تم الرفض")
    return res.json({ status: "تم الرفض", name: reserve.name });
  return res.json({ status: "بانتظار الدفع", name: reserve.name });
});
app.get("/join-us", async (req, res, next) => {
  try {
    const getExchangeRates = await ExchangeRate.findOne().sort({
      updatedAt: -1,
    });
    const minibar = await MiniBar.findOne({});
    res.render("join-us", {
      minibar,
      getExchangeRates: getExchangeRates?.rates || [],
    });
  } catch (error) {
    next(error);
  }
});
app.post("/join-us", upload.single("image"), Join);
app.get("/address", async (req, res, next) => {
  try {
    const getExchangeRates = await ExchangeRate.findOne().sort({
      updatedAt: -1,
    });
    const minibar = await MiniBar.findOne({});
    res.render("address", {
      minibar,
      getExchangeRates: getExchangeRates?.rates || [],
    });
  } catch (error) {
    next(error);
  }
});
app.get("/contact", async (req, res) => {
  try {
    const getExchangeRates = await ExchangeRate.findOne().sort({
      updatedAt: -1,
    });
    const minibar = await MiniBar.findOne({});
    res.render("contact", {
      minibar,
      getExchangeRates: getExchangeRates?.rates || [],
    });
  } catch (error) {
    console.error("Error fetching rates:", error);
    res.status(500).send("Failed to load exchange rates");
  }
});
app.post("/contact", async (req, res, next) => {
  try {
    const { name, contact, address, message } = req.body;
    await Contact.create({ name, contact, address, message });
    req.flash("success", "تم إرسال رسالتك بنجاح، سنرد عليك قريباً.");
    res.redirect("/contact");
  } catch (err) {
    req.flash("error", "حدث خطأ أثناء إرسال الرسالة.");
    res.redirect("/contact");
  }
});
app.post("/admin/:PASS/updatenum", async(req, res, next) => {
  console.log(req.params.PASS)
  console.log(PASS)
  if(req.params.PASS !== PASS) {
    return res.redirect("/home")
  }
  const { newwhats, newphone } = req.body;
  const western = await WesternEdit.findOne({});
  western.WHATS = newwhats;
  western.PHONE = newphone;
  await western.save();
  req.flash("success", "تم تحديث الأرقام بنجاح");
  res.redirect("/admin/contact/"+PASS)
})

// Admin view for contact messages
app.get("/admin/contact/:PASS",checkPass, async (req, res) => {
  const messages = await Contact.find({}).sort({ createdAt: -1 });
  res.render("admin-contact", { messages });
});
app.post("/admin/contact/delete/:id", async (req, res) => {
  const { id } = req.params;
  const pass = req.query.pass;
  if (!mongoose.isValidObjectId(id)) {
    req.flash("error", "Unvalid id");
    return res.redirect("/admin/contact/" + (pass || ""));
  }
  await Contact.findByIdAndDelete(id);
  req.flash("success", "تم حذف الرسالة بنجاح");
  res.redirect("/admin/contact/" + (pass || ""));
});

// Western Union
app.get("/western", async (req, res, next) => {
  try {
    const getExchangeRates = await ExchangeRate.findOne().sort({
      updatedAt: -1,
    });
    const westernData = await WesternEdit.findOne({});
    const minibar = await MiniBar.findOne({});

    res.render("western", {
      minibar,
      getExchangeRates: getExchangeRates?.rates || [],
      westernData,
    });
  } catch (error) {
    next(error);
  }
});
app.post(
  "/western",
  upload.fields([
    { name: "verify_identity_image", maxCount: 1 },
    // { name: "send_reciept", maxCount: 1 },
    {name: "resever_identity_image", maxCount: 1}
  ]),
  westernHandler
);

// Reserve Dollars
app.get("/reserve", async (req, res) => {
  try {
    const getExchangeRates = await ExchangeRate.findOne().sort({
      updatedAt: -1,
    });
    const minibar = await MiniBar.findOne({});

    const reserveData = await ReserveEdit.findOne({});
    res.render("reserve", {
      getExchangeRates: getExchangeRates?.rates || [],
      reserveData,
      minibar,
    });
  } catch (error) {
    console.error("Error fetching rates:", error);
    res.status(500).send("Failed to load exchange rates");
  }
});
app.post(
  "/send-reserve",
  upload.fields([
    { name: "travel_ticket_image", maxCount: 1 },
    { name: "passport_image", maxCount: 1 },
    {name: "confirm_identity_image", maxCount:1}
  ]),
  sendReserve
);
app.get("/confirm/reserve/:id", renderConfirmReserve);
app.post("/confirm-reserve", upload.single("image"), async (req, res, next) => {
  const { id } = req.body;
  const imagePath = req.file ? req.file.path : null;
  if (!imagePath) {
    req.flash("error", "يرجى إرفاق صورة تأكيد الهوية");
    return res.redirect("/confirm/reserve/" + id);
  }
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Unvalid id");
    return next(error);
  }
  const reserveData = await Reserve.findById(id);
  if (!reserveData) {
    const error = new Error("Reserve data not found");
    return next(error);
  }
  if (reserveData.confirmed === true) {
    req.flash("error", "هذا الحجز مؤكد بالفعل");
    return res.redirect("/home");
  }
  reserveData.confirmed = true;
  reserveData.confirm_identity_image = imagePath;
  await reserveData.save();

  // Send SMS

  req.flash("success", "تم تأكيد الحجز بنجاح");
  res.redirect("/home");
});

// About
app.get("/about", async (req, res) => {
  try {
    const getExchangeRates = await ExchangeRate.findOne().sort({
      updatedAt: -1,
    });
    const minibar = await MiniBar.findOne({});

    res.render("about", {
      minibar,
      getExchangeRates: getExchangeRates?.rates || [],
    });
  } catch (error) {
    console.error("Error fetching rates:", error);
    res.status(500).send("Failed to load exchange rates");
  }
});

// =================== Admin Pages (GET) ===================

// Home
app.get("/admin/home/:PASS",checkPass, async (req, res) => {
  const homeData = await Home.findOne({});
  res.render("admin-home", { homeData });
});
app.post("/admin-home", upload.fields(multerFields), async (req, res) => {
  try {
    const data = req.body;
    for (const field of multerFields) {
      const key = field.name;
      if (req.files && req.files[key]) {
        data[key] = req.files[key][0].path;
      }
    }
    await Home.findOneAndUpdate({}, data, { upsert: true });
    req.flash("success", "Home page updated!");
    res.redirect("/admin/home/" + PASS);
  } catch (err) {
    req.flash("error", "Error updating home page");
    res.redirect("/admin-home");
  }
});

// Western
app.get("/admin/western/:PASS",checkPass, async (req, res) => {
  const westernData = await WesternEdit.findOne({});
  res.render("admin-western", { westernData });
});
app.post(
  "/admin/western",
  upload.fields([
    { name: "masterImage", maxCount: 1 },
    { name: "fibImage", maxCount: 1 },
    { name: "zainImage", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const data = req.body;
      // Handle payment images
      data.paymentImages = {};
      if (req.files.masterImage)
        data.paymentImages.master = req.files.masterImage[0].path;
      else data.paymentImages.master = req.body.masterImageOld || "";
      if (req.files.fibImage)
        data.paymentImages.fib = req.files.fibImage[0].path;
      else data.paymentImages.fib = req.body.fibImageOld || "";
      if (req.files.zainImage)
        data.paymentImages.zain = req.files.zainImage[0].path;
      else data.paymentImages.zain = req.body.zainImageOld || "";

      // Handle textarea arrays
      data.paymentOptions = (data.paymentOptions || "")
        .split("\n")
        .filter(Boolean);
      data.instructionsPoints = (data.instructionsPoints || "")
        .split("\n")
        .filter(Boolean);

      await WesternEdit.findOneAndUpdate({}, data, { upsert: true });
      req.flash("success", "تم تحديث النموذج بنجاح");
      res.redirect("/admin/western/" + PASS);
    } catch (err) {
      req.flash("error", "حدث خطأ أثناء التحديث");
      res.redirect("/admin/western/" + PASS);
    }
  }
);

// Western Receipt Edit
app.get("/admin/receipt/:PASS", checkPass,async (req, res, next) => {
  const receipt = (await WesternReceipt.findOne({})) || {};
  res.render("edit-client-western", { receipt });
});
app.post("/admin/western-receipt", async (req, res) => {
  await WesternReceipt.findOneAndUpdate({}, req.body, { upsert: true });
  req.flash("success", "تم تحديث إيصال الحجز!");
  res.redirect("/admin/receipt/" + PASS);
});

// Reserve Edit
app.get("/admin/reserve/:PASS", checkPass,async (req, res) => {
  const reserveData = (await ReserveEdit.findOne({})) || {};
  res.render("admin-reserve", { reserveData });
});
const reserveImageFields = [
  { name: "payment_method_image_اسيا_حوالة", maxCount: 1 },
  { name: "payment_method_image_وكالة_تحويل", maxCount: 1 },
  { name: "payment_method_image_دفع_مباشر", maxCount: 1 },
  { name: "payment_method_image_اخرى", maxCount: 1 },
];
app.post(
  "/admin/reserve",
  upload.fields([
    { name: "masterImage", maxCount: 1 },
    { name: "fibImage", maxCount: 1 },
    { name: "zainImage", maxCount: 1 },
  ]),
  async (req, res) => {
    const data = req.body;
    data.termsList = (data.termsList || "").split("\n").filter(Boolean);
    data.bannedCountries = (data.bannedCountries || "")
      .split("\n")
      .filter(Boolean);
    data.paymentMethodOptions = (data.paymentMethodOptions || "")
      .split("\n")
      .filter(Boolean);
    data.receive_location = (data.receive_location || "")  
    .split("\n")
    .filter(Boolean)
    data.reasonOptions = (data.reasonOptions || "").split("\n").filter(Boolean);

    // Handle payment images
    data.paymentImages = {};
    if (req.files && req.files.masterImage)
      data.paymentImages.master = req.files.masterImage[0].path;
    else data.paymentImages.master = req.body.masterImageOld || "";
    if (req.files && req.files.fibImage)
      data.paymentImages.fib = req.files.fibImage[0].path;
    else data.paymentImages.fib = req.body.fibImageOld || "";
    if (req.files && req.files.zainImage)
      data.paymentImages.zain = req.files.zainImage[0].path;
    else data.paymentImages.zain = req.body.zainImageOld || "";

    await ReserveEdit.findOneAndUpdate({}, data, { upsert: true });
    req.flash("success", "تم تحديث نموذج الحجز!");
    res.redirect("/admin/reserve/" + PASS);
  }
);

// Reserve Receipt Edit
app.get("/admin/reserve/receipt/:PASS",checkPass, async (req, res) => {
  const receipt = (await Reservereceipt.findOne({})) || {};
  res.render("edit-client-reserve", { receipt });
});
app.post("/admin/reserve-receipt", async (req, res) => {
  await Reservereceipt.findOneAndUpdate({}, req.body, { upsert: true });
  req.flash("success", "تم تحديث نموذج التأكيد!");
  res.redirect("/admin/reserve/receipt/" + PASS);
});

// Orders/Reserves Table
app.get("/admin/orders/:PASS", checkPass,async (req, res) => {
  const orders = await WesternData.find({}).sort({ createdAt: -1 });
  res.render("admin-orders", { orders });
});
app.get("/admin/reserves/:PASS",checkPass, async (req, res) => {
  const orders = await Reserve.find({}).sort({
    createdAt: -1,
  });
  res.render("admin-reserves", { orders });
});

// Add admin job applications page
app.get("/admin/job/:PASS", checkPass,async (req, res) => {
  const jobs = await Apply.find({}).sort({ _id: -1 });
  res.render("admin-job", { jobs });
});

// Admin Dashboard
app.get("/admin/:PASS", checkPass,async (req, res) => {
  const count = {};
  count.western = await WesternData.countDocuments();
  count.reserve = await Reserve.countDocuments();
  res.render("admin", { count, pass: req.params.PASS });
});

// =================== Admin Pages (Order/Reserve Actions) ===================

// State Change
app.post("/admin/orders/state/:id", async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Unvalid id");
    return next(error);
  }
  const westernData = await WesternData.findById(id);
  if (!westernData) {
    const error = new Error("Western data not found");
    return next(error);
  }
  westernData.state = req.body.state;
  await westernData.save();
  req.flash("success", "تم تحديث حالة الطلب بنجاح");
  res.redirect("/admin/orders/" + PASS);
});
app.post("/admin/reserves/state/:id", async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Unvalid id");
    return next(error);
  }
  const reserveData = await Reserve.findById(id);
  if (!reserveData) {
    const error = new Error("Western data not found");
    return next(error);
  }
  reserveData.state = req.body.state;
  await reserveData.save();
  req.flash("success", "تم تحديث حالة الطلب بنجاح");
  res.redirect("/admin/reserves/" + PASS);
});

// Delete
app.get("/admin/orders/unalive/:id", async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Unvalid id");
    return next(error);
  }
  await WesternData.findByIdAndDelete(id);
  req.flash("success", "تم حذف الطلب بنجاح");
  res.redirect("/admin/orders/" + PASS);
});
app.get("/admin/reserves/unalive/:id", async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Unvalid id");
    return next(error);
  }
  await Reserve.findByIdAndDelete(id);
  req.flash("success", "تم حذف الطلب بنجاح");
  res.redirect("/admin/reserves/" + PASS);
});

// Receipts
app.get("/admin/order/receipt/:id", async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Unvalid id");
    return next(error);
  }
  const westernData = await WesternData.findById(id);
  if (!westernData) {
    const error = new Error("Western data not found");
    return next(error);
  }
  res.render("order-receipt", { westernData });
});
app.get("/admin/reserves/receipt/:id", async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Unvalid id");
    return next(error);
  }
  const reserveData = await Reserve.findById(id);
  if (!reserveData) {
    const error = new Error("Western data not found");
    return next(error);
  }
  res.render("reserve-receipt", { reserveData });
});
app.get("/admin/qrcode/:type/:id/:PASS",checkPass,(req, res) => {
  const type = req.params.type;
  const id = req.params.id;
  res.render("QR", { type, id });
});
// =================== User Receipts ===================
app.get("/western/receipt/:id", async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Unvalid id");
    return next(error);
  }
  const westernData = await WesternData.findById(id);
  if (!westernData) {
    const error = new Error("Western data not found");
    return next(error);
  }
  const receipt = (await WesternReceipt.findOne({})) || {};

  res.render("western-receipt", { westernData, receipt });
});
app.get("/reserve/receipt/:id", async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Unvalid id");
    return next(error);
  }
  const reserve = await Reserve.findById(id);
  if (!reserve) {
    const error = new Error("Reserve data not found");
    return next(error);
  }

  res.render("QR-reserve", { reserve });
});
app.get("/western/qr/receipt/:id", async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Unvalid id");
    return next(error);
  }
  const order = await WesternData.findById(id);
  if (!order) {
    const error = new Error("Western data not found");
    return next(error);
  }

  res.render("QR-western", { order });
});
// GET minibar edit page
app.get("/admin/minibar/:PASS",checkPass, async (req, res) => {
  let minibar = await MiniBar.findOne({});
  // Default currencies if not set
  if (!minibar) {
    minibar = await MiniBar.create({
      currencies: [
        {
          code: "USD",
          name: "دولار أمريكي",
          flag: "🇺🇸",
          buy: 1300,
          buy: 1600,
        },
        { code: "EUR", name: "يورو", flag: "🇪🇺", buy: 1400, sell: 1420 },
        {
          code: "GBP",
          name: "جنيه إسترليني",
          flag: "🇬🇧",
          buy: 1600,
          sell: 1620,
        },
        { code: "SAR", name: "ريال سعودي", flag: "🇸🇦", buy: 350, sell: 360 },
        { code: "AED", name: "درهم إماراتي", flag: "🇦🇪", buy: 350, sell: 360 },
        { code: "TRY", name: "ليرة تركية", flag: "🇹🇷", buy: 40, sell: 45 },
      ],
    });
  }
  res.render("edit-minibar", { minibar });
});

// POST minibar edit
app.post("/admin/minibar", async (req, res) => {
  const { code = [], name = [], flag = [], buy = [], sell = [] } = req.body;
  const currencies = [];
  for (let i = 0; i < code.length; i++) {
    currencies.push({
      code: code[i],
      name: name[i],
      flag: flag[i],
      buy: Number(buy[i]),
      sell: Number(sell[i]),
    });
  }
  await MiniBar.findOneAndUpdate(
    {},
    { currencies, updatedAt: new Date() },
    { upsert: true }
  );
  req.flash("success", "تم تحديث أسعار العملات!");
  res.redirect("/admin/minibar/" + PASS);
});
app.use((err, req, res, next) => {
  const {
    status = 400,
    message = "Something went wrong",
    url = "/home"
  }
   = err;
  console.error(err);
  req.flash("error", message);
  res.redirect(url);
});
// =================== Catch-All & Error Handling ===================
app.get(/.*/, (req, res) => {
  res.redirect("/home");
});

// =================== Server Start ===================


// =================== Seeders (at bottom) ===================
async function seedHomeData() {
  await Home.deleteMany({});

  await Home.create({
    // Hero Section
    heroTitle: "شركة الريان للصرافة",
    heroSubtitle: "خبراء الصرافة في العراق",
    heroButton1Text: "تحويل عبر western union",
    heroButton1Link: "/send",
    heroButton2Text: "حجز دولار لالمسافرين",
    heroButton2Link: "/reserve",

    // Currency Converter
    currencyLabelLeft: "المبلغ المحول",
    currencyLabelRight: "المبلغ",
    currencyCodeLeft: "USD",
    currencyCodeRight: "IQD",
    currencyPlaceholderRight: "قيمتك المحولة",
    exchangeRateText: "سعر الصرف الحالي للعملة:<br />1 USD = 1300.00 IQD",

    // Carousel Images (use placeholder images or your own)
    carouselImage1: "/images/img1.PNG",
    carouselTitle1: "عنوان الصورة الأولى",
    carouselDesc1: "وصف مختصر للصورة الأولى أو أي نص تريده هنا.",
    carouselImage2: "/images/img2.PNG",
    carouselTitle2: "عنوان الصورة الثانية",
    carouselDesc2: "وصف مختصر للصورة الثانية أو أي نص تريده هنا.",
    carouselImage3: "/images/img3.PNG",
    carouselTitle3: "عنوان الصورة الثالثة",
    carouselDesc3: "وصف مختصر للصورة الثالثة أو أي نص تريده هنا.",

    // Services Section
    servicesTitle: "خدماتنا",
    serviceImage1: "/images/logo1.jpg",
    serviceTitle1: "خدمة التحويل",
    serviceDesc1: "نقوم بتحويل الأموال بسرعة وكفاءة لأي مكان في العالم.",
    serviceImage2: "/images/logo2.jpg",
    serviceTitle2: "سحب نقدي فوري",
    serviceDesc2: "إمكانية سحب المبالغ بالدولار أو الدينار من كافة فروعنا.",
    serviceImage3: "/images/logo4.jpg",
    serviceTitle3: "خدمة ويسترن يونيون",
    serviceDesc3: "استلم أو أرسل حوالاتك بكل سهولة عبر شبكة ويسترن يونيون.",
    serviceImage4: "/images/logo3.jpg",
    serviceTitle4: "حجز الدولار للمسافرين",
    serviceDesc4: "وفر عملتك الصعبة للسفر بكل راحة وسهولة عبر خدمتنا الخاصة.",

    // Partners Section
    partnersTitle: "تعاملاتنا:",
    partnerLogo1: "/images/logo692.jpg",
    partnerName1: "ماستر كارد النخيل",
    partnerDesc1: "مصرف الرشيد",
    partnerLogo2: "/images/logo69.jpg",
    partnerName2: "زين كاش",
    partnerDesc2: "محفظة العراق - زين كاش",
    partnerLogo3:
      "https://encrypted-tbn2.gstatic.com/images?q=tbn:ANd9GcTtozvzp7vSghEJrjzmzyO9atkin6K39l-F9VQotQ3eetSxEBhm",
    partnerName3: "كي كارد",
    partnerDesc3: "الشركة العالمية للبطاقة الذكية",
    partnerLogo4:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS-Oe6bZ1_j7rNSud_DYqsFlz36KtTU1y04tQ&s",
    partnerName4: "ويسترن يونيون",
    partnerDesc4: "شركة الاتحاد الغربي",
  });
}
// seedHomeData();
async function seedWesternEdit() {
  const exists = await WesternEdit.findOne({});
  if (exists) return;

  await WesternEdit.create({
    // Form Labels
    senderNameLabel: "اسم المرسل",
    receiverNameLabel: "اسم المستلم",
    senderCountryLabel: "الدولة والمنطقة المرسل منها",
    receiverCountryLabel: "الدولة والمنطقة المرسل إليها",
    phoneLabel: "رقم الهاتف",
    amountLabel: "المبلغ (اقل مبلع هو 1000 دولار)",
    feeAgreementText: "رسوم خدمة تحويل الأموال 2%",
    paymentMethodLabel: "كيف ستدفع؟",
    paymentOptions: ["ماستر كارد الرافدين", "مصرف العراق الأول FIB", "زين كاش"],
    paymentImages: {
      master: "https://yourdomain.com/images/mastercard.png", // replace with your actual image URLs or Cloudinary links
      fib: "https://yourdomain.com/images/fib.png",
      zain: "https://yourdomain.com/images/zaincash.png",
    },
    idProofLabel: "إثبات الهوية",
    receiptLabel: "إيصال التحويل",
    submitButtonText: "ارسال ←",

    // Instructions
    instructionsTitle: "تعليمات التحويل",
    instructionsPoints: [
      "1. تأكد من صحة معلومات المرسل والمستلم.",
      "2. تقديم طلب عبر ملء المعلومات، وفي الخلفية قم بإرفاق صورة إثبات التحويل.",
      "3. الاتصال معنا عبر واتساب ومشاركة إيصال التحويل.",
    ],
    contactInfo: "للاستفسار: 07700000000 (واتساب)",

    // Style (optional)
    accentColor: "#009975",
    textColor: "#222",
    backgroundColor: "#fff",
  });

  console.log("✅ WesternEdit seeded!");
}

// Uncomment to seed once:
// seedWesternEdit();

async function seedReserveEdit() {
  await ReserveEdit.deleteMany({});

  await ReserveEdit.create({
    pageTitle: "الشروط والأحكام",
    step1Title: "الشروط والأحكام",
    step2Title: "تفاصيل الحجز",
    agreeLabel: "قرأت كافة الشروط والأحكام وأوافق عليها",
    termsIntro:
      "قبل البدء بتقديم استمارة حجز بيع الدولار للمسافرين، يرجى مراعاة ما يلي:",
    termsList: [
      "إرفاق صورة جواز السفر - إرفاق صورة تذكرة السفر",
      "يستطيع المسافر أن يختار المحافظة والمنطقة التي يرغب من خلالها",
      "يكون عمر المسافر يتجاوز 18 سنة، لا يمكن إعطاء حصة لمن يقل عمره عن 18 سنة",
      "الدول المحظورة لبيع المزاد",
    ],
    bannedCountries: [
      "اليمن",
      "ليبيا",
      "روسيا",
      "نيجيريا",
      "أفغانستان",
      "كوريا الشمالية",
      "بيلاروسيا",
    ],
    warningText:
      "يجب اكمال الدفع وأخذ صورة للدفع وإرفاق الصورة في الخانة الأخيرة واتمام الحجز بعد ملئ معلوماتك",
    amountLabel: "حدد المبلغ",
    pilgrimLabel: "هل انت من حجاج بيت الله",
    travelTypeLabel: "نوع السفر",
    ticketUploadLabel: "ارفاق صورة تذكرة السفر",
    receiveLocationLabel: "حدد مكان استلام الدولار",
    phoneLabel: "رقم الهاتف",
    travelDateLabel: "تاريخ السفر",
    travelDestinationLabel: "جهة السفر",
    paymentMethodLabel: "كيف ستدفع لنا",
    paymentMethodOptions: ["اسيا حوالة", "وكالة تحويل", "دفع مباشر", "اخرى"],
    reasonLabel: "الغرض من شراء الدولار",
    reasonOptions: ["لغرض السياحه", "لغرض العلاج"],
    passportUploadLabel: "ارفاق صورة جواز السفر",
    submitButtonText: "ارسال الطلب",
    accentColor: "#1abc9c",
    textColor: "#222",
    backgroundColor: "#fff",
  });
  console.log("✅ ReserveEdit seeded!");
}
// Uncomment to seed once:
// seedReserveEdit();
async function lol() {
  await WesternData.deleteMany({});
  await Reserve.deleteMany({});
  console.log("done");
}
// lol()

async function seedWesternReceipt() {
  const exists = await WesternReceipt.findOne({});
  if (exists) return; //earth to osama wya answer whats asap
  await WesternReceipt.create({});
  console.log("✅ WesternReceipt seeded!");
}

async function seedReserveReceipt() {
  await Reservereceipt.deleteMany({});
  await Reservereceipt.create({});
  console.log("✅ ReserveReceipt seeded!");
}
// seedReserveReceipt();

async function seedMiniBar() {
  await MiniBar.deleteMany({});
  await MiniBar.create({
    currencies: [
      { code: "USD", name: "دولار أمريكي", flag: "🇺🇸", buy: 1300, sell: 1320 },
      { code: "EUR", name: "يورو", flag: "🇪🇺", buy: 1400, sell: 1420 },
      { code: "GBP", name: "جنيه إسترليني", flag: "🇬🇧", buy: 1600, sell: 1620 },
      { code: "SAR", name: "ريال سعودي", flag: "🇸🇦", buy: 350, sell: 360 },
      { code: "AED", name: "درهم إماراتي", flag: "🇦🇪", buy: 350, sell: 360 },
      { code: "TRY", name: "ليرة تركية", flag: "🇹🇷", buy: 40, sell: 45 },
    ],
    updatedAt: new Date(),
  });
  console.log("✅ MiniBar seeded!");
}

// seedMiniBar();
app.listen(3000, () => console.log("lol"))
