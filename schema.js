const baseJoi = require("joi");
const sanitizeHtml = require("sanitize-html");
const extension = (joi) => ({
  type: "string",
  base: joi.string(),
  messages: {
    "string.escapeHTML": "يجب عدم احتواء الحقل على HTML",
  },
  rules: {
    escapeHTML: {
      validate(value, helpers) {
        const clean = sanitizeHtml(value, {
          allowedTags: [],
          allowedAttributes: {},
        });
        if (clean !== value)
          return helpers.error("string.escapeHTML", { value });
        return clean;
      },
    },
  },
});

const Joi = baseJoi.extend(extension);

module.exports.joinForm = Joi.object({
  name: Joi.string().required().escapeHTML(),
  jobTitle: Joi.string().required().escapeHTML(),
  email: Joi.string()
    .required()
    .email({ minDomainSegments: 2, tlds: { allow: ["com", "net"] } })
    .escapeHTML(),
  phoneNumber: Joi.string()
    .required()
    .pattern(/^\+?\d{10,15}$/)
    .escapeHTML()
    .messages({
      "string.pattern.base":
        "رقم الهاتف يجب أن يتكون من 10 إلى 15 رقمًا ويمكن أن يبدأ بـ +",
      "string.empty": "رقم الهاتف مطلوب",
    }),
});

module.exports.contactForm = Joi.object({
  contact: Joi.alternatives()
    .try(
      Joi.string()
        .required()
        .email({ minDomainSegments: 2, tlds: { allow: ["com", "net"] } })
        .messages({
          "string.email": "البريد الإلكتروني غير صالح",
          "string.empty": "البريد الإلكتروني مطلوب",
        })
        .escapeHTML(),

      Joi.string()
        .required()
        .pattern(/^\+?\d{10,15}$/)
        .messages({
          "string.pattern.base":
            "رقم الهاتف يجب أن يتكون من 10 إلى 15 رقمًا ويمكن أن يبدأ بـ +",
          "string.empty": "رقم الهاتف مطلوب",
        })
        .escapeHTML()
    )
    .required(),
  name: Joi.string().required().escapeHTML(),
  address: Joi.string().required().escapeHTML(),
  message: Joi.string().required().escapeHTML(),
});

module.exports.westernSchema = Joi.object({
  reservation_number: Joi.number().required(),
  sender_name: Joi.string()
    .required()
    .messages({
      "string.empty": "اسم المرسل مطلوب",
    })
    .escapeHTML(),
  reciever_name: Joi.string()
    .required()
    .messages({
      "string.empty": "اسم المستلم مطلوب",
    })
    .escapeHTML(),
  sender_country: Joi.string()
    .required()
    .messages({
      "string.empty": "بلد المرسل مطلوب",
    })
    .escapeHTML(),
  reciever_country: Joi.string()
    .required()
    .messages({
      "string.empty": "بلد المستلم مطلوب",
    })
    .escapeHTML(),
  phoneNumber: Joi.string()
    .required()
    .pattern(/^\+?\d{10,15}$/)
    .escapeHTML()
    .messages({
      "string.pattern.base":
        "رقم الهاتف يجب أن يتكون من 10 إلى 15 رقمًا ويمكن أن يبدأ بـ +",
      "string.empty": "رقم الهاتف مطلوب",
    }),
  amount: Joi.number().min(1000).required().messages({
    "number.base": "المبلغ يجب أن يكون رقمًا",
    "number.min": "الحد الأدنى للمبلغ هو 1000",
  }),
  agree: Joi.boolean().valid(true).required().messages({
    "any.only": "يجب الموافقة على الشروط",
  }),
  paying_method: Joi.string()
    .required()
    .messages({
      "any.only": "طريقة الدفع غير صالحة",
      "string.empty": "طريقة الدفع مطلوبة",
    })
    .escapeHTML(),
  createdDateArabic: Joi.string().pattern(/^[\u0660-\u0669\s\u0621-\u064A]+$/),
});
module.exports.reserveSchema = Joi.object({
  name: Joi.string().required().messages({
    "string.empty": "الاسم مطلوب",
  }).escapeHTML(),
  amount: Joi.string().required().messages({
    "string.empty": "المبلغ مطلوب",
  }).escapeHTML(),

  taher: Joi.boolean().required().messages({
    "boolean.base": "القيمة يجب أن تكون صحيحة أو خاطئة",
    "any.required": "حقل طاهر مطلوب"
  }),

  travel_type: Joi.string()
    .required()
    .messages({
      "any.only": "نوع السفر يجب أن يكون إما جوي أو بري",
      "string.empty": "نوع السفر مطلوب",
    })
    .escapeHTML(),



  phoneNumber: Joi.string()
    .required()
    .pattern(/^\+?\d{10,15}$/)
    .messages({
      "string.pattern.base": "رقم الهاتف يجب أن يتكون من 10 إلى 15 رقمًا ويمكن أن يبدأ بـ +",
      "string.empty": "رقم الهاتف مطلوب",
    })
    .escapeHTML(),

  travelDate: Joi.string().required().messages({
    "string.empty": "تاريخ السفر مطلوب",
  }).escapeHTML(),

  travel_destination: Joi.string().required().messages({
    "string.empty": "وجهة السفر مطلوبة",
  }).escapeHTML(),

  payment_method: Joi.string()
    .required()
    .messages({
      "any.only": "طريقة الدفع غير صالحة",
      "string.empty": "طريقة الدفع مطلوبة",
    })
    .escapeHTML(),

  reason: Joi.string()
    .required()
    .messages({
      "any.only": "سبب التحويل يجب أن يكون اسيا حوالة أو وكالة تحويل",
      "string.empty": "سبب التحويل مطلوب",
    })
    .escapeHTML(),
  reservation_number: Joi.number().required(),
  receive_location: Joi.string().required().escapeHTML(),
  order_id: Joi.number()
});