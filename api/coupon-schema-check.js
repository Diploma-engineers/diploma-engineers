// TEMPORARY diagnostic endpoint: reports Firebase coupon field names/types only.
// It never returns coupon codes, values, student data, or credentials.
// Remove this endpoint after collecting the schema.
const crypto = require("crypto");
const { catalogApp } = require("../lib/firebase");

function safeEqual(a, b) {
  const aa = Buffer.from(String(a || ""));
  const bb = Buffer.from(String(b || ""));
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}

function describe(value, depth = 0) {
  if (value === null) return "null";
  if (Array.isArray(value)) {
    return {
      type: "array",
      sample: value.length ? describe(value[0], depth + 1) : "empty"
    };
  }
  if (typeof value !== "object") return typeof value;
  if (depth >= 4) return "object";
  const out = {};
  for (const key of Object.keys(value).slice(0, 80)) {
    out[key] = describe(value[key], depth + 1);
  }
  return out;
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const expected = process.env.COUPON_SCHEMA_DIAGNOSTIC_KEY;
  const supplied = req.headers["x-diagnostic-key"];
  if (!expected || !safeEqual(supplied, expected)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const db = catalogApp().database();
    const snap = await db.ref("adminCoupons").once("value");
    if (!snap.exists()) {
      return res.status(200).json({
        path: "adminCoupons",
        exists: false,
        message: "No data found at this path."
      });
    }

    const value = snap.val();
    return res.status(200).json({
      path: "adminCoupons",
      exists: true,
      rootType: Array.isArray(value) ? "array" : typeof value,
      schema: describe(value),
      note: "Only field names and value types are returned; coupon values are withheld."
    });
  } catch (error) {
    console.error("Coupon schema diagnostic failed:", error);
    return res.status(500).json({ error: "Unable to inspect coupon schema." });
  }
};
