const express = require("express");
const Photo = require("../db/photoModel");
const multer = require("multer");
const auth = require("../middleware/auth");
const router = express.Router();

// 1. Lấy danh sách tất cả ảnh (GET /photos)
router.get("/:id", async (request, response) => {
  const { user_id } = request.params.id;
  try {
    const photos = await Photo.find({user_id: request.params.id})
      .populate("user_id")
      .populate("comments.user_id"); // <--- Lệnh thần thánh ở đây
    response.status(200).json(photos);
  } catch (error) {
    response.status(500).send({ message: error.message });
  }
});


// MULTER
const storage = multer.diskStorage({

    destination: function (req, file, cb) {

        cb(null, "../fe_btl/src/images");
    },

    filename: function (req, file, cb) {

        const uniqueName =
            Date.now() + "-" + file.originalname;

        cb(null, uniqueName);
    }
});

const upload = multer({
    storage
});


// UPLOAD PHOTO
router.post(
    "/new",

    auth,

    upload.single("photo"),

    async (req, res) => {

        try {

            if (!req.file) {

                return res.status(400).json({
                    error: "No file uploaded"
                });
            }

            const newPhoto = new Photo({

                file_name: req.file.filename,

                date_time: new Date(),

                user_id: req.user.userId,

                comments: []
            });

            await newPhoto.save();

            res.status(200).json({
                message: "Upload success",
                photo: newPhoto
            });

        } catch (err) {

            res.status(500).json({
                error: err.message
            });
        }
    }
);
module.exports = router;