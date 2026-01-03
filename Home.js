const mongoose = require("mongoose");

const homeContentSchema = new mongoose.Schema({
  // Hero Section
  heroTitle: String,
  heroSubtitle: String,
  heroButton1Text: String,
  heroButton1Link: String,
  heroButton2Text: String,
  heroButton2Link: String,

  // Currency Converter
  currencyLabelLeft: String,
  currencyLabelRight: String,
  currencyCodeLeft: String,
  currencyCodeRight: String,
  currencyPlaceholderRight: String,
  exchangeRateText: String,

  // Carousel Images (store file names or URLs)
  carouselImage1: String,
  carouselImage2: String,
  carouselImage3: String,
  carouselImage4: String,
  carouselImage5: String,
  carouselImage6: String,
  carouselImage7: String,

  // Carousel Titles & Descriptions
  carouselTitle1: String,
  carouselDesc1: String,
  carouselTitle2: String,
  carouselDesc2: String,
  carouselTitle3: String,
  carouselDesc3: String,
  carouselTitle4: String,
  carouselDesc4: String,
  carouselTitle5: String,
  carouselDesc5: String,
  carouselTitle6: String,
  carouselDesc6: String,
  carouselTitle7: String,
  carouselDesc7: String,

  // Services Section
  servicesTitle: String,
  serviceImage1: String,
  serviceTitle1: String,
  serviceDesc1: String,
  serviceImage2: String,
  serviceTitle2: String,
  serviceDesc2: String,
  serviceImage3: String,
  serviceTitle3: String,
  serviceDesc3: String,
  serviceImage4: String,
  serviceTitle4: String,
  serviceDesc4: String,

  // Partners Section
  partnersTitle: String,
  partnerLogo1: String,
  partnerName1: String,
  partnerDesc1: String,
  partnerLogo2: String,
  partnerName2: String,
  partnerDesc2: String,
  partnerLogo3: String,
  partnerName3: String,
  partnerDesc3: String,
  partnerLogo4: String,
  partnerName4: String,
  partnerDesc4: String,
});

module.exports = mongoose.model("HomeContent", homeContentSchema);
