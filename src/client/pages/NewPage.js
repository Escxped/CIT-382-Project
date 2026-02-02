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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = NewPage;
var react_1 = require("react");
var react_router_dom_1 = require("react-router-dom");
var api_js_1 = require("../api.js");
function NewPage() {
    var nav = (0, react_router_dom_1.useNavigate)();
    // This state represents the title text entered by the user.
    // It changes when the user types in the title input, and the UI updates automatically.
    var _a = (0, react_1.useState)(""), title = _a[0], setTitle = _a[1];
    var _b = (0, react_1.useState)(""), description = _b[0], setDescription = _b[1];
    var _c = (0, react_1.useState)("active"), status = _c[0], setStatus = _c[1];
    var _d = (0, react_1.useState)(""), error = _d[0], setError = _d[1];
    var _e = (0, react_1.useState)(false), saving = _e[0], setSaving = _e[1];
    // This state represents whether the new entry should be marked as important.
    // When it changes, the UI updates the ON/OFF display automatically.
    var _f = (0, react_1.useState)(false), isImportant = _f[0], setIsImportant = _f[1];
    var _g = (0, react_1.useState)([]), tags = _g[0], setTags = _g[1];
    var _h = (0, react_1.useState)(""), newTag = _h[0], setNewTag = _h[1];
    function onSubmit(e) {
        return __awaiter(this, void 0, void 0, function () {
            var created, err_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        e.preventDefault();
                        setError("");
                        setSaving(true);
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, api_js_1.api.createItem({
                                title: title,
                                description: description,
                                status: status,
                            })];
                    case 2:
                        created = _a.sent();
                        nav("/items/".concat(created.id));
                        return [3 /*break*/, 4];
                    case 3:
                        err_1 = _a.sent();
                        setError(err_1 instanceof Error ? err_1.message : "Unknown error");
                        setSaving(false);
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    return (<div className="card">
      <h1>New Item</h1>

      <form className="stack" onSubmit={onSubmit}>
        <label className="field">
          <span>Title</span>
          <input value={title} onChange={function (e) { return setTitle(e.target.value); }} placeholder="Short and clear"/>
        </label>

        <label className="field">
          <span>Description</span>
          <textarea value={description} onChange={function (e) { return setDescription(e.target.value); }} rows={6}/>
        </label>

        <label className="field">
          <span>Status</span>
          <select value={status} onChange={function (e) { return setStatus(e.target.value); }}>
            <option value="active">active</option>
            <option value="done">done</option>
          </select>
        </label>

        {/* Checkbox UI */}
        <label style={{ display: "block", marginTop: 12 }}>
          <input type="checkbox" checked={isImportant} onChange={function (e) { return setIsImportant(e.target.checked); }}/>
          {" "}Mark as important
        </label>

        {/* ON / OFF display */}
        <p style={{ marginTop: 8 }}>
          Important is currently: <strong>{isImportant ? "ON" : "OFF"}</strong>
        </p>
        <div style={{ marginTop: 16 }}>
      <label>
        New tag:
    <input type="text" value={newTag} onChange={function (e) { return setNewTag(e.target.value); }} style={{ marginLeft: 8 }}/>
  </label>

  <button type="button" style={{ marginLeft: 8 }} onClick={function () {
            if (newTag.trim() !== "") {
                setTags(__spreadArray(__spreadArray([], tags, true), [newTag.trim()], false));
                setNewTag("");
            }
        }}>
      Add tag
    </button>
  </div>

    {tags.length > 0 && (<div style={{ marginTop: 12 }}>
    <strong>Tags:</strong>
    <ul>
      {tags.map(function (tag, index) { return (<li key={index}>{tag}</li>); })}
    </ul>
  </div>)}


        {error ? <div className="alert">{error}</div> : null}

        <div className="row gap">
          <button className="btn" disabled={saving}>
            Create
          </button>
          <react_router_dom_1.Link className="btn secondary" to="/">
            Cancel
          </react_router_dom_1.Link>
        </div>
      </form>
    </div>);
}
