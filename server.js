const express = require("express");
const multer = require("multer");
const vision = require("@google-cloud/vision");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const MAX_FILE_SIZE = 8 * 1024 * 1024;

app.disable("x-powered-by");
app.use(express.static(path.join(__dirname, "public")));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype)) {
      return cb(new Error("Please upload a JPG, PNG, WEBP, or GIF image."));
    }
    cb(null, true);
  }
});

function getVisionClient() {
  if (!process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON) return null;
  const credentials = JSON.parse(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON);
  return new vision.ImageAnnotatorClient({ credentials, projectId: credentials.project_id });
}

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    searchConfigured: Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON)
  });
});

app.post("/api/search", upload.single("photo"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Choose an image first." });

  let client;
  try {
    client = getVisionClient();
    if (!client) {
      return res.status(503).json({
        error: "Reverse image search is not configured yet. The site owner must add Google Cloud Vision service credentials."
      });
    }

    const [result] = await client.webDetection({
      image: { content: req.file.buffer },
      imageContext: { webDetection: { includeGeoResults: false } }
    });

    const detection = result.webDetection || {};
    const clean = (items, urlKey) => (items || []).slice(0, 12).map(item => ({
      url: item[urlKey] || "",
      title: item.title || item.description || "",
      score: typeof item.score === "number" ? item.score : null
    })).filter(item => item.url);

    res.json({
      entities: (detection.webEntities || []).filter(x => x.description).slice(0, 8).map(x => ({
        description: x.description,
        score: x.score || null
      })),
      pages: clean(detection.pagesWithMatchingImages, "url"),
      similar: clean(detection.visuallySimilarImages, "url"),
      fullMatches: clean(detection.fullMatchingImages, "url"),
      note: "Results are public-web image matches, not identification of a person. Some pages may be inaccessible or outdated."
    });
  } catch (error) {
    console.error("Image search failed:", error.message);
    res.status(502).json({ error: "The image search provider could not complete the request. Check the API setup and try again." });
  }
});

app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
    return res.status(413).json({ error: "The image must be 8 MB or smaller." });
  }
  res.status(400).json({ error: err.message || "Upload failed." });
});

app.listen(PORT, () => console.log(`PhotoFinder AI listening on port ${PORT}`));
