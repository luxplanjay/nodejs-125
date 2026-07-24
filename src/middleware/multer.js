import multer from "multer";

// req.file
export const uploadAvatar = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 2 * 1024 * 1024,
  },
  fileFilter(req, file, callback) {
    if (!file.mimetype || !file.mimetype.startsWith("image/")) {
      callback(new Error("Bad file type. Please upload an image!"));
      return;
    }

    callback(null, true);

    // ✅ callback(null, true)
    // 😂 callback(null, false)
    // ❌callback(new Error("bad file"))
  },
});
