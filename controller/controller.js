const {
  joinForm,
  contactForm,
  westernSchema,
  reserveSchema,
} = require("../schema");
const Apply = require("../models/Apply");
const Contact = require("../models/ContactData");
const WesternData = require("../models/WesternData");
const Reservereceipt = require("../models/ConFirmFlash");
const Reserve = require("../models/Reserve");
const { default: mongoose } = require("mongoose");
const sendWhatsApp = require("../gupshup");

module.exports.Join = async (req, res, next) => {
  const { name, phoneNumber, jobTitle, email } = req.body;
  const { error } = joinForm.validate({ name, phoneNumber, jobTitle, email });
  if (error) {
    return next(error);
  }
  const imagePath = req.file ? req.file.path : null;
  const newApplication = new Apply({
    name,
    phoneNumber,
    jobTitle,
    email,
    image: imagePath,
  });
  await newApplication.save();
  return res.redirect("/join-us");
};

module.exports.contact = async (req, res, next) => {
  const { name, contact, address, message } = req.body;
  const { error } = contactForm.validate({ name, contact, address, message });
  if (error) {
    return next(error);
  }
  const newContact = new Contact({ name, contact, address, message });
  await newContact.save();
  res.redirect("/home");
};
module.exports.westernHandler = async (req, res, next) => {
  try {
    const files = req.files;
    let count = await WesternData.countDocuments();
    const westernData = {
      sender_name: req.body.sender_name,
      reciever_name: req.body.reciever_name,
      sender_country: req.body.sender_country,
      reciever_country: req.body.reciever_country,
      phoneNumber: req.body.phoneNumber,
      amount: req.body.amount,
      reservation_number: count++,
      agree: req.body.agree,
      paying_method: req.body.paying_method,
    };

    const { error } = westernSchema.validate(westernData);
    if (error) {
      return next(error);
    }
    const western = new WesternData({
      ...westernData,
      images: {
        verify_identity_image: files.verify_identity_image?.[0]?.path || "",
        // send_reciept: files.send_reciept?.[0]?.path || "",
        resever_identity_image: files.resever_identity_image?.[0]?.path || "",
      },
    });
    await western.save();
    westernData.createdDateArabic = western.createdDateArabic;
        if (western.phoneNumber) {
      const msg =
        `تم استلام طلب تحويلك عبر ويسترن يونيون لدى شركة الريان.\n` +
        `الاسم: ${western.sender_name || ""}\n` +
        `رقم الهاتف: ${western.phoneNumber}\n` +
        `المبلغ: ${western.amount || ""}\n` +
        `الدولة المرسل منها: ${western.sender_country || ""}\n` +
        `الدولة المرسل إليها: ${western.reciever_country || ""}\n` +
        `طريقة الدفع: ${western.paying_method || ""}\n` +
        `اسم المستلم: ${western.reciever_name || ""}\n` +
        `رقم الحجز: ${western.order_id}\n` +
        `سنتواصل معك قريباً.`;
      // await sendWhatsApp(western.phoneNumber, msg);
    }
        res.redirect("/western/receipt/" + western._id.toString());

  } catch (err) {
    return next(err);
  }

    // Send WhatsApp notification

};

module.exports.sendReserve = async (req, res, next) => {
  const files = req.files;
  const {
    amount,
    taher,
    travel_type,
    receive_location,
    phoneNumber,
    travelDate,
    travel_destination,
    name,
    payment_method,
    reason,
    
  } = req.body;
  let count = await WesternData.countDocuments();

  const passportImage = files.passport_image?.[0]?.path || "";
  const ticketImage = files.travel_ticket_image?.[0]?.path || "";
  const reserveData = {
    amount,
    taher,
    name,
    travel_type,
    phoneNumber,
    travelDate,
    travel_destination,
    reservation_number: count++,
    payment_method,
    payment_method,
    reason,
    receive_location,
    
  };
  const { error } = reserveSchema.validate(reserveData);
  if (error) {
    error.url = "/reserve";
    return next(error);
  }
  const finalData = new Reserve({
    ...reserveData,
    passport_image: passportImage,
    travel_ticket_image: ticketImage,
  });

  await finalData.save();
      if (reserveData.phoneNumber) {
      const msg =
        `تم الحجز بنجاح لدى شركة الريان.\n` +
        `الاسم: ${reserveData.name || ""}\n` +
        `رقم الهاتف: ${reserveData.phoneNumber}\n` +
        `المبلغ: ${reserveData.amount || ""}\n` +
        `تاريخ السفر: ${reserveData.travelDate || ""}\n` +
        `جهة السفر: ${reserveData.travel_destination || ""}\n` +
        `مكان الاستلام: ${reserveData.receive_location || ""}\n` +
        `طريقة الدفع: ${reserveData.payment_method || ""}\n` +
        `الغرض: ${reserveData.reason || ""}\n` +
        `رقم الحجز: ${finalData.order_id}\n` +
        `شكراً لاستخدامك خدمتنا!`;
      // await sendWhatsApp(reserveData.phoneNumber, msg);
    }
  
  res.redirect("/confirm/reserve/" + finalData._id.toString());
};

module.exports.renderConfirmReserve = async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const error = new Error("Unvalid id");
    return next(error);
  }
  const reserve = await Reserve.findById(id);
  if (!reserve) {
    const error = new Error("Reserve has expired");
    return next(error);
  }
  const oldData = await Reservereceipt.findOne({});
  const reserveData = reserve;
  res.render("confirm-reserve", { oldData, reserveData });
};
