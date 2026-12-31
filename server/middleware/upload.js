// =============================================================
//  Multer upload config (in-memory) – files are held in RAM
//  and streamed straight to Supabase Storage by the controller.
//  Nothing is written to the server's disk.
// =============================================================
const multer = require('multer');

// Whitelisted MIME types and size limits
const IMAGE_TYPES   = ['image/jpeg', 'image/jpg', 'image/png'];
const PDF_TYPES     = ['application/pdf'];
const MAX_IMAGE_MB  = 5;   // cover images: 5 MB
const MAX_PDF_MB    = 50;  // book PDFs:    50 MB

// ONE multer instance parses the whole multipart request.
// It accepts two fields: "cover" (image) and "pdf" (document).
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_MB * 1024 * 1024 }, // hard ceiling per file
  fileFilter: (_req, file, cb) => {
    const allowed = file.fieldname === 'cover' ? IMAGE_TYPES : PDF_TYPES;
    if (!allowed.includes(file.mimetype)) {
      return cb(new Error(
        `Invalid file type for "${file.fieldname}". Allowed: ${allowed.join(', ')}`
      ));
    }
    cb(null, true);
  },
}).fields([
  { name: 'cover', maxCount: 1 },
  { name: 'pdf',   maxCount: 1 },
]);

// Express middleware wrapper: parse once, then expose tidy
// req.coverFile / req.pdfFile objects for the controller.
function uploadBookFiles(req, res, next) {
  upload(req, res, (err) => {
    if (err) {
      // Multer errors (bad type, size limit) and unexpected errors
      return res.status(400).json({ error: err.message });
    }

    const files = req.files || {};
    if (files.cover && files.cover[0]) {
      const cover = files.cover[0];
      if (cover.size > MAX_IMAGE_MB * 1024 * 1024) {
        return res.status(400).json({ error: `Cover image must be under ${MAX_IMAGE_MB} MB.` });
      }
      req.coverFile = cover; // { buffer, mimetype, size, ... }
    }
    if (files.pdf && files.pdf[0]) {
      req.pdfFile = files.pdf[0]; // { buffer, mimetype, size, ... }
    }
    next();
  });
}

module.exports = { uploadBookFiles };
