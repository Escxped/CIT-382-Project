"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
exports.getMe = getMe;
exports.requireAuth = requireAuth;
exports.optionalAuth = optionalAuth;
var bcryptjs_1 = require("bcryptjs");
var jsonwebtoken_1 = require("jsonwebtoken");
var db_js_1 = require("../db.js");
var JWT_SECRET = process.env.JWT_SECRET || "change-me-in-production";
var JWT_EXPIRES_IN = "7d";
// ─────────────────────────────────────────────────────────────
// Validation
// ─────────────────────────────────────────────────────────────
function validateRegisterInput(body) {
    var _a, _b, _c;
    var email = String((_a = body.email) !== null && _a !== void 0 ? _a : "").trim().toLowerCase();
    var name = String((_b = body.name) !== null && _b !== void 0 ? _b : "").trim();
    var password = String((_c = body.password) !== null && _c !== void 0 ? _c : "");
    var errors = [];
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.push("Valid email is required.");
    }
    if (name.length < 2)
        errors.push("Name must be at least 2 characters.");
    if (password.length < 6)
        errors.push("Password must be at least 6 characters.");
    return { email: email, name: name, password: password, errors: errors };
}
function validateLoginInput(body) {
    var _a, _b;
    var email = String((_a = body.email) !== null && _a !== void 0 ? _a : "").trim().toLowerCase();
    var password = String((_b = body.password) !== null && _b !== void 0 ? _b : "");
    var errors = [];
    if (!email)
        errors.push("Email is required.");
    if (!password)
        errors.push("Password is required.");
    return { email: email, password: password, errors: errors };
}
// ─────────────────────────────────────────────────────────────
// Token Helpers
// ─────────────────────────────────────────────────────────────
function signToken(payload) {
    return jsonwebtoken_1.default.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}
function verifyToken(token) {
    try {
        return jsonwebtoken_1.default.verify(token, JWT_SECRET);
    }
    catch (_a) {
        return null;
    }
}
// ─────────────────────────────────────────────────────────────
// Controllers
// ─────────────────────────────────────────────────────────────
function register(req, res) {
    return __awaiter(this, void 0, void 0, function () {
        var _a, email, name, password, errors, existing, passwordHash, result, rows, user, token;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _a = validateRegisterInput(req.body), email = _a.email, name = _a.name, password = _a.password, errors = _a.errors;
                    if (errors.length) {
                        res.status(400).json({ error: errors.join(" ") });
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, db_js_1.pool.query("SELECT id FROM users WHERE email = ?", [email])];
                case 1:
                    existing = (_b.sent())[0];
                    if (existing.length > 0) {
                        res.status(409).json({ error: "Email already registered." });
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, bcryptjs_1.default.hash(password, 10)];
                case 2:
                    passwordHash = _b.sent();
                    return [4 /*yield*/, db_js_1.pool.query("INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)", [email, name, passwordHash])];
                case 3:
                    result = (_b.sent())[0];
                    return [4 /*yield*/, db_js_1.pool.query("SELECT * FROM users WHERE id = ?", [result.insertId])];
                case 4:
                    rows = (_b.sent())[0];
                    user = (0, db_js_1.rowToUser)(rows[0]);
                    token = signToken({ userId: user.id, email: user.email });
                    res.status(201).json({ user: user, token: token });
                    return [2 /*return*/];
            }
        });
    });
}
function login(req, res) {
    return __awaiter(this, void 0, void 0, function () {
        var _a, email, password, errors, rows, userRow, valid, user, token;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _a = validateLoginInput(req.body), email = _a.email, password = _a.password, errors = _a.errors;
                    if (errors.length) {
                        res.status(400).json({ error: errors.join(" ") });
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, db_js_1.pool.query("SELECT * FROM users WHERE email = ?", [email])];
                case 1:
                    rows = (_b.sent())[0];
                    if (rows.length === 0) {
                        res.status(401).json({ error: "Invalid credentials." });
                        return [2 /*return*/];
                    }
                    userRow = rows[0];
                    return [4 /*yield*/, bcryptjs_1.default.compare(password, userRow.password_hash)];
                case 2:
                    valid = _b.sent();
                    if (!valid) {
                        res.status(401).json({ error: "Invalid credentials." });
                        return [2 /*return*/];
                    }
                    user = (0, db_js_1.rowToUser)(userRow);
                    token = signToken({ userId: user.id, email: user.email });
                    res.json({ user: user, token: token });
                    return [2 /*return*/];
            }
        });
    });
}
function getMe(req, res) {
    return __awaiter(this, void 0, void 0, function () {
        var authPayload, rows;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    authPayload = req.auth;
                    if (!authPayload) {
                        res.status(401).json({ error: "Not authenticated." });
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, db_js_1.pool.query("SELECT * FROM users WHERE id = ?", [authPayload.userId])];
                case 1:
                    rows = (_a.sent())[0];
                    if (rows.length === 0) {
                        res.status(404).json({ error: "User not found." });
                        return [2 /*return*/];
                    }
                    res.json((0, db_js_1.rowToUser)(rows[0]));
                    return [2 /*return*/];
            }
        });
    });
}
// ─────────────────────────────────────────────────────────────
// Auth Middleware
// ─────────────────────────────────────────────────────────────
function requireAuth(req, res, next) {
    var authHeader = req.headers.authorization;
    if (!(authHeader === null || authHeader === void 0 ? void 0 : authHeader.startsWith("Bearer "))) {
        res.status(401).json({ error: "Missing or invalid authorization header." });
        return;
    }
    var token = authHeader.slice(7);
    var payload = verifyToken(token);
    if (!payload) {
        res.status(401).json({ error: "Invalid or expired token." });
        return;
    }
    req.auth = payload;
    next();
}
function optionalAuth(req, res, next) {
    var authHeader = req.headers.authorization;
    if (authHeader === null || authHeader === void 0 ? void 0 : authHeader.startsWith("Bearer ")) {
        var token = authHeader.slice(7);
        var payload = verifyToken(token);
        if (payload) {
            req.auth = payload;
        }
    }
    next();
}
