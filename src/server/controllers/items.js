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
exports.listItems = listItems;
exports.getItem = getItem;
exports.createItem = createItem;
exports.updateItem = updateItem;
exports.deleteItem = deleteItem;
var db_js_1 = require("../db.js");
// ─────────────────────────────────────────────────────────────
// Validation
// ─────────────────────────────────────────────────────────────
function normalizeStatus(status) {
    var s = String(status || "").toLowerCase();
    return s === "done" ? "done" : "active";
}
function validateItemInput(body) {
    var _a, _b;
    var title = String((_a = body.title) !== null && _a !== void 0 ? _a : "").trim();
    var description = String((_b = body.description) !== null && _b !== void 0 ? _b : "").trim();
    var status = normalizeStatus(body.status);
    var errors = [];
    if (title.length < 2)
        errors.push("Title must be at least 2 characters.");
    if (title.length > 120)
        errors.push("Title must be 120 characters or fewer.");
    if (description.length > 2000)
        errors.push("Description must be 2000 characters or fewer.");
    return { title: title, description: description, status: status, errors: errors };
}
// ─────────────────────────────────────────────────────────────
// Controllers
// ─────────────────────────────────────────────────────────────
function listItems(req, res) {
    return __awaiter(this, void 0, void 0, function () {
        var status, q, sql, params, rows;
        var _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    status = req.query.status ? normalizeStatus(req.query.status) : null;
                    q = String((_a = req.query.q) !== null && _a !== void 0 ? _a : "").trim().toLowerCase();
                    sql = "SELECT * FROM items WHERE 1=1";
                    params = [];
                    if (status) {
                        sql += " AND status = ?";
                        params.push(status);
                    }
                    if (q) {
                        sql += " AND (LOWER(title) LIKE ? OR LOWER(description) LIKE ?)";
                        params.push("%".concat(q, "%"), "%".concat(q, "%"));
                    }
                    sql += " ORDER BY updated_at DESC";
                    return [4 /*yield*/, db_js_1.pool.query(sql, params)];
                case 1:
                    rows = (_b.sent())[0];
                    res.json(rows.map(db_js_1.rowToItem));
                    return [2 /*return*/];
            }
        });
    });
}
function getItem(req, res) {
    return __awaiter(this, void 0, void 0, function () {
        var id, rows;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    id = Number(req.params.id);
                    return [4 /*yield*/, db_js_1.pool.query("SELECT * FROM items WHERE id = ?", [id])];
                case 1:
                    rows = (_a.sent())[0];
                    if (rows.length === 0) {
                        res.status(404).json({ error: "Item not found." });
                        return [2 /*return*/];
                    }
                    res.json((0, db_js_1.rowToItem)(rows[0]));
                    return [2 /*return*/];
            }
        });
    });
}
function createItem(req, res) {
    return __awaiter(this, void 0, void 0, function () {
        var _a, title, description, status, errors, result, rows;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _a = validateItemInput(req.body), title = _a.title, description = _a.description, status = _a.status, errors = _a.errors;
                    if (errors.length) {
                        res.status(400).json({ error: errors.join(" ") });
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, db_js_1.pool.query("INSERT INTO items (title, description, status) VALUES (?, ?, ?)", [title, description, status])];
                case 1:
                    result = (_b.sent())[0];
                    return [4 /*yield*/, db_js_1.pool.query("SELECT * FROM items WHERE id = ?", [result.insertId])];
                case 2:
                    rows = (_b.sent())[0];
                    res.status(201).json((0, db_js_1.rowToItem)(rows[0]));
                    return [2 /*return*/];
            }
        });
    });
}
function updateItem(req, res) {
    return __awaiter(this, void 0, void 0, function () {
        var id, existing, _a, title, description, status, errors, rows;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    id = Number(req.params.id);
                    return [4 /*yield*/, db_js_1.pool.query("SELECT * FROM items WHERE id = ?", [id])];
                case 1:
                    existing = (_b.sent())[0];
                    if (existing.length === 0) {
                        res.status(404).json({ error: "Item not found." });
                        return [2 /*return*/];
                    }
                    _a = validateItemInput(req.body), title = _a.title, description = _a.description, status = _a.status, errors = _a.errors;
                    if (errors.length) {
                        res.status(400).json({ error: errors.join(" ") });
                        return [2 /*return*/];
                    }
                    return [4 /*yield*/, db_js_1.pool.query("UPDATE items SET title = ?, description = ?, status = ? WHERE id = ?", [title, description, status, id])];
                case 2:
                    _b.sent();
                    return [4 /*yield*/, db_js_1.pool.query("SELECT * FROM items WHERE id = ?", [id])];
                case 3:
                    rows = (_b.sent())[0];
                    res.json((0, db_js_1.rowToItem)(rows[0]));
                    return [2 /*return*/];
            }
        });
    });
}
function deleteItem(req, res) {
    return __awaiter(this, void 0, void 0, function () {
        var id, result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    id = Number(req.params.id);
                    return [4 /*yield*/, db_js_1.pool.query("DELETE FROM items WHERE id = ?", [id])];
                case 1:
                    result = (_a.sent())[0];
                    if (result.affectedRows === 0) {
                        res.status(404).json({ error: "Item not found." });
                        return [2 /*return*/];
                    }
                    res.status(204).send();
                    return [2 /*return*/];
            }
        });
    });
}
