const router = require("express").Router();
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");
const { bookParcel, myParcels, cancelParcel, advanceStatus } = require("../controllers/parcelController");

// "/my" must be declared before any "/:id" route
router.post("/", authGuard, authorize("customer"), validateParcel, bookParcel);
router.get("/my", authGuard, authorize("customer"), myParcels);
router.patch("/:id/cancel", authGuard, cancelParcel); // ownership is checked in the controller (403)
router.patch("/:id/status", authGuard, authorize("agent"), advanceStatus);

module.exports = router;
