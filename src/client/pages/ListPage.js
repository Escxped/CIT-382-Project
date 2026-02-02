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
exports.default = ListPage;
var react_1 = require("react");
var react_router_dom_1 = require("react-router-dom");
var api_js_1 = require("../api.js");
function ListPage() {
    var _a = (0, react_1.useState)([]), items = _a[0], setItems = _a[1];
    var _b = (0, react_1.useState)("all"), status = _b[0], setStatus = _b[1];
    var _c = (0, react_1.useState)(""), q = _c[0], setQ = _c[1];
    var _d = (0, react_1.useState)(true), loading = _d[0], setLoading = _d[1];
    var _e = (0, react_1.useState)(""), error = _e[0], setError = _e[1];
    var params = (0, react_1.useMemo)(function () {
        var p = {};
        if (status !== "all")
            p.status = status;
        if (q.trim())
            p.q = q.trim();
        return p;
    }, [status, q]);
    function load() {
        return __awaiter(this, void 0, void 0, function () {
            var data, e_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        setLoading(true);
                        setError("");
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, 4, 5]);
                        return [4 /*yield*/, api_js_1.api.listItems(params)];
                    case 2:
                        data = _a.sent();
                        setItems(data);
                        return [3 /*break*/, 5];
                    case 3:
                        e_1 = _a.sent();
                        setError(e_1 instanceof Error ? e_1.message : "Unknown error");
                        return [3 /*break*/, 5];
                    case 4:
                        setLoading(false);
                        return [7 /*endfinally*/];
                    case 5: return [2 /*return*/];
                }
            });
        });
    }
    (0, react_1.useEffect)(function () { load(); }, [params]);
    return (<div className="stack">
      <div className="card">
        <h1>Items</h1>
        <p className="subtle">A simple tracker app. Filter, search, and manage items.</p>

        <div className="row gap">
          <label className="field">
            <span>Status</span>
            <select value={status} onChange={function (e) { return setStatus(e.target.value); }}>
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="done">Done</option>
            </select>
          </label>

          <label className="field grow">
            <span>Search</span>
            <input value={q} onChange={function (e) { return setQ(e.target.value); }} placeholder="title or description..."/>
          </label>

          <button className="btn secondary" onClick={load} disabled={loading}>
            Refresh
          </button>
        </div>

        {error ? <div className="alert">{error}</div> : null}
      </div>

      <div className="card">
        {loading ? (<div className="subtle">Loading...</div>) : items.length === 0 ? (<div className="subtle">No items found.</div>) : (<ul className="list">
            {items.map(function (item) { return (<li key={item.id} className="listItem">
                <div className="listMain">
                  <react_router_dom_1.Link to={"/items/".concat(item.id)} className="titleLink">
                    {item.title}
                  </react_router_dom_1.Link>
                  <div className="subtle small">
                    Status: <strong>{item.status}</strong> • Updated: {new Date(item.updatedAt).toLocaleString()}
                  </div>
                </div>
                <span className={"pill ".concat(item.status === "done" ? "pillDone" : "pillActive")}>
                  {item.status}
                </span>
              </li>); })}
          </ul>)}
      </div>
    </div>);
}
