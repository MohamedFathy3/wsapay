// routes/geoip.js
const express = require("express");
const axios = require("axios");
const router = express.Router();

router.get("/geoip/self", async (req, res) => {
  try {
    // ✅ الـ IP الحقيقي جاي من الـ request نفسه، مش محتاج ipify
    let ip = req.headers["x-forwarded-for"]?.split(",")[0].trim() || req.ip;

    // لو محلي (لوكال هوست) هيرجع ::1 أو 127.0.0.1، فallback لأي IP تجريبي وقت الديف
    if (ip === "::1" || ip === "127.0.0.1") {
      ip = "196.151.163.218"; // IP تجريبي عشان تختبر محليًا فقط
    }

    const { data } = await axios.get(`http://ip-api.com/json/${ip}`);

    if (data.status === "fail") {
      throw new Error(data.message);
    }

    res.json({
      ip: data.query,
      country: data.country,
      countryCode: data.countryCode,
      timezone: data.timezone,
    });
  } catch (error) {
    console.error("GeoIP error:", error.message);
    res.json({
      ip: "unknown",
      country: "United States",
      countryCode: "US",
      timezone: "America/New_York",
    });
  }
});

module.exports = router;