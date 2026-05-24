
const express = require("express");
const router = express.Router();

const Photo = require("../db/photoModel");
const auth = require("../middleware/auth");



/**
 * =========================
 * THÊM COMMENT
 * =========================
 */
router.post("/:photoId", auth, async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.photoId);

    if (!photo) {
      return res.status(404).json({
        message: "Photo not found",
      });
    }

    const newComment = {
      comment: req.body.comment,
      user_id: req.user.userId,
    };

    photo.comments.push(newComment);

    await photo.save();

    res.status(200).json({
      message: "Comment added",
      comments: photo.comments,
    });
  } catch (err) {
    res.status(500).json(err);
  }
});



/**
 * =========================
 * LẤY COMMENT CỦA ẢNH
 * =========================
 */
router.get("/:photoId", async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.photoId)
      .populate("comments.user_id", "first_name last_name");

    if (!photo) {
      return res.status(404).json({
        message: "Photo not found",
      });
    }

    res.status(200).json(photo.comments);
  } catch (err) {
    res.status(500).json(err);
  }
});



/**
 * =========================
 * SỬA COMMENT
 * =========================
 */
router.put("/:photoId/:commentId", auth, async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.photoId);

    if (!photo) {
      return res.status(404).json({
        message: "Photo not found",
      });
    }

    const comment = photo.comments.id(req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }

    // chỉ chủ comment được sửa
    if (comment.user_id.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "Forbidden",
      });
    }

    comment.comment = req.body.comment;

    await photo.save();

    res.status(200).json({
      message: "Comment updated",
      comment,
    });
  } catch (err) {
    res.status(500).json(err);
  }
});



/**
 * =========================
 * XÓA COMMENT
 * =========================
 */
router.delete("/:photoId/:commentId", auth, async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.photoId);

    if (!photo) {
      return res.status(404).json({
        message: "Photo not found",
      });
    }

    const comment = photo.comments.id(req.params.commentId);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }

    // chỉ chủ comment được xóa
    if (comment.user_id.toString() !== req.user.userId) {
      return res.status(403).json({
        message: "Forbidden",
      });
    }

    comment.deleteOne();

    await photo.save();

    res.status(200).json({
      message: "Comment deleted",
    });
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;