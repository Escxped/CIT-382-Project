"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = require("express");
var asyncHandler_js_1 = require("../middleware/asyncHandler.js");
var clothes_js_1 = require("../controllers/clothes.js");
var router = (0, express_1.Router)();
// GET /api/clothes
router.get("/", (0, asyncHandler_js_1.asyncHandler)(clothes_js_1.listClothes));
exports.default = router;
