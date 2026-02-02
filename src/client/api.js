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
exports.api = void 0;
var API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3001";
function http(method, path, body, token) {
    return __awaiter(this, void 0, void 0, function () {
        var headers, res, data, msg;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    headers = { "Content-Type": "application/json" };
                    if (token) {
                        headers["Authorization"] = "Bearer ".concat(token);
                    }
                    return [4 /*yield*/, fetch("".concat(API_BASE).concat(path), {
                            method: method,
                            headers: headers,
                            body: body ? JSON.stringify(body) : null
                        })];
                case 1:
                    res = _a.sent();
                    if (res.status === 204)
                        return [2 /*return*/, null];
                    return [4 /*yield*/, res.json().catch(function () { return null; })];
                case 2:
                    data = _a.sent();
                    if (!res.ok) {
                        msg = (data === null || data === void 0 ? void 0 : data.error) || "Request failed: ".concat(res.status);
                        throw new Error(msg);
                    }
                    return [2 /*return*/, data];
            }
        });
    });
}
exports.api = {
    // Health
    health: function () { return http("GET", "/api/health"); },
    // Auth
    login: function (email, password) {
        return http("POST", "/api/auth/login", { email: email, password: password });
    },
    register: function (email, name, password) {
        return http("POST", "/api/auth/register", { email: email, name: name, password: password });
    },
    getMe: function (token) {
        return http("GET", "/api/auth/me", undefined, token);
    },
    // Items
    listItems: function (params) {
        if (params === void 0) { params = {}; }
        var qs = new URLSearchParams(params).toString();
        return http("GET", "/api/items".concat(qs ? "?".concat(qs) : ""));
    },
    getItem: function (id) { return http("GET", "/api/items/".concat(id)); },
    createItem: function (payload) { return http("POST", "/api/items", payload); },
    updateItem: function (id, payload) { return http("PUT", "/api/items/".concat(id), payload); },
    deleteItem: function (id) { return http("DELETE", "/api/items/".concat(id)); }
};
