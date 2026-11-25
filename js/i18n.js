(function (root) {
  "use strict";
  // Language helpers. Pure functions: no storage, network or DOM.
  //
  // Content (nutrients, questions, Learn guides, services...) is translated at the data level: a language file
  // holds an override object shaped like window.SUPL, and applyData() writes it into SUPL in place, so screens
  // render in that language with no special code. To switch back, the saved English snapshot is applied the same way.
  // Interface text written directly in js/app.js is translated afterwards, one text node at a time, by translateText().

  function isObject(value) { return value !== null && typeof value === "object" && !Array.isArray(value); }

  // Writes `source` into `target` in place.
  //   - Strings, numbers and arrays of plain values replace the old value.
  //   - An object meets an array of objects that have ids: each key names the element to update ({ "iron": {...} }).
  //   - An array meets an array of objects: elements are updated by position.
  //   - Objects are merged key by key.
  function applyData(target, source) {
    if (!isObject(source) && !Array.isArray(source)) return;
    Object.keys(source).forEach(function (key) {
      var from = source[key], to = target[key];
      if (Array.isArray(to) && isObject(from) && to.length && isObject(to[0]) && "id" in to[0]) {
        Object.keys(from).forEach(function (id) {
          var item = to.find(function (x) { return x.id === id; });
          if (item) applyData(item, from[id]);
        });
      } else if (Array.isArray(to) && Array.isArray(from) && to.length && isObject(to[0])) {
        from.forEach(function (part, i) { if (to[i] && isObject(part)) applyData(to[i], part); });
      } else if (isObject(to) && isObject(from)) {
        applyData(to, from);
      } else if (from !== undefined) {
        target[key] = Array.isArray(from) ? from.slice() : from;
      }
    });
  }

  // A deep copy of the parts of SUPL named by `paths` ("config.copy", "nutrients"...), shaped for applyData().
  function snapshot(S, paths) {
    var out = {};
    paths.forEach(function (path) {
      var parts = path.split("."), from = S, to = out;
      for (var i = 0; i < parts.length - 1; i++) {
        from = from && from[parts[i]];
        to = to[parts[i]] = to[parts[i]] || {};
      }
      var last = parts[parts.length - 1];
      if (from && from[last] !== undefined) to[last] = JSON.parse(JSON.stringify(from[last]));
    });
    return out;
  }

  // Translates one piece of interface text. Leading and trailing spaces are kept.
  // lang: { text: { "English": "translation" }, patterns: [["^regex$", "replacement with $1"]] }.
  // Pattern captures are themselves looked up in `text`, so "Take the Iron check-in" can reuse "Iron".
  function translateText(lang, value) {
    if (!lang || typeof value !== "string") return value;
    var key = value.trim();
    if (!key || !/[A-Za-z]/.test(key)) return value;
    var dict = lang.text || {};
    var done = Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : null;
    if (done === null) {
      var list = lang.patterns || [];
      for (var i = 0; i < list.length && done === null; i++) {
        var match = new RegExp(list[i][0]).exec(key);
        if (match) {
          done = list[i][1].replace(/\$(\d)/g, function (_, n) {
            var part = match[Number(n)] || "";
            return Object.prototype.hasOwnProperty.call(dict, part) ? dict[part] : part;
          });
        }
      }
    }
    return done === null ? value : value.replace(key, done);
  }

  var api = { applyData: applyData, snapshot: snapshot, translateText: translateText };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { root.SUPL = root.SUPL || {}; root.SUPL.i18nTools = api; }
}(typeof window !== "undefined" ? window : globalThis));
