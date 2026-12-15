// ==UserScript==
// @name         学习通助手
// @namespace    XueTongBot
// @version      1.1.1
// @author       XueTongBot
// @description  学习通助手，题库搜索与答案查看，支持复制粘贴
// @icon         data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBzdGFuZGFsb25lPSJubyI/PjwhRE9DVFlQRSBzdmcgUFVCTElDICItLy9XM0MvL0RURCBTVkcgMS4xLy9FTiIgImh0dHA6Ly93d3cudzMub3JnL0dyYXBoaWNzL1NWRy8xLjEvRFREL3N2ZzExLmR0ZCI+PHN2ZyB0PSIxNzU3MDcxNDYxMDkyIiBjbGFzcz0iaWNvbiIgdmlld0JveD0iMCAwIDEwMjQgMTAyNCIgdmVyc2lvbj0iMS4xIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHAtaWQ9IjI3NTMiIGlkPSJteF9uXzE3NTcwNzE0NjEwOTMiIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCI+PHBhdGggZD0iTTUxMiAwQzIyOS4yMDYgMCAwLjAyIDIyOS4yMjYgMC4wMiA1MTIuMDIgMC4wMiA3OTQuNzc1IDIyOS4yMDcgMTAyNCA1MTIgMTAyNHM1MTEuOTgtMjI5LjIyNiA1MTEuOTgtNTExLjk4QzEwMjMuOTggMjI5LjIyNyA3OTQuNzkzIDAgNTEyIDB6IG0zMDMuMzcyIDMxOC45NUw0NjguNzIgNzgwLjE1NGMtMTAuODMgMTQuMzctMjcuMzI2IDIzLjQxLTQ1LjI4IDI0Ljc0M2E1OC44OSA1OC44OSAwIDAgMS00LjY2NCAwLjE2NmMtMTYuMzMgMC0zMi4wNzUtNi4zNzMtNDMuNzgtMTcuOTExTDE4Mi4wOTQgNTk3LjcwNWMtMjQuNjE4LTI0LjIwMi0yNC45OTMtNjMuNzMyLTAuNzkxLTg4LjM1IDI0LjIwMS0yNC42NiA2My43MzEtMjQuOTUxIDg4LjM1LTAuODMzbDE0Mi4wNDIgMTM5LjUwMiAzMDMuNzg5LTQwNC4yMThjMjAuNzQ0LTI3LjU3NiA1OS45LTMzLjExNiA4Ny41MTYtMTIuNDE0IDI3LjUzNCAyMC44MjggMzMuMTE2IDU5Ljk4MyAxMi4zNzIgODcuNTU5eiIgcC1pZD0iMjc1NCIgZmlsbD0iIzEyOTZkYiI+PC9wYXRoPjwvc3ZnPg==
// @match        *://*.chaoxing.com/*
// @match        *://*.edu.cn/*
// @match        *://*.nbdlib.cn/*
// @match         *://*.hnsyu.net/*
// @match        *://*.gdhkmooc.com/*
// @match        *://*.zhihuishu.com/*
// @require      https://cdn.jsdelivr.net/npm/vue@3.4.31/dist/vue.global.prod.js
// @require      data:application/javascript,%3Bwindow.Vue%3DVue%3B
// @require      https://unpkg.com/dayjs/dayjs.min.js
// @require      https://unpkg.com/dayjs/plugin/customParseFormat.js
// @require      https://unpkg.com/dayjs/plugin/weekday.js
// @require      https://unpkg.com/dayjs/plugin/localeData.js
// @require      https://unpkg.com/dayjs/plugin/weekOfYear.js
// @require      https://unpkg.com/dayjs/plugin/weekYear.js
// @require      https://unpkg.com/dayjs/plugin/advancedFormat.js
// @require      https://unpkg.com/dayjs/plugin/quarterOfYear.js
// @require      https://unpkg.com/ant-design-vue@3.2.20/dist/antd.min.js
// @require      https://unpkg.com/pinia@3.0.3/dist/pinia.iife.prod.js
// @require      https://unpkg.com/blueimp-md5@2.19.0/js/md5.min.js
// @require      https://unpkg.com/crypto-js@4.2.0/crypto-js.js
// @require      https://cdn.jsdelivr.net/npm/systemjs@6.15.1/dist/system.min.js
// @require      https://cdn.jsdelivr.net/npm/systemjs@6.15.1/dist/extras/named-register.min.js
// @require      data:application/javascript,%3B(typeof%20System!%3D'undefined')%26%26(System%3Dnew%20System.constructor())%3B
// @resource     AntdStyle  https://unpkg.com/ant-design-vue@3.3.0-beta.4/dist/antd.min.css
// @resource     ttf        https://www.forestpolice.org/ttf/2.0/table.json
// @connect      cx.icodef.com
// @connect      www.aiask.site
// @connect      ocsjs.com
// @connect      scriptcat.org
// @connect      localhost
// @connect      api.openai.com
// @connect      api.deepseek.com
// @connect      api.moonshot.cn
// @connect      dashscope.aliyuncs.com
// @connect      open.bigmodel.cn
// @grant        GM_addStyle
// @grant        GM_deleteValue
// @grant        GM_getResourceText
// @grant        GM_getValue
// @grant        GM_info
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @grant        GM_registerMenuCommand
// @run-at       document-end
// @antifeature  ads
// @antifeature  payment
// ==/UserScript==

(a=>{if(typeof GM_addStyle=="function"){GM_addStyle(a);return}const e=document.createElement("style");e.textContent=a,document.head.append(e)})(" .log-item[data-v-8c4689f6]{padding:2px 5px}.log-message[data-v-8c4689f6]{word-break:break-word}.log-message img[data-v-8c4689f6]{max-width:100%;height:auto;vertical-align:middle}.log-message p[data-v-8c4689f6]{margin:0;display:inline}.log-copy-btn[data-v-8c4689f6]:hover{opacity:1!important}.answer-question img[data-v-feadb299],.answer-value img[data-v-feadb299]{max-width:100%;height:auto;vertical-align:middle;margin:2px 0}.answer-question p[data-v-feadb299],.answer-value p[data-v-feadb299]{margin:2px 0;display:inline-block}.answer-question[data-v-feadb299] *,.answer-value[data-v-feadb299] *{word-break:break-word}.floating-modal[data-v-582c9d4d]{position:fixed;z-index:1000} ");

System.addImportMap({ imports: {"vue":"user:vue","pinia":"user:pinia","ant-design-vue":"user:ant-design-vue","crypto-js":"user:crypto-js","blueimp-md5":"user:blueimp-md5"} });
System.set("user:vue", (()=>{const _=Vue;('default' in _)||(_.default=_);return _})());
System.set("user:pinia", (()=>{const _=Pinia;('default' in _)||(_.default=_);return _})());
System.set("user:ant-design-vue", (()=>{const _=antd;('default' in _)||(_.default=_);return _})());
System.set("user:crypto-js", (()=>{const _=CryptoJS;('default' in _)||(_.default=_);return _})());
System.set("user:blueimp-md5", (()=>{const _=md5;('default' in _)||(_.default=_);return _})());

System.register("./__entry.js", ['./__monkey.entry-ryVITBej.js'], (function (exports, module) {
	'use strict';
	return {
		setters: [null],
		execute: (function () {



		})
	};
}));

System.register("./__monkey.entry-ryVITBej.js", ['vue', 'pinia', 'ant-design-vue', 'crypto-js'], (function (exports, module) {
  'use strict';
  var reactive, defineComponent, ref, toRefs$1, onMounted, watch, onBeforeUnmount, computed, createApp, getCurrentInstance, nextTick, createVNode, toValue, onUnmounted, createElementBlock, openBlock, createElementVNode, createBlock, createCommentVNode, inject, Fragment, renderList, toDisplayString, createTextVNode, normalizeClass, isRef, customRef, h, pushScopeId, popScopeId, getCurrentScope, onScopeDispose, resolveComponent, withCtx, normalizeStyle, resolveDynamicComponent, unref, defineStore, createPinia, Antd, CryptoJS;
  return {
    setters: [module => {
      reactive = module.reactive;
      defineComponent = module.defineComponent;
      ref = module.ref;
      toRefs$1 = module.toRefs;
      onMounted = module.onMounted;
      watch = module.watch;
      onBeforeUnmount = module.onBeforeUnmount;
      computed = module.computed;
      createApp = module.createApp;
      getCurrentInstance = module.getCurrentInstance;
      nextTick = module.nextTick;
      createVNode = module.createVNode;
      toValue = module.toValue;
      onUnmounted = module.onUnmounted;
      createElementBlock = module.createElementBlock;
      openBlock = module.openBlock;
      createElementVNode = module.createElementVNode;
      createBlock = module.createBlock;
      createCommentVNode = module.createCommentVNode;
      inject = module.inject;
      Fragment = module.Fragment;
      renderList = module.renderList;
      toDisplayString = module.toDisplayString;
      createTextVNode = module.createTextVNode;
      normalizeClass = module.normalizeClass;
      isRef = module.isRef;
      customRef = module.customRef;
      h = module.h;
      pushScopeId = module.pushScopeId;
      popScopeId = module.popScopeId;
      getCurrentScope = module.getCurrentScope;
      onScopeDispose = module.onScopeDispose;
      resolveComponent = module.resolveComponent;
      withCtx = module.withCtx;
      normalizeStyle = module.normalizeStyle;
      resolveDynamicComponent = module.resolveDynamicComponent;
      unref = module.unref;
    }, module => {
      defineStore = module.defineStore;
      createPinia = module.createPinia;
    }, module => {
      Antd = module.default;
    }, module => {
      CryptoJS = module.default;
    }],
    execute: (function () {

      function bound01(n, max) {
        if (isOnePointZero(n)) {
          n = "100%";
        }
        var isPercent = isPercentage(n);
        n = max === 360 ? n : Math.min(max, Math.max(0, parseFloat(n)));
        if (isPercent) {
          n = parseInt(String(n * max), 10) / 100;
        }
        if (Math.abs(n - max) < 1e-6) {
          return 1;
        }
        if (max === 360) {
          n = (n < 0 ? n % max + max : n % max) / parseFloat(String(max));
        } else {
          n = n % max / parseFloat(String(max));
        }
        return n;
      }
      function isOnePointZero(n) {
        return typeof n === "string" && n.indexOf(".") !== -1 && parseFloat(n) === 1;
      }
      function isPercentage(n) {
        return typeof n === "string" && n.indexOf("%") !== -1;
      }
      function boundAlpha(a) {
        a = parseFloat(a);
        if (isNaN(a) || a < 0 || a > 1) {
          a = 1;
        }
        return a;
      }
      function convertToPercentage(n) {
        if (n <= 1) {
          return "".concat(Number(n) * 100, "%");
        }
        return n;
      }
      function pad2(c) {
        return c.length === 1 ? "0" + c : String(c);
      }
      function rgbToRgb(r, g, b) {
        return {
          r: bound01(r, 255) * 255,
          g: bound01(g, 255) * 255,
          b: bound01(b, 255) * 255
        };
      }
      function hue2rgb(p, q, t) {
        if (t < 0) {
          t += 1;
        }
        if (t > 1) {
          t -= 1;
        }
        if (t < 1 / 6) {
          return p + (q - p) * (6 * t);
        }
        if (t < 1 / 2) {
          return q;
        }
        if (t < 2 / 3) {
          return p + (q - p) * (2 / 3 - t) * 6;
        }
        return p;
      }
      function hslToRgb(h2, s, l) {
        var r;
        var g;
        var b;
        h2 = bound01(h2, 360);
        s = bound01(s, 100);
        l = bound01(l, 100);
        if (s === 0) {
          g = l;
          b = l;
          r = l;
        } else {
          var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
          var p = 2 * l - q;
          r = hue2rgb(p, q, h2 + 1 / 3);
          g = hue2rgb(p, q, h2);
          b = hue2rgb(p, q, h2 - 1 / 3);
        }
        return { r: r * 255, g: g * 255, b: b * 255 };
      }
      function rgbToHsv(r, g, b) {
        r = bound01(r, 255);
        g = bound01(g, 255);
        b = bound01(b, 255);
        var max = Math.max(r, g, b);
        var min = Math.min(r, g, b);
        var h2 = 0;
        var v = max;
        var d = max - min;
        var s = max === 0 ? 0 : d / max;
        if (max === min) {
          h2 = 0;
        } else {
          switch (max) {
            case r:
              h2 = (g - b) / d + (g < b ? 6 : 0);
              break;
            case g:
              h2 = (b - r) / d + 2;
              break;
            case b:
              h2 = (r - g) / d + 4;
              break;
          }
          h2 /= 6;
        }
        return { h: h2, s, v };
      }
      function hsvToRgb(h2, s, v) {
        h2 = bound01(h2, 360) * 6;
        s = bound01(s, 100);
        v = bound01(v, 100);
        var i = Math.floor(h2);
        var f = h2 - i;
        var p = v * (1 - s);
        var q = v * (1 - f * s);
        var t = v * (1 - (1 - f) * s);
        var mod = i % 6;
        var r = [v, q, p, p, t, v][mod];
        var g = [t, v, v, q, p, p][mod];
        var b = [p, p, t, v, v, q][mod];
        return { r: r * 255, g: g * 255, b: b * 255 };
      }
      function rgbToHex(r, g, b, allow3Char) {
        var hex = [
          pad2(Math.round(r).toString(16)),
          pad2(Math.round(g).toString(16)),
          pad2(Math.round(b).toString(16))
        ];
        return hex.join("");
      }
      function convertHexToDecimal(h2) {
        return parseIntFromHex(h2) / 255;
      }
      function parseIntFromHex(val) {
        return parseInt(val, 16);
      }
      var names = {
        aliceblue: "#f0f8ff",
        antiquewhite: "#faebd7",
        aqua: "#00ffff",
        aquamarine: "#7fffd4",
        azure: "#f0ffff",
        beige: "#f5f5dc",
        bisque: "#ffe4c4",
        black: "#000000",
        blanchedalmond: "#ffebcd",
        blue: "#0000ff",
        blueviolet: "#8a2be2",
        brown: "#a52a2a",
        burlywood: "#deb887",
        cadetblue: "#5f9ea0",
        chartreuse: "#7fff00",
        chocolate: "#d2691e",
        coral: "#ff7f50",
        cornflowerblue: "#6495ed",
        cornsilk: "#fff8dc",
        crimson: "#dc143c",
        cyan: "#00ffff",
        darkblue: "#00008b",
        darkcyan: "#008b8b",
        darkgoldenrod: "#b8860b",
        darkgray: "#a9a9a9",
        darkgreen: "#006400",
        darkgrey: "#a9a9a9",
        darkkhaki: "#bdb76b",
        darkmagenta: "#8b008b",
        darkolivegreen: "#556b2f",
        darkorange: "#ff8c00",
        darkorchid: "#9932cc",
        darkred: "#8b0000",
        darksalmon: "#e9967a",
        darkseagreen: "#8fbc8f",
        darkslateblue: "#483d8b",
        darkslategray: "#2f4f4f",
        darkslategrey: "#2f4f4f",
        darkturquoise: "#00ced1",
        darkviolet: "#9400d3",
        deeppink: "#ff1493",
        deepskyblue: "#00bfff",
        dimgray: "#696969",
        dimgrey: "#696969",
        dodgerblue: "#1e90ff",
        firebrick: "#b22222",
        floralwhite: "#fffaf0",
        forestgreen: "#228b22",
        fuchsia: "#ff00ff",
        gainsboro: "#dcdcdc",
        ghostwhite: "#f8f8ff",
        goldenrod: "#daa520",
        gold: "#ffd700",
        gray: "#808080",
        green: "#008000",
        greenyellow: "#adff2f",
        grey: "#808080",
        honeydew: "#f0fff0",
        hotpink: "#ff69b4",
        indianred: "#cd5c5c",
        indigo: "#4b0082",
        ivory: "#fffff0",
        khaki: "#f0e68c",
        lavenderblush: "#fff0f5",
        lavender: "#e6e6fa",
        lawngreen: "#7cfc00",
        lemonchiffon: "#fffacd",
        lightblue: "#add8e6",
        lightcoral: "#f08080",
        lightcyan: "#e0ffff",
        lightgoldenrodyellow: "#fafad2",
        lightgray: "#d3d3d3",
        lightgreen: "#90ee90",
        lightgrey: "#d3d3d3",
        lightpink: "#ffb6c1",
        lightsalmon: "#ffa07a",
        lightseagreen: "#20b2aa",
        lightskyblue: "#87cefa",
        lightslategray: "#778899",
        lightslategrey: "#778899",
        lightsteelblue: "#b0c4de",
        lightyellow: "#ffffe0",
        lime: "#00ff00",
        limegreen: "#32cd32",
        linen: "#faf0e6",
        magenta: "#ff00ff",
        maroon: "#800000",
        mediumaquamarine: "#66cdaa",
        mediumblue: "#0000cd",
        mediumorchid: "#ba55d3",
        mediumpurple: "#9370db",
        mediumseagreen: "#3cb371",
        mediumslateblue: "#7b68ee",
        mediumspringgreen: "#00fa9a",
        mediumturquoise: "#48d1cc",
        mediumvioletred: "#c71585",
        midnightblue: "#191970",
        mintcream: "#f5fffa",
        mistyrose: "#ffe4e1",
        moccasin: "#ffe4b5",
        navajowhite: "#ffdead",
        navy: "#000080",
        oldlace: "#fdf5e6",
        olive: "#808000",
        olivedrab: "#6b8e23",
        orange: "#ffa500",
        orangered: "#ff4500",
        orchid: "#da70d6",
        palegoldenrod: "#eee8aa",
        palegreen: "#98fb98",
        paleturquoise: "#afeeee",
        palevioletred: "#db7093",
        papayawhip: "#ffefd5",
        peachpuff: "#ffdab9",
        peru: "#cd853f",
        pink: "#ffc0cb",
        plum: "#dda0dd",
        powderblue: "#b0e0e6",
        purple: "#800080",
        rebeccapurple: "#663399",
        red: "#ff0000",
        rosybrown: "#bc8f8f",
        royalblue: "#4169e1",
        saddlebrown: "#8b4513",
        salmon: "#fa8072",
        sandybrown: "#f4a460",
        seagreen: "#2e8b57",
        seashell: "#fff5ee",
        sienna: "#a0522d",
        silver: "#c0c0c0",
        skyblue: "#87ceeb",
        slateblue: "#6a5acd",
        slategray: "#708090",
        slategrey: "#708090",
        snow: "#fffafa",
        springgreen: "#00ff7f",
        steelblue: "#4682b4",
        tan: "#d2b48c",
        teal: "#008080",
        thistle: "#d8bfd8",
        tomato: "#ff6347",
        turquoise: "#40e0d0",
        violet: "#ee82ee",
        wheat: "#f5deb3",
        white: "#ffffff",
        whitesmoke: "#f5f5f5",
        yellow: "#ffff00",
        yellowgreen: "#9acd32"
      };
      function inputToRGB(color) {
        var rgb = { r: 0, g: 0, b: 0 };
        var a = 1;
        var s = null;
        var v = null;
        var l = null;
        var ok = false;
        var format = false;
        if (typeof color === "string") {
          color = stringInputToObject(color);
        }
        if (typeof color === "object") {
          if (isValidCSSUnit(color.r) && isValidCSSUnit(color.g) && isValidCSSUnit(color.b)) {
            rgb = rgbToRgb(color.r, color.g, color.b);
            ok = true;
            format = String(color.r).substr(-1) === "%" ? "prgb" : "rgb";
          } else if (isValidCSSUnit(color.h) && isValidCSSUnit(color.s) && isValidCSSUnit(color.v)) {
            s = convertToPercentage(color.s);
            v = convertToPercentage(color.v);
            rgb = hsvToRgb(color.h, s, v);
            ok = true;
            format = "hsv";
          } else if (isValidCSSUnit(color.h) && isValidCSSUnit(color.s) && isValidCSSUnit(color.l)) {
            s = convertToPercentage(color.s);
            l = convertToPercentage(color.l);
            rgb = hslToRgb(color.h, s, l);
            ok = true;
            format = "hsl";
          }
          if (Object.prototype.hasOwnProperty.call(color, "a")) {
            a = color.a;
          }
        }
        a = boundAlpha(a);
        return {
          ok,
          format: color.format || format,
          r: Math.min(255, Math.max(rgb.r, 0)),
          g: Math.min(255, Math.max(rgb.g, 0)),
          b: Math.min(255, Math.max(rgb.b, 0)),
          a
        };
      }
      var CSS_INTEGER = "[-\\+]?\\d+%?";
      var CSS_NUMBER = "[-\\+]?\\d*\\.\\d+%?";
      var CSS_UNIT = "(?:".concat(CSS_NUMBER, ")|(?:").concat(CSS_INTEGER, ")");
      var PERMISSIVE_MATCH3 = "[\\s|\\(]+(".concat(CSS_UNIT, ")[,|\\s]+(").concat(CSS_UNIT, ")[,|\\s]+(").concat(CSS_UNIT, ")\\s*\\)?");
      var PERMISSIVE_MATCH4 = "[\\s|\\(]+(".concat(CSS_UNIT, ")[,|\\s]+(").concat(CSS_UNIT, ")[,|\\s]+(").concat(CSS_UNIT, ")[,|\\s]+(").concat(CSS_UNIT, ")\\s*\\)?");
      var matchers = {
        CSS_UNIT: new RegExp(CSS_UNIT),
        rgb: new RegExp("rgb" + PERMISSIVE_MATCH3),
        rgba: new RegExp("rgba" + PERMISSIVE_MATCH4),
        hsl: new RegExp("hsl" + PERMISSIVE_MATCH3),
        hsla: new RegExp("hsla" + PERMISSIVE_MATCH4),
        hsv: new RegExp("hsv" + PERMISSIVE_MATCH3),
        hsva: new RegExp("hsva" + PERMISSIVE_MATCH4),
        hex3: /^#?([0-9a-fA-F]{1})([0-9a-fA-F]{1})([0-9a-fA-F]{1})$/,
        hex6: /^#?([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/,
        hex4: /^#?([0-9a-fA-F]{1})([0-9a-fA-F]{1})([0-9a-fA-F]{1})([0-9a-fA-F]{1})$/,
        hex8: /^#?([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})([0-9a-fA-F]{2})$/
      };
      function stringInputToObject(color) {
        color = color.trim().toLowerCase();
        if (color.length === 0) {
          return false;
        }
        var named = false;
        if (names[color]) {
          color = names[color];
          named = true;
        } else if (color === "transparent") {
          return { r: 0, g: 0, b: 0, a: 0, format: "name" };
        }
        var match = matchers.rgb.exec(color);
        if (match) {
          return { r: match[1], g: match[2], b: match[3] };
        }
        match = matchers.rgba.exec(color);
        if (match) {
          return { r: match[1], g: match[2], b: match[3], a: match[4] };
        }
        match = matchers.hsl.exec(color);
        if (match) {
          return { h: match[1], s: match[2], l: match[3] };
        }
        match = matchers.hsla.exec(color);
        if (match) {
          return { h: match[1], s: match[2], l: match[3], a: match[4] };
        }
        match = matchers.hsv.exec(color);
        if (match) {
          return { h: match[1], s: match[2], v: match[3] };
        }
        match = matchers.hsva.exec(color);
        if (match) {
          return { h: match[1], s: match[2], v: match[3], a: match[4] };
        }
        match = matchers.hex8.exec(color);
        if (match) {
          return {
            r: parseIntFromHex(match[1]),
            g: parseIntFromHex(match[2]),
            b: parseIntFromHex(match[3]),
            a: convertHexToDecimal(match[4]),
            format: named ? "name" : "hex8"
          };
        }
        match = matchers.hex6.exec(color);
        if (match) {
          return {
            r: parseIntFromHex(match[1]),
            g: parseIntFromHex(match[2]),
            b: parseIntFromHex(match[3]),
            format: named ? "name" : "hex"
          };
        }
        match = matchers.hex4.exec(color);
        if (match) {
          return {
            r: parseIntFromHex(match[1] + match[1]),
            g: parseIntFromHex(match[2] + match[2]),
            b: parseIntFromHex(match[3] + match[3]),
            a: convertHexToDecimal(match[4] + match[4]),
            format: named ? "name" : "hex8"
          };
        }
        match = matchers.hex3.exec(color);
        if (match) {
          return {
            r: parseIntFromHex(match[1] + match[1]),
            g: parseIntFromHex(match[2] + match[2]),
            b: parseIntFromHex(match[3] + match[3]),
            format: named ? "name" : "hex"
          };
        }
        return false;
      }
      function isValidCSSUnit(color) {
        return Boolean(matchers.CSS_UNIT.exec(String(color)));
      }
      var hueStep = 2;
      var saturationStep = 0.16;
      var saturationStep2 = 0.05;
      var brightnessStep1 = 0.05;
      var brightnessStep2 = 0.15;
      var lightColorCount = 5;
      var darkColorCount = 4;
      var darkColorMap = [{
        index: 7,
        opacity: 0.15
      }, {
        index: 6,
        opacity: 0.25
      }, {
        index: 5,
        opacity: 0.3
      }, {
        index: 5,
        opacity: 0.45
      }, {
        index: 5,
        opacity: 0.65
      }, {
        index: 5,
        opacity: 0.85
      }, {
        index: 4,
        opacity: 0.9
      }, {
        index: 3,
        opacity: 0.95
      }, {
        index: 2,
        opacity: 0.97
      }, {
        index: 1,
        opacity: 0.98
      }];
      function toHsv(_ref) {
        var r = _ref.r, g = _ref.g, b = _ref.b;
        var hsv = rgbToHsv(r, g, b);
        return {
          h: hsv.h * 360,
          s: hsv.s,
          v: hsv.v
        };
      }
      function toHex(_ref2) {
        var r = _ref2.r, g = _ref2.g, b = _ref2.b;
        return "#".concat(rgbToHex(r, g, b));
      }
      function mix(rgb1, rgb2, amount) {
        var p = amount / 100;
        var rgb = {
          r: (rgb2.r - rgb1.r) * p + rgb1.r,
          g: (rgb2.g - rgb1.g) * p + rgb1.g,
          b: (rgb2.b - rgb1.b) * p + rgb1.b
        };
        return rgb;
      }
      function getHue(hsv, i, light) {
        var hue;
        if (Math.round(hsv.h) >= 60 && Math.round(hsv.h) <= 240) {
          hue = light ? Math.round(hsv.h) - hueStep * i : Math.round(hsv.h) + hueStep * i;
        } else {
          hue = light ? Math.round(hsv.h) + hueStep * i : Math.round(hsv.h) - hueStep * i;
        }
        if (hue < 0) {
          hue += 360;
        } else if (hue >= 360) {
          hue -= 360;
        }
        return hue;
      }
      function getSaturation(hsv, i, light) {
        if (hsv.h === 0 && hsv.s === 0) {
          return hsv.s;
        }
        var saturation;
        if (light) {
          saturation = hsv.s - saturationStep * i;
        } else if (i === darkColorCount) {
          saturation = hsv.s + saturationStep;
        } else {
          saturation = hsv.s + saturationStep2 * i;
        }
        if (saturation > 1) {
          saturation = 1;
        }
        if (light && i === lightColorCount && saturation > 0.1) {
          saturation = 0.1;
        }
        if (saturation < 0.06) {
          saturation = 0.06;
        }
        return Number(saturation.toFixed(2));
      }
      function getValue(hsv, i, light) {
        var value;
        if (light) {
          value = hsv.v + brightnessStep1 * i;
        } else {
          value = hsv.v - brightnessStep2 * i;
        }
        if (value > 1) {
          value = 1;
        }
        return Number(value.toFixed(2));
      }
      function generate$1(color) {
        var opts = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
        var patterns = [];
        var pColor = inputToRGB(color);
        for (var i = lightColorCount; i > 0; i -= 1) {
          var hsv = toHsv(pColor);
          var colorString = toHex(inputToRGB({
            h: getHue(hsv, i, true),
            s: getSaturation(hsv, i, true),
            v: getValue(hsv, i, true)
          }));
          patterns.push(colorString);
        }
        patterns.push(toHex(pColor));
        for (var _i = 1; _i <= darkColorCount; _i += 1) {
          var _hsv = toHsv(pColor);
          var _colorString = toHex(inputToRGB({
            h: getHue(_hsv, _i),
            s: getSaturation(_hsv, _i),
            v: getValue(_hsv, _i)
          }));
          patterns.push(_colorString);
        }
        if (opts.theme === "dark") {
          return darkColorMap.map(function(_ref3) {
            var index = _ref3.index, opacity = _ref3.opacity;
            var darkColorString = toHex(mix(inputToRGB(opts.backgroundColor || "#141414"), inputToRGB(patterns[index]), opacity * 100));
            return darkColorString;
          });
        }
        return patterns;
      }
      var presetPrimaryColors = {
        red: "#F5222D",
        volcano: "#FA541C",
        orange: "#FA8C16",
        gold: "#FAAD14",
        yellow: "#FADB14",
        lime: "#A0D911",
        green: "#52C41A",
        cyan: "#13C2C2",
        blue: "#1890FF",
        geekblue: "#2F54EB",
        purple: "#722ED1",
        magenta: "#EB2F96",
        grey: "#666666"
      };
      var presetPalettes = {};
      var presetDarkPalettes = {};
      Object.keys(presetPrimaryColors).forEach(function(key) {
        presetPalettes[key] = generate$1(presetPrimaryColors[key]);
        presetPalettes[key].primary = presetPalettes[key][5];
        presetDarkPalettes[key] = generate$1(presetPrimaryColors[key], {
          theme: "dark",
          backgroundColor: "#141414"
        });
        presetDarkPalettes[key].primary = presetDarkPalettes[key][5];
      });
      var blue = presetPalettes.blue;
      var contextKey = Symbol("iconContext");
      var useInjectIconContext = function useInjectIconContext2() {
        return inject(contextKey, {
          prefixCls: ref("anticon"),
          rootClassName: ref(""),
          csp: ref()
        });
      };
      function canUseDom() {
        return !!(typeof window !== "undefined" && window.document && window.document.createElement);
      }
      function contains(root, n) {
        if (!root) {
          return false;
        }
        if (root.contains) {
          return root.contains(n);
        }
        return false;
      }
      var APPEND_ORDER = "data-vc-order";
      var MARK_KEY = "vc-icon-key";
      var containerCache = /* @__PURE__ */ new Map();
      function getMark() {
        var _ref = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {}, mark = _ref.mark;
        if (mark) {
          return mark.startsWith("data-") ? mark : "data-".concat(mark);
        }
        return MARK_KEY;
      }
      function getContainer(option) {
        if (option.attachTo) {
          return option.attachTo;
        }
        var head = document.querySelector("head");
        return head || document.body;
      }
      function getOrder(prepend) {
        if (prepend === "queue") {
          return "prependQueue";
        }
        return prepend ? "prepend" : "append";
      }
      function findStyles(container) {
        return Array.from((containerCache.get(container) || container).children).filter(function(node) {
          return node.tagName === "STYLE";
        });
      }
      function injectCSS(css) {
        var option = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
        if (!canUseDom()) {
          return null;
        }
        var csp = option.csp, prepend = option.prepend;
        var styleNode = document.createElement("style");
        styleNode.setAttribute(APPEND_ORDER, getOrder(prepend));
        if (csp && csp.nonce) {
          styleNode.nonce = csp.nonce;
        }
        styleNode.innerHTML = css;
        var container = getContainer(option);
        var firstChild = container.firstChild;
        if (prepend) {
          if (prepend === "queue") {
            var existStyle = findStyles(container).filter(function(node) {
              return ["prepend", "prependQueue"].includes(node.getAttribute(APPEND_ORDER));
            });
            if (existStyle.length) {
              container.insertBefore(styleNode, existStyle[existStyle.length - 1].nextSibling);
              return styleNode;
            }
          }
          container.insertBefore(styleNode, firstChild);
        } else {
          container.appendChild(styleNode);
        }
        return styleNode;
      }
      function findExistNode(key) {
        var option = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
        var container = getContainer(option);
        return findStyles(container).find(function(node) {
          return node.getAttribute(getMark(option)) === key;
        });
      }
      function syncRealContainer(container, option) {
        var cachedRealContainer = containerCache.get(container);
        if (!cachedRealContainer || !contains(document, cachedRealContainer)) {
          var placeholderStyle = injectCSS("", option);
          var parentNode = placeholderStyle.parentNode;
          containerCache.set(container, parentNode);
          container.removeChild(placeholderStyle);
        }
      }
      function updateCSS(css, key) {
        var option = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : {};
        var container = getContainer(option);
        syncRealContainer(container, option);
        var existNode = findExistNode(key, option);
        if (existNode) {
          if (option.csp && option.csp.nonce && existNode.nonce !== option.csp.nonce) {
            existNode.nonce = option.csp.nonce;
          }
          if (existNode.innerHTML !== css) {
            existNode.innerHTML = css;
          }
          return existNode;
        }
        var newNode = injectCSS(css, option);
        newNode.setAttribute(getMark(option), key);
        return newNode;
      }
      function _objectSpread$7(target) {
        for (var i = 1; i < arguments.length; i++) {
          var source = arguments[i] != null ? Object(arguments[i]) : {};
          var ownKeys = Object.keys(source);
          if (typeof Object.getOwnPropertySymbols === "function") {
            ownKeys = ownKeys.concat(Object.getOwnPropertySymbols(source).filter(function(sym) {
              return Object.getOwnPropertyDescriptor(source, sym).enumerable;
            }));
          }
          ownKeys.forEach(function(key) {
            _defineProperty$7(target, key, source[key]);
          });
        }
        return target;
      }
      function _defineProperty$7(obj, key, value) {
        if (key in obj) {
          Object.defineProperty(obj, key, { value, enumerable: true, configurable: true, writable: true });
        } else {
          obj[key] = value;
        }
        return obj;
      }
      function warning(valid, message) {
      }
      function isIconDefinition(target) {
        return typeof target === "object" && typeof target.name === "string" && typeof target.theme === "string" && (typeof target.icon === "object" || typeof target.icon === "function");
      }
      function generate(node, key, rootProps) {
        if (!rootProps) {
          return h(node.tag, _objectSpread$7({
            key
          }, node.attrs), (node.children || []).map(function(child, index) {
            return generate(child, "".concat(key, "-").concat(node.tag, "-").concat(index));
          }));
        }
        return h(node.tag, _objectSpread$7({
          key
        }, rootProps, node.attrs), (node.children || []).map(function(child, index) {
          return generate(child, "".concat(key, "-").concat(node.tag, "-").concat(index));
        }));
      }
      function getSecondaryColor(primaryColor) {
        return generate$1(primaryColor)[0];
      }
      function normalizeTwoToneColors(twoToneColor) {
        if (!twoToneColor) {
          return [];
        }
        return Array.isArray(twoToneColor) ? twoToneColor : [twoToneColor];
      }
      var iconStyles = "\n.anticon {\n  display: inline-block;\n  color: inherit;\n  font-style: normal;\n  line-height: 0;\n  text-align: center;\n  text-transform: none;\n  vertical-align: -0.125em;\n  text-rendering: optimizeLegibility;\n  -webkit-font-smoothing: antialiased;\n  -moz-osx-font-smoothing: grayscale;\n}\n\n.anticon > * {\n  line-height: 1;\n}\n\n.anticon svg {\n  display: inline-block;\n}\n\n.anticon::before {\n  display: none;\n}\n\n.anticon .anticon-icon {\n  display: block;\n}\n\n.anticon[tabindex] {\n  cursor: pointer;\n}\n\n.anticon-spin::before,\n.anticon-spin {\n  display: inline-block;\n  -webkit-animation: loadingCircle 1s infinite linear;\n  animation: loadingCircle 1s infinite linear;\n}\n\n@-webkit-keyframes loadingCircle {\n  100% {\n    -webkit-transform: rotate(360deg);\n    transform: rotate(360deg);\n  }\n}\n\n@keyframes loadingCircle {\n  100% {\n    -webkit-transform: rotate(360deg);\n    transform: rotate(360deg);\n  }\n}\n";
      function getRoot(ele) {
        return ele && ele.getRootNode && ele.getRootNode();
      }
      function inShadow(ele) {
        if (!canUseDom()) {
          return false;
        }
        return getRoot(ele) instanceof ShadowRoot;
      }
      function getShadowRoot(ele) {
        return inShadow(ele) ? getRoot(ele) : null;
      }
      var useInsertStyles = function useInsertStyles2() {
        var _useInjectIconContext = useInjectIconContext(), prefixCls = _useInjectIconContext.prefixCls, csp = _useInjectIconContext.csp;
        var instance = getCurrentInstance();
        var mergedStyleStr = iconStyles;
        if (prefixCls) {
          mergedStyleStr = mergedStyleStr.replace(/anticon/g, prefixCls.value);
        }
        nextTick(function() {
          if (!canUseDom()) {
            return;
          }
          var ele = instance.vnode.el;
          var shadowRoot = getShadowRoot(ele);
          updateCSS(mergedStyleStr, "@ant-design-vue-icons", {
            prepend: true,
            csp: csp.value,
            attachTo: shadowRoot
          });
        });
      };
      var _excluded$1 = ["icon", "primaryColor", "secondaryColor"];
      function _objectWithoutProperties$1(source, excluded) {
        if (source == null) return {};
        var target = _objectWithoutPropertiesLoose$1(source, excluded);
        var key, i;
        if (Object.getOwnPropertySymbols) {
          var sourceSymbolKeys = Object.getOwnPropertySymbols(source);
          for (i = 0; i < sourceSymbolKeys.length; i++) {
            key = sourceSymbolKeys[i];
            if (excluded.indexOf(key) >= 0) continue;
            if (!Object.prototype.propertyIsEnumerable.call(source, key)) continue;
            target[key] = source[key];
          }
        }
        return target;
      }
      function _objectWithoutPropertiesLoose$1(source, excluded) {
        if (source == null) return {};
        var target = {};
        var sourceKeys = Object.keys(source);
        var key, i;
        for (i = 0; i < sourceKeys.length; i++) {
          key = sourceKeys[i];
          if (excluded.indexOf(key) >= 0) continue;
          target[key] = source[key];
        }
        return target;
      }
      function _objectSpread$6(target) {
        for (var i = 1; i < arguments.length; i++) {
          var source = arguments[i] != null ? Object(arguments[i]) : {};
          var ownKeys = Object.keys(source);
          if (typeof Object.getOwnPropertySymbols === "function") {
            ownKeys = ownKeys.concat(Object.getOwnPropertySymbols(source).filter(function(sym) {
              return Object.getOwnPropertyDescriptor(source, sym).enumerable;
            }));
          }
          ownKeys.forEach(function(key) {
            _defineProperty$6(target, key, source[key]);
          });
        }
        return target;
      }
      function _defineProperty$6(obj, key, value) {
        if (key in obj) {
          Object.defineProperty(obj, key, { value, enumerable: true, configurable: true, writable: true });
        } else {
          obj[key] = value;
        }
        return obj;
      }
      var twoToneColorPalette = reactive({
        primaryColor: "#333",
        secondaryColor: "#E6E6E6",
        calculated: false
      });
      function setTwoToneColors(_ref) {
        var primaryColor = _ref.primaryColor, secondaryColor = _ref.secondaryColor;
        twoToneColorPalette.primaryColor = primaryColor;
        twoToneColorPalette.secondaryColor = secondaryColor || getSecondaryColor(primaryColor);
        twoToneColorPalette.calculated = !!secondaryColor;
      }
      function getTwoToneColors() {
        return _objectSpread$6({}, twoToneColorPalette);
      }
      var IconBase = function IconBase2(props, context) {
        var _props$context$attrs = _objectSpread$6({}, props, context.attrs), icon = _props$context$attrs.icon, primaryColor = _props$context$attrs.primaryColor, secondaryColor = _props$context$attrs.secondaryColor, restProps = _objectWithoutProperties$1(_props$context$attrs, _excluded$1);
        var colors = twoToneColorPalette;
        if (primaryColor) {
          colors = {
            primaryColor,
            secondaryColor: secondaryColor || getSecondaryColor(primaryColor)
          };
        }
        warning(isIconDefinition(icon));
        if (!isIconDefinition(icon)) {
          return null;
        }
        var target = icon;
        if (target && typeof target.icon === "function") {
          target = _objectSpread$6({}, target, {
            icon: target.icon(colors.primaryColor, colors.secondaryColor)
          });
        }
        return generate(target.icon, "svg-".concat(target.name), _objectSpread$6({}, restProps, {
          "data-icon": target.name,
          width: "1em",
          height: "1em",
          fill: "currentColor",
          "aria-hidden": "true"
        }));
      };
      IconBase.props = {
        icon: Object,
        primaryColor: String,
        secondaryColor: String,
        focusable: String
      };
      IconBase.inheritAttrs = false;
      IconBase.displayName = "IconBase";
      IconBase.getTwoToneColors = getTwoToneColors;
      IconBase.setTwoToneColors = setTwoToneColors;
      function _slicedToArray$1(arr, i) {
        return _arrayWithHoles$1(arr) || _iterableToArrayLimit$1(arr, i) || _unsupportedIterableToArray$1(arr, i) || _nonIterableRest$1();
      }
      function _nonIterableRest$1() {
        throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
      }
      function _unsupportedIterableToArray$1(o, minLen) {
        if (!o) return;
        if (typeof o === "string") return _arrayLikeToArray$1(o, minLen);
        var n = Object.prototype.toString.call(o).slice(8, -1);
        if (n === "Object" && o.constructor) n = o.constructor.name;
        if (n === "Map" || n === "Set") return Array.from(o);
        if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray$1(o, minLen);
      }
      function _arrayLikeToArray$1(arr, len) {
        if (len == null || len > arr.length) len = arr.length;
        for (var i = 0, arr2 = new Array(len); i < len; i++) {
          arr2[i] = arr[i];
        }
        return arr2;
      }
      function _iterableToArrayLimit$1(arr, i) {
        var _i = arr == null ? null : typeof Symbol !== "undefined" && arr[Symbol.iterator] || arr["@@iterator"];
        if (_i == null) return;
        var _arr = [];
        var _n = true;
        var _d = false;
        var _s, _e;
        try {
          for (_i = _i.call(arr); !(_n = (_s = _i.next()).done); _n = true) {
            _arr.push(_s.value);
            if (i && _arr.length === i) break;
          }
        } catch (err) {
          _d = true;
          _e = err;
        } finally {
          try {
            if (!_n && _i["return"] != null) _i["return"]();
          } finally {
            if (_d) throw _e;
          }
        }
        return _arr;
      }
      function _arrayWithHoles$1(arr) {
        if (Array.isArray(arr)) return arr;
      }
      function setTwoToneColor(twoToneColor) {
        var _normalizeTwoToneColo = normalizeTwoToneColors(twoToneColor), _normalizeTwoToneColo2 = _slicedToArray$1(_normalizeTwoToneColo, 2), primaryColor = _normalizeTwoToneColo2[0], secondaryColor = _normalizeTwoToneColo2[1];
        return IconBase.setTwoToneColors({
          primaryColor,
          secondaryColor
        });
      }
      function getTwoToneColor() {
        var colors = IconBase.getTwoToneColors();
        if (!colors.calculated) {
          return colors.primaryColor;
        }
        return [colors.primaryColor, colors.secondaryColor];
      }
      var InsertStyles = defineComponent({
        name: "InsertStyles",
        setup: function setup() {
          useInsertStyles();
          return function() {
            return null;
          };
        }
      });
      var _excluded = ["class", "icon", "spin", "rotate", "tabindex", "twoToneColor", "onClick"];
      function _slicedToArray(arr, i) {
        return _arrayWithHoles(arr) || _iterableToArrayLimit(arr, i) || _unsupportedIterableToArray(arr, i) || _nonIterableRest();
      }
      function _nonIterableRest() {
        throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
      }
      function _unsupportedIterableToArray(o, minLen) {
        if (!o) return;
        if (typeof o === "string") return _arrayLikeToArray(o, minLen);
        var n = Object.prototype.toString.call(o).slice(8, -1);
        if (n === "Object" && o.constructor) n = o.constructor.name;
        if (n === "Map" || n === "Set") return Array.from(o);
        if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen);
      }
      function _arrayLikeToArray(arr, len) {
        if (len == null || len > arr.length) len = arr.length;
        for (var i = 0, arr2 = new Array(len); i < len; i++) {
          arr2[i] = arr[i];
        }
        return arr2;
      }
      function _iterableToArrayLimit(arr, i) {
        var _i = arr == null ? null : typeof Symbol !== "undefined" && arr[Symbol.iterator] || arr["@@iterator"];
        if (_i == null) return;
        var _arr = [];
        var _n = true;
        var _d = false;
        var _s, _e;
        try {
          for (_i = _i.call(arr); !(_n = (_s = _i.next()).done); _n = true) {
            _arr.push(_s.value);
            if (i && _arr.length === i) break;
          }
        } catch (err) {
          _d = true;
          _e = err;
        } finally {
          try {
            if (!_n && _i["return"] != null) _i["return"]();
          } finally {
            if (_d) throw _e;
          }
        }
        return _arr;
      }
      function _arrayWithHoles(arr) {
        if (Array.isArray(arr)) return arr;
      }
      function _objectSpread$5(target) {
        for (var i = 1; i < arguments.length; i++) {
          var source = arguments[i] != null ? Object(arguments[i]) : {};
          var ownKeys = Object.keys(source);
          if (typeof Object.getOwnPropertySymbols === "function") {
            ownKeys = ownKeys.concat(Object.getOwnPropertySymbols(source).filter(function(sym) {
              return Object.getOwnPropertyDescriptor(source, sym).enumerable;
            }));
          }
          ownKeys.forEach(function(key) {
            _defineProperty$5(target, key, source[key]);
          });
        }
        return target;
      }
      function _defineProperty$5(obj, key, value) {
        if (key in obj) {
          Object.defineProperty(obj, key, { value, enumerable: true, configurable: true, writable: true });
        } else {
          obj[key] = value;
        }
        return obj;
      }
      function _objectWithoutProperties(source, excluded) {
        if (source == null) return {};
        var target = _objectWithoutPropertiesLoose(source, excluded);
        var key, i;
        if (Object.getOwnPropertySymbols) {
          var sourceSymbolKeys = Object.getOwnPropertySymbols(source);
          for (i = 0; i < sourceSymbolKeys.length; i++) {
            key = sourceSymbolKeys[i];
            if (excluded.indexOf(key) >= 0) continue;
            if (!Object.prototype.propertyIsEnumerable.call(source, key)) continue;
            target[key] = source[key];
          }
        }
        return target;
      }
      function _objectWithoutPropertiesLoose(source, excluded) {
        if (source == null) return {};
        var target = {};
        var sourceKeys = Object.keys(source);
        var key, i;
        for (i = 0; i < sourceKeys.length; i++) {
          key = sourceKeys[i];
          if (excluded.indexOf(key) >= 0) continue;
          target[key] = source[key];
        }
        return target;
      }
      setTwoToneColor(blue.primary);
      var Icon = function Icon2(props, context) {
        var _classObj;
        var _props$context$attrs = _objectSpread$5({}, props, context.attrs), cls = _props$context$attrs["class"], icon = _props$context$attrs.icon, spin = _props$context$attrs.spin, rotate = _props$context$attrs.rotate, tabindex = _props$context$attrs.tabindex, twoToneColor = _props$context$attrs.twoToneColor, onClick = _props$context$attrs.onClick, restProps = _objectWithoutProperties(_props$context$attrs, _excluded);
        var _useInjectIconContext = useInjectIconContext(), prefixCls = _useInjectIconContext.prefixCls, rootClassName = _useInjectIconContext.rootClassName;
        var classObj = (_classObj = {}, _defineProperty$5(_classObj, rootClassName.value, !!rootClassName.value), _defineProperty$5(_classObj, prefixCls.value, true), _defineProperty$5(_classObj, "".concat(prefixCls.value, "-").concat(icon.name), Boolean(icon.name)), _defineProperty$5(_classObj, "".concat(prefixCls.value, "-spin"), !!spin || icon.name === "loading"), _classObj);
        var iconTabIndex = tabindex;
        if (iconTabIndex === void 0 && onClick) {
          iconTabIndex = -1;
        }
        var svgStyle = rotate ? {
          msTransform: "rotate(".concat(rotate, "deg)"),
          transform: "rotate(".concat(rotate, "deg)")
        } : void 0;
        var _normalizeTwoToneColo = normalizeTwoToneColors(twoToneColor), _normalizeTwoToneColo2 = _slicedToArray(_normalizeTwoToneColo, 2), primaryColor = _normalizeTwoToneColo2[0], secondaryColor = _normalizeTwoToneColo2[1];
        return createVNode("span", _objectSpread$5({
          "role": "img",
          "aria-label": icon.name
        }, restProps, {
          "onClick": onClick,
          "class": [classObj, cls],
          "tabindex": iconTabIndex
        }), [createVNode(IconBase, {
          "icon": icon,
          "primaryColor": primaryColor,
          "secondaryColor": secondaryColor,
          "style": svgStyle
        }, null), createVNode(InsertStyles, null, null)]);
      };
      Icon.props = {
        spin: Boolean,
        rotate: Number,
        icon: Object,
        twoToneColor: [String, Array]
      };
      Icon.displayName = "AntdIcon";
      Icon.inheritAttrs = false;
      Icon.getTwoToneColor = getTwoToneColor;
      Icon.setTwoToneColor = setTwoToneColor;
      var ExpandOutlined$1 = { "icon": { "tag": "svg", "attrs": { "viewBox": "64 64 896 896", "focusable": "false" }, "children": [{ "tag": "defs", "attrs": {}, "children": [{ "tag": "style", "attrs": {} }] }, { "tag": "path", "attrs": { "d": "M342 88H120c-17.7 0-32 14.3-32 32v224c0 8.8 7.2 16 16 16h48c8.8 0 16-7.2 16-16V168h174c8.8 0 16-7.2 16-16v-48c0-8.8-7.2-16-16-16zm578 576h-48c-8.8 0-16 7.2-16 16v176H682c-8.8 0-16 7.2-16 16v48c0 8.8 7.2 16 16 16h222c17.7 0 32-14.3 32-32V680c0-8.8-7.2-16-16-16zM342 856H168V680c0-8.8-7.2-16-16-16h-48c-8.8 0-16 7.2-16 16v224c0 17.7 14.3 32 32 32h222c8.8 0 16-7.2 16-16v-48c0-8.8-7.2-16-16-16zM904 88H682c-8.8 0-16 7.2-16 16v48c0 8.8 7.2 16 16 16h174v176c0 8.8 7.2 16 16 16h48c8.8 0 16-7.2 16-16V120c0-17.7-14.3-32-32-32z" } }] }, "name": "expand", "theme": "outlined" };
      function _objectSpread$4(target) {
        for (var i = 1; i < arguments.length; i++) {
          var source = arguments[i] != null ? Object(arguments[i]) : {};
          var ownKeys = Object.keys(source);
          if (typeof Object.getOwnPropertySymbols === "function") {
            ownKeys = ownKeys.concat(Object.getOwnPropertySymbols(source).filter(function(sym) {
              return Object.getOwnPropertyDescriptor(source, sym).enumerable;
            }));
          }
          ownKeys.forEach(function(key) {
            _defineProperty$4(target, key, source[key]);
          });
        }
        return target;
      }
      function _defineProperty$4(obj, key, value) {
        if (key in obj) {
          Object.defineProperty(obj, key, { value, enumerable: true, configurable: true, writable: true });
        } else {
          obj[key] = value;
        }
        return obj;
      }
      var ExpandOutlined = function ExpandOutlined2(props, context) {
        var p = _objectSpread$4({}, props, context.attrs);
        return createVNode(Icon, _objectSpread$4({}, p, {
          "icon": ExpandOutlined$1
        }), null);
      };
      ExpandOutlined.displayName = "ExpandOutlined";
      ExpandOutlined.inheritAttrs = false;
      var KeyOutlined$1 = { "icon": { "tag": "svg", "attrs": { "viewBox": "64 64 896 896", "focusable": "false" }, "children": [{ "tag": "path", "attrs": { "d": "M608 112c-167.9 0-304 136.1-304 304 0 70.3 23.9 135 63.9 186.5l-41.1 41.1-62.3-62.3a8.15 8.15 0 00-11.4 0l-39.8 39.8a8.15 8.15 0 000 11.4l62.3 62.3-44.9 44.9-62.3-62.3a8.15 8.15 0 00-11.4 0l-39.8 39.8a8.15 8.15 0 000 11.4l62.3 62.3-65.3 65.3a8.03 8.03 0 000 11.3l42.3 42.3c3.1 3.1 8.2 3.1 11.3 0l253.6-253.6A304.06 304.06 0 00608 720c167.9 0 304-136.1 304-304S775.9 112 608 112zm161.2 465.2C726.2 620.3 668.9 644 608 644c-60.9 0-118.2-23.7-161.2-66.8-43.1-43-66.8-100.3-66.8-161.2 0-60.9 23.7-118.2 66.8-161.2 43-43.1 100.3-66.8 161.2-66.8 60.9 0 118.2 23.7 161.2 66.8 43.1 43 66.8 100.3 66.8 161.2 0 60.9-23.7 118.2-66.8 161.2z" } }] }, "name": "key", "theme": "outlined" };
      function _objectSpread$3(target) {
        for (var i = 1; i < arguments.length; i++) {
          var source = arguments[i] != null ? Object(arguments[i]) : {};
          var ownKeys = Object.keys(source);
          if (typeof Object.getOwnPropertySymbols === "function") {
            ownKeys = ownKeys.concat(Object.getOwnPropertySymbols(source).filter(function(sym) {
              return Object.getOwnPropertyDescriptor(source, sym).enumerable;
            }));
          }
          ownKeys.forEach(function(key) {
            _defineProperty$3(target, key, source[key]);
          });
        }
        return target;
      }
      function _defineProperty$3(obj, key, value) {
        if (key in obj) {
          Object.defineProperty(obj, key, { value, enumerable: true, configurable: true, writable: true });
        } else {
          obj[key] = value;
        }
        return obj;
      }
      var KeyOutlined = function KeyOutlined2(props, context) {
        var p = _objectSpread$3({}, props, context.attrs);
        return createVNode(Icon, _objectSpread$3({}, p, {
          "icon": KeyOutlined$1
        }), null);
      };
      KeyOutlined.displayName = "KeyOutlined";
      KeyOutlined.inheritAttrs = false;
      var MinusOutlined$1 = { "icon": { "tag": "svg", "attrs": { "viewBox": "64 64 896 896", "focusable": "false" }, "children": [{ "tag": "path", "attrs": { "d": "M872 474H152c-4.4 0-8 3.6-8 8v60c0 4.4 3.6 8 8 8h720c4.4 0 8-3.6 8-8v-60c0-4.4-3.6-8-8-8z" } }] }, "name": "minus", "theme": "outlined" };
      function _objectSpread$2(target) {
        for (var i = 1; i < arguments.length; i++) {
          var source = arguments[i] != null ? Object(arguments[i]) : {};
          var ownKeys = Object.keys(source);
          if (typeof Object.getOwnPropertySymbols === "function") {
            ownKeys = ownKeys.concat(Object.getOwnPropertySymbols(source).filter(function(sym) {
              return Object.getOwnPropertyDescriptor(source, sym).enumerable;
            }));
          }
          ownKeys.forEach(function(key) {
            _defineProperty$2(target, key, source[key]);
          });
        }
        return target;
      }
      function _defineProperty$2(obj, key, value) {
        if (key in obj) {
          Object.defineProperty(obj, key, { value, enumerable: true, configurable: true, writable: true });
        } else {
          obj[key] = value;
        }
        return obj;
      }
      var MinusOutlined = function MinusOutlined2(props, context) {
        var p = _objectSpread$2({}, props, context.attrs);
        return createVNode(Icon, _objectSpread$2({}, p, {
          "icon": MinusOutlined$1
        }), null);
      };
      MinusOutlined.displayName = "MinusOutlined";
      MinusOutlined.inheritAttrs = false;
      var MinusSquareOutlined$1 = { "icon": { "tag": "svg", "attrs": { "viewBox": "64 64 896 896", "focusable": "false" }, "children": [{ "tag": "path", "attrs": { "d": "M328 544h368c4.4 0 8-3.6 8-8v-48c0-4.4-3.6-8-8-8H328c-4.4 0-8 3.6-8 8v48c0 4.4 3.6 8 8 8z" } }, { "tag": "path", "attrs": { "d": "M880 112H144c-17.7 0-32 14.3-32 32v736c0 17.7 14.3 32 32 32h736c17.7 0 32-14.3 32-32V144c0-17.7-14.3-32-32-32zm-40 728H184V184h656v656z" } }] }, "name": "minus-square", "theme": "outlined" };
      function _objectSpread$1(target) {
        for (var i = 1; i < arguments.length; i++) {
          var source = arguments[i] != null ? Object(arguments[i]) : {};
          var ownKeys = Object.keys(source);
          if (typeof Object.getOwnPropertySymbols === "function") {
            ownKeys = ownKeys.concat(Object.getOwnPropertySymbols(source).filter(function(sym) {
              return Object.getOwnPropertyDescriptor(source, sym).enumerable;
            }));
          }
          ownKeys.forEach(function(key) {
            _defineProperty$1(target, key, source[key]);
          });
        }
        return target;
      }
      function _defineProperty$1(obj, key, value) {
        if (key in obj) {
          Object.defineProperty(obj, key, { value, enumerable: true, configurable: true, writable: true });
        } else {
          obj[key] = value;
        }
        return obj;
      }
      var MinusSquareOutlined = function MinusSquareOutlined2(props, context) {
        var p = _objectSpread$1({}, props, context.attrs);
        return createVNode(Icon, _objectSpread$1({}, p, {
          "icon": MinusSquareOutlined$1
        }), null);
      };
      MinusSquareOutlined.displayName = "MinusSquareOutlined";
      MinusSquareOutlined.inheritAttrs = false;
      var NotificationOutlined$1 = { "icon": { "tag": "svg", "attrs": { "viewBox": "64 64 896 896", "focusable": "false" }, "children": [{ "tag": "path", "attrs": { "d": "M880 112c-3.8 0-7.7.7-11.6 2.3L292 345.9H128c-8.8 0-16 7.4-16 16.6v299c0 9.2 7.2 16.6 16 16.6h101.7c-3.7 11.6-5.7 23.9-5.7 36.4 0 65.9 53.8 119.5 120 119.5 55.4 0 102.1-37.6 115.9-88.4l408.6 164.2c3.9 1.5 7.8 2.3 11.6 2.3 16.9 0 32-14.2 32-33.2V145.2C912 126.2 897 112 880 112zM344 762.3c-26.5 0-48-21.4-48-47.8 0-11.2 3.9-21.9 11-30.4l84.9 34.1c-2 24.6-22.7 44.1-47.9 44.1zm496 58.4L318.8 611.3l-12.9-5.2H184V417.9h121.9l12.9-5.2L840 203.3v617.4z" } }] }, "name": "notification", "theme": "outlined" };
      function _objectSpread(target) {
        for (var i = 1; i < arguments.length; i++) {
          var source = arguments[i] != null ? Object(arguments[i]) : {};
          var ownKeys = Object.keys(source);
          if (typeof Object.getOwnPropertySymbols === "function") {
            ownKeys = ownKeys.concat(Object.getOwnPropertySymbols(source).filter(function(sym) {
              return Object.getOwnPropertyDescriptor(source, sym).enumerable;
            }));
          }
          ownKeys.forEach(function(key) {
            _defineProperty(target, key, source[key]);
          });
        }
        return target;
      }
      function _defineProperty(obj, key, value) {
        if (key in obj) {
          Object.defineProperty(obj, key, { value, enumerable: true, configurable: true, writable: true });
        } else {
          obj[key] = value;
        }
        return obj;
      }
      var NotificationOutlined = function NotificationOutlined2(props, context) {
        var p = _objectSpread({}, props, context.attrs);
        return createVNode(Icon, _objectSpread({}, p, {
          "icon": NotificationOutlined$1
        }), null);
      };
      NotificationOutlined.displayName = "NotificationOutlined";
      NotificationOutlined.inheritAttrs = false;
      function tryOnScopeDispose(fn) {
        if (getCurrentScope()) {
          onScopeDispose(fn);
          return true;
        }
        return false;
      }
      const isClient = typeof window !== "undefined" && typeof document !== "undefined";
      typeof WorkerGlobalScope !== "undefined" && globalThis instanceof WorkerGlobalScope;
      const toString = Object.prototype.toString;
      const isObject = (val) => toString.call(val) === "[object Object]";
      function toArray(value) {
        return Array.isArray(value) ? value : [value];
      }
      function toRefs(objectRef, options = {}) {
        if (!isRef(objectRef))
          return toRefs$1(objectRef);
        const result = Array.isArray(objectRef.value) ? Array.from({ length: objectRef.value.length }) : {};
        for (const key in objectRef.value) {
          result[key] = customRef(() => ({
            get() {
              return objectRef.value[key];
            },
            set(v) {
              var _a;
              const replaceRef = (_a = toValue(options.replaceRef)) != null ? _a : true;
              if (replaceRef) {
                if (Array.isArray(objectRef.value)) {
                  const copy = [...objectRef.value];
                  copy[key] = v;
                  objectRef.value = copy;
                } else {
                  const newObject = { ...objectRef.value, [key]: v };
                  Object.setPrototypeOf(newObject, Object.getPrototypeOf(objectRef.value));
                  objectRef.value = newObject;
                }
              } else {
                objectRef.value[key] = v;
              }
            }
          }));
        }
        return result;
      }
      function watchImmediate(source, cb, options) {
        return watch(
          source,
          cb,
          {
            ...options,
            immediate: true
          }
        );
      }
      const defaultWindow = isClient ? window : void 0;
      function unrefElement(elRef) {
        var _a;
        const plain = toValue(elRef);
        return (_a = plain == null ? void 0 : plain.$el) != null ? _a : plain;
      }
      function useEventListener(...args) {
        const cleanups = [];
        const cleanup = () => {
          cleanups.forEach((fn) => fn());
          cleanups.length = 0;
        };
        const register = (el, event, listener, options) => {
          el.addEventListener(event, listener, options);
          return () => el.removeEventListener(event, listener, options);
        };
        const firstParamTargets = computed(() => {
          const test = toArray(toValue(args[0])).filter((e) => e != null);
          return test.every((e) => typeof e !== "string") ? test : void 0;
        });
        const stopWatch = watchImmediate(
          () => {
            var _a, _b;
            return [
              (_b = (_a = firstParamTargets.value) == null ? void 0 : _a.map((e) => unrefElement(e))) != null ? _b : [defaultWindow].filter((e) => e != null),
              toArray(toValue(firstParamTargets.value ? args[1] : args[0])),
              toArray(unref(firstParamTargets.value ? args[2] : args[1])),
              // @ts-expect-error - TypeScript gets the correct types, but somehow still complains
              toValue(firstParamTargets.value ? args[3] : args[2])
            ];
          },
          ([raw_targets, raw_events, raw_listeners, raw_options]) => {
            cleanup();
            if (!(raw_targets == null ? void 0 : raw_targets.length) || !(raw_events == null ? void 0 : raw_events.length) || !(raw_listeners == null ? void 0 : raw_listeners.length))
              return;
            const optionsClone = isObject(raw_options) ? { ...raw_options } : raw_options;
            cleanups.push(
              ...raw_targets.flatMap(
                (el) => raw_events.flatMap(
                  (event) => raw_listeners.map((listener) => register(el, event, listener, optionsClone))
                )
              )
            );
          },
          { flush: "post" }
        );
        const stop = () => {
          stopWatch();
          cleanup();
        };
        tryOnScopeDispose(cleanup);
        return stop;
      }
      function useDraggable(target, options = {}) {
        var _a;
        const {
          pointerTypes,
          preventDefault: preventDefault2,
          stopPropagation,
          exact,
          onMove,
          onEnd,
          onStart,
          initialValue,
          axis = "both",
          draggingElement = defaultWindow,
          containerElement,
          handle: draggingHandle = target,
          buttons = [0]
        } = options;
        const position = ref(
          (_a = toValue(initialValue)) != null ? _a : { x: 0, y: 0 }
        );
        const pressedDelta = ref();
        const filterEvent = (e) => {
          if (pointerTypes)
            return pointerTypes.includes(e.pointerType);
          return true;
        };
        const handleEvent = (e) => {
          if (toValue(preventDefault2))
            e.preventDefault();
          if (toValue(stopPropagation))
            e.stopPropagation();
        };
        const start = (e) => {
          var _a2;
          if (!toValue(buttons).includes(e.button))
            return;
          if (toValue(options.disabled) || !filterEvent(e))
            return;
          if (toValue(exact) && e.target !== toValue(target))
            return;
          const container = toValue(containerElement);
          const containerRect = (_a2 = container == null ? void 0 : container.getBoundingClientRect) == null ? void 0 : _a2.call(container);
          const targetRect = toValue(target).getBoundingClientRect();
          const pos = {
            x: e.clientX - (container ? targetRect.left - containerRect.left + container.scrollLeft : targetRect.left),
            y: e.clientY - (container ? targetRect.top - containerRect.top + container.scrollTop : targetRect.top)
          };
          if ((onStart == null ? void 0 : onStart(pos, e)) === false)
            return;
          pressedDelta.value = pos;
          handleEvent(e);
        };
        const move = (e) => {
          if (toValue(options.disabled) || !filterEvent(e))
            return;
          if (!pressedDelta.value)
            return;
          const container = toValue(containerElement);
          const targetRect = toValue(target).getBoundingClientRect();
          let { x, y } = position.value;
          if (axis === "x" || axis === "both") {
            x = e.clientX - pressedDelta.value.x;
            if (container)
              x = Math.min(Math.max(0, x), container.scrollWidth - targetRect.width);
          }
          if (axis === "y" || axis === "both") {
            y = e.clientY - pressedDelta.value.y;
            if (container)
              y = Math.min(Math.max(0, y), container.scrollHeight - targetRect.height);
          }
          position.value = {
            x,
            y
          };
          onMove == null ? void 0 : onMove(position.value, e);
          handleEvent(e);
        };
        const end = (e) => {
          if (toValue(options.disabled) || !filterEvent(e))
            return;
          if (!pressedDelta.value)
            return;
          pressedDelta.value = void 0;
          onEnd == null ? void 0 : onEnd(position.value, e);
          handleEvent(e);
        };
        if (isClient) {
          const config = () => {
            var _a2;
            return {
              capture: (_a2 = options.capture) != null ? _a2 : true,
              passive: !toValue(preventDefault2)
            };
          };
          useEventListener(draggingHandle, "pointerdown", start, config);
          useEventListener(draggingElement, "pointermove", move, config);
          useEventListener(draggingElement, "pointerup", end, config);
        }
        return {
          ...toRefs(position),
          position,
          isDragging: computed(() => !!pressedDelta.value),
          style: computed(
            () => `left:${position.value.x}px;top:${position.value.y}px;`
          )
        };
      }
      const _GM_getResourceText = exports("_", typeof GM_getResourceText !== "undefined" ? GM_getResourceText : void 0);
      const _GM_info = typeof GM_info !== "undefined" ? GM_info : void 0;
      const _GM_xmlhttpRequest = typeof GM_xmlhttpRequest !== "undefined" ? GM_xmlhttpRequest : void 0;
      const _unsafeWindow = typeof unsafeWindow !== "undefined" ? unsafeWindow : void 0;
      const SCRIPT_INFO = {
        name: _GM_info.script.name,
        author: _GM_info.script.author,
        version: _GM_info.script.version
      };
      const defaultSettings = {
        version: "",
        videoSettings: {
          playbackRate: 1.5
        },
        submitSettings: {
          autoSubmitChapter: false,
          autoSubmitExam: false,
          correctRateThreshold: 90
        },
        automationSettings: {
          autoNextChapter: true,
          onlyDoQuestions: false,
          skipFinishedTasks: true,
          autoNextExamQuestion: false
        },
        answerSettings: {
          searchInterval: 3,
          useAIWhenNoAnswer: false,
          autoSaveAnswer: false,
          token: "",
          useExternalAPI: false,
          matchThreshold: 90
        },
        uiSettings: {
          activeTab: "1",
          position: {
            x: 0,
            y: 0
          }
        },
        cardInfo: {
          card_key: "",
          score: 0,
          total_score: 0,
          last_use_time: "",
          last_use_ip: "",
          status: 1,
          message: ""
        },
        llmSettings: {
          enabled: false,
          apiBase: "https://api.openai.com/v1",
          apiKey: "",
          model: "gpt-4o"
        },
        vectorDBSettings: {
          searchUrl: "http://localhost:3456/api/search",
          topK: 3
        }
      };
      const deepMerge = (target, source) => {
        const result = { ...target };
        for (const key in source) {
          if (source.hasOwnProperty(key)) {
            if (source[key] && typeof source[key] === "object" && !Array.isArray(source[key])) {
              result[key] = deepMerge(target[key] || {}, source[key]);
            } else {
              result[key] = source[key];
            }
          }
        }
        return result;
      };
      const loadSettings = () => {
        try {
          const currentVersion = SCRIPT_INFO.version;
          if (typeof GM_getValue === "function") {
            const savedSettingsStr = GM_getValue("cxSettings");
            if (savedSettingsStr) {
              const savedSettings = JSON.parse(savedSettingsStr);
              const savedVersion = savedSettings.version;
              const mergedSettings = deepMerge(defaultSettings, savedSettings);
              mergedSettings.version = currentVersion;
              if (savedVersion !== currentVersion) {
                console.log(`检测到版本变化: ${savedVersion || "未知"} -> ${currentVersion}`);
                saveSettings(mergedSettings);
                console.log("设置已更新到当前版本");
              }
              return mergedSettings;
            }
          }
        } catch (error) {
          console.error("读取设置失败:", error);
        }
        const initialSettings = { ...defaultSettings };
        initialSettings.version = SCRIPT_INFO.version;
        return initialSettings;
      };
      const saveSettings = (settings) => {
        try {
          const settingsWithVersion = {
            ...settings,
            version: SCRIPT_INFO.version
          };
          const settingsStr = JSON.stringify(settingsWithVersion);
          if (typeof GM_setValue === "function") {
            GM_setValue("cxSettings", settingsStr);
            return true;
          }
          console.warn("GM_setValue 不可用，无法保存设置");
          return false;
        } catch (error) {
          console.error("保存设置失败:", error);
          return false;
        }
      };
      const useSettingsStore = defineStore("settings", {
        state: () => loadSettings(),
        actions: {
          updateSetting(category, key, value) {
            if (this[category] && key in this[category]) {
              this[category][key] = value;
              this.saveSettings();
            }
          },
          updateNestedSetting(category, parent, key, value) {
            if (this[category] && this[category][parent] && key in this[category][parent]) {
              this[category][parent][key] = value;
              this.saveSettings();
            }
          },
          updateToken(token) {
            this.answerSettings.token = token;
            this.saveSettings();
          },
          updatePosition(x, y) {
            this.uiSettings.position.x = x;
            this.uiSettings.position.y = y;
            this.saveSettings();
          },
          resetSettings() {
            const token = this.answerSettings.token;
            const position = { ...this.uiSettings.position };
            Object.keys(defaultSettings).forEach((category) => {
              this[category] = { ...defaultSettings[category] };
            });
            this.answerSettings.token = token;
            this.uiSettings.position = position;
            this.saveSettings();
          },
          updateCardInfo(cardData) {
            if (cardData) {
              this.cardInfo = {
                card_key: cardData.card_key || "",
                score: cardData.score || 0,
                total_score: cardData.total_score || 0,
                last_use_time: cardData.last_use_time || "",
                last_use_ip: cardData.last_use_ip || "",
                status: cardData.status || 0,
                message: cardData.message || ""
              };
              this.saveSettings();
            }
          },
          decreaseCardScore() {
            if (this.cardInfo.score > 0) {
              this.cardInfo.score -= 1;
              this.saveSettings();
            }
          },
          saveSettings() {
            saveSettings(this.$state);
          }
        }
      });
      function get_t(data) {
        const { html, ...rest } = data;
        const flatten = (value, prefix = "") => {
          const pairs = [];
          Object.keys(value).sort().forEach((key) => {
            const fullKey = prefix ? `${prefix}.${key}` : key;
            const item = value[key];
            if (item === null || item === void 0) {
              return;
            }
            if (Array.isArray(item) && item.length === 0) {
              return;
            }
            if (typeof item === "object" && !Array.isArray(item) && Object.keys(item).length === 0) {
              return;
            }
            if (Array.isArray(item)) {
              if (item.every((entry) => typeof entry !== "object")) {
                pairs.push(`${fullKey}=${item.sort().join(",")}`);
              } else {
                pairs.push(`${fullKey}=${JSON.stringify(item)}`);
              }
              return;
            }
            if (typeof item === "object") {
              pairs.push(...flatten(item, fullKey));
              return;
            }
            pairs.push(`${fullKey}=${item}`);
          });
          return pairs;
        };
        return CryptoJS.MD5(flatten(rest).join("&")).toString();
      }
      async function encrypt(data = "", key = GM_getValue("cxProtocolKey", ""), iv = GM_getValue("cxProtocolIV", "")) {
        try {
          if (!data) {
            return "";
          }
          if (typeof key !== "string" || key.length < 16 || typeof iv !== "string" || iv.length < 16) {
            throw new Error("请先在脚本管理器配置 cxProtocolKey 和 cxProtocolIV");
          }
          key = key.substring(0, 16);
          iv = iv.substring(0, 16);
          if (!window.crypto || !window.crypto.subtle) {
            console.log("Web Crypto API 不可用，使用 crypto-js 降级方案");
            const keyUtf8 = CryptoJS.enc.Utf8.parse(key);
            const ivUtf8 = CryptoJS.enc.Utf8.parse(iv);
            const encrypted = CryptoJS.AES.encrypt(data, keyUtf8, {
              iv: ivUtf8,
              mode: CryptoJS.mode.CBC,
              padding: CryptoJS.pad.Pkcs7
            });
            return encrypted.toString();
          }
          const encoder = new TextEncoder();
          const dataBuffer = encoder.encode(data);
          const keyBuffer = encoder.encode(key);
          const ivBuffer = encoder.encode(iv);
          const cryptoKey = await crypto.subtle.importKey(
            "raw",
            keyBuffer,
            { name: "AES-CBC" },
            false,
            ["encrypt"]
          );
          const encryptedBuffer = await crypto.subtle.encrypt(
            {
              name: "AES-CBC",
              iv: ivBuffer
            },
            cryptoKey,
            dataBuffer
          );
          const encryptedArray = new Uint8Array(encryptedBuffer);
          const chunkSize = 1024;
          let binaryString = "";
          for (let index = 0; index < encryptedArray.length; index += chunkSize) {
            const chunk = encryptedArray.slice(index, Math.min(index + chunkSize, encryptedArray.length));
            binaryString += String.fromCharCode.apply(null, Array.from(chunk));
          }
          try {
            return btoa(binaryString);
          } catch (error) {
            console.error("btoa 失败，尝试备用方法", error);
            return binaryString.split("").map((char) => `0${char.charCodeAt(0).toString(16)}`.slice(-2)).join("");
          }
        } catch (error) {
          console.error("加密异常详情", error);
          return "";
        }
      }
      async function decrypt(data = "", key = GM_getValue("cxProtocolKey", ""), iv = GM_getValue("cxProtocolIV", "")) {
        try {
          if (!data) {
            return "";
          }
          if (typeof key !== "string" || key.length < 16 || typeof iv !== "string" || iv.length < 16) {
            throw new Error("请先在脚本管理器配置 cxProtocolKey 和 cxProtocolIV");
          }
          key = key.substring(0, 16);
          iv = iv.substring(0, 16);
          if (!window.crypto || !window.crypto.subtle) {
            console.log("Web Crypto API 不可用，使用 crypto-js 降级方案");
            const keyUtf8 = CryptoJS.enc.Utf8.parse(key);
            const ivUtf8 = CryptoJS.enc.Utf8.parse(iv);
            const decrypted = CryptoJS.AES.decrypt(data, keyUtf8, {
              iv: ivUtf8,
              mode: CryptoJS.mode.CBC,
              padding: CryptoJS.pad.Pkcs7
            });
            return decrypted.toString(CryptoJS.enc.Utf8);
          }
          const encoder = new TextEncoder();
          const keyBuffer = encoder.encode(key);
          const ivBuffer = encoder.encode(iv);
          let binaryString;
          try {
            binaryString = atob(data);
          } catch (error) {
            console.error("atob 解码失败", error);
            throw new Error("Base64 解码失败，数据格式不正确");
          }
          const dataBuffer = new Uint8Array(binaryString.length);
          for (let index = 0; index < binaryString.length; index += 1) {
            dataBuffer[index] = binaryString.charCodeAt(index);
          }
          if (dataBuffer.length % 16 !== 0) {
            throw new Error("加密数据长度不正确，不是16的倍数");
          }
          const cryptoKey = await crypto.subtle.importKey(
            "raw",
            keyBuffer,
            { name: "AES-CBC" },
            false,
            ["decrypt"]
          );
          const decryptedBuffer = await crypto.subtle.decrypt(
            {
              name: "AES-CBC",
              iv: ivBuffer
            },
            cryptoKey,
            dataBuffer
          );
          return new TextDecoder("utf-8", { fatal: true }).decode(decryptedBuffer);
        } catch (error) {
          console.error("解密异常详情", error);
          return "";
        }
      }
      async function parseResponse(response) {
        let data = JSON.parse(response.responseText);
        if (data.encrypted) {
          const decryptedData = await decrypt(data.data);
          data = JSON.parse(decryptedData);
        }
        return data;
      }
      const NOTICE_CACHE_TTL = 60 * 1e3;
      const SCRIPTCAT_API_URL = "https://scriptcat.org/api/v2/scripts/4183";
      const SCRIPT_UPDATE_URL = "https://scriptcat.org/zh-CN/script-show-page/4183";
      let noticeCache = {
        value: "",
        expiresAt: 0,
        promise: null
      };
      function compareVersion(left, right) {
        const leftParts = String(left || "").split(/[.-]/).map((item) => Number.parseInt(item, 10) || 0);
        const rightParts = String(right || "").split(/[.-]/).map((item) => Number.parseInt(item, 10) || 0);
        const length = Math.max(leftParts.length, rightParts.length);
        for (let index = 0; index < length; index += 1) {
          const diff = (leftParts[index] || 0) - (rightParts[index] || 0);
          if (diff !== 0) {
            return diff;
          }
        }
        return 0;
      }
      function createUpdateNotice(remoteVersion) {
        return `<p style="margin:0 0 6px;color:#d4380d;font-weight:600;">注意，检测到新版本 ${remoteVersion}，<a href="${SCRIPT_UPDATE_URL}" target="_blank" rel="noopener noreferrer" style="color:#1677ff;">点我更新</a></p>`;
      }
      function appendUpdateNotice(notice, updateNotice) {
        return updateNotice ? `${updateNotice}${notice || ""}` : notice;
      }
      function fetchLatestScriptVersion() {
        return new Promise((resolve) => {
          _GM_xmlhttpRequest({
            method: "GET",
            url: SCRIPTCAT_API_URL,
            headers: {
              Accept: "application/json",
              referer: location.href,
              "X-Script-Version": SCRIPT_INFO.version
            },
            timeout: 5e3,
            onload: (response) => {
              var _a, _b;
              try {
                if (response.status < 200 || response.status >= 300) {
                  resolve(null);
                  return;
                }
                const data = JSON.parse(response.responseText);
                resolve(data.code === 0 ? ((_b = (_a = data.data) == null ? void 0 : _a.script) == null ? void 0 : _b.version) || null : null);
              } catch (error) {
                console.error("解析脚本版本响应失败:", error);
                resolve(null);
              }
            },
            onerror: (error) => {
              console.error("Failed to fetch script version:", error);
              resolve(null);
            },
            ontimeout: () => resolve(null)
          });
        });
      }
      async function getUpdateNotice() {
        const remoteVersion = await fetchLatestScriptVersion();
        if (!remoteVersion || !SCRIPT_INFO.version || compareVersion(remoteVersion, SCRIPT_INFO.version) <= 0) {
          return "";
        }
        return createUpdateNotice(remoteVersion);
      }
      function fetchNotice({ force = false } = {}) {
        const now = Date.now();
        if (!force && noticeCache.value && noticeCache.expiresAt > now) {
          return Promise.resolve(noticeCache.value);
        }
        if (!force && noticeCache.promise) {
          return noticeCache.promise;
        }
        noticeCache.promise = new Promise((resolve) => {
          const finish = (value, updateNotice = "") => {
            noticeCache = {
              value: appendUpdateNotice(value, updateNotice),
              expiresAt: Date.now() + NOTICE_CACHE_TTL,
              promise: null
            };
            resolve(noticeCache.value);
          };
          const requestData = { api: true };
          const t = get_t(requestData);
          getUpdateNotice().catch((error) => {
            console.error("检测脚本版本失败:", error);
            return "";
          }).then((updateNotice) => {
            _GM_xmlhttpRequest({
              method: "GET",
              url: "https://www.aiask.site/v1/notice",
              headers: {
                Accept: "*/*",
                referer: location.href,
                "X-Script-Version": SCRIPT_INFO.version,
                aka: t
              },
              timeout: 5e3,
              onload: async (response) => {
                var _a;
                try {
                  if (response.status < 200 || response.status >= 300) {
                    finish("获取公告失败，请稍后重试", updateNotice);
                    return;
                  }
                  const data = await parseResponse(response);
                  finish(data.code === 200 && ((_a = data.data) == null ? void 0 : _a.notice) ? data.data.notice : "暂无公告", updateNotice);
                } catch (error) {
                  console.error("解析公告响应失败:", error);
                  finish("获取公告失败，请稍后重试", updateNotice);
                }
              },
              onerror: (error) => {
                console.error("Failed to fetch notice:", error);
                finish("获取公告失败，请检查网络连接", updateNotice);
              },
              ontimeout: () => finish("获取公告超时", updateNotice)
            });
          });
        });
        return noticeCache.promise;
      }
      const LOG_TYPES = {
        INFO: "info",
        SUCCESS: "success",
        ERROR: "error",
        WARNING: "warning"
      };
      const useLogStore = defineStore("log", {
        state: () => ({
          logs: [],
          maxLogs: 100
        }),
        actions: {
          addLog(message, type = LOG_TYPES.INFO) {
            const log = {
              id: Date.now(),
              message,
              type,
              timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString()
            };
            this.logs.push(log);
            if (this.logs.length > this.maxLogs) {
              this.logs.shift();
            }
            console.log(`${type} ${message}`);
          },
          clearLogs() {
            this.logs = [];
          },
          getLogsByType(type) {
            return this.logs.filter((log) => log.type === type);
          }
        },
        getters: {
          getLogs: (state) => state.logs,
          errorLogs: (state) => state.logs.filter((log) => log.type === LOG_TYPES.ERROR),
          successLogs: (state) => state.logs.filter((log) => log.type === LOG_TYPES.SUCCESS),
          totalLogs: (state) => state.logs.length
        }
      });
      const _export_sfc = (sfc, props) => {
        const target = sfc.__vccOpts || sfc;
        for (const [key, val] of props) {
          target[key] = val;
        }
        return target;
      };
      const _sfc_main$4 = defineComponent({
        setup() {
          const logStore2 = useLogStore();
          const getTypeIcon = (type) => {
            switch (type) {
              case LOG_TYPES.SUCCESS:
                return "✅";
              case LOG_TYPES.ERROR:
                return "❌";
              case LOG_TYPES.WARNING:
                return "⚠️";
              case LOG_TYPES.INFO:
              default:
                return "ℹ️";
            }
          };
          const copyLog = (log) => {
            const ta = document.createElement('textarea');
            ta.value = `[${log.timestamp}] ${log.message}`;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          };
          return {
            logStore: logStore2,
            getTypeIcon,
            copyLog
          };
        }
      });
      const _hoisted_1$4 = {
        class: "log-viewer",
        style: { "max-height": "300px", "overflow": "hidden", "overflow-y": "auto" }
      };
      const _hoisted_2$4 = { class: "log-content" };
      const _hoisted_3$3 = {
        class: "log-time",
        style: { "margin-right": "10px" }
      };
      const _hoisted_4$3 = {
        class: "log-icon",
        style: { "margin-right": "5px" }
      };
      const _hoisted_5$3 = ["innerHTML"];
      function _sfc_render$3(_ctx, _cache, $props, $setup, $data, $options) {
        return openBlock(), createElementBlock("div", _hoisted_1$4, [
          createElementVNode("div", _hoisted_2$4, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(_ctx.logStore.getLogs, (log, index) => {
              return openBlock(), createElementBlock("div", {
                key: index,
                class: normalizeClass(["log-item", log.type]),
                style: { "margin-bottom": "1px" }
              }, [
                createElementVNode("span", _hoisted_3$3, toDisplayString(log.timestamp), 1),
                createElementVNode("span", _hoisted_4$3, toDisplayString(_ctx.getTypeIcon(log.type)), 1),
                createElementVNode("span", {
                  class: "log-message",
                  innerHTML: log.message
                }, null, 8, _hoisted_5$3),
                createElementVNode("span", {
                  class: "log-copy-btn",
                  style: { "cursor": "pointer", "margin-left": "6px", "opacity": "0.4", "font-size": "11px" },
                  onClick: () => _ctx.copyLog(log),
                  title: "点击复制"
                }, "📋")
              ], 2);
            }), 128))
          ])
        ]);
      }
      const LogViewer = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["render", _sfc_render$3], ["__scopeId", "data-v-8c4689f6"]]);
      const useAnswerStore = defineStore("answer", {
        state: () => ({
          answers: [],
          maxAnswers: 100
        }),
        actions: {
          addAnswer(question, answer, type, status = "success", originalAnswer = null) {
            const answerRecord = {
              id: Date.now(),
              question,
              answer,
              type,
              status,
              originalAnswer,
              timestamp: (/* @__PURE__ */ new Date()).toLocaleTimeString()
            };
            this.answers.push(answerRecord);
            if (this.answers.length > this.maxAnswers) {
              this.answers.shift();
            }
          },
          clearAnswers() {
            this.answers = [];
          }
        },
        getters: {
          getAnswers: (state) => state.answers,
          getAnswersByType: (state) => (type) => state.answers.filter((answer) => answer.type === type),
          totalAnswers: (state) => state.answers.length
        }
      });
      const _sfc_main$3 = defineComponent({
        setup() {
          const answerStore2 = useAnswerStore();
          const formatAnswer = (answer) => {
            if (Array.isArray(answer)) {
              return answer.join("、");
            } else if (answer === "true") {
              return "✓ 正确";
            } else if (answer === "false") {
              return "✗ 错误";
            }
            return answer || "无答案";
          };
          const getStatusIcon = (status) => {
            switch (status) {
              case "success":
                return "✅";
              case "partial":
                return "⚠️";
              case "not_found":
                return "❌";
              case "error":
                return "❌";
              default:
                return "✅";
            }
          };
          const copyAnswer = (item) => {
            const cleanText = (t) => String(t || '').replace(/<[^>]*>/g, '');
            const text = `题目：${cleanText(item.question)}\n答案：${cleanText(formatAnswer(item.answer))}`;
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          };
          const copyAllAnswers = () => {
            const cleanText = (t) => String(t || '').replace(/<[^>]*>/g, '');
            const text = answerStore2.getAnswers.map((item, i) =>
              `${i + 1}. 题目：${cleanText(item.question)}\n   答案：${cleanText(formatAnswer(item.answer))}`
            ).join('\n\n');
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          };
          return {
            answerStore: answerStore2,
            formatAnswer,
            getStatusIcon,
            copyAnswer,
            copyAllAnswers
          };
        }
      });
      const _withScopeId$1 = (n) => (pushScopeId("data-v-feadb299"), n = n(), popScopeId(), n);
      const _hoisted_1$3 = {
        class: "answer-viewer",
        style: { "max-height": "400px", "overflow": "hidden", "overflow-y": "auto" }
      };
      const _hoisted_2$3 = {
        key: 0,
        class: "empty-message",
        style: { "text-align": "center", "color": "#999", "padding": "20px" }
      };
      const _hoisted_3$2 = {
        key: 1,
        class: "answer-content"
      };
      const _hoisted_4$2 = {
        class: "answer-question",
        style: { "margin-bottom": "5px", "word-break": "break-all" }
      };
      const _hoisted_5$2 = /* @__PURE__ */ _withScopeId$1(() => /* @__PURE__ */ createElementVNode("span", {
        class: "label",
        style: { "margin-right": "5px" }
      }, "题号：", -1));
      const _hoisted_6$2 = {
        class: "answer-question",
        style: { "margin-bottom": "5px" }
      };
      const _hoisted_7$2 = /* @__PURE__ */ _withScopeId$1(() => /* @__PURE__ */ createElementVNode("span", {
        class: "label",
        style: { "margin-right": "5px" }
      }, "题目：", -1));
      const _hoisted_8$2 = ["innerHTML"];
      const _hoisted_9$2 = {
        class: "answer-value",
        style: { "margin-bottom": "5px", "word-break": "break-all" }
      };
      const _hoisted_10$2 = /* @__PURE__ */ _withScopeId$1(() => /* @__PURE__ */ createElementVNode("span", {
        class: "label",
        style: { "margin-right": "5px" }
      }, "答案：", -1));
      const _hoisted_11$2 = ["innerHTML"];
      const _hoisted_12$2 = /* @__PURE__ */ _withScopeId$1(() => /* @__PURE__ */ createElementVNode("div", {
        class: "divider",
        style: { "height": "1px", "background-color": "#eee", "margin": "10px 0" }
      }, null, -1));
      function _sfc_render$2(_ctx, _cache, $props, $setup, $data, $options) {
        return openBlock(), createElementBlock("div", _hoisted_1$3, [
          _ctx.answerStore.totalAnswers === 0 ? (openBlock(), createElementBlock("div", _hoisted_2$3, " 暂无答题记录 ")) : (openBlock(), createElementBlock("div", _hoisted_3$2, [
            createElementVNode("div", { style: { "margin-bottom": "10px", "text-align": "right" } }, [
              createElementVNode("button", { onClick: _ctx.copyAllAnswers, style: { "padding": "4px 12px", "background": "#1677ff", "color": "#fff", "border": "none", "border-radius": "4px", "cursor": "pointer", "font-size": "12px" } }, "📋 复制全部")
            ]),
            (openBlock(true), createElementBlock(Fragment, null, renderList(_ctx.answerStore.getAnswers, (item, index) => {
              return openBlock(), createElementBlock("div", {
                key: item.id,
                class: "answer-item",
                style: { "margin-bottom": "15px", "background-color": "#f9f9f9", "border-radius": "8px", "padding": "10px", "box-shadow": "0 1px 3px rgba(0,0,0,0.1)" }
              }, [
                createElementVNode("div", _hoisted_4$2, [
                  _hoisted_5$2,
                  createElementVNode("span", null, toDisplayString(index + 1), 1)
                ]),
                createElementVNode("div", _hoisted_6$2, [
                  _hoisted_7$2,
                  createElementVNode("span", {
                    innerHTML: item.question
                  }, null, 8, _hoisted_8$2)
                ]),
                createElementVNode("div", _hoisted_9$2, [
                  _hoisted_10$2,
                  createElementVNode("span", null, [
                    createTextVNode(toDisplayString(_ctx.getStatusIcon(item.status)) + " ", 1),
                    createElementVNode("span", {
                      innerHTML: _ctx.formatAnswer(item.answer)
                    }, null, 8, _hoisted_11$2)
                  ])
                ]),
                createElementVNode("div", { style: { "margin-top": "5px", "text-align": "right" } }, [
                  createElementVNode("button", { onClick: () => _ctx.copyAnswer(item), style: { "padding": "2px 8px", "background": "#f5f5f5", "color": "#666", "border": "1px solid #d9d9d9", "border-radius": "4px", "cursor": "pointer", "font-size": "11px" } }, "📋 复制")
                ]),
                _hoisted_12$2
              ]);
            }), 128))
          ]))
        ]);
      }
      const AnswerViewer = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["render", _sfc_render$2], ["__scopeId", "data-v-feadb299"]]);
      const _sfc_main$2 = defineComponent({
        components: {
          KeyOutlined
        },
        setup() {
          const settingsStore2 = useSettingsStore();
          const state = reactive({
            videoSettings: { ...settingsStore2.videoSettings },
            submitSettings: { ...settingsStore2.submitSettings },
            automationSettings: { ...settingsStore2.automationSettings },
            answerSettings: { ...settingsStore2.answerSettings }
          });
          const updateVideoSetting = (key) => {
            settingsStore2.updateSetting("videoSettings", key, state.videoSettings[key]);
          };
          const updateSubmitSetting = (key) => {
            settingsStore2.updateSetting("submitSettings", key, state.submitSettings[key]);
          };
          const updateAutomationSetting = (key) => {
            settingsStore2.updateSetting("automationSettings", key, state.automationSettings[key]);
          };
          const updateAnswerSetting = (key) => {
            settingsStore2.updateSetting("answerSettings", key, state.answerSettings[key]);
          };
          const resetSettings = () => {
            settingsStore2.resetSettings();
            Object.assign(state.videoSettings, settingsStore2.videoSettings);
            Object.assign(state.submitSettings, settingsStore2.submitSettings);
            Object.assign(state.automationSettings, settingsStore2.automationSettings);
            Object.assign(state.answerSettings, settingsStore2.answerSettings);
          };
          const rootRef = ref(null);
          const getModalContainer = () => {
            var _a;
            return (_a = rootRef.value) == null ? void 0 : _a.getRootNode();
          };
          return {
            ...toRefs$1(state),
            updateVideoSetting,
            updateSubmitSetting,
            updateAutomationSetting,
            updateAnswerSetting,
            resetSettings,
            rootRef,
            getModalContainer
          };
        }
      });
      const _hoisted_1$2 = {
        ref: "rootRef",
        style: { "max-height": "500px", "overflow-y": "auto" }
      };
      const _hoisted_2$2 = { style: { "margin-bottom": "15px", "padding": "10px", "background-color": "#f9f9f9", "border-radius": "6px" } };
      const _hoisted_3$1 = /* @__PURE__ */ createElementVNode("h3", { style: { "font-size": "14px", "font-weight": "bold", "margin-bottom": "8px", "padding-bottom": "5px", "border-bottom": "1px solid #eee" } }, " 视频设置 ", -1);
      const _hoisted_4$1 = { style: { "margin-bottom": "8px", "display": "flex", "align-items": "center" } };
      const _hoisted_5$1 = /* @__PURE__ */ createElementVNode("span", { style: { "margin-right": "8px", "flex-shrink": "0" } }, "应用视频倍速，一切后果自负：", -1);
      const _hoisted_6$1 = { style: { "margin-bottom": "15px", "padding": "10px", "background-color": "#f9f9f9", "border-radius": "6px" } };
      const _hoisted_7$1 = /* @__PURE__ */ createElementVNode("h3", { style: { "font-size": "14px", "font-weight": "bold", "margin-bottom": "8px", "padding-bottom": "5px", "border-bottom": "1px solid #eee" } }, " 答题设置 ", -1);
      const _hoisted_8$1 = { style: { "margin-bottom": "12px" } };
      const _hoisted_9$1 = /* @__PURE__ */ createElementVNode("div", { style: { "margin-bottom": "6px", "font-size": "13px", "color": "#333" } }, [
        /* @__PURE__ */ createElementVNode("span", { style: { "color": "#ff4d4f", "margin-right": "4px" } }, "*"),
        /* @__PURE__ */ createTextVNode(" 授权码： ")
      ], -1);
      const _hoisted_10$1 = { style: { "margin-bottom": "8px", "display": "flex", "align-items": "center" } };
      const _hoisted_11$1 = /* @__PURE__ */ createElementVNode("span", { style: { "margin-right": "8px", "flex-shrink": "0" } }, "搜题间隔(秒)：", -1);
      const _hoisted_12$1 = { style: { "margin-bottom": "8px", "display": "flex", "align-items": "center" } };
      const _hoisted_13$1 = /* @__PURE__ */ createElementVNode("span", { style: { "margin-right": "8px", "flex-shrink": "0" } }, "选择匹配度高于这个阈值的答案( %)：", -1);
      const _hoisted_14 = { style: { "margin-bottom": "8px", "display": "flex", "align-items": "center" } };
      const _hoisted_15 = { style: { "margin-bottom": "8px", "display": "flex", "align-items": "center" } };
      const _hoisted_16 = { style: { "margin-bottom": "15px", "padding": "10px", "background-color": "#f9f9f9", "border-radius": "6px" } };
      const _hoisted_17 = /* @__PURE__ */ createElementVNode("h3", { style: { "font-size": "14px", "font-weight": "bold", "margin-bottom": "8px", "padding-bottom": "5px", "border-bottom": "1px solid #eee" } }, " 任务提交设置 ", -1);
      const _hoisted_18 = { style: { "margin-bottom": "8px", "display": "flex", "align-items": "center" } };
      const _hoisted_19 = { style: { "margin-bottom": "8px", "display": "flex", "align-items": "center" } };
      const _hoisted_20 = { style: { "margin-bottom": "8px", "display": "flex", "align-items": "center" } };
      const _hoisted_21 = { style: { "margin-bottom": "8px", "display": "flex", "align-items": "center" } };
      const _hoisted_22 = /* @__PURE__ */ createElementVNode("span", { style: { "margin-right": "8px", "flex-shrink": "0" } }, "准确率低于这个值时不会自动提交( %)：", -1);
      const _hoisted_23 = { style: { "margin-bottom": "15px", "padding": "10px", "background-color": "#f9f9f9", "border-radius": "6px" } };
      const _hoisted_24 = /* @__PURE__ */ createElementVNode("h3", { style: { "font-size": "14px", "font-weight": "bold", "margin-bottom": "8px", "padding-bottom": "5px", "border-bottom": "1px solid #eee" } }, " 自动化设置 ", -1);
      const _hoisted_25 = { style: { "margin-bottom": "8px", "display": "flex", "align-items": "center" } };
      const _hoisted_26 = { style: { "margin-bottom": "8px", "display": "flex", "align-items": "center" } };
      const _hoisted_27 = { style: { "margin-bottom": "8px", "display": "flex", "align-items": "center" } };
      const _hoisted_28 = { style: { "margin-bottom": "8px", "display": "flex", "align-items": "center" } };
      const _hoisted_29 = { style: { "margin-top": "15px", "display": "flex", "justify-content": "center" } };
      const _hoisted_30 = { style: { "margin-bottom": "8px", "display": "flex", "align-items": "center" } };
      function _sfc_render$1(_ctx, _cache, $props, $setup, $data, $options) {
        const _component_a_select_option = resolveComponent("a-select-option");
        const _component_a_select = resolveComponent("a-select");
        const _component_KeyOutlined = resolveComponent("KeyOutlined");
        const _component_a_input_password = resolveComponent("a-input-password");
        const _component_a_input_number = resolveComponent("a-input-number");
        const _component_a_checkbox = resolveComponent("a-checkbox");
        const _component_a_button = resolveComponent("a-button");
        return openBlock(), createElementBlock("div", _hoisted_1$2, [
          createElementVNode("div", _hoisted_2$2, [
            _hoisted_3$1,
            createElementVNode("div", _hoisted_4$1, [
              _hoisted_5$1,
              createVNode(_component_a_select, {
                value: _ctx.videoSettings.playbackRate,
                "onUpdate:value": _cache[0] || (_cache[0] = ($event) => _ctx.videoSettings.playbackRate = $event),
                getPopupContainer: _ctx.getModalContainer,
                style: { "width": "100px" },
                onChange: _cache[1] || (_cache[1] = ($event) => _ctx.updateVideoSetting("playbackRate"))
              }, {
                default: withCtx(() => [
                  createVNode(_component_a_select_option, { value: 1 }, {
                    default: withCtx(() => [
                      createTextVNode("1倍速")
                    ]),
                    _: 1
                  }),
                  createVNode(_component_a_select_option, { value: 1.5 }, {
                    default: withCtx(() => [
                      createTextVNode("1.5倍速")
                    ]),
                    _: 1
                  }),
                  createVNode(_component_a_select_option, { value: 2 }, {
                    default: withCtx(() => [
                      createTextVNode("2倍速")
                    ]),
                    _: 1
                  })
                ]),
                _: 1
              }, 8, ["value", "getPopupContainer"])
            ])
          ]),
          createElementVNode("div", _hoisted_6$1, [
            _hoisted_7$1,
            createElementVNode("div", _hoisted_8$1, [
              _hoisted_9$1,
              createVNode(_component_a_input_password, {
                value: _ctx.answerSettings.token,
                "onUpdate:value": _cache[2] || (_cache[2] = ($event) => _ctx.answerSettings.token = $event),
                placeholder: "请输入授权码（必填）",
                style: { "width": "100%" },
                onChange: _cache[3] || (_cache[3] = ($event) => _ctx.updateAnswerSetting("token"))
              }, {
                addonBefore: withCtx(() => [
                  createVNode(_component_KeyOutlined)
                ]),
                _: 1
              }, 8, ["value"])
            ]),
            createElementVNode("div", _hoisted_10$1, [
              _hoisted_11$1,
              createVNode(_component_a_input_number, {
                value: _ctx.answerSettings.searchInterval,
                "onUpdate:value": _cache[4] || (_cache[4] = ($event) => _ctx.answerSettings.searchInterval = $event),
                min: 1,
                max: 10,
                style: { "width": "100px" },
                onChange: _cache[5] || (_cache[5] = ($event) => _ctx.updateAnswerSetting("searchInterval"))
              }, null, 8, ["value"])
            ]),
            createElementVNode("div", _hoisted_12$1, [
              _hoisted_13$1,
              createVNode(_component_a_input_number, {
                value: _ctx.answerSettings.matchThreshold,
                "onUpdate:value": _cache[6] || (_cache[6] = ($event) => _ctx.answerSettings.matchThreshold = $event),
                min: 0,
                max: 100,
                style: { "width": "100px" },
                onChange: _cache[7] || (_cache[7] = ($event) => _ctx.updateAnswerSetting("matchThreshold"))
              }, null, 8, ["value"])
            ]),
            createElementVNode("div", _hoisted_14, [
              createVNode(_component_a_checkbox, {
                checked: _ctx.answerSettings.autoSaveAnswer,
                "onUpdate:checked": _cache[8] || (_cache[8] = ($event) => _ctx.answerSettings.autoSaveAnswer = $event),
                onChange: _cache[9] || (_cache[9] = ($event) => _ctx.updateAnswerSetting("autoSaveAnswer"))
              }, {
                default: withCtx(() => [
                  createTextVNode(" 自动保存答案 ")
                ]),
                _: 1
              }, 8, ["checked"])
            ]),
            createElementVNode("div", _hoisted_15, [
              createVNode(_component_a_checkbox, {
                checked: _ctx.answerSettings.useAIWhenNoAnswer,
                "onUpdate:checked": _cache[10] || (_cache[10] = ($event) => _ctx.answerSettings.useAIWhenNoAnswer = $event),
                disabled: "",
                onChange: _cache[11] || (_cache[11] = ($event) => _ctx.updateAnswerSetting("useAIWhenNoAnswer"))
              }, {
                default: withCtx(() => [
                  createTextVNode(" 无答案时使用AI答题（等待开发） ")
                ]),
                _: 1
              }, 8, ["checked"])
            ]),
            createElementVNode("div", _hoisted_30, [
              createVNode(_component_a_checkbox, {
                checked: _ctx.answerSettings.useExternalAPI,
                "onUpdate:checked": _cache[28] || (_cache[28] = ($event) => _ctx.answerSettings.useExternalAPI = $event),
                onChange: _cache[29] || (_cache[29] = ($event) => _ctx.updateAnswerSetting("useExternalAPI"))
              }, {
                default: withCtx(() => [
                  createTextVNode(" 使用外部API搜题（需授权码） ")
                ]),
                _: 1
              }, 8, ["checked"])
            ])
          ]),
          createElementVNode("div", _hoisted_16, [
            _hoisted_17,
            createElementVNode("div", _hoisted_18, [
              createVNode(_component_a_checkbox, {
                checked: _ctx.submitSettings.autoSubmitChapter,
                "onUpdate:checked": _cache[12] || (_cache[12] = ($event) => _ctx.submitSettings.autoSubmitChapter = $event),
                onChange: _cache[13] || (_cache[13] = ($event) => _ctx.updateSubmitSetting("autoSubmitChapter"))
              }, {
                default: withCtx(() => [
                  createTextVNode(" 自动提交章节作业 ")
                ]),
                _: 1
              }, 8, ["checked"])
            ]),
            createElementVNode("div", _hoisted_19, [
              createVNode(_component_a_checkbox, {
                checked: _ctx.submitSettings.autoSubmitHomework,
                "onUpdate:checked": _cache[14] || (_cache[14] = ($event) => _ctx.submitSettings.autoSubmitHomework = $event),
                disabled: "",
                onChange: _cache[15] || (_cache[15] = ($event) => _ctx.updateSubmitSetting("autoSubmitHomework"))
              }, {
                default: withCtx(() => [
                  createTextVNode(" 自动提交课后作业（请自行提交） ")
                ]),
                _: 1
              }, 8, ["checked"])
            ]),
            createElementVNode("div", _hoisted_20, [
              createVNode(_component_a_checkbox, {
                checked: _ctx.submitSettings.autoSubmitExam,
                "onUpdate:checked": _cache[16] || (_cache[16] = ($event) => _ctx.submitSettings.autoSubmitExam = $event),
                disabled: "",
                onChange: _cache[17] || (_cache[17] = ($event) => _ctx.updateSubmitSetting("autoSubmitExam"))
              }, {
                default: withCtx(() => [
                  createTextVNode(" 自动提交考试（请自行提交） ")
                ]),
                _: 1
              }, 8, ["checked"])
            ]),
            createElementVNode("div", _hoisted_21, [
              _hoisted_22,
              createVNode(_component_a_input_number, {
                value: _ctx.submitSettings.correctRateThreshold,
                "onUpdate:value": _cache[18] || (_cache[18] = ($event) => _ctx.submitSettings.correctRateThreshold = $event),
                min: 0,
                max: 100,
                style: { "width": "100px" },
                onChange: _cache[19] || (_cache[19] = ($event) => _ctx.updateSubmitSetting("correctRateThreshold"))
              }, null, 8, ["value"])
            ])
          ]),
          createElementVNode("div", _hoisted_23, [
            _hoisted_24,
            createElementVNode("div", _hoisted_25, [
              createVNode(_component_a_checkbox, {
                checked: _ctx.automationSettings.autoNextChapter,
                "onUpdate:checked": _cache[20] || (_cache[20] = ($event) => _ctx.automationSettings.autoNextChapter = $event),
                onChange: _cache[21] || (_cache[21] = ($event) => _ctx.updateAutomationSetting("autoNextChapter"))
              }, {
                default: withCtx(() => [
                  createTextVNode(" 自动跳转下一章节 ")
                ]),
                _: 1
              }, 8, ["checked"])
            ]),
            createElementVNode("div", _hoisted_26, [
              createVNode(_component_a_checkbox, {
                checked: _ctx.automationSettings.onlyDoQuestions,
                "onUpdate:checked": _cache[22] || (_cache[22] = ($event) => _ctx.automationSettings.onlyDoQuestions = $event),
                onChange: _cache[23] || (_cache[23] = ($event) => _ctx.updateAutomationSetting("onlyDoQuestions"))
              }, {
                default: withCtx(() => [
                  createTextVNode(" 只完成答题类任务 ")
                ]),
                _: 1
              }, 8, ["checked"])
            ]),
            createElementVNode("div", _hoisted_27, [
              createVNode(_component_a_checkbox, {
                checked: _ctx.automationSettings.skipFinishedTasks,
                "onUpdate:checked": _cache[24] || (_cache[24] = ($event) => _ctx.automationSettings.skipFinishedTasks = $event),
                onChange: _cache[25] || (_cache[25] = ($event) => _ctx.updateAutomationSetting("skipFinishedTasks"))
              }, {
                default: withCtx(() => [
                  createTextVNode(" 自动跳过已完成任务点 ")
                ]),
                _: 1
              }, 8, ["checked"])
            ]),
            createElementVNode("div", _hoisted_28, [
              createVNode(_component_a_checkbox, {
                checked: _ctx.automationSettings.autoNextExamQuestion,
                "onUpdate:checked": _cache[26] || (_cache[26] = ($event) => _ctx.automationSettings.autoNextExamQuestion = $event),
                onChange: _cache[27] || (_cache[27] = ($event) => _ctx.updateAutomationSetting("autoNextExamQuestion"))
              }, {
                default: withCtx(() => [
                  createTextVNode(" 考试自动进入下一题 ")
                ]),
                _: 1
              }, 8, ["checked"])
            ])
          ]),
          createElementVNode("div", _hoisted_29, [
            createVNode(_component_a_button, {
              type: "primary",
              onClick: _ctx.resetSettings
            }, {
              default: withCtx(() => [
                createTextVNode("恢复默认设置")
              ]),
              _: 1
            }, 8, ["onClick"])
          ])
        ], 512);
      }
      const SettingsPanel = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["render", _sfc_render$1]]);
      const _sfc_main$5 = defineComponent({
        setup() {
          const settingsStore2 = useSettingsStore();
          const state = reactive({
            llmSettings: { ...settingsStore2.llmSettings },
            vectorDBSettings: { ...settingsStore2.vectorDBSettings }
          });
          const updateLLMSetting = (key) => {
            settingsStore2.updateSetting("llmSettings", key, state.llmSettings[key]);
          };
          const updateVectorDBSetting = (key) => {
            settingsStore2.updateSetting("vectorDBSettings", key, state.vectorDBSettings[key]);
          };
          return {
            ...toRefs$1(state),
            updateLLMSetting,
            updateVectorDBSetting
          };
        }
      });
      const _hoisted_1$5 = { style: { "max-height": "500px", "overflow-y": "auto" } };
      const _hoisted_2$5 = { style: { "margin-bottom": "15px", "padding": "10px", "background-color": "#f9f9f9", "border-radius": "6px" } };
      const _hoisted_3$4 = /* @__PURE__ */ createElementVNode("h3", { style: { "font-size": "14px", "font-weight": "bold", "margin-bottom": "8px", "padding-bottom": "5px", "border-bottom": "1px solid #eee" } }, " 大模型设置 ", -1);
      const _hoisted_4$4 = { style: { "margin-bottom": "8px", "display": "flex", "align-items": "center" } };
      const _hoisted_5$4 = /* @__PURE__ */ createElementVNode("span", { style: { "margin-right": "8px", "flex-shrink": "0" } }, "API地址：", -1);
      const _hoisted_6$3 = /* @__PURE__ */ createElementVNode("span", { style: { "margin-right": "8px", "flex-shrink": "0" } }, "API密钥：", -1);
      const _hoisted_7$5 = /* @__PURE__ */ createElementVNode("span", { style: { "margin-right": "8px", "flex-shrink": "0" } }, "模型名称：", -1);
      const _hoisted_8$5 = /* @__PURE__ */ createElementVNode("h3", { style: { "font-size": "14px", "font-weight": "bold", "margin-bottom": "8px", "padding-bottom": "5px", "border-bottom": "1px solid #eee" } }, " 向量数据库设置 ", -1);
      const _hoisted_9$5 = /* @__PURE__ */ createElementVNode("span", { style: { "margin-right": "8px", "flex-shrink": "0" } }, "搜索地址：", -1);
      const _hoisted_10$5 = /* @__PURE__ */ createElementVNode("span", { style: { "margin-right": "8px", "flex-shrink": "0" } }, "返回结果数：", -1);
      function _sfc_render$5(_ctx, _cache, $props, $setup, $data, $options) {
        const _component_a_input = resolveComponent("a-input");
        const _component_a_input_password = resolveComponent("a-input-password");
        const _component_a_input_number = resolveComponent("a-input-number");
        const _component_a_checkbox = resolveComponent("a-checkbox");
        return openBlock(), createElementBlock("div", _hoisted_1$5, [
          createElementVNode("div", _hoisted_2$5, [
            _hoisted_3$4,
            createElementVNode("div", _hoisted_4$4, [
              createVNode(_component_a_checkbox, {
                checked: _ctx.llmSettings.enabled,
                "onUpdate:checked": _cache[0] || (_cache[0] = ($event) => _ctx.llmSettings.enabled = $event),
                onChange: _cache[1] || (_cache[1] = ($event) => _ctx.updateLLMSetting("enabled"))
              }, {
                default: withCtx(() => [createTextVNode(" 启用大模型分析 ")]),
                _: 1
              }, 8, ["checked"])
            ]),
            createElementVNode("div", _hoisted_4$4, [
              _hoisted_5$4,
              createVNode(_component_a_input, {
                value: _ctx.llmSettings.apiBase,
                "onUpdate:value": _cache[2] || (_cache[2] = ($event) => _ctx.llmSettings.apiBase = $event),
                onChange: _cache[3] || (_cache[3] = ($event) => _ctx.updateLLMSetting("apiBase")),
                placeholder: "https://api.openai.com/v1",
                style: { "flex": "1" }
              }, null, 8, ["value"])
            ]),
            createElementVNode("div", _hoisted_4$4, [
              _hoisted_6$3,
              createVNode(_component_a_input_password, {
                value: _ctx.llmSettings.apiKey,
                "onUpdate:value": _cache[4] || (_cache[4] = ($event) => _ctx.llmSettings.apiKey = $event),
                onChange: _cache[5] || (_cache[5] = ($event) => _ctx.updateLLMSetting("apiKey")),
                placeholder: "sk-xxx",
                style: { "flex": "1" }
              }, null, 8, ["value"])
            ]),
            createElementVNode("div", _hoisted_4$4, [
              _hoisted_7$5,
              createVNode(_component_a_input, {
                value: _ctx.llmSettings.model,
                "onUpdate:value": _cache[6] || (_cache[6] = ($event) => _ctx.llmSettings.model = $event),
                onChange: _cache[7] || (_cache[7] = ($event) => _ctx.updateLLMSetting("model")),
                placeholder: "gpt-4o",
                style: { "flex": "1" }
              }, null, 8, ["value"])
            ])
          ]),
          createElementVNode("div", _hoisted_2$5, [
            _hoisted_8$5,
            createElementVNode("div", _hoisted_4$4, [
              _hoisted_9$5,
              createVNode(_component_a_input, {
                value: _ctx.vectorDBSettings.searchUrl,
                "onUpdate:value": _cache[8] || (_cache[8] = ($event) => _ctx.vectorDBSettings.searchUrl = $event),
                onChange: _cache[9] || (_cache[9] = ($event) => _ctx.updateVectorDBSetting("searchUrl")),
                placeholder: "http://localhost:3456/api/search",
                style: { "flex": "1" }
              }, null, 8, ["value"])
            ]),
            createElementVNode("div", _hoisted_4$4, [
              _hoisted_10$5,
              createVNode(_component_a_input_number, {
                value: _ctx.vectorDBSettings.topK,
                "onUpdate:value": _cache[10] || (_cache[10] = ($event) => _ctx.vectorDBSettings.topK = $event),
                onChange: _cache[11] || (_cache[11] = ($event) => _ctx.updateVectorDBSetting("topK")),
                min: 1,
                max: 10,
                style: { "width": "100px" }
              }, null, 8, ["value"])
            ])
          ])
        ]);
      }
      const LLMSettingsPanel = /* @__PURE__ */ _export_sfc(_sfc_main$5, [["render", _sfc_render$5]]);
      const _sfc_main$1 = defineComponent({
        components: {
          LogViewer,
          AnswerViewer,
          SettingsPanel,
          LLMSettingsPanel,
          MinusOutlined,
          ExpandOutlined,
          KeyOutlined,
          NotificationOutlined,
          MinusSquareOutlined
        },
        setup() {
          const settingsStore2 = useSettingsStore();
          const visible = ref(true);
          const modalTitleRef = ref(null);
          const rootRef = ref(null);
          const activeKey = ref(settingsStore2.uiSettings.activeTab);
          const token = ref(settingsStore2.answerSettings.token || "");
          const isMinimized = ref(false);
          const notice = ref("");
          const cardInfo = ref(settingsStore2.cardInfo);
          const toggleMinimize = () => {
            isMinimized.value = !isMinimized.value;
          };
          const updateToken = () => {
            settingsStore2.updateToken(token.value);
          };
          const goToSettings = () => {
            activeKey.value = "3";
          };
          const fetchCardInfo = async () => {
            try {
              const tokenValue = settingsStore2.answerSettings.token;
              if (!tokenValue) {
                settingsStore2.updateCardInfo({
                  status: 0,
                  message: "未配置授权码"
                });
                cardInfo.value = settingsStore2.cardInfo;
                return;
              }
              const requestData = { api: true };
              const t = get_t(requestData);
              const headers = {
                Accept: "*/*",
                referer: location.href,
                "X-Script-Version": SCRIPT_INFO.version,
                aka: t,
                Authorization: `Bearer ${tokenValue}`
              };
              _GM_xmlhttpRequest({
                method: "GET",
                url: "https://www.aiask.site/v1/cardTimes",
                headers,
                timeout: 5e3,
                onload: async function onload(response) {
                  try {
                    if (response.status >= 200 && response.status < 300) {
                      let data = JSON.parse(response.responseText);
                      if (data.encrypted) {
                        const decryptedData = await decrypt(data.data);
                        data = JSON.parse(decryptedData);
                      }
                      if (data.code === 200 && data.data) {
                        settingsStore2.updateCardInfo({
                          ...data.data,
                          status: 1,
                          message: "授权码有效"
                        });
                      } else {
                        settingsStore2.updateCardInfo({
                          status: 0,
                          message: data.message || "授权码验证失败"
                        });
                      }
                      cardInfo.value = settingsStore2.cardInfo;
                    } else {
                      settingsStore2.updateCardInfo({
                        status: 0,
                        message: "获取授权码信息失败"
                      });
                      cardInfo.value = settingsStore2.cardInfo;
                    }
                  } catch (error) {
                    console.error("解析授权码响应失败:", error);
                    settingsStore2.updateCardInfo({
                      status: 0,
                      message: "解析授权码信息失败"
                    });
                    cardInfo.value = settingsStore2.cardInfo;
                  }
                },
                onerror: function onerror(error) {
                  console.error("Failed to fetch card info:", error);
                  settingsStore2.updateCardInfo({
                    status: 0,
                    message: "网络错误，无法获取授权码信息"
                  });
                  cardInfo.value = settingsStore2.cardInfo;
                },
                ontimeout: function ontimeout() {
                  settingsStore2.updateCardInfo({
                    status: 0,
                    message: "获取授权码信息超时"
                  });
                  cardInfo.value = settingsStore2.cardInfo;
                }
              });
            } catch (error) {
              console.error("Failed to fetch card info:", error);
              settingsStore2.updateCardInfo({
                status: 0,
                message: "获取授权码信息失败"
              });
              cardInfo.value = settingsStore2.cardInfo;
            }
          };
          const fetchNotice$1 = async () => {
            try {
              notice.value = await fetchNotice();
            } catch (error) {
              console.error("Failed to fetch notice:", error);
              notice.value = "获取公告失败，请检查网络或项目地址";
            }
          };
          onMounted(() => {
            document.body.style.overflow = "auto";
            if (settingsStore2.uiSettings.position) {
              transformX.value = settingsStore2.uiSettings.position.x;
              transformY.value = settingsStore2.uiSettings.position.y;
            }
            fetchNotice$1();
            fetchCardInfo();
          });
          watch(activeKey, (newVal) => {
            settingsStore2.updateSetting("uiSettings", "activeTab", newVal);
          });
          watch(
            () => settingsStore2.answerSettings.token,
            (newToken) => {
              if (newToken) {
                fetchCardInfo();
              }
            }
          );
          const handleOk = (event) => {
            console.log(event);
            visible.value = false;
          };
          const transformX = ref(0);
          const transformY = ref(0);
          const preTransformX = ref(0);
          const preTransformY = ref(0);
          const dragRect = {
            left: 0,
            right: 0,
            top: 0,
            bottom: 0
          };
          let dragStartClientX = 0;
          let dragStartClientY = 0;
          let dragStartLeft = 0;
          let dragStartTop = 0;
          let pendingTransformX = 0;
          let pendingTransformY = 0;
          let dragFrameId = 0;
          let previousBodyUserSelect = "";
          const getModalContainer = () => {
            var _a;
            return (_a = rootRef.value) == null ? void 0 : _a.getRootNode();
          };
          const cancelDragFrame = () => {
            if (dragFrameId) {
              window.cancelAnimationFrame(dragFrameId);
              dragFrameId = 0;
            }
          };
          const flushTransform = () => {
            if (!dragFrameId) {
              return;
            }
            cancelDragFrame();
            transformX.value = pendingTransformX;
            transformY.value = pendingTransformY;
          };
          const scheduleTransform = (nextX, nextY) => {
            pendingTransformX = nextX;
            pendingTransformY = nextY;
            if (dragFrameId) {
              return;
            }
            dragFrameId = window.requestAnimationFrame(() => {
              dragFrameId = 0;
              transformX.value = pendingTransformX;
              transformY.value = pendingTransformY;
            });
          };
          const clamp = (value, min, max) => {
            return Math.min(Math.max(value, min), max);
          };
          const restoreBodyUserSelect = () => {
            document.body.style.userSelect = previousBodyUserSelect;
          };
          const handleDragStart = (_, event) => {
            if (!modalTitleRef.value) {
              return false;
            }
            flushTransform();
            const titleRect = modalTitleRef.value.getBoundingClientRect();
            dragStartClientX = event.clientX;
            dragStartClientY = event.clientY;
            dragStartLeft = titleRect.left;
            dragStartTop = titleRect.top;
            dragRect.left = 0;
            dragRect.top = 0;
            dragRect.right = window.innerWidth - titleRect.width;
            dragRect.bottom = window.innerHeight - titleRect.height;
            preTransformX.value = transformX.value;
            preTransformY.value = transformY.value;
            pendingTransformX = transformX.value;
            pendingTransformY = transformY.value;
            previousBodyUserSelect = document.body.style.userSelect;
            document.body.style.userSelect = "none";
            return true;
          };
          const handleDragMove = (_, event) => {
            const minTransformX = preTransformX.value + dragRect.left - dragStartLeft;
            const maxTransformX = preTransformX.value + dragRect.right - dragStartLeft;
            const minTransformY = preTransformY.value + dragRect.top - dragStartTop;
            const maxTransformY = preTransformY.value + dragRect.bottom - dragStartTop;
            const nextTransformX = clamp(
              preTransformX.value + event.clientX - dragStartClientX,
              minTransformX,
              maxTransformX
            );
            const nextTransformY = clamp(
              preTransformY.value + event.clientY - dragStartClientY,
              minTransformY,
              maxTransformY
            );
            scheduleTransform(nextTransformX, nextTransformY);
          };
          const handleDragEnd = () => {
            flushTransform();
            restoreBodyUserSelect();
            settingsStore2.updatePosition(transformX.value, transformY.value);
          };
          useDraggable(modalTitleRef, {
            onStart: handleDragStart,
            onMove: handleDragMove,
            onEnd: handleDragEnd
          });
          onBeforeUnmount(() => {
            cancelDragFrame();
            restoreBodyUserSelect();
          });
          const transformStyle = computed(() => {
            return {
              transform: `translate(${transformX.value}px, ${transformY.value}px)`
            };
          });
          return {
            visible,
            handleOk,
            modalTitleRef,
            transformStyle,
            rootRef,
            getModalContainer,
            activeKey,
            token,
            updateToken,
            toggleMinimize,
            isMinimized,
            notice,
            cardInfo,
            settingsStore: settingsStore2,
            goToSettings
          };
        }
      });
      const _withScopeId = (n) => (pushScopeId("data-v-582c9d4d"), n = n(), popScopeId(), n);
      const _hoisted_1$1 = { ref: "rootRef" };
      const _hoisted_2$1 = {
        ref: "modalTitleRef",
        style: { "display": "flex", "align-items": "center", "width": "100%", "cursor": "move", "padding": "5px 0" }
      };
      const _hoisted_3 = { style: { "margin-left": "10px", "display": "flex", "align-items": "center", "gap": "8px" } };
      const _hoisted_4 = { style: { "font-size": "13px", "color": "white", "font-weight": "500" } };
      const _hoisted_5 = /* @__PURE__ */ _withScopeId(() => /* @__PURE__ */ createElementVNode("span", { style: { "font-size": "13px", "color": "#856404", "font-weight": "500" } }, "❌ 授权码验证失败", -1));
      const _hoisted_6 = /* @__PURE__ */ _withScopeId(() => /* @__PURE__ */ createElementVNode("span", { style: { "font-size": "13px", "color": "#0066cc" } }, "前往配置", -1));
      const _hoisted_7 = [
        _hoisted_5,
        _hoisted_6
      ];
      const _hoisted_8 = /* @__PURE__ */ _withScopeId(() => /* @__PURE__ */ createElementVNode("span", { style: { "font-size": "13px", "color": "#721c24", "font-weight": "500" } }, "❌ 未配置授权码", -1));
      const _hoisted_9 = /* @__PURE__ */ _withScopeId(() => /* @__PURE__ */ createElementVNode("span", { style: { "font-size": "13px", "color": "#0066cc" } }, "前往配置", -1));
      const _hoisted_10 = [
        _hoisted_8,
        _hoisted_9
      ];
      const _hoisted_11 = { style: { "margin-left": "auto", "display": "flex", "align-items": "center" } };
      const _hoisted_12 = ["innerHTML"];
      const _hoisted_13 = /* @__PURE__ */ _withScopeId(() => /* @__PURE__ */ createElementVNode("div", { style: { "margin": "12px 0", "padding": "8px", "background-color": "#f0f9ff", "border-radius": "4px", "font-size": "12px", "text-align": "center", "border": "1px dashed #1890ff" } }, [
        /* @__PURE__ */ createElementVNode("a", {
          href: "https://github.com/你的项目地址",
          target: "_blank",
          style: { "color": "#1890ff", "text-decoration": "none" }
        }, " CX助手 - 让学习更轻松 - 点击访问项目主页 ")
      ], -1));
      function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
        const _component_MinusSquareOutlined = resolveComponent("MinusSquareOutlined");
        const _component_ExpandOutlined = resolveComponent("ExpandOutlined");
        const _component_MinusOutlined = resolveComponent("MinusOutlined");
        const _component_a_button = resolveComponent("a-button");
        const _component_LogViewer = resolveComponent("LogViewer");
        const _component_a_tab_pane = resolveComponent("a-tab-pane");
        const _component_AnswerViewer = resolveComponent("AnswerViewer");
        const _component_SettingsPanel = resolveComponent("SettingsPanel");
        const _component_a_tabs = resolveComponent("a-tabs");
        const _component_a_modal = resolveComponent("a-modal");
        return openBlock(), createElementBlock(Fragment, null, [
          createElementVNode("div", _hoisted_1$1, null, 512),
          createElementVNode("div", null, [
            createVNode(_component_a_modal, {
              visible: _ctx.visible,
              "onUpdate:visible": _cache[10] || (_cache[10] = ($event) => _ctx.visible = $event),
              maskStyle: { display: "none" },
              wrapClassName: "floating-modal",
              getContainer: _ctx.getModalContainer,
              maskClosable: false,
              closable: false,
              footer: null,
              bodyStyle: _ctx.isMinimized ? { display: "none" } : { paddingTop: "10px" },
              onOk: _ctx.handleOk
            }, {
              closeIcon: withCtx(() => [
                createVNode(_component_MinusSquareOutlined)
              ]),
              title: withCtx(() => [
                createElementVNode("div", _hoisted_2$1, [
                  createElementVNode("div", _hoisted_3, [
                    _ctx.cardInfo.status === 1 ? (openBlock(), createElementBlock("div", {
                      key: 0,
                      style: { "display": "flex", "align-items": "center", "padding": "6px 14px", "background": "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", "border-radius": "4px", "cursor": "pointer", "transition": "all 0.2s" },
                      onClick: _cache[0] || (_cache[0] = (...args) => _ctx.goToSettings && _ctx.goToSettings(...args)),
                      onMouseenter: _cache[1] || (_cache[1] = (event) => event.currentTarget.style.opacity = "0.85"),
                      onMouseleave: _cache[2] || (_cache[2] = (event) => event.currentTarget.style.opacity = "1")
                    }, [
                      createElementVNode("span", _hoisted_4, " 🔑 授权码次数剩余，以刷新后为准：" + toDisplayString(_ctx.cardInfo.score) + "/" + toDisplayString(_ctx.cardInfo.total_score), 1)
                    ], 32)) : _ctx.cardInfo.status === 0 && _ctx.settingsStore.answerSettings.token ? (openBlock(), createElementBlock("div", {
                      key: 1,
                      style: { "display": "flex", "align-items": "center", "gap": "8px", "padding": "6px 14px", "background": "#fff3cd", "border-radius": "4px", "cursor": "pointer", "transition": "all 0.2s" },
                      onClick: _cache[3] || (_cache[3] = (...args) => _ctx.goToSettings && _ctx.goToSettings(...args)),
                      onMouseenter: _cache[4] || (_cache[4] = (event) => event.currentTarget.style.opacity = "0.85"),
                      onMouseleave: _cache[5] || (_cache[5] = (event) => event.currentTarget.style.opacity = "1")
                    }, _hoisted_7, 32)) : (openBlock(), createElementBlock("div", {
                      key: 2,
                      style: { "display": "flex", "align-items": "center", "gap": "8px", "padding": "6px 14px", "background": "#f8d7da", "border-radius": "4px", "cursor": "pointer", "transition": "all 0.2s" },
                      onClick: _cache[6] || (_cache[6] = (...args) => _ctx.goToSettings && _ctx.goToSettings(...args)),
                      onMouseenter: _cache[7] || (_cache[7] = (event) => event.currentTarget.style.opacity = "0.85"),
                      onMouseleave: _cache[8] || (_cache[8] = (event) => event.currentTarget.style.opacity = "1")
                    }, _hoisted_10, 32))
                  ]),
                  createElementVNode("div", _hoisted_11, [
                    createVNode(_component_a_button, {
                      type: "text",
                      size: "small",
                      style: { "margin-right": "10px" },
                      onClick: _ctx.toggleMinimize
                    }, {
                      icon: withCtx(() => [
                        _ctx.isMinimized ? (openBlock(), createBlock(_component_ExpandOutlined, { key: 0 })) : (openBlock(), createBlock(_component_MinusOutlined, { key: 1 }))
                      ]),
                      _: 1
                    }, 8, ["onClick"])
                  ])
                ], 512)
              ]),
              modalRender: withCtx(({ originVNode }) => [
                createElementVNode("div", {
                  style: normalizeStyle(_ctx.transformStyle)
                }, [
                  (openBlock(), createBlock(resolveDynamicComponent(originVNode)))
                ], 4)
              ]),
              default: withCtx(() => [
                createElementVNode("div", {
                  class: "notice-wrapper",
                  style: { "font-size": "14px", "line-height": "1.6", "color": "#333", "overflow-y": "auto", "margin-top": "10px", "background-color": "#fff" },
                  innerHTML: _ctx.notice
                }, null, 8, _hoisted_12),
                createVNode(_component_a_tabs, {
                  activeKey: _ctx.activeKey,
                  "onUpdate:activeKey": _cache[9] || (_cache[9] = ($event) => _ctx.activeKey = $event),
                  type: "line",
                  size: "small"
                }, {
                  default: withCtx(() => [
                    createVNode(_component_a_tab_pane, {
                      key: "1",
                      tab: "日志"
                    }, {
                      default: withCtx(() => [
                        createVNode(_component_LogViewer)
                      ]),
                      _: 1
                    }),
                    createVNode(_component_a_tab_pane, {
                      key: "2",
                      tab: "答题记录"
                    }, {
                      default: withCtx(() => [
                        createVNode(_component_AnswerViewer)
                      ]),
                      _: 1
                    }),
                    createVNode(_component_a_tab_pane, {
                      key: "3",
                      tab: "高级设置"
                    }, {
                      default: withCtx(() => [
                        createVNode(_component_SettingsPanel)
                      ]),
                      _: 1
                    }),
                    createVNode(_component_a_tab_pane, {
                      key: "4",
                      tab: "大模型"
                    }, {
                      default: withCtx(() => [
                        createVNode(_component_LLMSettingsPanel)
                      ]),
                      _: 1
                    })
                  ]),
                  _: 1
                }, 8, ["activeKey"]),
                _hoisted_13
              ]),
              _: 1
            }, 8, ["visible", "getContainer", "bodyStyle", "onOk"])
          ])
        ], 64);
      }
      const FloatingWindow = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["render", _sfc_render], ["__scopeId", "data-v-582c9d4d"]]);
      const scriptRel = /* @__PURE__ */ function detectScriptRel() {
        const relList = typeof document !== "undefined" && document.createElement("link").relList;
        return relList && relList.supports && relList.supports("modulepreload") ? "modulepreload" : "preload";
      }();
      const assetsURL = function(dep) {
        return "/" + dep;
      };
      const seen = {};
      const __vitePreload = function preload(baseModule, deps, importerUrl) {
        let promise = Promise.resolve();
        if (deps && deps.length > 0) {
          let allSettled2 = function(promises) {
            return Promise.all(
              promises.map(
                (p) => Promise.resolve(p).then(
                  (value) => ({ status: "fulfilled", value }),
                  (reason) => ({ status: "rejected", reason })
                )
              )
            );
          };
          document.getElementsByTagName("link");
          const cspNonceMeta = document.querySelector(
            "meta[property=csp-nonce]"
          );
          const cspNonce = (cspNonceMeta == null ? void 0 : cspNonceMeta.nonce) || (cspNonceMeta == null ? void 0 : cspNonceMeta.getAttribute("nonce"));
          promise = allSettled2(
            deps.map((dep) => {
              dep = assetsURL(dep);
              if (dep in seen) return;
              seen[dep] = true;
              const isCss = dep.endsWith(".css");
              const cssSelector = isCss ? '[rel="stylesheet"]' : "";
              if (document.querySelector(`link[href="${dep}"]${cssSelector}`)) {
                return;
              }
              const link = document.createElement("link");
              link.rel = isCss ? "stylesheet" : scriptRel;
              if (!isCss) {
                link.as = "script";
              }
              link.crossOrigin = "";
              link.href = dep;
              if (cspNonce) {
                link.setAttribute("nonce", cspNonce);
              }
              document.head.appendChild(link);
              if (isCss) {
                return new Promise((res, rej) => {
                  link.addEventListener("load", res);
                  link.addEventListener(
                    "error",
                    () => rej(new Error(`Unable to preload CSS for ${dep}`))
                  );
                });
              }
            })
          );
        }
        function handlePreloadError(err) {
          const e = new Event("vite:preloadError", {
            cancelable: true
          });
          e.payload = err;
          window.dispatchEvent(e);
          if (!e.defaultPrevented) {
            throw err;
          }
        }
        return promise.then((res) => {
          for (const item of res || []) {
            if (item.status !== "rejected") continue;
            handlePreloadError(item.reason);
          }
          return baseModule().catch(handlePreloadError);
        });
      };
      const QUESTION_TYPES = {
        SINGLE: "单选题",
        MULTI: "多选题",
        JUDGE: "判断题",
        FILL: "填空题",
        ESSAY: "简答题"
      };
      const JUDGE_TRUE_WORDS = [
        "对",
        "正确",
        "√",
        "true",
        "True",
        "T",
        "yes",
        "1"
      ];
      const JUDGE_FALSE_WORDS = [
        "错",
        "错误",
        "×",
        "false",
        "False",
        "F",
        "no",
        "0"
      ];
      function removeHtml(html) {
        if (html == null) {
          return "";
        }
        return html.replace(/<((?!img|sub|sup|br)[^>]+)>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").replace(/<br\s*\/?>/g, "\n").replace(/<img.*?src="(.*?)".*?>/g, '<img src="$1"/>').trim();
      }
      function cleanQuestionText(text) {
        return String(text || "").replace(/^【.*?】\s*/, "").replace(/\s*（\d+\.\d+分）$/, "");
      }
      function sleep(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
      }
      function handleError(message) {
        return {
          code: -1,
          message
        };
      }
      async function analyzeWithLLM(question, options) {
        const settingsStore2 = useSettingsStore();
        const llm = settingsStore2.llmSettings;
        if (!llm.enabled || !llm.apiKey || !llm.apiBase) return null;
        const logStore2 = useLogStore();
        logStore2.addLog("🤖 正在调用大模型分析...", LOG_TYPES.INFO);
        const labels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const optionsText = options.map((opt, i) => `${labels[i]}. ${opt.text}`).join('\n');
        const prompt = `请根据题目选择正确答案，只返回正确选项的字母（如"A"或"AB"），不要返回解释或其他内容。\n\n题目：${question.title}\n\n选项：\n${optionsText}`;
        return new Promise((resolve) => {
          _GM_xmlhttpRequest({
            method: "POST",
            url: `${llm.apiBase.replace(/\/+$/, '')}/chat/completions`,
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${llm.apiKey}`
            },
            data: JSON.stringify({
              model: llm.model,
              messages: [
                { role: "system", content: "你是一个答题助手，只返回正确答案的字母，不返回任何解释。" },
                { role: "user", content: prompt }
              ],
              temperature: 0,
              max_tokens: 200
            }),
            timeout: 10e3,
            onload: (response) => {
              try {
                if (response.status >= 200 && response.status < 300) {
                  const data = JSON.parse(response.responseText);
                  const msg = data.choices?.[0]?.message || {};
                  const content = (msg.content?.trim() || msg.reasoning_content?.trim() || '');
                  // 多层策略提取选项字母
                  let extracted = '';
                  const cleaned = content.replace(/[\s\n\r]+/g, '');
                  // 1) 纯字母: "A" / "AB" / "a" / "ab"
                  if (/^[A-Ja-j]+$/.test(cleaned)) {
                    extracted = cleaned.toUpperCase();
                  }
                  // 2) 中文模式: "正确答案是A" / "选B和D" / "A、B" / "A，B"
                  if (!extracted) {
                    const chineseMatch = cleaned.match(/[A-Ja-j]/g);
                    if (chineseMatch) {
                      const seen = new Set();
                      extracted = chineseMatch.map(l => l.toUpperCase()).filter(l => {
                        if (seen.has(l)) return false;
                        seen.add(l);
                        return true;
                      }).join('');
                    }
                  }
                  // 3) 兜底: 匹配 "选项X" / "X选项" / "X." / "(X)" 等
                  if (!extracted) {
                    const looseMatch = content.match(/(?:选|选择|选项)?\s*([A-Ja-j])\s*(?:[.、，,。]|$|选项)/g);
                    if (looseMatch) {
                      const seen = new Set();
                      extracted = looseMatch.map(m => m.replace(/[^A-Ja-j]/g, '').toUpperCase()).filter(l => {
                        if (seen.has(l)) return false;
                        seen.add(l);
                        return true;
                      }).join('');
                    }
                  }
                  if (extracted) {
                    const letters = extracted.split('');
                    const resolved = letters.map(l => {
                      const idx = labels.indexOf(l);
                      return idx >= 0 && idx < options.length ? options[idx].text : l;
                    });
                    logStore2.addLog(`🤖 大模型返回: ${content.substring(0, 80)} → ${extracted} → ${resolved.join('；')}`, LOG_TYPES.SUCCESS);
                    resolve({ code: 200, data: { answer: resolved.length === 1 ? resolved[0] : resolved } });
                    return;
                  }
                  logStore2.addLog(`🤖 大模型返回无法解析: content="${content}", 原始响应: ${response.responseText.substring(0, 300)}`, LOG_TYPES.WARNING);
                  resolve(null);
                  return;
                }
                logStore2.addLog(`🤖 大模型请求失败: HTTP ${response.status}, 响应: ${response.responseText.substring(0, 200)}`, LOG_TYPES.WARNING);
                resolve(null);
              } catch (e) {
                logStore2.addLog(`🤖 大模型解析异常: ${e.message}, 原始响应: ${response.responseText.substring(0, 200)}`, LOG_TYPES.WARNING);
                resolve(null);
              }
            },
            onerror: (err) => {
              logStore2.addLog(`🤖 大模型请求网络错误: ${JSON.stringify(err || {}).substring(0, 200)}`, LOG_TYPES.WARNING);
              resolve(null);
            },
            ontimeout: () => {
              logStore2.addLog(`🤖 大模型请求超时(10s), URL: ${llm.apiBase}`, LOG_TYPES.WARNING);
              resolve(null);
            }
          });
        });
      }
      async function searchLocalBank(questionTitle) {
        const settingsStore2 = useSettingsStore();
        const searchUrl = settingsStore2.vectorDBSettings.searchUrl || 'http://localhost:3456/api/search';
        const topK = settingsStore2.vectorDBSettings.topK || 1;
        return new Promise((resolve) => {
          const encodedQ = encodeURIComponent(questionTitle.replace(/\s+/g, ' ').trim());
          _GM_xmlhttpRequest({
            method: "GET",
            url: `${searchUrl}?q=${encodedQ}&topK=${topK}`,
            timeout: 3e3,
            onload: (response) => {
              try {
                if (response.status >= 200 && response.status < 300) {
                  const data = JSON.parse(response.responseText);
                  if (data.questions && data.questions.length > 0) {
                    resolve(data.questions[0]);
                    return;
                  }
                }
                resolve(null);
              } catch (e) {
                resolve(null);
              }
            },
            onerror: () => resolve(null),
            ontimeout: () => resolve(null)
          });
        });
      }
      function formatLocalAnswer(localQuestion, pageOptions) {
        const rawAnswer = (localQuestion.answer || '').trim();
        const localOptions = localQuestion.options || [];
        if (!rawAnswer) return null;
        const isMulti = rawAnswer.includes(',') || rawAnswer.includes('，');
        const answerParts = isMulti
          ? rawAnswer.split(/[,，]/).map(s => s.trim()).filter(Boolean)
          : [rawAnswer];
        const resolvedAnswers = answerParts.map(part => {
          const localOpt = localOptions.find(o => o.label === part || o.value === part);
          if (localOpt && localOpt.text) return localOpt.text;
          return part;
        });
        return resolvedAnswers.length === 1 ? resolvedAnswers[0] : resolvedAnswers;
      }
      async function getAnswer(question, options) {
        try {
          const settingsStore2 = useSettingsStore();
          const searchInterval = settingsStore2.answerSettings.searchInterval;
          if (searchInterval > 0) {
            await sleep(searchInterval * 1e3);
          }
          const localResult = await searchLocalBank(question.title);
          if (localResult) {
            const answer = formatLocalAnswer(localResult, options);
            if (answer) {
              return { code: 200, data: { answer: Array.isArray(answer) ? answer : [answer] } };
            }
          }
          const llmResult = await analyzeWithLLM(question, options);
          if (llmResult) {
            return llmResult;
          }
          if (!settingsStore2.answerSettings.useExternalAPI) {
            return handleError("外部API已关闭");
          }
          const optionsText = options.map((option) => option.text);
          let type = 1;
          if (question.type.includes(QUESTION_TYPES.JUDGE)) {
            type = 2;
          } else if (question.type.includes(QUESTION_TYPES.FILL)) {
            type = 3;
          } else if (question.type.includes(QUESTION_TYPES.ESSAY)) {
            type = 4;
          }
          const requestData = {
            type,
            question: question.title,
            options: optionsText,
            api: true
          };
          const t = get_t(requestData);
          const encryptedData = await encrypt(JSON.stringify(requestData), t);
          const headers = {
            Accept: "*/*",
            "Content-Type": "application/json",
            Connection: "keep-alive",
            aka: t,
            referer: location.href,
            "X-Script-Version": SCRIPT_INFO.version
          };
          const token = settingsStore2.answerSettings.token;
          if (token && token.trim() !== "") {
            headers.Authorization = `Bearer ${token}`;
          }
          return new Promise((resolve) => {
            _GM_xmlhttpRequest({
              method: "POST",
              url: "https://www.aiask.site/v1/question/precise",
              headers,
              data: JSON.stringify({ data: encryptedData }),
              timeout: 5e3,
              onload: async (response) => {
                try {
                  if (response.status >= 200 && response.status < 300) {
                    let data = JSON.parse(response.responseText);
                    if (data.encrypted) {
                      const decryptedData = await decrypt(data.data);
                      data = JSON.parse(decryptedData);
                    }
                    if (data.code === 200) {
                      settingsStore2.decreaseCardScore();
                      resolve(data);
                      return;
                    }
                    resolve(handleError(`请求失败: ${data.message}`));
                    return;
                  }
                  resolve(handleError(`请求失败: ${response.status}`));
                } catch (error) {
                  resolve(handleError(`解析响应失败: ${error.message}`));
                }
              },
              onerror: () => resolve(handleError("请求出错")),
              ontimeout: () => resolve(handleError("请求超时"))
            });
          });
        } catch (error) {
          console.error("获取答案失败：", error);
          return handleError(`请求异常: ${error.message}`);
        }
      }
      function calculateSimilarity(str1, str2) {
        if (!str1 || !str2) {
          return 0;
        }
        if (str1 === str2) {
          return 100;
        }
        const left = str1.replace(/\s+/g, "").toLowerCase();
        const right = str2.replace(/\s+/g, "").toLowerCase();
        if (left === right) {
          return 100;
        }
        if (left.length === 0 || right.length === 0) {
          return 0;
        }
        const shorter = left.length < right.length ? left : right;
        const longerChars = (left.length < right.length ? right : left).split("");
        let matchCount = 0;
        for (const char of shorter.split("")) {
          const index = longerChars.indexOf(char);
          if (index !== -1) {
            matchCount += 1;
            longerChars.splice(index, 1);
          }
        }
        return Math.round(matchCount / Math.max(left.length, right.length) * 100);
      }
      function findMatchingOption(answerText, options, threshold) {
        if (!answerText || !options || options.length === 0) {
          return null;
        }
        let bestMatch = null;
        let highestSimilarity = 0;
        for (const option of options) {
          const similarity = calculateSimilarity(answerText, option.text);
          if (similarity > highestSimilarity) {
            highestSimilarity = similarity;
            bestMatch = option;
          }
        }
        if (highestSimilarity >= threshold) {
          return {
            option: bestMatch,
            similarity: highestSimilarity
          };
        }
        return null;
      }
      async function checkAnswer(question, options) {
        try {
          if (window._taskCancelled) {
            throw new Error("Task cancelled");
          }
          const logStore2 = useLogStore();
          const settingsStore2 = useSettingsStore();
          const formattedTitle = cleanQuestionText(question.title);
          const apiResponse = await getAnswer(question, options);
          if (window._taskCancelled) {
            throw new Error("Task cancelled");
          }
          if (apiResponse.code === -1) {
            logStore2.addLog(apiResponse.message, LOG_TYPES.ERROR);
            return {
              isCorrect: false,
              answer: null,
              message: apiResponse.message,
              status: "error",
              title: formattedTitle
            };
          }
          if (apiResponse.code === 200 && apiResponse.data && apiResponse.data.answer) {
            if (Array.isArray(apiResponse.data.answer) && apiResponse.data.answer.length > 0) {
              logStore2.addLog("找到答案", LOG_TYPES.SUCCESS);
            }
            const matchThreshold = settingsStore2.answerSettings.matchThreshold || 90;
            if (question.type.includes(QUESTION_TYPES.MULTI)) {
              const matchResults = apiResponse.data.answer.map((answerText) => {
                const exactMatch = options.find((option) => option.text === answerText);
                if (exactMatch) {
                  return { value: exactMatch.value, similarity: 100, text: answerText };
                }
                const fuzzyMatch = findMatchingOption(answerText, options, matchThreshold);
                if (fuzzyMatch) {
                  return {
                    value: fuzzyMatch.option.value,
                    similarity: fuzzyMatch.similarity,
                    text: answerText
                  };
                }
                return { value: null, similarity: 0, text: answerText };
              });
              const answerValues = matchResults.filter((item) => item.value).map((item) => item.value);
              const hasUnmatched = answerValues.length < apiResponse.data.answer.length;
              const originalAnswers = apiResponse.data.answer.join("、");
              const matchInfo = matchResults.map((item) => item.value ? `${item.text}(${item.similarity}%)` : `${item.text}(未匹配)`).join("、");
              if (answerValues.length === 0) {
                logStore2.addLog(`匹配失败: ${matchInfo}`, LOG_TYPES.WARNING);
                return {
                  isCorrect: false,
                  answer: null,
                  message: `找到答案但无法匹配选项：${originalAnswers}`,
                  originalAnswer: originalAnswers,
                  status: "partial",
                  title: formattedTitle
                };
              }
              if (hasUnmatched) {
                logStore2.addLog(`部分匹配: ${matchInfo}`, LOG_TYPES.WARNING);
                return {
                  isCorrect: true,
                  answer: answerValues,
                  message: `原始答案：${originalAnswers}`,
                  originalAnswer: originalAnswers,
                  status: "partial",
                  title: formattedTitle
                };
              }
              logStore2.addLog(`匹配成功: ${matchInfo}`, LOG_TYPES.SUCCESS);
              return {
                isCorrect: true,
                answer: answerValues,
                status: "success",
                title: formattedTitle
              };
            }
            if (question.type.includes(QUESTION_TYPES.SINGLE)) {
              const answerText = Array.isArray(apiResponse.data.answer) ? apiResponse.data.answer[0] : apiResponse.data.answer;
              let option = options.find((item) => item.text === answerText);
              let similarity = 100;
              if (!option) {
                const fuzzyMatch = findMatchingOption(answerText, options, matchThreshold);
                if (fuzzyMatch) {
                  option = fuzzyMatch.option;
                  similarity = fuzzyMatch.similarity;
                }
              }
              if (!(option == null ? void 0 : option.value)) {
                logStore2.addLog(`匹配失败: ${answerText}`, LOG_TYPES.WARNING);
                return {
                  isCorrect: false,
                  answer: null,
                  message: `找到答案但无法匹配选项：${answerText}`,
                  originalAnswer: answerText,
                  status: "partial",
                  title: formattedTitle
                };
              }
              logStore2.addLog(`匹配成功: ${answerText}(${similarity}%)`, LOG_TYPES.SUCCESS);
              return {
                isCorrect: true,
                answer: option.value,
                status: "success",
                title: formattedTitle
              };
            }
            if (question.type.includes(QUESTION_TYPES.JUDGE)) {
              const answerText = String(
                Array.isArray(apiResponse.data.answer) ? apiResponse.data.answer[0] : apiResponse.data.answer
              ).trim();
              let answerValue = null;
              for (const word of JUDGE_FALSE_WORDS.slice().sort((left, right) => right.length - left.length)) {
                if (answerText.includes(word)) {
                  answerValue = "false";
                  break;
                }
              }
              if (answerValue === null) {
                for (const word of JUDGE_TRUE_WORDS.slice().sort((left, right) => right.length - left.length)) {
                  if (answerText.includes(word)) {
                    answerValue = "true";
                    break;
                  }
                }
              }
              if (answerValue === null) {
                return {
                  isCorrect: false,
                  answer: null,
                  message: `找到答案但无法解析：${answerText}`,
                  originalAnswer: answerText,
                  status: "partial",
                  title: formattedTitle
                };
              }
              return {
                isCorrect: true,
                answer: answerValue,
                status: "success",
                title: formattedTitle
              };
            }
            if (question.type.includes(QUESTION_TYPES.FILL)) {
              return {
                isCorrect: true,
                answer: apiResponse.data.answer,
                status: "success",
                title: formattedTitle
              };
            }
            if (question.type.includes(QUESTION_TYPES.ESSAY)) {
              const answerText = Array.isArray(apiResponse.data.answer) ? apiResponse.data.answer[0] : apiResponse.data.answer;
              return {
                isCorrect: true,
                answer: answerText,
                status: "success",
                title: formattedTitle
              };
            }
          }
          return {
            isCorrect: false,
            answer: null,
            message: apiResponse.message || "未找到答案",
            status: "not_found",
            title: formattedTitle
          };
        } catch (error) {
          if (error.message === "Task cancelled" || window._taskCancelled) {
            throw new Error("Task cancelled");
          }
          console.error("答案判断失败:", error);
          return {
            isCorrect: false,
            answer: null,
            message: error.message || "答案判断失败",
            status: "error",
            title: question.title
          };
        }
      }
      function normalizeAnswers(answer) {
        const answers = Array.isArray(answer) ? answer : [answer];
        return answers.filter((item) => item !== void 0 && item !== null && String(item).trim() !== "").map(String);
      }
      function getAnswerValueAt(answer, index = 0) {
        const value = Array.isArray(answer) ? answer[index] : answer;
        return value === void 0 || value === null ? "" : String(value);
      }
      function hasAnswerValue(answer) {
        return String(answer ?? "").trim() !== "";
      }
      function getOptionValue(option, valueSelector = "[data]") {
        var _a;
        return ((_a = option == null ? void 0 : option.querySelector(valueSelector)) == null ? void 0 : _a.getAttribute("data")) || "";
      }
      function isOptionSelected(option) {
        var _a;
        return Boolean(((_a = option == null ? void 0 : option.matches) == null ? void 0 : _a.call(option, ".check_answer, .check_answer_dx")) || (option == null ? void 0 : option.querySelector(".check_answer, .check_answer_dx")));
      }
      async function clearSelectedOptions(options, keepValues = [], valueSelector = "[data]") {
        const keepSet = new Set(keepValues.map(String));
        for (const option of options) {
          const value = getOptionValue(option, valueSelector);
          if (isOptionSelected(option) && !keepSet.has(value)) {
            option.click();
            await sleep(100);
          }
        }
      }
      function areOptionsSelected(options, answers, valueSelector = "[data]") {
        const normalizedAnswers = normalizeAnswers(answers);
        if (!normalizedAnswers.length) {
          return false;
        }
        const selectedValues = options.filter(isOptionSelected).map((option) => getOptionValue(option, valueSelector));
        return normalizedAnswers.every((answer) => selectedValues.includes(answer)) && selectedValues.every((selected) => normalizedAnswers.includes(selected));
      }
      function getUE(contentWindow) {
        return (contentWindow == null ? void 0 : contentWindow.UE) || window.UE || (_unsafeWindow == null ? void 0 : _unsafeWindow.UE) || null;
      }
      function dispatchTextEvents(element) {
        element.dispatchEvent(new Event("input", { bubbles: true }));
        element.dispatchEvent(new Event("change", { bubbles: true }));
      }
      function setTextControlValue(element, answer) {
        if (!element || !("value" in element)) {
          return false;
        }
        element.value = "";
        dispatchTextEvents(element);
        element.value = String(answer);
        dispatchTextEvents(element);
        return true;
      }
      async function waitEditorReady(editor) {
        if (!editor || editor.isReady || editor.ready === true) {
          return;
        }
        if (typeof editor.ready === "function") {
          await Promise.race([
            new Promise((resolve) => {
              editor.ready(resolve);
            }),
            sleep(800)
          ]);
          return;
        }
        if (typeof editor.addListener !== "function") {
          return;
        }
        await Promise.race([
          new Promise((resolve) => {
            editor.addListener("ready", resolve);
          }),
          sleep(800)
        ]);
      }
      async function setRichTextAnswer({ element, editorId, answer, contentWindow }) {
        const value = String(answer ?? "");
        const targetEditorId = editorId || (element == null ? void 0 : element.id) || "";
        const UE = getUE(contentWindow);
        if (targetEditorId && (UE == null ? void 0 : UE.getEditor)) {
          try {
            const editor = UE.getEditor(targetEditorId);
            if (editor == null ? void 0 : editor.setContent) {
              await waitEditorReady(editor);
              editor.setContent("");
              editor.setContent(value);
              if (typeof editor.sync === "function") {
                editor.sync();
              }
              if (element && "value" in element) {
                element.value = value;
                dispatchTextEvents(element);
              }
              return true;
            }
          } catch (error) {
            console.warn("写入富文本编辑器失败，改用普通输入框:", error);
          }
        }
        return setTextControlValue(element, value);
      }
      function findAnswerInputs(questionElement) {
        return Array.from(
          new Set(
            Array.from(questionElement.querySelectorAll('textarea, input[type="text"], [id^="answerEditor"]')).filter(Boolean)
          )
        );
      }
      async function fillRichTextAnswers(questionElement, answers, contentWindow) {
        const inputs = findAnswerInputs(questionElement);
        if (!inputs.length) {
          return false;
        }
        let wrote = false;
        for (let index = 0; index < inputs.length; index += 1) {
          const answer = getAnswerValueAt(answers, index);
          if (!hasAnswerValue(answer)) {
            continue;
          }
          wrote = await setRichTextAnswer({ element: inputs[index], answer, contentWindow }) || wrote;
          await sleep(100);
        }
        return wrote;
      }
      function getQuestionOptions(questionElement, questionId, optionSelector) {
        return Array.from(questionElement.querySelectorAll(`li[qid="${questionId}"]`)).filter(
          (option) => option.querySelector(optionSelector)
        );
      }
      async function clickOptionIfNeeded(option) {
        if (!option) {
          return false;
        }
        if (!isOptionSelected(option)) {
          option.click();
          await sleep(200);
        }
        return true;
      }
      async function submitAnswer(questionElement, questionId, answers) {
        try {
          if (window._taskCancelled) {
            return false;
          }
          const questionType = questionElement.querySelector(".newZy_TItle").textContent;
          const hasAnswered = checkIfAlreadyAnswered(questionElement, questionId, questionType, answers);
          if (hasAnswered) {
            console.log("此题已正确作答，跳过提交");
            return true;
          }
          if (Array.isArray(answers)) {
            const normalizedAnswers = normalizeAnswers(answers);
            if (!normalizedAnswers.length) {
              return false;
            }
            const options = getQuestionOptions(questionElement, questionId, ".num_option_dx");
            await clearSelectedOptions(options, normalizedAnswers, ".num_option_dx");
            for (const answer of normalizedAnswers) {
              if (window._taskCancelled) {
                return false;
              }
              const optionLi = options.find((option) => getOptionValue(option, ".num_option_dx") === answer);
              if (!await clickOptionIfNeeded(optionLi)) {
                return false;
              }
            }
            return areOptionsSelected(options, normalizedAnswers, ".num_option_dx");
          }
          if (questionType.includes("单选题")) {
            const answer = getAnswerValueAt(answers);
            if (!hasAnswerValue(answer)) {
              return false;
            }
            const optionElement = questionElement.querySelector(`li[qid="${questionId}"][qtype="0"] .num_option[data="${answer}"]`) || questionElement.querySelector(`li[qid="${questionId}"] .num_option[data="${answer}"]`);
            return clickOptionIfNeeded(optionElement == null ? void 0 : optionElement.closest("li"));
          }
          if (questionType.includes("判断题")) {
            const dataValue = answers === "true" ? "true" : "false";
            const optionElement = questionElement.querySelector(`li[qid="${questionId}"][qtype="3"] .num_option[data="${dataValue}"]`) || questionElement.querySelector(`li[qid="${questionId}"] .num_option[data="${dataValue}"]`);
            return clickOptionIfNeeded(optionElement == null ? void 0 : optionElement.closest("li"));
          }
          return true;
        } catch (error) {
          console.error("提交答案失败:", error);
          return false;
        }
      }
      function checkIfAlreadyAnswered(questionElement, questionId, questionType, answers) {
        var _a, _b, _c, _d;
        try {
          if (questionType.includes("多选题") && Array.isArray(answers)) {
            const normalizedAnswers = normalizeAnswers(answers);
            if (!normalizedAnswers.length) {
              return false;
            }
            return areOptionsSelected(getQuestionOptions(questionElement, questionId, ".num_option_dx"), normalizedAnswers, ".num_option_dx");
          }
          if (questionType.includes("单选题")) {
            const selectedOption = questionElement.querySelector(`li[qid="${questionId}"][qtype="0"] .check_answer`);
            if (selectedOption) {
              const selectedValue = (_b = (_a = selectedOption.closest("li")) == null ? void 0 : _a.querySelector(".num_option")) == null ? void 0 : _b.getAttribute("data");
              return selectedValue === answers;
            }
          }
          if (questionType.includes("判断题")) {
            const dataValue = answers === "true" ? "true" : "false";
            const selectedOption = questionElement.querySelector(`li[qid="${questionId}"][qtype="3"] .check_answer`);
            if (selectedOption) {
              const selectedValue = (_d = (_c = selectedOption.closest("li")) == null ? void 0 : _c.querySelector(".num_option")) == null ? void 0 : _d.getAttribute("data");
              return selectedValue === dataValue;
            }
          }
          return false;
        } catch (error) {
          console.error("检查已答题状态失败:", error);
          return false;
        }
      }
      async function submitEssayAnswer(questionElement, questionId, answer, contentWindow) {
        try {
          if (window._taskCancelled) {
            return false;
          }
          const formattedAnswer = getAnswerValueAt(answer);
          if (!hasAnswerValue(formattedAnswer) || window._taskCancelled) {
            return false;
          }
          const textarea = questionElement.querySelector("textarea");
          const editorId = (textarea == null ? void 0 : textarea.id) || `answer${questionId}`;
          const wrote = await setRichTextAnswer({ element: textarea, editorId, answer: formattedAnswer, contentWindow });
          await sleep(200);
          return wrote;
        } catch (error) {
          console.error("提交简答题答案失败:", error);
          return false;
        }
      }
      async function submitFillBlankAnswer(questionElement, questionId, answers, contentWindow) {
        try {
          if (window._taskCancelled) {
            return false;
          }
          return fillRichTextAnswers(questionElement, answers, contentWindow);
        } catch (error) {
          console.error("提交填空答案失败:", error);
          return false;
        }
      }
      let logStore$2;
      let answerStore$2;
      let settingsStore$2;
      function initStores$2() {
        if (!logStore$2) {
          logStore$2 = useLogStore();
        }
        if (!answerStore$2) {
          answerStore$2 = useAnswerStore();
        }
        if (!settingsStore$2) {
          settingsStore$2 = useSettingsStore();
        }
      }
      async function waitForPageLoad() {
        return new Promise((resolve) => {
          if (document.readyState === "complete") {
            resolve();
            return;
          }
          const checkState = async () => {
            if (document.readyState === "complete") {
              resolve();
              return;
            }
            await sleep(500);
            checkState();
          };
          checkState();
        });
      }
      async function waitForElement(doc, selector, maxAttempts = 20) {
        return new Promise((resolve) => {
          let attempts = 0;
          const checkElement = async () => {
            const element = doc.querySelector(selector);
            if (element) {
              resolve(element);
              return;
            }
            if (attempts < maxAttempts) {
              attempts += 1;
              await sleep(500);
              checkElement();
              return;
            }
            resolve(null);
          };
          checkElement();
        });
      }
      async function waitForIframeLoad(iframe) {
        return new Promise((resolve) => {
          if (!iframe.src || iframe.src === "about:blank" || iframe.src.includes("javascript:")) {
            resolve(null);
            return;
          }
          const checkIframe = async () => {
            var _a;
            try {
              const doc = iframe.contentDocument || ((_a = iframe.contentWindow) == null ? void 0 : _a.document);
              if (doc) {
                if (doc.readyState === "complete") {
                  resolve(doc);
                  return;
                }
                await sleep(500);
                checkIframe();
                return;
              }
              await sleep(500);
              checkIframe();
            } catch {
              resolve(null);
            }
          };
          checkIframe();
        });
      }
      async function handleMedia(mediaElement, mediaType) {
        initStores$2();
        return new Promise(async (resolve) => {
          try {
            logStore$2.addLog("正在处理一个视频/音频任务，请耐心等待", LOG_TYPES.INFO);
            const { playbackRate } = settingsStore$2.videoSettings;
            mediaElement.playbackRate = playbackRate;
            const unwatch = watch(
              () => settingsStore$2.videoSettings.playbackRate,
              (newRate) => {
                if (mediaElement && !mediaElement.ended) {
                  mediaElement.playbackRate = newRate;
                  logStore$2.addLog(`已将播放速率更改为 ${newRate} 倍速`, LOG_TYPES.INFO);
                }
              }
            );
            mediaElement.muted = true;
            await mediaElement.pause();
            try {
              await mediaElement.play();
            } catch (error) {
              console.error("媒体播放初始化失败:", error);
              logStore$2.addLog("视频被禁止倍速播放，如能继续播放请忽略", LOG_TYPES.ERROR);
              setTimeout(async () => {
                try {
                  await mediaElement.play();
                } catch (retryError) {
                  console.error("重试播放失败:", retryError);
                }
              }, 1e3);
            }
            let lastPlayTime = Date.now();
            let isPlaying = true;
            const monitorPlayback = setInterval(() => {
              if (window._taskCancelled) {
                clearInterval(monitorPlayback);
                mediaElement.removeEventListener("pause", mediaElement._handlePause);
                mediaElement.removeEventListener("ended", mediaElement._handleEnded);
                unwatch();
                resolve();
                return;
              }
              if (!mediaElement.ended && !mediaElement.paused) {
                lastPlayTime = Date.now();
                isPlaying = true;
                return;
              }
              if (!mediaElement.ended && mediaElement.paused && isPlaying) {
                const currentTime = Date.now();
                if (currentTime - lastPlayTime > 1e3) {
                  logStore$2.addLog("已被暂停，尝试继续播放", LOG_TYPES.WARNING);
                  mediaElement.play().catch((error) => {
                    console.error("自动继续播放失败:", error);
                  });
                }
                isPlaying = false;
              }
            }, 1e3);
            const handlePause = async () => {
              if (window._taskCancelled) {
                return;
              }
              try {
                await mediaElement.play();
              } catch (error) {
                console.error(`${mediaType}重新播放失败:`, error);
                setTimeout(async () => {
                  if (window._taskCancelled) {
                    return;
                  }
                  try {
                    await mediaElement.play();
                  } catch (retryError) {
                    console.error("重试播放失败:", retryError);
                  }
                }, 1e3);
              }
            };
            const handleEnded = () => {
              clearInterval(monitorPlayback);
              mediaElement.removeEventListener("pause", mediaElement._handlePause);
              mediaElement.removeEventListener("ended", mediaElement._handleEnded);
              unwatch();
              logStore$2.addLog("处理完成", LOG_TYPES.SUCCESS);
              resolve();
            };
            mediaElement._handlePause = handlePause;
            mediaElement._handleEnded = handleEnded;
            mediaElement._monitorInterval = monitorPlayback;
            mediaElement._unwatchFn = unwatch;
            mediaElement.addEventListener("pause", handlePause);
            mediaElement.addEventListener("ended", handleEnded);
          } catch (error) {
            console.error(`播放${mediaType}时出错:`, error);
            resolve();
          }
        });
      }
      async function handleDocument(panviewElement) {
        initStores$2();
        return new Promise(async (resolve) => {
          var _a;
          try {
            logStore$2.addLog("正在处理一个文档任务，滚动到底部", LOG_TYPES.INFO);
            if (window._taskCancelled) {
              resolve();
              return;
            }
            let scrollElements = [panviewElement];
            if (panviewElement.tagName === "IFRAME") {
              try {
                const iframeDoc = panviewElement.contentDocument || ((_a = panviewElement.contentWindow) == null ? void 0 : _a.document);
                if (iframeDoc) {
                  const possibleScrollers = [
                    iframeDoc.documentElement,
                    iframeDoc.body,
                    iframeDoc.querySelector(".doc-container"),
                    iframeDoc.querySelector(".document"),
                    iframeDoc.querySelector('[class*="scroll"]'),
                    iframeDoc.querySelector('[class*="content"]')
                  ].filter(Boolean);
                  scrollElements = possibleScrollers.length > 0 ? possibleScrollers : [iframeDoc.body];
                }
              } catch {
                console.warn("无法访问iframe内容，使用iframe本身");
              }
            }
            let scrolled = false;
            for (const scrollElement of scrollElements) {
              if (!scrollElement) {
                continue;
              }
              const scrollHeight = scrollElement.scrollHeight;
              const clientHeight = scrollElement.clientHeight;
              const scrollDistance = scrollHeight - clientHeight;
              if (scrollDistance > 0) {
                const scrollStep = Math.ceil(scrollDistance / 20);
                let currentScroll = scrollElement.scrollTop;
                while (currentScroll < scrollHeight) {
                  if (window._taskCancelled) {
                    resolve();
                    return;
                  }
                  currentScroll = Math.min(currentScroll + scrollStep, scrollHeight);
                  scrollElement.scrollTop = currentScroll;
                  await sleep(100);
                }
                scrolled = true;
                continue;
              }
              scrollElement.scrollTop = scrollHeight;
            }
            if (scrolled) {
              logStore$2.addLog("文档阅读成功", LOG_TYPES.SUCCESS);
            }
            if (window._taskCancelled) {
              resolve();
              return;
            }
            logStore$2.addLog("文档处理完成", LOG_TYPES.SUCCESS);
            resolve();
          } catch (error) {
            console.error("处理文档时出错:", error);
            logStore$2.addLog(`文档处理出错: ${error.message}`, LOG_TYPES.ERROR);
            resolve();
          }
        });
      }
      function parseQuestion$2(questionElement) {
        var _a;
        const type = ((_a = questionElement.querySelector(".newZy_TItle")) == null ? void 0 : _a.textContent) || "";
        const titleDiv = questionElement.querySelector(".Zy_TItle .fontLabel");
        const titleHtml = (titleDiv == null ? void 0 : titleDiv.innerHTML) || "";
        return {
          type: type.replace(/[【】]/g, ""),
          title: cleanQuestionText(removeHtml(titleHtml))
        };
      }
      function parseOptions$2(questionElement) {
        var _a;
        const questionType = ((_a = questionElement.querySelector(".newZy_TItle")) == null ? void 0 : _a.textContent) || "";
        const options = Array.from(questionElement.querySelectorAll(".Zy_ulTop li"));
        return options.map((option) => {
          const label = option.querySelector(".after");
          let valueElement = null;
          if (questionType.includes("多选题")) {
            valueElement = option.querySelector(".num_option_dx");
          } else if (questionType.includes("单选题") || questionType.includes("判断题")) {
            valueElement = option.querySelector(".num_option");
          }
          return {
            text: label ? cleanQuestionText(removeHtml(label.innerHTML)).trim() : "",
            value: valueElement ? valueElement.getAttribute("data") : ""
          };
        });
      }
      function getQuestionId(questionElement) {
        var _a;
        return ((_a = questionElement.closest(".singleQuesId")) == null ? void 0 : _a.getAttribute("data")) || "";
      }
      async function handleSingleChoice$2(question, questionId, answer) {
        initStores$2();
        try {
          if (await submitAnswer(question, questionId, answer)) {
            logStore$2.addLog("单选题已完成", LOG_TYPES.SUCCESS);
          }
        } catch {
          logStore$2.addLog("单选题答题失败", LOG_TYPES.ERROR);
        }
      }
      async function handleMultipleChoice$2(question, questionId, answers) {
        initStores$2();
        try {
          if (await submitAnswer(question, questionId, answers)) {
            logStore$2.addLog("多选题已完成", LOG_TYPES.SUCCESS);
          }
        } catch {
          logStore$2.addLog("多选题答题失败", LOG_TYPES.ERROR);
        }
      }
      async function handleJudgment$2(question, questionId, answer) {
        initStores$2();
        try {
          if (await submitAnswer(question, questionId, answer)) {
            logStore$2.addLog("判断题已完成", LOG_TYPES.SUCCESS);
          }
        } catch {
          logStore$2.addLog("判断题答题失败", LOG_TYPES.ERROR);
        }
      }
      async function handleFillBlank$2(question, questionId, answer, contentWindow) {
        initStores$2();
        try {
          if (await submitFillBlankAnswer(question, questionId, answer, contentWindow)) {
            logStore$2.addLog("填空题已完成", LOG_TYPES.SUCCESS);
          }
        } catch {
          logStore$2.addLog("填空题答题失败", LOG_TYPES.ERROR);
        }
      }
      async function handleEssay$2(question, questionId, answer, contentWindow) {
        initStores$2();
        try {
          if (await submitEssayAnswer(question, questionId, answer, contentWindow)) {
            logStore$2.addLog("简答题已完成", LOG_TYPES.SUCCESS);
          }
        } catch {
          logStore$2.addLog("简答题答题失败", LOG_TYPES.ERROR);
        }
      }
      function getSearchDocuments(doc, contentWindow) {
        var _a, _b;
        const documents = [];
        const addDocument = (documentLike) => {
          if (documentLike && !documents.includes(documentLike)) {
            documents.push(documentLike);
          }
        };
        addDocument(doc);
        try {
          addDocument(contentWindow == null ? void 0 : contentWindow.document);
        } catch {
        }
        try {
          addDocument((_a = contentWindow == null ? void 0 : contentWindow.parent) == null ? void 0 : _a.document);
        } catch {
        }
        try {
          addDocument((_b = contentWindow == null ? void 0 : contentWindow.top) == null ? void 0 : _b.document);
        } catch {
        }
        addDocument(document);
        return documents;
      }
      function isVisibleElement(element) {
        var _a, _b;
        if (!element) {
          return false;
        }
        const rect = element.getBoundingClientRect();
        const style = (_b = (_a = element.ownerDocument) == null ? void 0 : _a.defaultView) == null ? void 0 : _b.getComputedStyle(element);
        return rect.width > 0 && rect.height > 0 && (style == null ? void 0 : style.display) !== "none" && (style == null ? void 0 : style.visibility) !== "hidden" && element.getAttribute("aria-hidden") !== "true" && !element.disabled;
      }
      function findFirstElement(documents, selectors, predicate = () => true) {
        for (const currentDoc of documents) {
          for (const selector of selectors) {
            try {
              const elements = Array.from(currentDoc.querySelectorAll(selector));
              const element = elements.find(predicate);
              if (element) {
                return element;
              }
            } catch {
            }
          }
        }
        return null;
      }
      async function waitForFirstElement(getDocuments, selectors, timeout = 5e3, interval = 150, predicate = () => true) {
        const deadline = Date.now() + timeout;
        while (Date.now() <= deadline) {
          const element = findFirstElement(getDocuments(), selectors, predicate);
          if (element) {
            return element;
          }
          await sleep(interval);
        }
        return null;
      }
      async function submitChapterWork(doc, contentWindow) {
        var _a;
        let triggered = false;
        if (typeof (contentWindow == null ? void 0 : contentWindow.btnBlueSubmit) === "function") {
          try {
            contentWindow.btnBlueSubmit.call(contentWindow);
            triggered = true;
          } catch (error) {
            console.warn("调用章节提交函数失败，尝试点击提交按钮:", error);
          }
        } else if (typeof window.btnBlueSubmit === "function") {
          try {
            window.btnBlueSubmit();
            triggered = true;
          } catch (error) {
            console.warn("调用全局章节提交函数失败，尝试点击提交按钮:", error);
          }
        }
        if (!triggered) {
          const submitTrigger = findFirstElement(getSearchDocuments(doc, contentWindow), [
            "#btnBlueSubmit",
            "[onclick*='btnBlueSubmit']",
            "[onclick*='btnBlue_submit']"
          ]);
          if (!submitTrigger) {
            return { submitted: false, confirmed: false };
          }
          submitTrigger.click();
          triggered = true;
        }
        await sleep(1800);
        const confirmButton = await waitForFirstElement(
          () => getSearchDocuments(doc, contentWindow),
          [
            ".popBottom #popok",
            ".popBottom a#popok",
            "a#popok[aria-label='确定']"
          ],
          8e3,
          200,
          isVisibleElement
        );
        if (confirmButton) {
          (_a = confirmButton.focus) == null ? void 0 : _a.call(confirmButton);
          confirmButton.click();
          return { submitted: true, confirmed: true };
        }
        return { submitted: true, confirmed: false };
      }
      async function handleWork$1(doc) {
        var _a;
        initStores$2();
        // 授权码检查已关闭
        if (window._taskCancelled) {
          return;
        }
        const questions = doc.querySelectorAll(".TiMu");
        if (!questions.length) {
          return;
        }
        const contentWindow = doc.defaultView || doc.parentWindow;
        if (!contentWindow) {
          logStore$2.addLog("无法获取iframe的contentWindow", LOG_TYPES.ERROR);
          return;
        }
        logStore$2.addLog(`正在完成一个作业，共${questions.length}道题目`, LOG_TYPES.INFO);
        let correctCount = 0;
        for (const [index, question] of questions.entries()) {
          if (window._taskCancelled) {
            logStore$2.addLog("答题任务被终止", LOG_TYPES.WARNING);
            break;
          }
          try {
            const { type, title } = parseQuestion$2(question);
            const questionId = getQuestionId(question);
            const options = parseOptions$2(question);
            logStore$2.addLog(`正在完成第${index + 1}题，题型：${type}`, LOG_TYPES.INFO);
            const { isCorrect, answer, title: fullTitle, message, status, originalAnswer } = await checkAnswer(
              { type, title },
              options
            );
            if (window._taskCancelled) {
              logStore$2.addLog("答题任务被终止", LOG_TYPES.WARNING);
              break;
            }
            const displayAnswer = isCorrect ? answer : originalAnswer || message;
            answerStore$2.addAnswer(fullTitle, displayAnswer, type, status, originalAnswer);
            if (!isCorrect) {
              if (status === "not_found") {
                logStore$2.addLog("未找到答案，跳过此题", LOG_TYPES.WARNING);
              }
              continue;
            }
            correctCount += 1;
            logStore$2.addLog(`已找到答案`, LOG_TYPES.SUCCESS);
            if (type.includes(QUESTION_TYPES.SINGLE)) {
              await handleSingleChoice$2(question, questionId, answer);
            } else if (type.includes(QUESTION_TYPES.MULTI)) {
              await handleMultipleChoice$2(question, questionId, answer);
            } else if (type.includes(QUESTION_TYPES.JUDGE)) {
              await handleJudgment$2(question, questionId, answer);
            } else if (type.includes(QUESTION_TYPES.FILL)) {
              await handleFillBlank$2(question, questionId, answer, contentWindow);
            } else if (type.includes(QUESTION_TYPES.ESSAY)) {
              await handleEssay$2(question, questionId, answer, contentWindow);
            }
          } catch (error) {
            if (window._taskCancelled || error.message === "Task cancelled") {
              logStore$2.addLog("答题任务被终止", LOG_TYPES.WARNING);
              break;
            }
            logStore$2.addLog(`处理题目出错: ${error.message}`, LOG_TYPES.ERROR);
          }
        }
        if (window._taskCancelled) {
          return;
        }
        const correctRate = correctCount / questions.length * 100;
        logStore$2.addLog(`搜索完成，正确率: ${correctRate.toFixed(2)}%，请在"答题记录"中查看和复制答案`, LOG_TYPES.SUCCESS);
      }
      async function checkForMedia(iframe) {
        initStores$2();
        return new Promise(async (resolve) => {
          var _a;
          try {
            if (window._taskCancelled) {
              resolve();
              return;
            }
            const signal = (_a = window._cancelController) == null ? void 0 : _a.signal;
            signal == null ? void 0 : signal.addEventListener("abort", () => resolve(), { once: true });
            const doc = await waitForIframeLoad(iframe);
            if (!doc || window._taskCancelled) {
              resolve();
              return;
            }
            if (iframe.src.includes("api/work")) {
              try {
                const { decrypt: decrypt2 } = await __vitePreload(async () => {
                  const { decrypt: decrypt3 } = await module.import('./fontDecrypt-Ar-UgSdX-CcicQ6N8.js');
                  return { decrypt: decrypt3 };
                }, true ? void 0 : void 0);
                if (window._taskCancelled) {
                  resolve();
                  return;
                }
                decrypt2(doc);
                logStore$2.addLog("字体解密完成", LOG_TYPES.SUCCESS);
              } catch (error) {
                logStore$2.addLog(`字体解密失败: ${error.message}`, LOG_TYPES.ERROR);
              }
              if (window._taskCancelled) {
                resolve();
                return;
              }
              try {
                await handleWork$1(doc);
              } catch (error) {
                if (error.message === "Task cancelled" || window._taskCancelled) {
                  logStore$2.addLog("答题任务已取消", LOG_TYPES.WARNING);
                } else {
                  logStore$2.addLog(`处理作业时出错: ${error.message}`, LOG_TYPES.ERROR);
                }
              }
              resolve();
              return;
            }
            if (settingsStore$2.automationSettings.onlyDoQuestions && !iframe.src.includes("api/work") && !iframe.src.includes("exam")) {
              resolve();
              return;
            }
            const hasVideo = iframe.src.includes("video");
            const hasAudio = iframe.src.includes("audio");
            if ((hasVideo || hasAudio) && !window._taskCancelled) {
              const mediaType = hasVideo ? "video" : "audio";
              const mediaElement = await waitForElement(doc, mediaType);
              if (window._taskCancelled) {
                resolve();
                return;
              }
              if (mediaElement) {
                await handleMedia(mediaElement, mediaType);
              }
            }
            const docKeywords = ["ppt", "doc", "pptx", "docx", "pdf", "txt", "ppt文档"];
            const hasDocument = docKeywords.some((keyword) => iframe.src.includes(keyword));
            if (hasDocument && !window._taskCancelled) {
              const panviewElement = await waitForElement(doc, "#panView");
              if (window._taskCancelled) {
                resolve();
                return;
              }
              if (panviewElement) {
                await handleDocument(panviewElement);
              }
            }
            resolve();
          } catch (error) {
            console.error("处理iframe时出错:", error);
            resolve();
          }
        });
      }
      async function getAllIframes(doc, processedFrames = /* @__PURE__ */ new Set()) {
        var _a;
        initStores$2();
        if (window._taskCancelled || !doc) {
          return [];
        }
        await waitForPageLoad();
        const iframes = Array.from(doc.getElementsByTagName("iframe"));
        const allIframes = [];
        for (const iframe of iframes) {
          if (window._taskCancelled) {
            break;
          }
          if (processedFrames.has(iframe)) {
            continue;
          }
          processedFrames.add(iframe);
          const parentClass = ((_a = iframe.parentElement) == null ? void 0 : _a.className) || "";
          if (parentClass.includes("ans-job-finished") && settingsStore$2.automationSettings.skipFinishedTasks) {
            continue;
          }
          allIframes.push(iframe);
          try {
            const iframeDoc = await waitForIframeLoad(iframe);
            if (iframeDoc) {
              await waitForPageLoad();
              const innerIframes = await getAllIframes(iframeDoc, processedFrames);
              allIframes.push(...innerIframes);
            }
          } catch (error) {
            console.error("获取子iframe失败:", error);
          }
        }
        return allIframes;
      }
      function addIframeLoadListener(iframe) {
        iframe.removeEventListener("load", handleIframeLoad);
        iframe.addEventListener("load", handleIframeLoad);
      }
      function cancelCurrentTask() {
        initStores$2();
        window._taskCancelled = true;
        window._isProcessing = false;
        if (window._cancelController) {
          try {
            window._cancelController.abort("Task cancelled");
            window._cancelController = new AbortController();
          } catch {
          }
        }
        try {
          const mediaElements = document.querySelectorAll("video, audio");
          mediaElements.forEach((media) => {
            try {
              if (!media.paused) {
                media.pause();
              }
              if (media._handlePause) {
                media.removeEventListener("pause", media._handlePause);
                delete media._handlePause;
              }
              if (media._handleEnded) {
                media.removeEventListener("ended", media._handleEnded);
                delete media._handleEnded;
              }
              if (media._monitorInterval) {
                clearInterval(media._monitorInterval);
                delete media._monitorInterval;
              }
              if (media._unwatchFn) {
                media._unwatchFn();
                delete media._unwatchFn;
              }
            } catch {
            }
          });
        } catch {
        }
        if (answerStore$2) {
          answerStore$2.clearAnswers();
          logStore$2.addLog("已清空答题记录", LOG_TYPES.INFO);
        }
        if (window.gc) {
          try {
            window.gc();
          } catch {
          }
        }
        logStore$2.addLog("已终止之前的任务", LOG_TYPES.WARNING);
      }
      function checkCancelled() {
        if (window._taskCancelled) {
          logStore$2.addLog("检测到任务已被取消，终止处理", LOG_TYPES.WARNING);
          throw new Error("Task cancelled");
        }
      }
      async function checkAndNavigateToNextChapter() {
        var _a;
        initStores$2();
        try {
          if (window._taskCancelled) {
            logStore$2.addLog("任务已被取消，不执行章节跳转", LOG_TYPES.WARNING);
            return;
          }
          if (!settingsStore$2.automationSettings.autoNextChapter) {
            return;
          }
          const nextButton = document.querySelector(".nextChapter") || document.querySelector(".next_chapternew") || document.querySelector('[title="下一章"]');
          if (!nextButton) {
            logStore$2.addLog("当前已是最后一章，所有任务已完成", LOG_TYPES.SUCCESS);
            return;
          }
          logStore$2.addLog("所有任务完成，准备进入下一章节", LOG_TYPES.INFO);
          try {
            const signal = (_a = window._cancelController) == null ? void 0 : _a.signal;
            await Promise.race([
              sleep(5e3),
              new Promise((_, reject) => {
                signal == null ? void 0 : signal.addEventListener("abort", () => reject(new Error("Wait aborted")), { once: true });
              })
            ]);
            if (window._taskCancelled) {
              logStore$2.addLog("任务已取消，取消跳转到下一章", LOG_TYPES.WARNING);
              return;
            }
            nextButton.click();
            logStore$2.addLog("已跳转到下一章节", LOG_TYPES.SUCCESS);
          } catch (error) {
            if (window._taskCancelled || error.message === "Wait aborted") {
              logStore$2.addLog("章节跳转已取消", LOG_TYPES.WARNING);
            } else {
              logStore$2.addLog(`章节跳转出错: ${error.message}`, LOG_TYPES.ERROR);
            }
          }
        } catch (error) {
          if (error.message === "Task cancelled" || window._taskCancelled) {
            logStore$2.addLog("跳转操作已取消", LOG_TYPES.WARNING);
            return;
          }
          console.error("跳转到下一章节时出错:", error);
          logStore$2.addLog(`跳转到下一章节出错: ${error.message}`, LOG_TYPES.ERROR);
        }
      }
      function clearAllIframeEventListeners() {
        var _a;
        try {
          const allIframes = Array.from(document.getElementsByTagName("iframe"));
          for (const iframe of allIframes) {
            iframe.removeEventListener("load", handleIframeLoad);
            try {
              const doc = iframe.contentDocument || ((_a = iframe.contentWindow) == null ? void 0 : _a.document);
              if (!(doc == null ? void 0 : doc.forms)) {
                continue;
              }
              for (let index = 0; index < doc.forms.length; index += 1) {
                if (doc.forms[index]._originalSubmit) {
                  doc.forms[index].submit = doc.forms[index]._originalSubmit;
                  delete doc.forms[index]._originalSubmit;
                }
              }
            } catch {
            }
          }
        } catch (error) {
          console.error("清理iframe事件监听器时出错:", error);
        }
      }
      function handlePageChange() {
        logStore$2.addLog("页面切换，终止当前任务并重新处理页面", LOG_TYPES.INFO);
        cancelCurrentTask();
        clearAllIframeEventListeners();
        if (window._processedIframes) {
          window._processedIframes.clear();
        }
        if (window._cancelController) {
          window._cancelController.abort("Page changed");
          window._cancelController = new AbortController();
        }
        window._taskCancelled = true;
        window._isProcessing = false;
        setTimeout(() => {
          window._taskCancelled = false;
          window._isProcessing = false;
          try {
            const mediaElements = document.querySelectorAll("video, audio");
            mediaElements.forEach((media) => {
              try {
                media.pause();
                media.removeEventListener("pause", media._handlePause);
                media.removeEventListener("ended", media._handleEnded);
              } catch {
              }
            });
          } catch {
          }
          processPage$2();
        }, 3e3);
      }
      function setupUrlChangeListener() {
        window._lastUrl = window.location.href;
        window.addEventListener("popstate", () => {
          if (window._lastUrl !== window.location.href) {
            window._lastUrl = window.location.href;
            handlePageChange();
          }
        });
        const urlObserver = new MutationObserver(() => {
          if (window._lastUrl !== window.location.href) {
            window._lastUrl = window.location.href;
            logStore$2.addLog("检测到URL变化，终止当前任务", LOG_TYPES.INFO);
            handlePageChange();
          }
        });
        urlObserver.observe(document, {
          subtree: true,
          childList: true,
          attributes: true,
          characterData: false
        });
        window._urlObserver = urlObserver;
        window.addEventListener("hashchange", () => {
          if (window._lastUrl !== window.location.href) {
            window._lastUrl = window.location.href;
            logStore$2.addLog("检测到hash变化，终止当前任务", LOG_TYPES.INFO);
            handlePageChange();
          }
        });
      }
      async function handleIframeLoad(event) {
        initStores$2();
        if (window._taskCancelled) {
          return;
        }
        const iframe = event.target;
        try {
          if (iframe.src && iframe.src.includes("api/work")) {
            iframe.removeEventListener("load", handleIframeLoad);
            return;
          }
        } catch {
        }
        logStore$2.addLog("检测到iframe加载，终止当前任务", LOG_TYPES.INFO);
        handlePageChange();
      }
      async function processIframe(iframe) {
        var _a;
        initStores$2();
        try {
          if (window._taskCancelled) {
            logStore$2.addLog("任务已被终止，不处理此iframe", LOG_TYPES.WARNING);
            return;
          }
          const parentClass = ((_a = iframe.parentElement) == null ? void 0 : _a.className) || "";
          if (parentClass.includes("ans-job-finished") && settingsStore$2.automationSettings.skipFinishedTasks) {
            logStore$2.addLog("发现一个已完成任务点", LOG_TYPES.SUCCESS);
            return;
          }
          addIframeLoadListener(iframe);
          if (window._taskCancelled) {
            logStore$2.addLog("任务已被终止，不处理媒体", LOG_TYPES.WARNING);
            return;
          }
          await checkForMedia(iframe);
        } catch (error) {
          if (window._taskCancelled || error.message === "Task cancelled") {
            logStore$2.addLog("iframe处理已取消", LOG_TYPES.WARNING);
            return;
          }
          console.error("处理iframe时出错:", error);
        }
      }
      async function processPage$2() {
        try {
          initStores$2();
          const currentUrl = window.location.href;
          if (!currentUrl.includes("&mooc2=1") && !currentUrl.includes("?mooc2=1")) {
            const separator = currentUrl.includes("?") ? "&" : "?";
            window.location.href = `${currentUrl}${separator}mooc2=1`;
            return;
          }
          if (!window._processedIframes) {
            window._processedIframes = /* @__PURE__ */ new Set();
          }
          if (!window._urlObserver) {
            setupUrlChangeListener();
          }
          if (!window._cancelController) {
            window._cancelController = new AbortController();
          }
          if (window._isProcessing) {
            logStore$2.addLog("检测到有正在进行的任务，先终止它", LOG_TYPES.WARNING);
            cancelCurrentTask();
            await sleep(1e3);
          }
          window._taskCancelled = false;
          window._isProcessing = true;
          answerStore$2 == null ? void 0 : answerStore$2.clearAnswers();
          logStore$2.addLog("正在解析任务", LOG_TYPES.INFO);
          await waitForPageLoad();
          checkCancelled();
          const allIframes = await getAllIframes(document);
          checkCancelled();
          for (const iframe of allIframes) {
            if (window._taskCancelled) {
              logStore$2.addLog("任务已被取消，终止处理", LOG_TYPES.WARNING);
              break;
            }
            if (!window._processedIframes.has(iframe)) {
              window._processedIframes.add(iframe);
              await processIframe(iframe);
            }
          }
          if (!window._taskCancelled) {
            await checkAndNavigateToNextChapter();
          }
          window.addEventListener(
            "beforeunload",
            () => {
              cancelCurrentTask();
            },
            { once: true }
          );
        } catch (error) {
          if (error.message === "Task cancelled") {
            logStore$2 == null ? void 0 : logStore$2.addLog("页面处理已取消", LOG_TYPES.WARNING);
            return;
          }
          console.error("处理页面时出错:", error);
        } finally {
          if (window._taskCancelled) {
            window._isProcessing = false;
          }
        }
      }
      function handleChapterPage() {
        initStores$2();
        return processPage$2();
      }
      const TEXT_EXPERIENCE_NEW = "体验新版";
      function experienceNewHandler() {
        const experienceLinks = Array.from(document.querySelectorAll(".experience")).filter(
          (element) => element.textContent.includes(TEXT_EXPERIENCE_NEW)
        );
        if (experienceLinks.length > 0) {
          experienceLinks[0].click();
          console.log('已点击"体验新版"按钮');
        } else {
          console.log('未找到"体验新版"按钮');
        }
      }
      function myCourseHandler() {
        const logStore2 = useLogStore();
        logStore2.addLog("请进入相关页面学习");
        console.log("超星课程页面处理器已执行");
      }
      let logStore$1;
      let answerStore$1;
      let settingsStore$1;
      const TEXT$1 = {
        authInvalid: "授权码未配置或已失效，跳过答题",
        authHint: "请在「高级设置」中配置有效的授权码",
        noCurrentQuestion: "未找到当前题目",
        startQuestion: "开始处理当前题目",
        emptyQuestion: "题目内容为空，跳过",
        questionType: (type) => `题型：${type}`,
        questionTitle: (title) => `题目：${title.substring(0, 50)}${title.length > 50 ? "..." : ""}`,
        foundAnswer: (answer) => `找到答案: ${Array.isArray(answer) ? answer.join(",") : answer}`,
        notFound: (message) => `未找到答案: ${message}`,
        taskStopped: "答题过程中任务被终止",
        nextQuestion: "正在进入下一题...",
        lastQuestion: "已是最后一道题目",
        currentDone: "当前题目已完成（自动进入下一题已关闭）",
        questionError: (message) => `处理题目出错: ${message}`,
        parsing: "正在解析考试页面",
        processed: "当前题目处理完成",
        cancelled: "页面处理已取消",
        pageError: (message) => `处理错误: ${message}`,
        start: "开始处理考试页面",
        answered: "已选择答案"
      };
      function initStores$1() {
        if (!logStore$1) {
          logStore$1 = useLogStore();
        }
        if (!answerStore$1) {
          answerStore$1 = useAnswerStore();
        }
        if (!settingsStore$1) {
          settingsStore$1 = useSettingsStore();
        }
      }
      function parseQuestion$1(questionElement) {
        try {
          const titleElement = questionElement.querySelector(".mark_name");
          const typeSpan = titleElement == null ? void 0 : titleElement.querySelector(".colorShallow");
          if (!titleElement) {
            return { type: "", title: "" };
          }
          let type = "";
          if (typeSpan) {
            const typeText = typeSpan.textContent;
            if (typeText.includes(QUESTION_TYPES.SINGLE)) {
              type = QUESTION_TYPES.SINGLE;
            } else if (typeText.includes(QUESTION_TYPES.MULTI)) {
              type = QUESTION_TYPES.MULTI;
            } else if (typeText.includes(QUESTION_TYPES.FILL)) {
              type = QUESTION_TYPES.FILL;
            } else if (typeText.includes(QUESTION_TYPES.JUDGE)) {
              type = QUESTION_TYPES.JUDGE;
            } else if (typeText.includes(QUESTION_TYPES.ESSAY)) {
              type = QUESTION_TYPES.ESSAY;
            }
          }
          let title = titleElement.innerHTML.replace(/^\d+\./, "").replace(/<span[^>]*class="colorShallow"[^>]*>[\s\S]*?<\/span>/g, "").trim();
          title = removeHtml(title);
          return { type, title };
        } catch {
          return { type: "", title: "" };
        }
      }
      function parseOptions$1(questionElement) {
        try {
          const { type } = parseQuestion$1(questionElement);
          const stemAnswer = questionElement.querySelector(".stem_answer");
          if (!stemAnswer) {
            return [];
          }
          if (type === QUESTION_TYPES.SINGLE || type === QUESTION_TYPES.MULTI || type === QUESTION_TYPES.JUDGE) {
            return Array.from(stemAnswer.querySelectorAll(".clearfix.answerBg, .clearfix.singleoption")).map((option) => {
              var _a;
              return {
                value: ((_a = option.querySelector("[data]")) == null ? void 0 : _a.getAttribute("data")) || "",
                text: option.querySelector(".answer_p") ? removeHtml(option.querySelector(".answer_p").innerHTML) : ""
              };
            });
          }
          return [];
        } catch {
          return [];
        }
      }
      async function handleSingleChoice$1(questionElement, answer) {
        const stemAnswer = questionElement.querySelector(".stem_answer");
        const options = Array.from((stemAnswer == null ? void 0 : stemAnswer.querySelectorAll(".clearfix.answerBg, .clearfix.singleoption")) || []);
        const target = options.find((option) => getOptionValue(option) === answer);
        if (target && !isOptionSelected(target)) {
          target.click();
          logStore$1.addLog(`${TEXT$1.answered}: ${answer}`, LOG_TYPES.SUCCESS);
        }
      }
      async function handleMultipleChoice$1(questionElement, answer) {
        const answers = normalizeAnswers(answer);
        if (!answers.length) {
          return;
        }
        const stemAnswer = questionElement.querySelector(".stem_answer");
        const options = Array.from((stemAnswer == null ? void 0 : stemAnswer.querySelectorAll(".clearfix.answerBg")) || []);
        await clearSelectedOptions(options, answers);
        for (const option of options) {
          const value = getOptionValue(option);
          if (answers.includes(value) && !isOptionSelected(option)) {
            option.click();
          }
        }
        if (areOptionsSelected(options, answers)) {
          logStore$1.addLog(`${TEXT$1.answered}: ${answers.join(",")}`, LOG_TYPES.SUCCESS);
        }
      }
      async function handleJudgment$1(questionElement, answer) {
        const stemAnswer = questionElement.querySelector(".stem_answer");
        const options = Array.from((stemAnswer == null ? void 0 : stemAnswer.querySelectorAll(".clearfix.answerBg, .clearfix.singleoption")) || []);
        const target = options.find((option) => {
          var _a, _b;
          const value = getOptionValue(option);
          const text = ((_b = (_a = option.querySelector(".answer_p")) == null ? void 0 : _a.textContent) == null ? void 0 : _b.trim()) || "";
          return answer === value || answer === "true" && (value === "true" || JUDGE_TRUE_WORDS.some((word) => text.includes(word))) || answer === "false" && (value === "false" || JUDGE_FALSE_WORDS.some((word) => text.includes(word)));
        });
        if (target && !isOptionSelected(target)) {
          target.click();
          logStore$1.addLog(`${TEXT$1.answered}: ${answer}`, LOG_TYPES.SUCCESS);
        }
      }
      async function handleFillBlank$1(questionElement, answer) {
        const wrote = await fillRichTextAnswers(questionElement, answer);
        if (wrote) {
          logStore$1.addLog(TEXT$1.answered, LOG_TYPES.SUCCESS);
        }
      }
      async function handleEssay$1(questionElement, answer) {
        const formattedAnswer = getAnswerValueAt(answer);
        if (!hasAnswerValue(formattedAnswer)) {
          return;
        }
        const target = questionElement.querySelector("textarea, [id^='answerEditor']");
        if (!target) {
          return;
        }
        const wrote = await setRichTextAnswer({ element: target, answer: formattedAnswer });
        if (wrote) {
          logStore$1.addLog(TEXT$1.answered, LOG_TYPES.SUCCESS);
        }
      }
      async function goToNextExamQuestion(doc) {
        if (!settingsStore$1.automationSettings.autoNextExamQuestion) {
          logStore$1.addLog(TEXT$1.currentDone, LOG_TYPES.INFO);
          return false;
        }
        const nextButton = doc.querySelector(".nextDiv a.jb_btn");
        if (nextButton) {
          const buttonText = nextButton.textContent.trim();
          const onclickText = nextButton.getAttribute("onclick") || "";
          const isNextButton = buttonText.includes("下一题") || buttonText.includes("下一") || /next|goNext|questionNext/i.test(onclickText);
          if (isNextButton) {
            logStore$1.addLog(TEXT$1.nextQuestion, LOG_TYPES.INFO);
            await new Promise((resolve) => setTimeout(resolve, 1e3));
            nextButton.click();
            return true;
          }
        }
        logStore$1.addLog(TEXT$1.lastQuestion, LOG_TYPES.INFO);
        return false;
      }
      async function handleExam(doc) {
        initStores$1();
        // 授权码检查已关闭
        if (window._taskCancelled) {
          return;
        }
        const currentQuestion = doc.querySelector(".whiteDiv.questionLi");
        if (!currentQuestion) {
          logStore$1.addLog(TEXT$1.noCurrentQuestion, LOG_TYPES.WARNING);
          return;
        }
        logStore$1.addLog(TEXT$1.startQuestion, LOG_TYPES.INFO);
        try {
          const { type, title } = parseQuestion$1(currentQuestion);
          if (!title) {
            logStore$1.addLog(TEXT$1.emptyQuestion, LOG_TYPES.WARNING);
            return;
          }
          const options = parseOptions$1(currentQuestion);
          logStore$1.addLog(TEXT$1.questionType(type), LOG_TYPES.INFO);
          logStore$1.addLog(TEXT$1.questionTitle(title), LOG_TYPES.INFO);
          const { isCorrect, answer, title: fullTitle, message, status, originalAnswer } = await checkAnswer(
            { type, title },
            options
          );
          if (window._taskCancelled) {
            return;
          }
          const displayAnswer = isCorrect ? answer : originalAnswer || message;
          answerStore$1.addAnswer(fullTitle, displayAnswer, type, status, originalAnswer);
          if (!isCorrect) {
            if (status === "not_found") {
              logStore$1.addLog(TEXT$1.notFound(message), LOG_TYPES.WARNING);
            }
            await goToNextExamQuestion(doc);
            return;
          }
          logStore$1.addLog(TEXT$1.foundAnswer(answer), LOG_TYPES.SUCCESS);
          if (type.includes(QUESTION_TYPES.SINGLE)) {
            await handleSingleChoice$1(currentQuestion, answer);
          } else if (type.includes(QUESTION_TYPES.MULTI)) {
            await handleMultipleChoice$1(currentQuestion, answer);
          } else if (type.includes(QUESTION_TYPES.JUDGE)) {
            await handleJudgment$1(currentQuestion, answer);
          } else if (type.includes(QUESTION_TYPES.FILL)) {
            await handleFillBlank$1(currentQuestion, answer);
          } else if (type.includes(QUESTION_TYPES.ESSAY)) {
            await handleEssay$1(currentQuestion, answer);
          }
          if (window._taskCancelled) {
            logStore$1.addLog(TEXT$1.taskStopped, LOG_TYPES.WARNING);
            return;
          }
          await new Promise((resolve) => setTimeout(resolve, 800));
          await goToNextExamQuestion(doc);
        } catch (error) {
          logStore$1.addLog(TEXT$1.questionError(error.message), LOG_TYPES.ERROR);
          if (window._taskCancelled || error.message === "Task cancelled") {
            return;
          }
        }
      }
      async function processPage$1() {
        try {
          initStores$1();
          if (!window._cancelController) {
            window._cancelController = new AbortController();
          }
          if (window._isProcessing) {
            window._cancelController.abort("Task cancelled");
            window._cancelController = new AbortController();
            window._taskCancelled = false;
            await new Promise((resolve) => setTimeout(resolve, 500));
          }
          window._taskCancelled = false;
          window._isProcessing = true;
          logStore$1.addLog(TEXT$1.parsing, LOG_TYPES.INFO);
          await handleExam(document);
          window._isProcessing = false;
          logStore$1.addLog(TEXT$1.processed, LOG_TYPES.SUCCESS);
        } catch (error) {
          if (error.message === "Task cancelled") {
            logStore$1 == null ? void 0 : logStore$1.addLog(TEXT$1.cancelled, LOG_TYPES.WARNING);
          } else {
            console.error("Exam page error:", error);
            logStore$1 == null ? void 0 : logStore$1.addLog(TEXT$1.pageError(error.message), LOG_TYPES.ERROR);
          }
          window._isProcessing = false;
        }
      }
      function handleExamPage() {
        initStores$1();
        logStore$1.addLog(TEXT$1.start, LOG_TYPES.INFO);
        processPage$1().catch((error) => {
          console.error("Exam page runner error:", error);
          logStore$1.addLog(TEXT$1.pageError(error.message), LOG_TYPES.ERROR);
        });
      }
      let logStore;
      let answerStore;
      let settingsStore;
      const TEXT = {
        authInvalid: "授权码未配置或已失效，跳过答题",
        authHint: "请在「高级设置」中配置有效的授权码",
        questionAreaMissing: "未找到题目区域",
        questionsFound: (groupCount, totalCount) => `找到${groupCount}个题目类型，共${totalCount}道题`,
        questionProgress: (index, type) => `正在完成第${index}题，题型：${type}`,
        notFound: "未找到答案，跳过此题",
        questionError: (message) => `处理题目出错: ${message}`,
        completeRate: (rate) => `答题完成，正确率: ${rate}%`,
        savingHomework: "正在保存作业...",
        saveButtonMissing: "未找到保存函数或按钮",
        saved: "作业已保存",
        saveFailed: (message) => `保存作业失败: ${message}`,
        saveManual: "已完成答题，请手动保存作业",
        submiting: "正在提交作业...",
        submitButtonMissing: "未找到提交按钮",
        submitFailed: (message) => `提交失败: ${message}`,
        parsing: "正在解析作业页面",
        processed: "作业页面处理完成",
        cancelled: "页面处理已取消",
        pageError: (message) => `处理错误: ${message}`,
        start: "开始处理作业页面"
      };
      function initStores() {
        if (!logStore) {
          logStore = useLogStore();
        }
        if (!answerStore) {
          answerStore = useAnswerStore();
        }
        if (!settingsStore) {
          settingsStore = useSettingsStore();
        }
      }
      function parseQuestion(questionElement) {
        try {
          const titleElement = questionElement.querySelector(".mark_name");
          const typeElement = questionElement.getAttribute("typeName");
          if (!titleElement) {
            return { type: "", title: "" };
          }
          let title = titleElement.innerHTML.replace(/^\d+\./, "").replace(/<span[^>]*>\([^)]+\)<\/span>/g, "").trim();
          title = removeHtml(title);
          return {
            type: typeElement || "",
            title
          };
        } catch {
          return { type: "", title: "" };
        }
      }
      function parseOptions(questionElement) {
        try {
          const type = questionElement.getAttribute("typeName");
          const stemAnswer = questionElement.querySelector(".stem_answer");
          if (!stemAnswer) {
            return [];
          }
          if (type === QUESTION_TYPES.SINGLE || type === QUESTION_TYPES.JUDGE) {
            return Array.from(stemAnswer.querySelectorAll(".clearfix.answerBg")).map((option) => {
              var _a;
              return {
                value: ((_a = option.querySelector(".num_option")) == null ? void 0 : _a.getAttribute("data")) || "",
                text: option.querySelector(".answer_p") ? removeHtml(option.querySelector(".answer_p").innerHTML) : ""
              };
            });
          }
          if (type === QUESTION_TYPES.MULTI) {
            return Array.from(stemAnswer.querySelectorAll(".clearfix.answerBg")).map((option) => {
              var _a;
              return {
                value: ((_a = option.querySelector(".num_option_dx")) == null ? void 0 : _a.getAttribute("data")) || "",
                text: option.querySelector(".answer_p") ? removeHtml(option.querySelector(".answer_p").innerHTML) : ""
              };
            });
          }
          return [];
        } catch {
          return [];
        }
      }
      async function handleSingleChoice(questionElement, answer) {
        if (!answer) {
          return;
        }
        const stemAnswer = questionElement.querySelector(".stem_answer");
        if (!stemAnswer) {
          return;
        }
        const options = Array.from(stemAnswer.querySelectorAll(".clearfix.answerBg"));
        const target = options.find((option) => getOptionValue(option, ".num_option") === answer);
        if (target && !isOptionSelected(target)) {
          target.click();
        }
      }
      async function handleMultipleChoice(questionElement, answer) {
        const answers = normalizeAnswers(answer);
        if (!answers.length) {
          return;
        }
        const stemAnswer = questionElement.querySelector(".stem_answer");
        if (!stemAnswer) {
          return;
        }
        const options = Array.from(stemAnswer.querySelectorAll(".clearfix.answerBg"));
        await clearSelectedOptions(options, answers, ".num_option_dx");
        for (const option of options) {
          const value = getOptionValue(option, ".num_option_dx");
          if (answers.includes(value) && !isOptionSelected(option)) {
            option.click();
          }
        }
        return areOptionsSelected(options, answers, ".num_option_dx");
      }
      async function handleJudgment(questionElement, answer) {
        if (!answer) {
          return;
        }
        const stemAnswer = questionElement.querySelector(".stem_answer");
        if (!stemAnswer) {
          return;
        }
        const options = Array.from(stemAnswer.querySelectorAll(".clearfix.answerBg"));
        const target = options.find((option) => {
          var _a, _b;
          const value = getOptionValue(option, ".num_option");
          const text = ((_b = (_a = option.querySelector(".answer_p")) == null ? void 0 : _a.textContent) == null ? void 0 : _b.trim()) || "";
          return answer === value || answer === "true" && (value === "true" || value === "A" || JUDGE_TRUE_WORDS.some((word) => text.includes(word))) || answer === "false" && (value === "false" || value === "B" || JUDGE_FALSE_WORDS.some((word) => text.includes(word)));
        });
        if (target && !isOptionSelected(target)) {
          target.click();
        }
      }
      async function handleFillBlank(questionElement, answer) {
        await fillRichTextAnswers(questionElement, answer);
      }
      async function handleEssay(questionElement, answer) {
        const formattedAnswer = getAnswerValueAt(answer);
        if (!hasAnswerValue(formattedAnswer)) {
          return;
        }
        const target = questionElement.querySelector("textarea, [id^='answerEditor']");
        if (!target) {
          return;
        }
        await setRichTextAnswer({ element: target, answer: formattedAnswer });
      }
      async function handleWork(doc) {
        initStores();
        // 授权码检查已关闭
        if (window._taskCancelled) {
          return;
        }
        const questionSections = doc.querySelectorAll(".whiteDiv");
        if (!questionSections.length) {
          logStore.addLog(TEXT.questionAreaMissing, LOG_TYPES.WARNING);
          return;
        }
        let totalQuestions = 0;
        questionSections.forEach((section) => {
          totalQuestions += section.querySelectorAll(".questionLi").length;
        });
        logStore.addLog(TEXT.questionsFound(questionSections.length, totalQuestions), LOG_TYPES.INFO);
        let correctCount = 0;
        let totalProcessed = 0;
        for (const section of questionSections) {
          if (window._taskCancelled) {
            break;
          }
          const questions = section.querySelectorAll(".questionLi");
          for (const question of questions) {
            if (window._taskCancelled) {
              break;
            }
            totalProcessed += 1;
            try {
              const { type, title } = parseQuestion(question);
              if (!title) {
                continue;
              }
              const options = parseOptions(question);
              logStore.addLog(TEXT.questionProgress(totalProcessed, type), LOG_TYPES.INFO);
              const { isCorrect, answer, title: fullTitle, message, status, originalAnswer } = await checkAnswer(
                { type, title },
                options
              );
              if (window._taskCancelled) {
                break;
              }
              const displayAnswer = isCorrect ? answer : originalAnswer || message;
              answerStore.addAnswer(fullTitle, displayAnswer, type, status, originalAnswer);
              if (!isCorrect) {
                if (status === "not_found") {
                  logStore.addLog(TEXT.notFound, LOG_TYPES.WARNING);
                }
                continue;
              }
              logStore.addLog(`已找到答案`, LOG_TYPES.SUCCESS);
              if (type.includes(QUESTION_TYPES.SINGLE)) {
                await handleSingleChoice(question, answer);
              } else if (type.includes(QUESTION_TYPES.MULTI)) {
                await handleMultipleChoice(question, answer);
              } else if (type.includes(QUESTION_TYPES.JUDGE)) {
                await handleJudgment(question, answer);
              } else if (type.includes(QUESTION_TYPES.FILL)) {
                await handleFillBlank(question, answer);
              } else if (type.includes(QUESTION_TYPES.ESSAY)) {
                await handleEssay(question, answer);
              }
              correctCount += 1;
            } catch (error) {
              logStore.addLog(TEXT.questionError(error.message), LOG_TYPES.ERROR);
              if (window._taskCancelled || error.message === "Task cancelled") {
                break;
              }
            }
          }
        }
        if (window._taskCancelled) {
          return;
        }
        const correctRate = totalProcessed > 0 ? correctCount / totalProcessed * 100 : 0;
        logStore.addLog(`搜索完成，正确率: ${correctRate.toFixed(2)}%，请在"答题记录"中查看和复制答案`, LOG_TYPES.SUCCESS);
      }
      async function processPage() {
        try {
          initStores();
          if (!window._cancelController) {
            window._cancelController = new AbortController();
          }
          if (window._isProcessing) {
            window._cancelController.abort("Task cancelled");
            window._cancelController = new AbortController();
            window._taskCancelled = false;
            await new Promise((resolve) => setTimeout(resolve, 500));
          }
          window._taskCancelled = false;
          window._isProcessing = true;
          answerStore == null ? void 0 : answerStore.clearAnswers();
          logStore.addLog(TEXT.parsing, LOG_TYPES.INFO);
          await handleWork(document);
          window._isProcessing = false;
          logStore.addLog(TEXT.processed, LOG_TYPES.SUCCESS);
        } catch (error) {
          if (error.message === "Task cancelled") {
            logStore == null ? void 0 : logStore.addLog(TEXT.cancelled, LOG_TYPES.WARNING);
          } else {
            console.error("Homework page error:", error);
            logStore == null ? void 0 : logStore.addLog(TEXT.pageError(error.message), LOG_TYPES.ERROR);
          }
          window._isProcessing = false;
        }
      }
      function handleHomeworkPage() {
        initStores();
        logStore.addLog(TEXT.start, LOG_TYPES.INFO);
        processPage().catch((error) => {
          console.error("Homework page runner error:", error);
          logStore.addLog(TEXT.pageError(error.message), LOG_TYPES.ERROR);
        });
      }
      const routes = [
        {
          pattern: /\.chaoxing\.com\/(mooc-ans\/)?mycourse\/studentstudy/,
          handler: handleChapterPage,
          description: "超星章节"
        },
        {
          pattern: /\.chaoxing\.com\/mooc-ans\/mooc2\/work\/dowork/,
          handler: handleHomeworkPage,
          description: "超星作业"
        },
        {
          pattern: /mooc1\.chaoxing\.com\/mycourse\/studentcourse/,
          handler: experienceNewHandler,
          description: "点击体验新版"
        },
        {
          pattern: /\.chaoxing\.com\/mooc2-ans\/mycourse\/stu\?/,
          handler: myCourseHandler,
          description: "超星课程页面"
        },
        {
          pattern: /\.chaoxing\.com\/exam-ans\/exam\/test\/reVersionTestStartNew/,
          handler: handleExamPage,
          description: "超星考试"
        }
      ];
      function isMatchingUrl(pattern) {
        const currentUrl = _unsafeWindow.location.href;
        console.log("currentUrl", currentUrl);
        if (pattern instanceof RegExp) {
          return pattern.test(currentUrl);
        }
        return currentUrl.includes(pattern);
      }
      const _hoisted_1 = { id: "app" };
      const _hoisted_2 = { class: "app-container" };
      const _sfc_main = {
        __name: "App",
        setup(__props) {
          const visible = ref(false);
          const processedUrls = /* @__PURE__ */ new Set();
          async function checkRouteMatch() {
            const currentUrl = window.location.href;
            if (processedUrls.has(currentUrl)) {
              console.log(`URL已处理过，跳过: ${currentUrl}`);
              return;
            }
            for (const route of routes) {
              if (isMatchingUrl(route.pattern)) {
                console.log(`匹配到路由: ${route.description}，显示浮窗`);
                visible.value = true;
                processedUrls.add(currentUrl);
                try {
                  if (typeof route.handler === "function") {
                    await route.handler();
                  }
                } catch (error) {
                  console.error("执行页面处理器失败:", error);
                }
                return;
              }
            }
            console.log("未匹配到任何路由，隐藏浮窗");
            visible.value = false;
          }
          function setupUrlObserver() {
            const observer = new MutationObserver(() => {
              const currentUrl = window.location.href;
              if (window._lastUrl !== currentUrl) {
                window._lastUrl = currentUrl;
                console.log("URL已变化，重新检查路由匹配");
                checkRouteMatch();
              }
            });
            observer.observe(document.body, {
              childList: true,
              subtree: true
            });
            window._urlChangeObserver = observer;
            window._lastUrl = window.location.href;
          }
          onMounted(() => {
            checkRouteMatch();
            setupUrlObserver();
          });
          onUnmounted(() => {
            var _a;
            (_a = window._urlChangeObserver) == null ? void 0 : _a.disconnect();
          });
          return (_ctx, _cache) => {
            return openBlock(), createElementBlock("div", _hoisted_1, [
              createElementVNode("div", _hoisted_2, [
                visible.value ? (openBlock(), createBlock(FloatingWindow, { key: 0 })) : createCommentVNode("", true)
              ])
            ]);
          };
        }
      };
      const inlineCss = '.floating-modal{pointer-events:none}.ant-modal-header{padding:13px}:host{font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica Neue,Arial,Noto Sans,sans-serif,"Apple Color Emoji","Segoe UI Emoji",Segoe UI Symbol,"Noto Color Emoji"}';
      const vueApp = createApp(_sfc_main);
      const pinia = createPinia();
      vueApp.use(pinia).use(Antd).mount(
        (() => {
          const shadowRootHost = document.createElement("div");
          const app = document.createElement("div");
          document.body.append(shadowRootHost);
          const shadow = shadowRootHost.attachShadow({ mode: "open" });
          shadow.appendChild(app);
          const sheet = new CSSStyleSheet();
          const sheet1 = new CSSStyleSheet();
          const antdStyle = _GM_getResourceText("AntdStyle");
          sheet.replace(antdStyle);
          sheet1.replace(inlineCss);
          shadow.adoptedStyleSheets = [sheet, sheet1];
          return app;
        })()
      );

    if (typeof GM_registerMenuCommand === 'function') {
      GM_registerMenuCommand('🤖 大模型: ' + (() => {
        try {
          const s = JSON.parse(GM_getValue('cxSettings', '{}'));
          return (s.llmSettings && s.llmSettings.enabled) ? '已启用' : '已禁用';
        } catch (e) { return '已禁用'; }
      })() + ' (点击切换)', () => {
        try {
          const s = JSON.parse(GM_getValue('cxSettings', '{}'));
          if (!s.llmSettings) s.llmSettings = { enabled: false, apiBase: 'https://api.openai.com/v1', apiKey: '', model: 'gpt-4o' };
          s.llmSettings.enabled = !s.llmSettings.enabled;
          GM_setValue('cxSettings', JSON.stringify(s));
          alert('大模型分析已' + (s.llmSettings.enabled ? '启用' : '禁用') + '，请刷新页面生效');
        } catch (e) { alert('设置失败: ' + e.message); }
      });
      GM_registerMenuCommand('🔑 设置大模型API密钥', () => {
        try {
          const s = JSON.parse(GM_getValue('cxSettings', '{}'));
          if (!s.llmSettings) s.llmSettings = { enabled: false, apiBase: 'https://api.openai.com/v1', apiKey: '', model: 'gpt-4o' };
          const key = prompt('请输入大模型API密钥 (如 sk-xxx):', s.llmSettings.apiKey || '');
          if (key !== null) {
            s.llmSettings.apiKey = key.trim();
            GM_setValue('cxSettings', JSON.stringify(s));
            alert('API密钥已保存');
          }
        } catch (e) { alert('设置失败: ' + e.message); }
      });
      GM_registerMenuCommand('🔗 设置大模型API地址', () => {
        try {
          const s = JSON.parse(GM_getValue('cxSettings', '{}'));
          if (!s.llmSettings) s.llmSettings = { enabled: false, apiBase: 'https://api.openai.com/v1', apiKey: '', model: 'gpt-4o' };
          const url = prompt('请输入大模型API地址 (兼容OpenAI格式):', s.llmSettings.apiBase || 'https://api.openai.com/v1');
          if (url !== null) {
            s.llmSettings.apiBase = url.trim();
            GM_setValue('cxSettings', JSON.stringify(s));
            alert('API地址已保存');
          }
        } catch (e) { alert('设置失败: ' + e.message); }
      });
      GM_registerMenuCommand('📋 设置大模型名称', () => {
        try {
          const s = JSON.parse(GM_getValue('cxSettings', '{}'));
          if (!s.llmSettings) s.llmSettings = { enabled: false, apiBase: 'https://api.openai.com/v1', apiKey: '', model: 'gpt-4o' };
          const model = prompt('请输入模型名称 (如 gpt-4o, deepseek-chat):', s.llmSettings.model || 'gpt-4o');
          if (model !== null) {
            s.llmSettings.model = model.trim();
            GM_setValue('cxSettings', JSON.stringify(s));
            alert('模型名称已保存');
          }
        } catch (e) { alert('设置失败: ' + e.message); }
      });
      GM_registerMenuCommand('🗄️ 设置向量数据库地址', () => {
        try {
          const s = JSON.parse(GM_getValue('cxSettings', '{}'));
          if (!s.vectorDBSettings) s.vectorDBSettings = { searchUrl: 'http://localhost:3456/api/search', topK: 3 };
          const url = prompt('请输入向量数据库搜索地址:', s.vectorDBSettings.searchUrl || 'http://localhost:3456/api/search');
          if (url !== null) {
            s.vectorDBSettings.searchUrl = url.trim();
            GM_setValue('cxSettings', JSON.stringify(s));
            alert('向量数据库地址已保存');
          }
        } catch (e) { alert('设置失败: ' + e.message); }
      });
    }

    })
  };
}));

System.register("./fontDecrypt-Ar-UgSdX-CcicQ6N8.js", ['blueimp-md5', './__monkey.entry-ryVITBej.js', 'vue', 'pinia', 'ant-design-vue', 'crypto-js'], (function (exports, module) {
  'use strict';
  var md5, _GM_getResourceText;
  return {
    setters: [module => {
      md5 = module.default;
    }, module => {
      _GM_getResourceText = module._;
    }, null, null, null, null],
    execute: (function () {

      exports("decrypt", decrypt);

      function getDefaultExportFromCjs(x) {
        return x && x.__esModule && Object.prototype.hasOwnProperty.call(x, "default") ? x["default"] : x;
      }
      var dist = {};
      var Typr = {};
      var hasRequiredTypr;
      function requireTypr() {
        if (hasRequiredTypr) return Typr;
        hasRequiredTypr = 1;
        var Typr$1 = {};
        Typr$1.parse = function(buff) {
          var bin = Typr$1._bin;
          var data = new Uint8Array(buff);
          var tag = bin.readASCII(data, 0, 4);
          if (tag == "ttcf") {
            var offset = 4;
            bin.readUshort(data, offset);
            offset += 2;
            bin.readUshort(data, offset);
            offset += 2;
            var numF = bin.readUint(data, offset);
            offset += 4;
            var fnts = [];
            for (var i = 0; i < numF; i++) {
              var foff = bin.readUint(data, offset);
              offset += 4;
              fnts.push(Typr$1._readFont(data, foff));
            }
            return fnts;
          } else
            return [Typr$1._readFont(data, 0)];
        };
        Typr$1._readFont = function(data, offset) {
          var bin = Typr$1._bin;
          var ooff = offset;
          bin.readFixed(data, offset);
          offset += 4;
          var numTables = bin.readUshort(data, offset);
          offset += 2;
          bin.readUshort(data, offset);
          offset += 2;
          bin.readUshort(data, offset);
          offset += 2;
          bin.readUshort(data, offset);
          offset += 2;
          var tags = [
            "cmap",
            "head",
            "hhea",
            "maxp",
            "hmtx",
            "name",
            "OS/2",
            "post",
            //"cvt",
            //"fpgm",
            "loca",
            "glyf",
            "kern",
            //"prep"
            //"gasp"
            "CFF ",
            "GPOS",
            "GSUB",
            "SVG "
            //"VORG",
          ];
          var obj = { _data: data, _offset: ooff };
          var tabs = {};
          for (var i = 0; i < numTables; i++) {
            var tag = bin.readASCII(data, offset, 4);
            offset += 4;
            bin.readUint(data, offset);
            offset += 4;
            var toffset = bin.readUint(data, offset);
            offset += 4;
            var length = bin.readUint(data, offset);
            offset += 4;
            tabs[tag] = { offset: toffset, length };
          }
          for (var i = 0; i < tags.length; i++) {
            var t = tags[i];
            if (tabs[t])
              obj[t.trim()] = Typr$1[t.trim()].parse(data, tabs[t].offset, tabs[t].length, obj);
          }
          return obj;
        };
        Typr$1._tabOffset = function(data, tab, foff) {
          var bin = Typr$1._bin;
          var numTables = bin.readUshort(data, foff + 4);
          var offset = foff + 12;
          for (var i = 0; i < numTables; i++) {
            var tag = bin.readASCII(data, offset, 4);
            offset += 4;
            bin.readUint(data, offset);
            offset += 4;
            var toffset = bin.readUint(data, offset);
            offset += 4;
            bin.readUint(data, offset);
            offset += 4;
            if (tag == tab)
              return toffset;
          }
          return 0;
        };
        Typr$1._bin = {
          readFixed: function(data, o) {
            return (data[o] << 8 | data[o + 1]) + (data[o + 2] << 8 | data[o + 3]) / (256 * 256 + 4);
          },
          readF2dot14: function(data, o) {
            var num = Typr$1._bin.readShort(data, o);
            return num / 16384;
          },
          readInt: function(buff, p) {
            return Typr$1._bin._view(buff).getInt32(p);
          },
          readInt8: function(buff, p) {
            return Typr$1._bin._view(buff).getInt8(p);
          },
          readShort: function(buff, p) {
            return Typr$1._bin._view(buff).getInt16(p);
          },
          readUshort: function(buff, p) {
            return Typr$1._bin._view(buff).getUint16(p);
          },
          readUshorts: function(buff, p, len) {
            var arr = [];
            for (var i = 0; i < len; i++)
              arr.push(Typr$1._bin.readUshort(buff, p + i * 2));
            return arr;
          },
          readUint: function(buff, p) {
            return Typr$1._bin._view(buff).getUint32(p);
          },
          readUint64: function(buff, p) {
            return Typr$1._bin.readUint(buff, p) * (4294967295 + 1) + Typr$1._bin.readUint(buff, p + 4);
          },
          readASCII: function(buff, p, l) {
            var s = "";
            for (var i = 0; i < l; i++)
              s += String.fromCharCode(buff[p + i]);
            return s;
          },
          readUnicode: function(buff, p, l) {
            var s = "";
            for (var i = 0; i < l; i++) {
              var c = buff[p++] << 8 | buff[p++];
              s += String.fromCharCode(c);
            }
            return s;
          },
          _tdec: typeof window !== "undefined" && window["TextDecoder"] ? new window["TextDecoder"]() : null,
          readUTF8: function(buff, p, l) {
            var tdec = Typr$1._bin._tdec;
            if (tdec && p == 0 && l == buff.length)
              return tdec["decode"](buff);
            return Typr$1._bin.readASCII(buff, p, l);
          },
          readBytes: function(buff, p, l) {
            var arr = [];
            for (var i = 0; i < l; i++)
              arr.push(buff[p + i]);
            return arr;
          },
          readASCIIArray: function(buff, p, l) {
            var s = [];
            for (var i = 0; i < l; i++)
              s.push(String.fromCharCode(buff[p + i]));
            return s;
          },
          _view: function(buff) {
            return buff._dataView || (buff._dataView = buff.buffer ? new DataView(buff.buffer, buff.byteOffset, buff.byteLength) : new DataView(new Uint8Array(buff).buffer));
          }
        };
        Typr$1._lctf = {};
        Typr$1._lctf.parse = function(data, offset, length, font, subt) {
          var bin = Typr$1._bin;
          var obj = {};
          var offset0 = offset;
          bin.readFixed(data, offset);
          offset += 4;
          var offScriptList = bin.readUshort(data, offset);
          offset += 2;
          var offFeatureList = bin.readUshort(data, offset);
          offset += 2;
          var offLookupList = bin.readUshort(data, offset);
          offset += 2;
          obj.scriptList = Typr$1._lctf.readScriptList(data, offset0 + offScriptList);
          obj.featureList = Typr$1._lctf.readFeatureList(data, offset0 + offFeatureList);
          obj.lookupList = Typr$1._lctf.readLookupList(data, offset0 + offLookupList, subt);
          return obj;
        };
        Typr$1._lctf.readLookupList = function(data, offset, subt) {
          var bin = Typr$1._bin;
          var offset0 = offset;
          var obj = [];
          var count = bin.readUshort(data, offset);
          offset += 2;
          for (var i = 0; i < count; i++) {
            var noff = bin.readUshort(data, offset);
            offset += 2;
            var lut = Typr$1._lctf.readLookupTable(data, offset0 + noff, subt);
            obj.push(lut);
          }
          return obj;
        };
        Typr$1._lctf.readLookupTable = function(data, offset, subt) {
          var bin = Typr$1._bin;
          var offset0 = offset;
          var obj = { tabs: [] };
          obj.ltype = bin.readUshort(data, offset);
          offset += 2;
          obj.flag = bin.readUshort(data, offset);
          offset += 2;
          var cnt = bin.readUshort(data, offset);
          offset += 2;
          var ltype = obj.ltype;
          for (var i = 0; i < cnt; i++) {
            var noff = bin.readUshort(data, offset);
            offset += 2;
            var tab = subt(data, ltype, offset0 + noff, obj);
            obj.tabs.push(tab);
          }
          return obj;
        };
        Typr$1._lctf.numOfOnes = function(n) {
          var num = 0;
          for (var i = 0; i < 32; i++)
            if ((n >>> i & 1) != 0)
              num++;
          return num;
        };
        Typr$1._lctf.readClassDef = function(data, offset) {
          var bin = Typr$1._bin;
          var obj = [];
          var format = bin.readUshort(data, offset);
          offset += 2;
          if (format == 1) {
            var startGlyph = bin.readUshort(data, offset);
            offset += 2;
            var glyphCount = bin.readUshort(data, offset);
            offset += 2;
            for (var i = 0; i < glyphCount; i++) {
              obj.push(startGlyph + i);
              obj.push(startGlyph + i);
              obj.push(bin.readUshort(data, offset));
              offset += 2;
            }
          }
          if (format == 2) {
            var count = bin.readUshort(data, offset);
            offset += 2;
            for (var i = 0; i < count; i++) {
              obj.push(bin.readUshort(data, offset));
              offset += 2;
              obj.push(bin.readUshort(data, offset));
              offset += 2;
              obj.push(bin.readUshort(data, offset));
              offset += 2;
            }
          }
          return obj;
        };
        Typr$1._lctf.getInterval = function(tab, val) {
          for (var i = 0; i < tab.length; i += 3) {
            var start = tab[i], end = tab[i + 1];
            tab[i + 2];
            if (start <= val && val <= end)
              return i;
          }
          return -1;
        };
        Typr$1._lctf.readCoverage = function(data, offset) {
          var bin = Typr$1._bin;
          var cvg = {};
          cvg.fmt = bin.readUshort(data, offset);
          offset += 2;
          var count = bin.readUshort(data, offset);
          offset += 2;
          if (cvg.fmt == 1)
            cvg.tab = bin.readUshorts(data, offset, count);
          if (cvg.fmt == 2)
            cvg.tab = bin.readUshorts(data, offset, count * 3);
          return cvg;
        };
        Typr$1._lctf.coverageIndex = function(cvg, val) {
          var tab = cvg.tab;
          if (cvg.fmt == 1)
            return tab.indexOf(val);
          if (cvg.fmt == 2) {
            var ind = Typr$1._lctf.getInterval(tab, val);
            if (ind != -1)
              return tab[ind + 2] + (val - tab[ind]);
          }
          return -1;
        };
        Typr$1._lctf.readFeatureList = function(data, offset) {
          var bin = Typr$1._bin;
          var offset0 = offset;
          var obj = [];
          var count = bin.readUshort(data, offset);
          offset += 2;
          for (var i = 0; i < count; i++) {
            var tag = bin.readASCII(data, offset, 4);
            offset += 4;
            var noff = bin.readUshort(data, offset);
            offset += 2;
            var feat = Typr$1._lctf.readFeatureTable(data, offset0 + noff);
            feat.tag = tag.trim();
            obj.push(feat);
          }
          return obj;
        };
        Typr$1._lctf.readFeatureTable = function(data, offset) {
          var bin = Typr$1._bin;
          var offset0 = offset;
          var feat = {};
          var featureParams = bin.readUshort(data, offset);
          offset += 2;
          if (featureParams > 0) {
            feat.featureParams = offset0 + featureParams;
          }
          var lookupCount = bin.readUshort(data, offset);
          offset += 2;
          feat.tab = [];
          for (var i = 0; i < lookupCount; i++)
            feat.tab.push(bin.readUshort(data, offset + 2 * i));
          return feat;
        };
        Typr$1._lctf.readScriptList = function(data, offset) {
          var bin = Typr$1._bin;
          var offset0 = offset;
          var obj = {};
          var count = bin.readUshort(data, offset);
          offset += 2;
          for (var i = 0; i < count; i++) {
            var tag = bin.readASCII(data, offset, 4);
            offset += 4;
            var noff = bin.readUshort(data, offset);
            offset += 2;
            obj[tag.trim()] = Typr$1._lctf.readScriptTable(data, offset0 + noff);
          }
          return obj;
        };
        Typr$1._lctf.readScriptTable = function(data, offset) {
          var bin = Typr$1._bin;
          var offset0 = offset;
          var obj = {};
          var defLangSysOff = bin.readUshort(data, offset);
          offset += 2;
          if (defLangSysOff > 0) {
            obj["default"] = Typr$1._lctf.readLangSysTable(data, offset0 + defLangSysOff);
          }
          var langSysCount = bin.readUshort(data, offset);
          offset += 2;
          for (var i = 0; i < langSysCount; i++) {
            var tag = bin.readASCII(data, offset, 4);
            offset += 4;
            var langSysOff = bin.readUshort(data, offset);
            offset += 2;
            obj[tag.trim()] = Typr$1._lctf.readLangSysTable(data, offset0 + langSysOff);
          }
          return obj;
        };
        Typr$1._lctf.readLangSysTable = function(data, offset) {
          var bin = Typr$1._bin;
          var obj = {};
          bin.readUshort(data, offset);
          offset += 2;
          obj.reqFeature = bin.readUshort(data, offset);
          offset += 2;
          var featureCount = bin.readUshort(data, offset);
          offset += 2;
          obj.features = bin.readUshorts(data, offset, featureCount);
          return obj;
        };
        Typr$1.CFF = {};
        Typr$1.CFF.parse = function(data, offset, length) {
          var bin = Typr$1._bin;
          data = new Uint8Array(data.buffer, offset, length);
          offset = 0;
          data[offset];
          offset++;
          data[offset];
          offset++;
          data[offset];
          offset++;
          data[offset];
          offset++;
          var ninds = [];
          offset = Typr$1.CFF.readIndex(data, offset, ninds);
          var names = [];
          for (var i = 0; i < ninds.length - 1; i++)
            names.push(bin.readASCII(data, offset + ninds[i], ninds[i + 1] - ninds[i]));
          offset += ninds[ninds.length - 1];
          var tdinds = [];
          offset = Typr$1.CFF.readIndex(data, offset, tdinds);
          var topDicts = [];
          for (var i = 0; i < tdinds.length - 1; i++)
            topDicts.push(Typr$1.CFF.readDict(data, offset + tdinds[i], offset + tdinds[i + 1]));
          offset += tdinds[tdinds.length - 1];
          var topdict = topDicts[0];
          var sinds = [];
          offset = Typr$1.CFF.readIndex(data, offset, sinds);
          var strings = [];
          for (var i = 0; i < sinds.length - 1; i++)
            strings.push(bin.readASCII(data, offset + sinds[i], sinds[i + 1] - sinds[i]));
          offset += sinds[sinds.length - 1];
          Typr$1.CFF.readSubrs(data, offset, topdict);
          if (topdict.CharStrings) {
            offset = topdict.CharStrings;
            var sinds = [];
            offset = Typr$1.CFF.readIndex(data, offset, sinds);
            var cstr = [];
            for (var i = 0; i < sinds.length - 1; i++)
              cstr.push(bin.readBytes(data, offset + sinds[i], sinds[i + 1] - sinds[i]));
            topdict.CharStrings = cstr;
          }
          if (topdict.ROS) {
            offset = topdict.FDArray;
            var fdind = [];
            offset = Typr$1.CFF.readIndex(data, offset, fdind);
            topdict.FDArray = [];
            for (var i = 0; i < fdind.length - 1; i++) {
              var dict = Typr$1.CFF.readDict(data, offset + fdind[i], offset + fdind[i + 1]);
              Typr$1.CFF._readFDict(data, dict, strings);
              topdict.FDArray.push(dict);
            }
            offset += fdind[fdind.length - 1];
            offset = topdict.FDSelect;
            topdict.FDSelect = [];
            var fmt = data[offset];
            offset++;
            if (fmt == 3) {
              var rns = bin.readUshort(data, offset);
              offset += 2;
              for (var i = 0; i < rns + 1; i++) {
                topdict.FDSelect.push(bin.readUshort(data, offset), data[offset + 2]);
                offset += 3;
              }
            } else
              throw fmt;
          }
          if (topdict.Encoding)
            topdict.Encoding = Typr$1.CFF.readEncoding(data, topdict.Encoding, topdict.CharStrings.length);
          if (topdict.charset)
            topdict.charset = Typr$1.CFF.readCharset(data, topdict.charset, topdict.CharStrings.length);
          Typr$1.CFF._readFDict(data, topdict, strings);
          return topdict;
        };
        Typr$1.CFF._readFDict = function(data, dict, ss) {
          var offset;
          if (dict.Private) {
            offset = dict.Private[1];
            dict.Private = Typr$1.CFF.readDict(data, offset, offset + dict.Private[0]);
            if (dict.Private.Subrs)
              Typr$1.CFF.readSubrs(data, offset + dict.Private.Subrs, dict.Private);
          }
          for (var p in dict)
            if (["FamilyName", "FontName", "FullName", "Notice", "version", "Copyright"].indexOf(p) != -1)
              dict[p] = ss[dict[p] - 426 + 35];
        };
        Typr$1.CFF.readSubrs = function(data, offset, obj) {
          var bin = Typr$1._bin;
          var gsubinds = [];
          offset = Typr$1.CFF.readIndex(data, offset, gsubinds);
          var bias, nSubrs = gsubinds.length;
          if (nSubrs < 1240)
            bias = 107;
          else if (nSubrs < 33900)
            bias = 1131;
          else
            bias = 32768;
          obj.Bias = bias;
          obj.Subrs = [];
          for (var i = 0; i < gsubinds.length - 1; i++)
            obj.Subrs.push(bin.readBytes(data, offset + gsubinds[i], gsubinds[i + 1] - gsubinds[i]));
        };
        Typr$1.CFF.tableSE = [
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9,
          10,
          11,
          12,
          13,
          14,
          15,
          16,
          17,
          18,
          19,
          20,
          21,
          22,
          23,
          24,
          25,
          26,
          27,
          28,
          29,
          30,
          31,
          32,
          33,
          34,
          35,
          36,
          37,
          38,
          39,
          40,
          41,
          42,
          43,
          44,
          45,
          46,
          47,
          48,
          49,
          50,
          51,
          52,
          53,
          54,
          55,
          56,
          57,
          58,
          59,
          60,
          61,
          62,
          63,
          64,
          65,
          66,
          67,
          68,
          69,
          70,
          71,
          72,
          73,
          74,
          75,
          76,
          77,
          78,
          79,
          80,
          81,
          82,
          83,
          84,
          85,
          86,
          87,
          88,
          89,
          90,
          91,
          92,
          93,
          94,
          95,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          96,
          97,
          98,
          99,
          100,
          101,
          102,
          103,
          104,
          105,
          106,
          107,
          108,
          109,
          110,
          0,
          111,
          112,
          113,
          114,
          0,
          115,
          116,
          117,
          118,
          119,
          120,
          121,
          122,
          0,
          123,
          0,
          124,
          125,
          126,
          127,
          128,
          129,
          130,
          131,
          0,
          132,
          133,
          0,
          134,
          135,
          136,
          137,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          0,
          138,
          0,
          139,
          0,
          0,
          0,
          0,
          140,
          141,
          142,
          143,
          0,
          0,
          0,
          0,
          0,
          144,
          0,
          0,
          0,
          145,
          0,
          0,
          146,
          147,
          148,
          149,
          0,
          0,
          0,
          0
        ];
        Typr$1.CFF.glyphByUnicode = function(cff, code) {
          for (var i = 0; i < cff.charset.length; i++)
            if (cff.charset[i] == code)
              return i;
          return -1;
        };
        Typr$1.CFF.glyphBySE = function(cff, charcode) {
          if (charcode < 0 || charcode > 255)
            return -1;
          return Typr$1.CFF.glyphByUnicode(cff, Typr$1.CFF.tableSE[charcode]);
        };
        Typr$1.CFF.readEncoding = function(data, offset, num) {
          Typr$1._bin;
          var array = [".notdef"];
          var format = data[offset];
          offset++;
          if (format == 0) {
            var nCodes = data[offset];
            offset++;
            for (var i = 0; i < nCodes; i++)
              array.push(data[offset + i]);
          } else
            throw "error: unknown encoding format: " + format;
          return array;
        };
        Typr$1.CFF.readCharset = function(data, offset, num) {
          var bin = Typr$1._bin;
          var charset = [".notdef"];
          var format = data[offset];
          offset++;
          if (format == 0) {
            for (var i = 0; i < num; i++) {
              var first = bin.readUshort(data, offset);
              offset += 2;
              charset.push(first);
            }
          } else if (format == 1 || format == 2) {
            while (charset.length < num) {
              var first = bin.readUshort(data, offset);
              offset += 2;
              var nLeft = 0;
              if (format == 1) {
                nLeft = data[offset];
                offset++;
              } else {
                nLeft = bin.readUshort(data, offset);
                offset += 2;
              }
              for (var i = 0; i <= nLeft; i++) {
                charset.push(first);
                first++;
              }
            }
          } else
            throw "error: format: " + format;
          return charset;
        };
        Typr$1.CFF.readIndex = function(data, offset, inds) {
          var bin = Typr$1._bin;
          var count = bin.readUshort(data, offset) + 1;
          offset += 2;
          var offsize = data[offset];
          offset++;
          if (offsize == 1)
            for (var i = 0; i < count; i++)
              inds.push(data[offset + i]);
          else if (offsize == 2)
            for (var i = 0; i < count; i++)
              inds.push(bin.readUshort(data, offset + i * 2));
          else if (offsize == 3)
            for (var i = 0; i < count; i++)
              inds.push(bin.readUint(data, offset + i * 3 - 1) & 16777215);
          else if (count != 1)
            throw "unsupported offset size: " + offsize + ", count: " + count;
          offset += count * offsize;
          return offset - 1;
        };
        Typr$1.CFF.getCharString = function(data, offset, o) {
          var bin = Typr$1._bin;
          var b0 = data[offset], b1 = data[offset + 1];
          data[offset + 2];
          data[offset + 3];
          data[offset + 4];
          var vs = 1;
          var op = null, val = null;
          if (b0 <= 20) {
            op = b0;
            vs = 1;
          }
          if (b0 == 12) {
            op = b0 * 100 + b1;
            vs = 2;
          }
          if (21 <= b0 && b0 <= 27) {
            op = b0;
            vs = 1;
          }
          if (b0 == 28) {
            val = bin.readShort(data, offset + 1);
            vs = 3;
          }
          if (29 <= b0 && b0 <= 31) {
            op = b0;
            vs = 1;
          }
          if (32 <= b0 && b0 <= 246) {
            val = b0 - 139;
            vs = 1;
          }
          if (247 <= b0 && b0 <= 250) {
            val = (b0 - 247) * 256 + b1 + 108;
            vs = 2;
          }
          if (251 <= b0 && b0 <= 254) {
            val = -(b0 - 251) * 256 - b1 - 108;
            vs = 2;
          }
          if (b0 == 255) {
            val = bin.readInt(data, offset + 1) / 65535;
            vs = 5;
          }
          o.val = val != null ? val : "o" + op;
          o.size = vs;
        };
        Typr$1.CFF.readCharString = function(data, offset, length) {
          var end = offset + length;
          var bin = Typr$1._bin;
          var arr = [];
          while (offset < end) {
            var b0 = data[offset], b1 = data[offset + 1];
            data[offset + 2];
            data[offset + 3];
            data[offset + 4];
            var vs = 1;
            var op = null, val = null;
            if (b0 <= 20) {
              op = b0;
              vs = 1;
            }
            if (b0 == 12) {
              op = b0 * 100 + b1;
              vs = 2;
            }
            if (b0 == 19 || b0 == 20) {
              op = b0;
              vs = 2;
            }
            if (21 <= b0 && b0 <= 27) {
              op = b0;
              vs = 1;
            }
            if (b0 == 28) {
              val = bin.readShort(data, offset + 1);
              vs = 3;
            }
            if (29 <= b0 && b0 <= 31) {
              op = b0;
              vs = 1;
            }
            if (32 <= b0 && b0 <= 246) {
              val = b0 - 139;
              vs = 1;
            }
            if (247 <= b0 && b0 <= 250) {
              val = (b0 - 247) * 256 + b1 + 108;
              vs = 2;
            }
            if (251 <= b0 && b0 <= 254) {
              val = -(b0 - 251) * 256 - b1 - 108;
              vs = 2;
            }
            if (b0 == 255) {
              val = bin.readInt(data, offset + 1) / 65535;
              vs = 5;
            }
            arr.push(val != null ? val : "o" + op);
            offset += vs;
          }
          return arr;
        };
        Typr$1.CFF.readDict = function(data, offset, end) {
          var bin = Typr$1._bin;
          var dict = {};
          var carr = [];
          while (offset < end) {
            var b0 = data[offset], b1 = data[offset + 1];
            data[offset + 2];
            data[offset + 3];
            data[offset + 4];
            var vs = 1;
            var key = null, val = null;
            if (b0 == 28) {
              val = bin.readShort(data, offset + 1);
              vs = 3;
            }
            if (b0 == 29) {
              val = bin.readInt(data, offset + 1);
              vs = 5;
            }
            if (32 <= b0 && b0 <= 246) {
              val = b0 - 139;
              vs = 1;
            }
            if (247 <= b0 && b0 <= 250) {
              val = (b0 - 247) * 256 + b1 + 108;
              vs = 2;
            }
            if (251 <= b0 && b0 <= 254) {
              val = -(b0 - 251) * 256 - b1 - 108;
              vs = 2;
            }
            if (b0 == 255) {
              val = bin.readInt(data, offset + 1) / 65535;
              vs = 5;
              throw "unknown number";
            }
            if (b0 == 30) {
              var nibs = [];
              vs = 1;
              while (true) {
                var b = data[offset + vs];
                vs++;
                var nib0 = b >> 4, nib1 = b & 15;
                if (nib0 != 15)
                  nibs.push(nib0);
                if (nib1 != 15)
                  nibs.push(nib1);
                if (nib1 == 15)
                  break;
              }
              var s = "";
              var chars = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, ".", "e", "e-", "reserved", "-", "endOfNumber"];
              for (var i = 0; i < nibs.length; i++)
                s += chars[nibs[i]];
              val = parseFloat(s);
            }
            if (b0 <= 21) {
              var keys = [
                "version",
                "Notice",
                "FullName",
                "FamilyName",
                "Weight",
                "FontBBox",
                "BlueValues",
                "OtherBlues",
                "FamilyBlues",
                "FamilyOtherBlues",
                "StdHW",
                "StdVW",
                "escape",
                "UniqueID",
                "XUID",
                "charset",
                "Encoding",
                "CharStrings",
                "Private",
                "Subrs",
                "defaultWidthX",
                "nominalWidthX"
              ];
              key = keys[b0];
              vs = 1;
              if (b0 == 12) {
                var keys = [
                  "Copyright",
                  "isFixedPitch",
                  "ItalicAngle",
                  "UnderlinePosition",
                  "UnderlineThickness",
                  "PaintType",
                  "CharstringType",
                  "FontMatrix",
                  "StrokeWidth",
                  "BlueScale",
                  "BlueShift",
                  "BlueFuzz",
                  "StemSnapH",
                  "StemSnapV",
                  "ForceBold",
                  0,
                  0,
                  "LanguageGroup",
                  "ExpansionFactor",
                  "initialRandomSeed",
                  "SyntheticBase",
                  "PostScript",
                  "BaseFontName",
                  "BaseFontBlend",
                  0,
                  0,
                  0,
                  0,
                  0,
                  0,
                  "ROS",
                  "CIDFontVersion",
                  "CIDFontRevision",
                  "CIDFontType",
                  "CIDCount",
                  "UIDBase",
                  "FDArray",
                  "FDSelect",
                  "FontName"
                ];
                key = keys[b1];
                vs = 2;
              }
            }
            if (key != null) {
              dict[key] = carr.length == 1 ? carr[0] : carr;
              carr = [];
            } else
              carr.push(val);
            offset += vs;
          }
          return dict;
        };
        Typr$1.cmap = {};
        Typr$1.cmap.parse = function(data, offset, length) {
          data = new Uint8Array(data.buffer, offset, length);
          offset = 0;
          var bin = Typr$1._bin;
          var obj = {};
          bin.readUshort(data, offset);
          offset += 2;
          var numTables = bin.readUshort(data, offset);
          offset += 2;
          var offs = [];
          obj.tables = [];
          for (var i = 0; i < numTables; i++) {
            var platformID = bin.readUshort(data, offset);
            offset += 2;
            var encodingID = bin.readUshort(data, offset);
            offset += 2;
            var noffset = bin.readUint(data, offset);
            offset += 4;
            var id = "p" + platformID + "e" + encodingID;
            var tind = offs.indexOf(noffset);
            if (tind == -1) {
              tind = obj.tables.length;
              var subt;
              offs.push(noffset);
              var format = bin.readUshort(data, noffset);
              if (format == 0)
                subt = Typr$1.cmap.parse0(data, noffset);
              else if (format == 4)
                subt = Typr$1.cmap.parse4(data, noffset);
              else if (format == 6)
                subt = Typr$1.cmap.parse6(data, noffset);
              else if (format == 12)
                subt = Typr$1.cmap.parse12(data, noffset);
              else
                console.warn("unknown format: " + format, platformID, encodingID, noffset);
              obj.tables.push(subt);
            }
            if (obj[id] != null)
              throw "multiple tables for one platform+encoding";
            obj[id] = tind;
          }
          return obj;
        };
        Typr$1.cmap.parse0 = function(data, offset) {
          var bin = Typr$1._bin;
          var obj = {};
          obj.format = bin.readUshort(data, offset);
          offset += 2;
          var len = bin.readUshort(data, offset);
          offset += 2;
          bin.readUshort(data, offset);
          offset += 2;
          obj.map = [];
          for (var i = 0; i < len - 6; i++)
            obj.map.push(data[offset + i]);
          return obj;
        };
        Typr$1.cmap.parse4 = function(data, offset) {
          var bin = Typr$1._bin;
          var offset0 = offset;
          var obj = {};
          obj.format = bin.readUshort(data, offset);
          offset += 2;
          var length = bin.readUshort(data, offset);
          offset += 2;
          bin.readUshort(data, offset);
          offset += 2;
          var segCountX2 = bin.readUshort(data, offset);
          offset += 2;
          var segCount = segCountX2 / 2;
          obj.searchRange = bin.readUshort(data, offset);
          offset += 2;
          obj.entrySelector = bin.readUshort(data, offset);
          offset += 2;
          obj.rangeShift = bin.readUshort(data, offset);
          offset += 2;
          obj.endCount = bin.readUshorts(data, offset, segCount);
          offset += segCount * 2;
          offset += 2;
          obj.startCount = bin.readUshorts(data, offset, segCount);
          offset += segCount * 2;
          obj.idDelta = [];
          for (var i = 0; i < segCount; i++) {
            obj.idDelta.push(bin.readShort(data, offset));
            offset += 2;
          }
          obj.idRangeOffset = bin.readUshorts(data, offset, segCount);
          offset += segCount * 2;
          obj.glyphIdArray = [];
          while (offset < offset0 + length) {
            obj.glyphIdArray.push(bin.readUshort(data, offset));
            offset += 2;
          }
          return obj;
        };
        Typr$1.cmap.parse6 = function(data, offset) {
          var bin = Typr$1._bin;
          var obj = {};
          obj.format = bin.readUshort(data, offset);
          offset += 2;
          bin.readUshort(data, offset);
          offset += 2;
          bin.readUshort(data, offset);
          offset += 2;
          obj.firstCode = bin.readUshort(data, offset);
          offset += 2;
          var entryCount = bin.readUshort(data, offset);
          offset += 2;
          obj.glyphIdArray = [];
          for (var i = 0; i < entryCount; i++) {
            obj.glyphIdArray.push(bin.readUshort(data, offset));
            offset += 2;
          }
          return obj;
        };
        Typr$1.cmap.parse12 = function(data, offset) {
          var bin = Typr$1._bin;
          var obj = {};
          obj.format = bin.readUshort(data, offset);
          offset += 2;
          offset += 2;
          bin.readUint(data, offset);
          offset += 4;
          bin.readUint(data, offset);
          offset += 4;
          var nGroups = bin.readUint(data, offset);
          offset += 4;
          obj.groups = [];
          for (var i = 0; i < nGroups; i++) {
            var off = offset + i * 12;
            var startCharCode = bin.readUint(data, off + 0);
            var endCharCode = bin.readUint(data, off + 4);
            var startGlyphID = bin.readUint(data, off + 8);
            obj.groups.push([startCharCode, endCharCode, startGlyphID]);
          }
          return obj;
        };
        Typr$1.glyf = {};
        Typr$1.glyf.parse = function(data, offset, length, font) {
          var obj = [];
          for (var g = 0; g < font.maxp.numGlyphs; g++)
            obj.push(null);
          return obj;
        };
        Typr$1.glyf._parseGlyf = function(font, g) {
          var bin = Typr$1._bin;
          var data = font._data;
          var offset = Typr$1._tabOffset(data, "glyf", font._offset) + font.loca[g];
          if (font.loca[g] == font.loca[g + 1])
            return null;
          var gl = {};
          gl.noc = bin.readShort(data, offset);
          offset += 2;
          gl.xMin = bin.readShort(data, offset);
          offset += 2;
          gl.yMin = bin.readShort(data, offset);
          offset += 2;
          gl.xMax = bin.readShort(data, offset);
          offset += 2;
          gl.yMax = bin.readShort(data, offset);
          offset += 2;
          if (gl.xMin >= gl.xMax || gl.yMin >= gl.yMax)
            return null;
          if (gl.noc > 0) {
            gl.endPts = [];
            for (var i = 0; i < gl.noc; i++) {
              gl.endPts.push(bin.readUshort(data, offset));
              offset += 2;
            }
            var instructionLength = bin.readUshort(data, offset);
            offset += 2;
            if (data.length - offset < instructionLength)
              return null;
            gl.instructions = bin.readBytes(data, offset, instructionLength);
            offset += instructionLength;
            var crdnum = gl.endPts[gl.noc - 1] + 1;
            gl.flags = [];
            for (var i = 0; i < crdnum; i++) {
              var flag = data[offset];
              offset++;
              gl.flags.push(flag);
              if ((flag & 8) != 0) {
                var rep = data[offset];
                offset++;
                for (var j = 0; j < rep; j++) {
                  gl.flags.push(flag);
                  i++;
                }
              }
            }
            gl.xs = [];
            for (var i = 0; i < crdnum; i++) {
              var i8 = (gl.flags[i] & 2) != 0, same = (gl.flags[i] & 16) != 0;
              if (i8) {
                gl.xs.push(same ? data[offset] : -data[offset]);
                offset++;
              } else {
                if (same)
                  gl.xs.push(0);
                else {
                  gl.xs.push(bin.readShort(data, offset));
                  offset += 2;
                }
              }
            }
            gl.ys = [];
            for (var i = 0; i < crdnum; i++) {
              var i8 = (gl.flags[i] & 4) != 0, same = (gl.flags[i] & 32) != 0;
              if (i8) {
                gl.ys.push(same ? data[offset] : -data[offset]);
                offset++;
              } else {
                if (same)
                  gl.ys.push(0);
                else {
                  gl.ys.push(bin.readShort(data, offset));
                  offset += 2;
                }
              }
            }
            var x = 0, y = 0;
            for (var i = 0; i < crdnum; i++) {
              x += gl.xs[i];
              y += gl.ys[i];
              gl.xs[i] = x;
              gl.ys[i] = y;
            }
          } else {
            var ARG_1_AND_2_ARE_WORDS = 1 << 0;
            var ARGS_ARE_XY_VALUES = 1 << 1;
            var WE_HAVE_A_SCALE = 1 << 3;
            var MORE_COMPONENTS = 1 << 5;
            var WE_HAVE_AN_X_AND_Y_SCALE = 1 << 6;
            var WE_HAVE_A_TWO_BY_TWO = 1 << 7;
            var WE_HAVE_INSTRUCTIONS = 1 << 8;
            gl.parts = [];
            var flags;
            do {
              flags = bin.readUshort(data, offset);
              offset += 2;
              var part = { m: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 }, p1: -1, p2: -1 };
              gl.parts.push(part);
              part.glyphIndex = bin.readUshort(data, offset);
              offset += 2;
              if (flags & ARG_1_AND_2_ARE_WORDS) {
                var arg1 = bin.readShort(data, offset);
                offset += 2;
                var arg2 = bin.readShort(data, offset);
                offset += 2;
              } else {
                var arg1 = bin.readInt8(data, offset);
                offset++;
                var arg2 = bin.readInt8(data, offset);
                offset++;
              }
              if (flags & ARGS_ARE_XY_VALUES) {
                part.m.tx = arg1;
                part.m.ty = arg2;
              } else {
                part.p1 = arg1;
                part.p2 = arg2;
              }
              if (flags & WE_HAVE_A_SCALE) {
                part.m.a = part.m.d = bin.readF2dot14(data, offset);
                offset += 2;
              } else if (flags & WE_HAVE_AN_X_AND_Y_SCALE) {
                part.m.a = bin.readF2dot14(data, offset);
                offset += 2;
                part.m.d = bin.readF2dot14(data, offset);
                offset += 2;
              } else if (flags & WE_HAVE_A_TWO_BY_TWO) {
                part.m.a = bin.readF2dot14(data, offset);
                offset += 2;
                part.m.b = bin.readF2dot14(data, offset);
                offset += 2;
                part.m.c = bin.readF2dot14(data, offset);
                offset += 2;
                part.m.d = bin.readF2dot14(data, offset);
                offset += 2;
              }
            } while (flags & MORE_COMPONENTS);
            if (flags & WE_HAVE_INSTRUCTIONS) {
              var numInstr = bin.readUshort(data, offset);
              offset += 2;
              gl.instr = [];
              for (var i = 0; i < numInstr; i++) {
                gl.instr.push(data[offset]);
                offset++;
              }
            }
          }
          return gl;
        };
        Typr$1.GPOS = {};
        Typr$1.GPOS.parse = function(data, offset, length, font) {
          return Typr$1._lctf.parse(data, offset, length, font, Typr$1.GPOS.subt);
        };
        Typr$1.GPOS.subt = function(data, ltype, offset, ltable) {
          var bin = Typr$1._bin, offset0 = offset, tab = {};
          tab.fmt = bin.readUshort(data, offset);
          offset += 2;
          if (ltype == 1 || ltype == 2 || ltype == 3 || ltype == 7 || ltype == 8 && tab.fmt <= 2) {
            var covOff = bin.readUshort(data, offset);
            offset += 2;
            tab.coverage = Typr$1._lctf.readCoverage(data, covOff + offset0);
          }
          if (ltype == 1 && tab.fmt == 1) {
            var valFmt1 = bin.readUshort(data, offset);
            offset += 2;
            var ones1 = Typr$1._lctf.numOfOnes(valFmt1);
            if (valFmt1 != 0)
              tab.pos = Typr$1.GPOS.readValueRecord(data, offset, valFmt1);
          } else if (ltype == 2 && tab.fmt >= 1 && tab.fmt <= 2) {
            var valFmt1 = bin.readUshort(data, offset);
            offset += 2;
            var valFmt2 = bin.readUshort(data, offset);
            offset += 2;
            var ones1 = Typr$1._lctf.numOfOnes(valFmt1);
            var ones2 = Typr$1._lctf.numOfOnes(valFmt2);
            if (tab.fmt == 1) {
              tab.pairsets = [];
              var psc = bin.readUshort(data, offset);
              offset += 2;
              for (var i = 0; i < psc; i++) {
                var psoff = offset0 + bin.readUshort(data, offset);
                offset += 2;
                var pvc = bin.readUshort(data, psoff);
                psoff += 2;
                var arr = [];
                for (var j = 0; j < pvc; j++) {
                  var gid2 = bin.readUshort(data, psoff);
                  psoff += 2;
                  var value1, value2;
                  if (valFmt1 != 0) {
                    value1 = Typr$1.GPOS.readValueRecord(data, psoff, valFmt1);
                    psoff += ones1 * 2;
                  }
                  if (valFmt2 != 0) {
                    value2 = Typr$1.GPOS.readValueRecord(data, psoff, valFmt2);
                    psoff += ones2 * 2;
                  }
                  arr.push({ gid2, val1: value1, val2: value2 });
                }
                tab.pairsets.push(arr);
              }
            }
            if (tab.fmt == 2) {
              var classDef1 = bin.readUshort(data, offset);
              offset += 2;
              var classDef2 = bin.readUshort(data, offset);
              offset += 2;
              var class1Count = bin.readUshort(data, offset);
              offset += 2;
              var class2Count = bin.readUshort(data, offset);
              offset += 2;
              tab.classDef1 = Typr$1._lctf.readClassDef(data, offset0 + classDef1);
              tab.classDef2 = Typr$1._lctf.readClassDef(data, offset0 + classDef2);
              tab.matrix = [];
              for (var i = 0; i < class1Count; i++) {
                var row = [];
                for (var j = 0; j < class2Count; j++) {
                  var value1 = null, value2 = null;
                  if (valFmt1 != 0) {
                    value1 = Typr$1.GPOS.readValueRecord(data, offset, valFmt1);
                    offset += ones1 * 2;
                  }
                  if (valFmt2 != 0) {
                    value2 = Typr$1.GPOS.readValueRecord(data, offset, valFmt2);
                    offset += ones2 * 2;
                  }
                  row.push({ val1: value1, val2: value2 });
                }
                tab.matrix.push(row);
              }
            }
          } else if (ltype == 9 && tab.fmt == 1) {
            var extType = bin.readUshort(data, offset);
            offset += 2;
            var extOffset = bin.readUint(data, offset);
            offset += 4;
            if (ltable.ltype == 9) {
              ltable.ltype = extType;
            } else if (ltable.ltype != extType) {
              throw "invalid extension substitution";
            }
            return Typr$1.GPOS.subt(data, ltable.ltype, offset0 + extOffset);
          } else
            console.warn("unsupported GPOS table LookupType", ltype, "format", tab.fmt);
          return tab;
        };
        Typr$1.GPOS.readValueRecord = function(data, offset, valFmt) {
          var bin = Typr$1._bin;
          var arr = [];
          arr.push(valFmt & 1 ? bin.readShort(data, offset) : 0);
          offset += valFmt & 1 ? 2 : 0;
          arr.push(valFmt & 2 ? bin.readShort(data, offset) : 0);
          offset += valFmt & 2 ? 2 : 0;
          arr.push(valFmt & 4 ? bin.readShort(data, offset) : 0);
          offset += valFmt & 4 ? 2 : 0;
          arr.push(valFmt & 8 ? bin.readShort(data, offset) : 0);
          offset += valFmt & 8 ? 2 : 0;
          return arr;
        };
        Typr$1.GSUB = {};
        Typr$1.GSUB.parse = function(data, offset, length, font) {
          return Typr$1._lctf.parse(data, offset, length, font, Typr$1.GSUB.subt);
        };
        Typr$1.GSUB.subt = function(data, ltype, offset, ltable) {
          var bin = Typr$1._bin, offset0 = offset, tab = {};
          tab.fmt = bin.readUshort(data, offset);
          offset += 2;
          if (ltype != 1 && ltype != 4 && ltype != 5 && ltype != 6)
            return null;
          if (ltype == 1 || ltype == 4 || ltype == 5 && tab.fmt <= 2 || ltype == 6 && tab.fmt <= 2) {
            var covOff = bin.readUshort(data, offset);
            offset += 2;
            tab.coverage = Typr$1._lctf.readCoverage(data, offset0 + covOff);
          }
          if (ltype == 1 && tab.fmt >= 1 && tab.fmt <= 2) {
            if (tab.fmt == 1) {
              tab.delta = bin.readShort(data, offset);
              offset += 2;
            } else if (tab.fmt == 2) {
              var cnt = bin.readUshort(data, offset);
              offset += 2;
              tab.newg = bin.readUshorts(data, offset, cnt);
              offset += tab.newg.length * 2;
            }
          } else if (ltype == 4) {
            tab.vals = [];
            var cnt = bin.readUshort(data, offset);
            offset += 2;
            for (var i = 0; i < cnt; i++) {
              var loff = bin.readUshort(data, offset);
              offset += 2;
              tab.vals.push(Typr$1.GSUB.readLigatureSet(data, offset0 + loff));
            }
          } else if (ltype == 5 && tab.fmt == 2) {
            if (tab.fmt == 2) {
              var cDefOffset = bin.readUshort(data, offset);
              offset += 2;
              tab.cDef = Typr$1._lctf.readClassDef(data, offset0 + cDefOffset);
              tab.scset = [];
              var subClassSetCount = bin.readUshort(data, offset);
              offset += 2;
              for (var i = 0; i < subClassSetCount; i++) {
                var scsOff = bin.readUshort(data, offset);
                offset += 2;
                tab.scset.push(scsOff == 0 ? null : Typr$1.GSUB.readSubClassSet(data, offset0 + scsOff));
              }
            }
          } else if (ltype == 6 && tab.fmt == 3) {
            if (tab.fmt == 3) {
              for (var i = 0; i < 3; i++) {
                var cnt = bin.readUshort(data, offset);
                offset += 2;
                var cvgs = [];
                for (var j = 0; j < cnt; j++)
                  cvgs.push(Typr$1._lctf.readCoverage(data, offset0 + bin.readUshort(data, offset + j * 2)));
                offset += cnt * 2;
                if (i == 0)
                  tab.backCvg = cvgs;
                if (i == 1)
                  tab.inptCvg = cvgs;
                if (i == 2)
                  tab.ahedCvg = cvgs;
              }
              var cnt = bin.readUshort(data, offset);
              offset += 2;
              tab.lookupRec = Typr$1.GSUB.readSubstLookupRecords(data, offset, cnt);
            }
          } else if (ltype == 7 && tab.fmt == 1) {
            var extType = bin.readUshort(data, offset);
            offset += 2;
            var extOffset = bin.readUint(data, offset);
            offset += 4;
            if (ltable.ltype == 9) {
              ltable.ltype = extType;
            } else if (ltable.ltype != extType) {
              throw "invalid extension substitution";
            }
            return Typr$1.GSUB.subt(data, ltable.ltype, offset0 + extOffset);
          } else
            console.warn("unsupported GSUB table LookupType", ltype, "format", tab.fmt);
          return tab;
        };
        Typr$1.GSUB.readSubClassSet = function(data, offset) {
          var rUs = Typr$1._bin.readUshort, offset0 = offset, lset = [];
          var cnt = rUs(data, offset);
          offset += 2;
          for (var i = 0; i < cnt; i++) {
            var loff = rUs(data, offset);
            offset += 2;
            lset.push(Typr$1.GSUB.readSubClassRule(data, offset0 + loff));
          }
          return lset;
        };
        Typr$1.GSUB.readSubClassRule = function(data, offset) {
          var rUs = Typr$1._bin.readUshort, rule = {};
          var gcount = rUs(data, offset);
          offset += 2;
          var scount = rUs(data, offset);
          offset += 2;
          rule.input = [];
          for (var i = 0; i < gcount - 1; i++) {
            rule.input.push(rUs(data, offset));
            offset += 2;
          }
          rule.substLookupRecords = Typr$1.GSUB.readSubstLookupRecords(data, offset, scount);
          return rule;
        };
        Typr$1.GSUB.readSubstLookupRecords = function(data, offset, cnt) {
          var rUs = Typr$1._bin.readUshort;
          var out = [];
          for (var i = 0; i < cnt; i++) {
            out.push(rUs(data, offset), rUs(data, offset + 2));
            offset += 4;
          }
          return out;
        };
        Typr$1.GSUB.readChainSubClassSet = function(data, offset) {
          var bin = Typr$1._bin, offset0 = offset, lset = [];
          var cnt = bin.readUshort(data, offset);
          offset += 2;
          for (var i = 0; i < cnt; i++) {
            var loff = bin.readUshort(data, offset);
            offset += 2;
            lset.push(Typr$1.GSUB.readChainSubClassRule(data, offset0 + loff));
          }
          return lset;
        };
        Typr$1.GSUB.readChainSubClassRule = function(data, offset) {
          var bin = Typr$1._bin, rule = {};
          var pps = ["backtrack", "input", "lookahead"];
          for (var pi = 0; pi < pps.length; pi++) {
            var cnt = bin.readUshort(data, offset);
            offset += 2;
            if (pi == 1)
              cnt--;
            rule[pps[pi]] = bin.readUshorts(data, offset, cnt);
            offset += rule[pps[pi]].length * 2;
          }
          var cnt = bin.readUshort(data, offset);
          offset += 2;
          rule.subst = bin.readUshorts(data, offset, cnt * 2);
          offset += rule.subst.length * 2;
          return rule;
        };
        Typr$1.GSUB.readLigatureSet = function(data, offset) {
          var bin = Typr$1._bin, offset0 = offset, lset = [];
          var lcnt = bin.readUshort(data, offset);
          offset += 2;
          for (var j = 0; j < lcnt; j++) {
            var loff = bin.readUshort(data, offset);
            offset += 2;
            lset.push(Typr$1.GSUB.readLigature(data, offset0 + loff));
          }
          return lset;
        };
        Typr$1.GSUB.readLigature = function(data, offset) {
          var bin = Typr$1._bin, lig = { chain: [] };
          lig.nglyph = bin.readUshort(data, offset);
          offset += 2;
          var ccnt = bin.readUshort(data, offset);
          offset += 2;
          for (var k = 0; k < ccnt - 1; k++) {
            lig.chain.push(bin.readUshort(data, offset));
            offset += 2;
          }
          return lig;
        };
        Typr$1.head = {};
        Typr$1.head.parse = function(data, offset, length) {
          var bin = Typr$1._bin;
          var obj = {};
          bin.readFixed(data, offset);
          offset += 4;
          obj.fontRevision = bin.readFixed(data, offset);
          offset += 4;
          bin.readUint(data, offset);
          offset += 4;
          bin.readUint(data, offset);
          offset += 4;
          obj.flags = bin.readUshort(data, offset);
          offset += 2;
          obj.unitsPerEm = bin.readUshort(data, offset);
          offset += 2;
          obj.created = bin.readUint64(data, offset);
          offset += 8;
          obj.modified = bin.readUint64(data, offset);
          offset += 8;
          obj.xMin = bin.readShort(data, offset);
          offset += 2;
          obj.yMin = bin.readShort(data, offset);
          offset += 2;
          obj.xMax = bin.readShort(data, offset);
          offset += 2;
          obj.yMax = bin.readShort(data, offset);
          offset += 2;
          obj.macStyle = bin.readUshort(data, offset);
          offset += 2;
          obj.lowestRecPPEM = bin.readUshort(data, offset);
          offset += 2;
          obj.fontDirectionHint = bin.readShort(data, offset);
          offset += 2;
          obj.indexToLocFormat = bin.readShort(data, offset);
          offset += 2;
          obj.glyphDataFormat = bin.readShort(data, offset);
          offset += 2;
          return obj;
        };
        Typr$1.hhea = {};
        Typr$1.hhea.parse = function(data, offset, length) {
          var bin = Typr$1._bin;
          var obj = {};
          bin.readFixed(data, offset);
          offset += 4;
          obj.ascender = bin.readShort(data, offset);
          offset += 2;
          obj.descender = bin.readShort(data, offset);
          offset += 2;
          obj.lineGap = bin.readShort(data, offset);
          offset += 2;
          obj.advanceWidthMax = bin.readUshort(data, offset);
          offset += 2;
          obj.minLeftSideBearing = bin.readShort(data, offset);
          offset += 2;
          obj.minRightSideBearing = bin.readShort(data, offset);
          offset += 2;
          obj.xMaxExtent = bin.readShort(data, offset);
          offset += 2;
          obj.caretSlopeRise = bin.readShort(data, offset);
          offset += 2;
          obj.caretSlopeRun = bin.readShort(data, offset);
          offset += 2;
          obj.caretOffset = bin.readShort(data, offset);
          offset += 2;
          offset += 4 * 2;
          obj.metricDataFormat = bin.readShort(data, offset);
          offset += 2;
          obj.numberOfHMetrics = bin.readUshort(data, offset);
          offset += 2;
          return obj;
        };
        Typr$1.hmtx = {};
        Typr$1.hmtx.parse = function(data, offset, length, font) {
          var bin = Typr$1._bin;
          var obj = {};
          obj.aWidth = [];
          obj.lsBearing = [];
          var aw = 0, lsb = 0;
          for (var i = 0; i < font.maxp.numGlyphs; i++) {
            if (i < font.hhea.numberOfHMetrics) {
              aw = bin.readUshort(data, offset);
              offset += 2;
              lsb = bin.readShort(data, offset);
              offset += 2;
            }
            obj.aWidth.push(aw);
            obj.lsBearing.push(lsb);
          }
          return obj;
        };
        Typr$1.kern = {};
        Typr$1.kern.parse = function(data, offset, length, font) {
          var bin = Typr$1._bin;
          var version = bin.readUshort(data, offset);
          offset += 2;
          if (version == 1)
            return Typr$1.kern.parseV1(data, offset - 2, length, font);
          var nTables = bin.readUshort(data, offset);
          offset += 2;
          var map = { glyph1: [], rval: [] };
          for (var i = 0; i < nTables; i++) {
            offset += 2;
            var length = bin.readUshort(data, offset);
            offset += 2;
            var coverage = bin.readUshort(data, offset);
            offset += 2;
            var format = coverage >>> 8;
            format &= 15;
            if (format == 0)
              offset = Typr$1.kern.readFormat0(data, offset, map);
            else
              throw "unknown kern table format: " + format;
          }
          return map;
        };
        Typr$1.kern.parseV1 = function(data, offset, length, font) {
          var bin = Typr$1._bin;
          bin.readFixed(data, offset);
          offset += 4;
          var nTables = bin.readUint(data, offset);
          offset += 4;
          var map = { glyph1: [], rval: [] };
          for (var i = 0; i < nTables; i++) {
            bin.readUint(data, offset);
            offset += 4;
            var coverage = bin.readUshort(data, offset);
            offset += 2;
            bin.readUshort(data, offset);
            offset += 2;
            var format = coverage >>> 8;
            format &= 15;
            if (format == 0)
              offset = Typr$1.kern.readFormat0(data, offset, map);
            else
              throw "unknown kern table format: " + format;
          }
          return map;
        };
        Typr$1.kern.readFormat0 = function(data, offset, map) {
          var bin = Typr$1._bin;
          var pleft = -1;
          var nPairs = bin.readUshort(data, offset);
          offset += 2;
          bin.readUshort(data, offset);
          offset += 2;
          bin.readUshort(data, offset);
          offset += 2;
          bin.readUshort(data, offset);
          offset += 2;
          for (var j = 0; j < nPairs; j++) {
            var left = bin.readUshort(data, offset);
            offset += 2;
            var right = bin.readUshort(data, offset);
            offset += 2;
            var value = bin.readShort(data, offset);
            offset += 2;
            if (left != pleft) {
              map.glyph1.push(left);
              map.rval.push({ glyph2: [], vals: [] });
            }
            var rval = map.rval[map.rval.length - 1];
            rval.glyph2.push(right);
            rval.vals.push(value);
            pleft = left;
          }
          return offset;
        };
        Typr$1.loca = {};
        Typr$1.loca.parse = function(data, offset, length, font) {
          var bin = Typr$1._bin;
          var obj = [];
          var ver = font.head.indexToLocFormat;
          var len = font.maxp.numGlyphs + 1;
          if (ver == 0)
            for (var i = 0; i < len; i++)
              obj.push(bin.readUshort(data, offset + (i << 1)) << 1);
          if (ver == 1)
            for (var i = 0; i < len; i++)
              obj.push(bin.readUint(data, offset + (i << 2)));
          return obj;
        };
        Typr$1.maxp = {};
        Typr$1.maxp.parse = function(data, offset, length) {
          var bin = Typr$1._bin;
          var obj = {};
          var ver = bin.readUint(data, offset);
          offset += 4;
          obj.numGlyphs = bin.readUshort(data, offset);
          offset += 2;
          if (ver == 65536) {
            obj.maxPoints = bin.readUshort(data, offset);
            offset += 2;
            obj.maxContours = bin.readUshort(data, offset);
            offset += 2;
            obj.maxCompositePoints = bin.readUshort(data, offset);
            offset += 2;
            obj.maxCompositeContours = bin.readUshort(data, offset);
            offset += 2;
            obj.maxZones = bin.readUshort(data, offset);
            offset += 2;
            obj.maxTwilightPoints = bin.readUshort(data, offset);
            offset += 2;
            obj.maxStorage = bin.readUshort(data, offset);
            offset += 2;
            obj.maxFunctionDefs = bin.readUshort(data, offset);
            offset += 2;
            obj.maxInstructionDefs = bin.readUshort(data, offset);
            offset += 2;
            obj.maxStackElements = bin.readUshort(data, offset);
            offset += 2;
            obj.maxSizeOfInstructions = bin.readUshort(data, offset);
            offset += 2;
            obj.maxComponentElements = bin.readUshort(data, offset);
            offset += 2;
            obj.maxComponentDepth = bin.readUshort(data, offset);
            offset += 2;
          }
          return obj;
        };
        Typr$1.name = {};
        Typr$1.name.parse = function(data, offset, length) {
          var bin = Typr$1._bin;
          var obj = {};
          bin.readUshort(data, offset);
          offset += 2;
          var count = bin.readUshort(data, offset);
          offset += 2;
          bin.readUshort(data, offset);
          offset += 2;
          var names = [
            "copyright",
            "fontFamily",
            "fontSubfamily",
            "ID",
            "fullName",
            "version",
            "postScriptName",
            "trademark",
            "manufacturer",
            "designer",
            "description",
            "urlVendor",
            "urlDesigner",
            "licence",
            "licenceURL",
            "---",
            "typoFamilyName",
            "typoSubfamilyName",
            "compatibleFull",
            "sampleText",
            "postScriptCID",
            "wwsFamilyName",
            "wwsSubfamilyName",
            "lightPalette",
            "darkPalette"
          ];
          var offset0 = offset;
          for (var i = 0; i < count; i++) {
            var platformID = bin.readUshort(data, offset);
            offset += 2;
            var encodingID = bin.readUshort(data, offset);
            offset += 2;
            var languageID = bin.readUshort(data, offset);
            offset += 2;
            var nameID = bin.readUshort(data, offset);
            offset += 2;
            var slen = bin.readUshort(data, offset);
            offset += 2;
            var noffset = bin.readUshort(data, offset);
            offset += 2;
            var cname = names[nameID];
            var soff = offset0 + count * 12 + noffset;
            var str;
            if (platformID == 0)
              str = bin.readUnicode(data, soff, slen / 2);
            else if (platformID == 3 && encodingID == 0)
              str = bin.readUnicode(data, soff, slen / 2);
            else if (encodingID == 0)
              str = bin.readASCII(data, soff, slen);
            else if (encodingID == 1)
              str = bin.readUnicode(data, soff, slen / 2);
            else if (encodingID == 3)
              str = bin.readUnicode(data, soff, slen / 2);
            else if (platformID == 1) {
              str = bin.readASCII(data, soff, slen);
              console.warn("reading unknown MAC encoding " + encodingID + " as ASCII");
            } else
              throw "unknown encoding " + encodingID + ", platformID: " + platformID;
            var tid = "p" + platformID + "," + languageID.toString(16);
            if (obj[tid] == null)
              obj[tid] = {};
            obj[tid][cname !== void 0 ? cname : nameID] = str;
            obj[tid]._lang = languageID;
          }
          for (var p in obj)
            if (obj[p].postScriptName != null && obj[p]._lang == 1033)
              return obj[p];
          for (var p in obj)
            if (obj[p].postScriptName != null && obj[p]._lang == 0)
              return obj[p];
          for (var p in obj)
            if (obj[p].postScriptName != null && obj[p]._lang == 3084)
              return obj[p];
          for (var p in obj)
            if (obj[p].postScriptName != null)
              return obj[p];
          var tname;
          for (var p in obj) {
            tname = p;
            break;
          }
          console.warn("returning name table with languageID " + obj[tname]._lang);
          return obj[tname];
        };
        Typr$1["OS/2"] = {};
        Typr$1["OS/2"].parse = function(data, offset, length) {
          var bin = Typr$1._bin;
          var ver = bin.readUshort(data, offset);
          offset += 2;
          var obj = {};
          if (ver == 0)
            Typr$1["OS/2"].version0(data, offset, obj);
          else if (ver == 1)
            Typr$1["OS/2"].version1(data, offset, obj);
          else if (ver == 2 || ver == 3 || ver == 4)
            Typr$1["OS/2"].version2(data, offset, obj);
          else if (ver == 5)
            Typr$1["OS/2"].version5(data, offset, obj);
          else
            throw "unknown OS/2 table version: " + ver;
          return obj;
        };
        Typr$1["OS/2"].version0 = function(data, offset, obj) {
          var bin = Typr$1._bin;
          obj.xAvgCharWidth = bin.readShort(data, offset);
          offset += 2;
          obj.usWeightClass = bin.readUshort(data, offset);
          offset += 2;
          obj.usWidthClass = bin.readUshort(data, offset);
          offset += 2;
          obj.fsType = bin.readUshort(data, offset);
          offset += 2;
          obj.ySubscriptXSize = bin.readShort(data, offset);
          offset += 2;
          obj.ySubscriptYSize = bin.readShort(data, offset);
          offset += 2;
          obj.ySubscriptXOffset = bin.readShort(data, offset);
          offset += 2;
          obj.ySubscriptYOffset = bin.readShort(data, offset);
          offset += 2;
          obj.ySuperscriptXSize = bin.readShort(data, offset);
          offset += 2;
          obj.ySuperscriptYSize = bin.readShort(data, offset);
          offset += 2;
          obj.ySuperscriptXOffset = bin.readShort(data, offset);
          offset += 2;
          obj.ySuperscriptYOffset = bin.readShort(data, offset);
          offset += 2;
          obj.yStrikeoutSize = bin.readShort(data, offset);
          offset += 2;
          obj.yStrikeoutPosition = bin.readShort(data, offset);
          offset += 2;
          obj.sFamilyClass = bin.readShort(data, offset);
          offset += 2;
          obj.panose = bin.readBytes(data, offset, 10);
          offset += 10;
          obj.ulUnicodeRange1 = bin.readUint(data, offset);
          offset += 4;
          obj.ulUnicodeRange2 = bin.readUint(data, offset);
          offset += 4;
          obj.ulUnicodeRange3 = bin.readUint(data, offset);
          offset += 4;
          obj.ulUnicodeRange4 = bin.readUint(data, offset);
          offset += 4;
          obj.achVendID = [bin.readInt8(data, offset), bin.readInt8(data, offset + 1), bin.readInt8(data, offset + 2), bin.readInt8(data, offset + 3)];
          offset += 4;
          obj.fsSelection = bin.readUshort(data, offset);
          offset += 2;
          obj.usFirstCharIndex = bin.readUshort(data, offset);
          offset += 2;
          obj.usLastCharIndex = bin.readUshort(data, offset);
          offset += 2;
          obj.sTypoAscender = bin.readShort(data, offset);
          offset += 2;
          obj.sTypoDescender = bin.readShort(data, offset);
          offset += 2;
          obj.sTypoLineGap = bin.readShort(data, offset);
          offset += 2;
          obj.usWinAscent = bin.readUshort(data, offset);
          offset += 2;
          obj.usWinDescent = bin.readUshort(data, offset);
          offset += 2;
          return offset;
        };
        Typr$1["OS/2"].version1 = function(data, offset, obj) {
          var bin = Typr$1._bin;
          offset = Typr$1["OS/2"].version0(data, offset, obj);
          obj.ulCodePageRange1 = bin.readUint(data, offset);
          offset += 4;
          obj.ulCodePageRange2 = bin.readUint(data, offset);
          offset += 4;
          return offset;
        };
        Typr$1["OS/2"].version2 = function(data, offset, obj) {
          var bin = Typr$1._bin;
          offset = Typr$1["OS/2"].version1(data, offset, obj);
          obj.sxHeight = bin.readShort(data, offset);
          offset += 2;
          obj.sCapHeight = bin.readShort(data, offset);
          offset += 2;
          obj.usDefault = bin.readUshort(data, offset);
          offset += 2;
          obj.usBreak = bin.readUshort(data, offset);
          offset += 2;
          obj.usMaxContext = bin.readUshort(data, offset);
          offset += 2;
          return offset;
        };
        Typr$1["OS/2"].version5 = function(data, offset, obj) {
          var bin = Typr$1._bin;
          offset = Typr$1["OS/2"].version2(data, offset, obj);
          obj.usLowerOpticalPointSize = bin.readUshort(data, offset);
          offset += 2;
          obj.usUpperOpticalPointSize = bin.readUshort(data, offset);
          offset += 2;
          return offset;
        };
        Typr$1.post = {};
        Typr$1.post.parse = function(data, offset, length) {
          var bin = Typr$1._bin;
          var obj = {};
          obj.version = bin.readFixed(data, offset);
          offset += 4;
          obj.italicAngle = bin.readFixed(data, offset);
          offset += 4;
          obj.underlinePosition = bin.readShort(data, offset);
          offset += 2;
          obj.underlineThickness = bin.readShort(data, offset);
          offset += 2;
          return obj;
        };
        Typr$1.SVG = {};
        Typr$1.SVG.parse = function(data, offset, length) {
          var bin = Typr$1._bin;
          var obj = { entries: [] };
          var offset0 = offset;
          bin.readUshort(data, offset);
          offset += 2;
          var svgDocIndexOffset = bin.readUint(data, offset);
          offset += 4;
          bin.readUint(data, offset);
          offset += 4;
          offset = svgDocIndexOffset + offset0;
          var numEntries = bin.readUshort(data, offset);
          offset += 2;
          for (var i = 0; i < numEntries; i++) {
            var startGlyphID = bin.readUshort(data, offset);
            offset += 2;
            var endGlyphID = bin.readUshort(data, offset);
            offset += 2;
            var svgDocOffset = bin.readUint(data, offset);
            offset += 4;
            var svgDocLength = bin.readUint(data, offset);
            offset += 4;
            var sbuf = new Uint8Array(data.buffer, offset0 + svgDocOffset + svgDocIndexOffset, svgDocLength);
            var svg = bin.readUTF8(sbuf, 0, sbuf.length);
            for (var f = startGlyphID; f <= endGlyphID; f++) {
              obj.entries[f] = svg;
            }
          }
          return obj;
        };
        Typr$1.SVG.toPath = function(str) {
          var pth = { cmds: [], crds: [] };
          if (str == null)
            return pth;
          var prsr = new DOMParser();
          var doc = prsr["parseFromString"](str, "image/svg+xml");
          var svg = doc.firstChild;
          while (svg.tagName != "svg")
            svg = svg.nextSibling;
          var vb = svg.getAttribute("viewBox");
          if (vb)
            vb = vb.trim().split(" ").map(parseFloat);
          else
            vb = [0, 0, 1e3, 1e3];
          Typr$1.SVG._toPath(svg.children, pth);
          for (var i = 0; i < pth.crds.length; i += 2) {
            var x = pth.crds[i], y = pth.crds[i + 1];
            x -= vb[0];
            y -= vb[1];
            y = -y;
            pth.crds[i] = x;
            pth.crds[i + 1] = y;
          }
          return pth;
        };
        Typr$1.SVG._toPath = function(nds, pth, fill) {
          for (var ni = 0; ni < nds.length; ni++) {
            var nd = nds[ni], tn = nd.tagName;
            var cfl = nd.getAttribute("fill");
            if (cfl == null)
              cfl = fill;
            if (tn == "g")
              Typr$1.SVG._toPath(nd.children, pth, cfl);
            else if (tn == "path") {
              pth.cmds.push(cfl ? cfl : "#000000");
              var d = nd.getAttribute("d");
              var toks = Typr$1.SVG._tokens(d);
              Typr$1.SVG._toksToPath(toks, pth);
              pth.cmds.push("X");
            } else if (tn == "defs") ;
            else
              console.warn(tn, nd);
          }
        };
        Typr$1.SVG._tokens = function(d) {
          var ts = [], off = 0, rn = false, cn = "";
          while (off < d.length) {
            var cc = d.charCodeAt(off), ch = d.charAt(off);
            off++;
            var isNum = 48 <= cc && cc <= 57 || ch == "." || ch == "-";
            if (rn) {
              if (ch == "-") {
                ts.push(parseFloat(cn));
                cn = ch;
              } else if (isNum)
                cn += ch;
              else {
                ts.push(parseFloat(cn));
                if (ch != "," && ch != " ")
                  ts.push(ch);
                rn = false;
              }
            } else {
              if (isNum) {
                cn = ch;
                rn = true;
              } else if (ch != "," && ch != " ")
                ts.push(ch);
            }
          }
          if (rn)
            ts.push(parseFloat(cn));
          return ts;
        };
        Typr$1.SVG._toksToPath = function(ts, pth) {
          var i = 0, x = 0, y = 0, ox = 0, oy = 0;
          var pc = { "M": 2, "L": 2, "H": 1, "V": 1, "S": 4, "C": 6 };
          var cmds = pth.cmds, crds = pth.crds;
          while (i < ts.length) {
            var cmd = ts[i];
            i++;
            if (cmd == "z") {
              cmds.push("Z");
              x = ox;
              y = oy;
            } else {
              var cmu = cmd.toUpperCase();
              var ps = pc[cmu], reps = Typr$1.SVG._reps(ts, i, ps);
              for (var j = 0; j < reps; j++) {
                var xi = 0, yi = 0;
                if (cmd != cmu) {
                  xi = x;
                  yi = y;
                }
                if (cmu == "M") {
                  x = xi + ts[i++];
                  y = yi + ts[i++];
                  cmds.push("M");
                  crds.push(x, y);
                  ox = x;
                  oy = y;
                } else if (cmu == "L") {
                  x = xi + ts[i++];
                  y = yi + ts[i++];
                  cmds.push("L");
                  crds.push(x, y);
                } else if (cmu == "H") {
                  x = xi + ts[i++];
                  cmds.push("L");
                  crds.push(x, y);
                } else if (cmu == "V") {
                  y = yi + ts[i++];
                  cmds.push("L");
                  crds.push(x, y);
                } else if (cmu == "C") {
                  var x1 = xi + ts[i++], y1 = yi + ts[i++], x2 = xi + ts[i++], y2 = yi + ts[i++], x3 = xi + ts[i++], y3 = yi + ts[i++];
                  cmds.push("C");
                  crds.push(x1, y1, x2, y2, x3, y3);
                  x = x3;
                  y = y3;
                } else if (cmu == "S") {
                  var co = Math.max(crds.length - 4, 0);
                  var x1 = x + x - crds[co], y1 = y + y - crds[co + 1];
                  var x2 = xi + ts[i++], y2 = yi + ts[i++], x3 = xi + ts[i++], y3 = yi + ts[i++];
                  cmds.push("C");
                  crds.push(x1, y1, x2, y2, x3, y3);
                  x = x3;
                  y = y3;
                } else
                  console.warn("Unknown SVG command " + cmd);
              }
            }
          }
        };
        Typr$1.SVG._reps = function(ts, off, ps) {
          var i = off;
          while (i < ts.length) {
            if (typeof ts[i] == "string")
              break;
            i += ps;
          }
          return (i - off) / ps;
        };
        if (Typr$1 == null)
          Typr$1 = {};
        if (Typr$1.U == null)
          Typr$1.U = {};
        Typr$1.U.codeToGlyph = function(font, code) {
          var cmap = font.cmap;
          for (var _i = 0, _a = [cmap.p0e4, cmap.p3e1, cmap.p3e10, cmap.p0e3, cmap.p1e0]; _i < _a.length; _i++) {
            var tind = _a[_i];
            if (tind == null)
              continue;
            var tab = cmap.tables[tind];
            if (tab.format == 0) {
              if (code >= tab.map.length)
                continue;
              return tab.map[code];
            } else if (tab.format == 4) {
              var sind = -1;
              for (var i = 0; i < tab.endCount.length; i++) {
                if (code <= tab.endCount[i]) {
                  sind = i;
                  break;
                }
              }
              if (sind == -1)
                continue;
              if (tab.startCount[sind] > code)
                continue;
              var gli = 0;
              if (tab.idRangeOffset[sind] != 0) {
                gli = tab.glyphIdArray[code - tab.startCount[sind] + (tab.idRangeOffset[sind] >> 1) - (tab.idRangeOffset.length - sind)];
              } else {
                gli = code + tab.idDelta[sind];
              }
              return gli & 65535;
            } else if (tab.format == 12) {
              if (code > tab.groups[tab.groups.length - 1][1])
                continue;
              for (var i = 0; i < tab.groups.length; i++) {
                var grp = tab.groups[i];
                if (grp[0] <= code && code <= grp[1])
                  return grp[2] + (code - grp[0]);
              }
              continue;
            } else {
              throw "unknown cmap table format " + tab.format;
            }
          }
          return 0;
        };
        Typr$1.U.glyphToPath = function(font, gid) {
          var path = { cmds: [], crds: [] };
          if (font.SVG && font.SVG.entries[gid]) {
            var p = font.SVG.entries[gid];
            if (p == null)
              return path;
            if (typeof p == "string") {
              p = Typr$1.SVG.toPath(p);
              font.SVG.entries[gid] = p;
            }
            return p;
          } else if (font.CFF) {
            var state = { x: 0, y: 0, stack: [], nStems: 0, haveWidth: false, width: font.CFF.Private ? font.CFF.Private.defaultWidthX : 0, open: false };
            var cff = font.CFF, pdct = font.CFF.Private;
            if (cff.ROS) {
              var gi = 0;
              while (cff.FDSelect[gi + 2] <= gid)
                gi += 2;
              pdct = cff.FDArray[cff.FDSelect[gi + 1]].Private;
            }
            Typr$1.U._drawCFF(font.CFF.CharStrings[gid], state, cff, pdct, path);
          } else if (font.glyf) {
            Typr$1.U._drawGlyf(gid, font, path);
          }
          return path;
        };
        Typr$1.U._drawGlyf = function(gid, font, path) {
          var gl = font.glyf[gid];
          if (gl == null)
            gl = font.glyf[gid] = Typr$1.glyf._parseGlyf(font, gid);
          if (gl != null) {
            if (gl.noc > -1) {
              Typr$1.U._simpleGlyph(gl, path);
            } else {
              Typr$1.U._compoGlyph(gl, font, path);
            }
          }
        };
        Typr$1.U._simpleGlyph = function(gl, p) {
          for (var c = 0; c < gl.noc; c++) {
            var i0 = c == 0 ? 0 : gl.endPts[c - 1] + 1;
            var il = gl.endPts[c];
            for (var i = i0; i <= il; i++) {
              var pr = i == i0 ? il : i - 1;
              var nx = i == il ? i0 : i + 1;
              var onCurve = gl.flags[i] & 1;
              var prOnCurve = gl.flags[pr] & 1;
              var nxOnCurve = gl.flags[nx] & 1;
              var x = gl.xs[i], y = gl.ys[i];
              if (i == i0) {
                if (onCurve) {
                  if (prOnCurve) {
                    Typr$1.U.P.moveTo(p, gl.xs[pr], gl.ys[pr]);
                  } else {
                    Typr$1.U.P.moveTo(p, x, y);
                    continue;
                  }
                } else {
                  if (prOnCurve) {
                    Typr$1.U.P.moveTo(p, gl.xs[pr], gl.ys[pr]);
                  } else {
                    Typr$1.U.P.moveTo(p, (gl.xs[pr] + x) / 2, (gl.ys[pr] + y) / 2);
                  }
                }
              }
              if (onCurve) {
                if (prOnCurve)
                  Typr$1.U.P.lineTo(p, x, y);
              } else {
                if (nxOnCurve) {
                  Typr$1.U.P.qcurveTo(p, x, y, gl.xs[nx], gl.ys[nx]);
                } else {
                  Typr$1.U.P.qcurveTo(p, x, y, (x + gl.xs[nx]) / 2, (y + gl.ys[nx]) / 2);
                }
              }
            }
            Typr$1.U.P.closePath(p);
          }
        };
        Typr$1.U._compoGlyph = function(gl, font, p) {
          for (var j = 0; j < gl.parts.length; j++) {
            var path = { cmds: [], crds: [] };
            var prt = gl.parts[j];
            Typr$1.U._drawGlyf(prt.glyphIndex, font, path);
            var m = prt.m;
            for (var i = 0; i < path.crds.length; i += 2) {
              var x = path.crds[i], y = path.crds[i + 1];
              p.crds.push(x * m.a + y * m.b + m.tx);
              p.crds.push(x * m.c + y * m.d + m.ty);
            }
            for (var i = 0; i < path.cmds.length; i++) {
              p.cmds.push(path.cmds[i]);
            }
          }
        };
        Typr$1.U._getGlyphClass = function(g, cd) {
          var intr = Typr$1._lctf.getInterval(cd, g);
          return intr == -1 ? 0 : cd[intr + 2];
        };
        Typr$1.U.getPairAdjustment = function(font, g1, g2) {
          var hasGPOSkern = false;
          if (font.GPOS) {
            var gpos = font["GPOS"];
            var llist = gpos.lookupList, flist = gpos.featureList;
            var tused = [];
            for (var i = 0; i < flist.length; i++) {
              var fl = flist[i];
              if (fl.tag != "kern")
                continue;
              hasGPOSkern = true;
              for (var ti = 0; ti < fl.tab.length; ti++) {
                if (tused[fl.tab[ti]])
                  continue;
                tused[fl.tab[ti]] = true;
                var tab = llist[fl.tab[ti]];
                for (var j = 0; j < tab.tabs.length; j++) {
                  if (tab.tabs[j] == null)
                    continue;
                  var ltab = tab.tabs[j], ind;
                  if (ltab.coverage) {
                    ind = Typr$1._lctf.coverageIndex(ltab.coverage, g1);
                    if (ind == -1)
                      continue;
                  }
                  if (tab.ltype == 1) ;
                  else if (tab.ltype == 2) {
                    var adj = null;
                    if (ltab.fmt == 1) {
                      var right = ltab.pairsets[ind];
                      for (var i = 0; i < right.length; i++) {
                        if (right[i].gid2 == g2)
                          adj = right[i];
                      }
                    } else if (ltab.fmt == 2) {
                      var c1 = Typr$1.U._getGlyphClass(g1, ltab.classDef1);
                      var c2 = Typr$1.U._getGlyphClass(g2, ltab.classDef2);
                      adj = ltab.matrix[c1][c2];
                    }
                    if (adj) {
                      var offset = 0;
                      if (adj.val1 && adj.val1[2])
                        offset += adj.val1[2];
                      if (adj.val2 && adj.val2[0])
                        offset += adj.val2[0];
                      return offset;
                    }
                  }
                }
              }
            }
          }
          if (font.kern && !hasGPOSkern) {
            var ind1 = font.kern.glyph1.indexOf(g1);
            if (ind1 != -1) {
              var ind2 = font.kern.rval[ind1].glyph2.indexOf(g2);
              if (ind2 != -1)
                return font.kern.rval[ind1].vals[ind2];
            }
          }
          return 0;
        };
        Typr$1.U.stringToGlyphs = function(font, str) {
          var gls = [];
          for (var i = 0; i < str.length; i++) {
            var cc = str.codePointAt(i);
            if (cc > 65535)
              i++;
            gls.push(Typr$1.U.codeToGlyph(font, cc));
          }
          for (var i = 0; i < str.length; i++) {
            var cc = str.codePointAt(i);
            if (cc == 2367) {
              var t = gls[i - 1];
              gls[i - 1] = gls[i];
              gls[i] = t;
            }
            if (cc > 65535)
              i++;
          }
          var gsub = font["GSUB"];
          if (gsub == null)
            return gls;
          var llist = gsub.lookupList, flist = gsub.featureList;
          var cligs = [
            "rlig",
            "liga",
            "mset",
            "isol",
            "init",
            "fina",
            "medi",
            "half",
            "pres",
            "blws"
            /* Tibetan fonts like Himalaya.ttf */
          ];
          var tused = [];
          for (var fi = 0; fi < flist.length; fi++) {
            var fl = flist[fi];
            if (cligs.indexOf(fl.tag) == -1)
              continue;
            for (var ti = 0; ti < fl.tab.length; ti++) {
              if (tused[fl.tab[ti]])
                continue;
              tused[fl.tab[ti]] = true;
              var tab = llist[fl.tab[ti]];
              for (var ci = 0; ci < gls.length; ci++) {
                var feat = Typr$1.U._getWPfeature(str, ci);
                if ("isol,init,fina,medi".indexOf(fl.tag) != -1 && fl.tag != feat)
                  continue;
                Typr$1.U._applySubs(gls, ci, tab, llist);
              }
            }
          }
          return gls;
        };
        Typr$1.U._getWPfeature = function(str, ci) {
          var wsep = '\n	" ,.:;!?()  ،';
          var R = "آأؤإاةدذرزوٱٲٳٵٶٷڈډڊڋڌڍڎڏڐڑڒړڔڕږڗژڙۀۃۄۅۆۇۈۉۊۋۍۏےۓەۮۯܐܕܖܗܘܙܞܨܪܬܯݍݙݚݛݫݬݱݳݴݸݹࡀࡆࡇࡉࡔࡧࡩࡪࢪࢫࢬࢮࢱࢲࢹૅેૉ૊૎૏ૐ૑૒૝ૡ૤૯஁ஃ஄அஉ஌எஏ஑னப஫஬";
          var L = "ꡲ્૗";
          var slft = ci == 0 || wsep.indexOf(str[ci - 1]) != -1;
          var srgt = ci == str.length - 1 || wsep.indexOf(str[ci + 1]) != -1;
          if (!slft && R.indexOf(str[ci - 1]) != -1)
            slft = true;
          if (!srgt && R.indexOf(str[ci]) != -1)
            srgt = true;
          if (!srgt && L.indexOf(str[ci + 1]) != -1)
            srgt = true;
          if (!slft && L.indexOf(str[ci]) != -1)
            slft = true;
          var feat = null;
          if (slft) {
            feat = srgt ? "isol" : "init";
          } else {
            feat = srgt ? "fina" : "medi";
          }
          return feat;
        };
        Typr$1.U._applySubs = function(gls, ci, tab, llist) {
          var rlim = gls.length - ci - 1;
          for (var j = 0; j < tab.tabs.length; j++) {
            if (tab.tabs[j] == null)
              continue;
            var ltab = tab.tabs[j], ind;
            if (ltab.coverage) {
              ind = Typr$1._lctf.coverageIndex(ltab.coverage, gls[ci]);
              if (ind == -1)
                continue;
            }
            if (tab.ltype == 1) {
              gls[ci];
              if (ltab.fmt == 1)
                gls[ci] = gls[ci] + ltab.delta;
              else
                gls[ci] = ltab.newg[ind];
            } else if (tab.ltype == 4) {
              var vals = ltab.vals[ind];
              for (var k = 0; k < vals.length; k++) {
                var lig = vals[k], rl = lig.chain.length;
                if (rl > rlim)
                  continue;
                var good = true, em1 = 0;
                for (var l = 0; l < rl; l++) {
                  while (gls[ci + em1 + (1 + l)] == -1)
                    em1++;
                  if (lig.chain[l] != gls[ci + em1 + (1 + l)])
                    good = false;
                }
                if (!good)
                  continue;
                gls[ci] = lig.nglyph;
                for (var l = 0; l < rl + em1; l++)
                  gls[ci + l + 1] = -1;
                break;
              }
            } else if (tab.ltype == 5 && ltab.fmt == 2) {
              var cind = Typr$1._lctf.getInterval(ltab.cDef, gls[ci]);
              var cls = ltab.cDef[cind + 2], scs = ltab.scset[cls];
              for (var i = 0; i < scs.length; i++) {
                var sc = scs[i], inp = sc.input;
                if (inp.length > rlim)
                  continue;
                var good = true;
                for (var l = 0; l < inp.length; l++) {
                  var cind2 = Typr$1._lctf.getInterval(ltab.cDef, gls[ci + 1 + l]);
                  if (cind == -1 && ltab.cDef[cind2 + 2] != inp[l]) {
                    good = false;
                    break;
                  }
                }
                if (!good)
                  continue;
                var lrs = sc.substLookupRecords;
                for (var k = 0; k < lrs.length; k += 2) {
                  lrs[k];
                  lrs[k + 1];
                }
              }
            } else if (tab.ltype == 6 && ltab.fmt == 3) {
              if (!Typr$1.U._glsCovered(gls, ltab.backCvg, ci - ltab.backCvg.length))
                continue;
              if (!Typr$1.U._glsCovered(gls, ltab.inptCvg, ci))
                continue;
              if (!Typr$1.U._glsCovered(gls, ltab.ahedCvg, ci + ltab.inptCvg.length))
                continue;
              var lr = ltab.lookupRec;
              for (var i = 0; i < lr.length; i += 2) {
                var cind = lr[i], tab2 = llist[lr[i + 1]];
                Typr$1.U._applySubs(gls, ci + cind, tab2, llist);
              }
            }
          }
        };
        Typr$1.U._glsCovered = function(gls, cvgs, ci) {
          for (var i = 0; i < cvgs.length; i++) {
            var ind = Typr$1._lctf.coverageIndex(cvgs[i], gls[ci + i]);
            if (ind == -1)
              return false;
          }
          return true;
        };
        Typr$1.U.glyphsToPath = function(font, gls, clr) {
          var tpath = { cmds: [], crds: [] };
          var x = 0;
          for (var i = 0; i < gls.length; i++) {
            var gid = gls[i];
            if (gid == -1)
              continue;
            var gid2 = i < gls.length - 1 && gls[i + 1] != -1 ? gls[i + 1] : 0;
            var path = Typr$1.U.glyphToPath(font, gid);
            for (var j = 0; j < path.crds.length; j += 2) {
              tpath.crds.push(path.crds[j] + x);
              tpath.crds.push(path.crds[j + 1]);
            }
            if (clr)
              tpath.cmds.push(clr);
            for (var j = 0; j < path.cmds.length; j++)
              tpath.cmds.push(path.cmds[j]);
            if (clr)
              tpath.cmds.push("X");
            x += font.hmtx.aWidth[gid];
            if (i < gls.length - 1)
              x += Typr$1.U.getPairAdjustment(font, gid, gid2);
          }
          return tpath;
        };
        Typr$1.U.pathToSVG = function(path, prec) {
          if (prec == null)
            prec = 5;
          var out = [], co = 0, lmap = { "M": 2, "L": 2, "Q": 4, "C": 6 };
          for (var i = 0; i < path.cmds.length; i++) {
            var cmd = path.cmds[i], cn = co + (lmap[cmd] ? lmap[cmd] : 0);
            out.push(cmd);
            while (co < cn) {
              var c = path.crds[co++];
              out.push(parseFloat(c.toFixed(prec)) + (co == cn ? "" : " "));
            }
          }
          return out.join("");
        };
        Typr$1.U.pathToContext = function(path, ctx) {
          var c = 0, crds = path.crds;
          for (var j = 0; j < path.cmds.length; j++) {
            var cmd = path.cmds[j];
            if (cmd == "M") {
              ctx.moveTo(crds[c], crds[c + 1]);
              c += 2;
            } else if (cmd == "L") {
              ctx.lineTo(crds[c], crds[c + 1]);
              c += 2;
            } else if (cmd == "C") {
              ctx.bezierCurveTo(crds[c], crds[c + 1], crds[c + 2], crds[c + 3], crds[c + 4], crds[c + 5]);
              c += 6;
            } else if (cmd == "Q") {
              ctx.quadraticCurveTo(crds[c], crds[c + 1], crds[c + 2], crds[c + 3]);
              c += 4;
            } else if (cmd.charAt(0) == "#") {
              ctx.beginPath();
              ctx.fillStyle = cmd;
            } else if (cmd == "Z") {
              ctx.closePath();
            } else if (cmd == "X") {
              ctx.fill();
            }
          }
        };
        Typr$1.U.P = {};
        Typr$1.U.P.moveTo = function(p, x, y) {
          p.cmds.push("M");
          p.crds.push(x, y);
        };
        Typr$1.U.P.lineTo = function(p, x, y) {
          p.cmds.push("L");
          p.crds.push(x, y);
        };
        Typr$1.U.P.curveTo = function(p, a, b, c, d, e, f) {
          p.cmds.push("C");
          p.crds.push(a, b, c, d, e, f);
        };
        Typr$1.U.P.qcurveTo = function(p, a, b, c, d) {
          p.cmds.push("Q");
          p.crds.push(a, b, c, d);
        };
        Typr$1.U.P.closePath = function(p) {
          p.cmds.push("Z");
        };
        Typr$1.U._drawCFF = function(cmds, state, font, pdct, p) {
          var stack = state.stack;
          var nStems = state.nStems, haveWidth = state.haveWidth, width = state.width, open = state.open;
          var i = 0;
          var x = state.x, y = state.y, c1x = 0, c1y = 0, c2x = 0, c2y = 0, c3x = 0, c3y = 0, c4x = 0, c4y = 0, jpx = 0, jpy = 0;
          var o = { val: 0, size: 0 };
          while (i < cmds.length) {
            Typr$1.CFF.getCharString(cmds, i, o);
            var v = o.val;
            i += o.size;
            if (v == "o1" || v == "o18") {
              var hasWidthArg;
              hasWidthArg = stack.length % 2 !== 0;
              if (hasWidthArg && !haveWidth) {
                width = stack.shift() + pdct.nominalWidthX;
              }
              nStems += stack.length >> 1;
              stack.length = 0;
              haveWidth = true;
            } else if (v == "o3" || v == "o23") {
              var hasWidthArg;
              hasWidthArg = stack.length % 2 !== 0;
              if (hasWidthArg && !haveWidth) {
                width = stack.shift() + pdct.nominalWidthX;
              }
              nStems += stack.length >> 1;
              stack.length = 0;
              haveWidth = true;
            } else if (v == "o4") {
              if (stack.length > 1 && !haveWidth) {
                width = stack.shift() + pdct.nominalWidthX;
                haveWidth = true;
              }
              if (open)
                Typr$1.U.P.closePath(p);
              y += stack.pop();
              Typr$1.U.P.moveTo(p, x, y);
              open = true;
            } else if (v == "o5") {
              while (stack.length > 0) {
                x += stack.shift();
                y += stack.shift();
                Typr$1.U.P.lineTo(p, x, y);
              }
            } else if (v == "o6" || v == "o7") {
              var count = stack.length;
              var isX = v == "o6";
              for (var j = 0; j < count; j++) {
                var sval = stack.shift();
                if (isX) {
                  x += sval;
                } else {
                  y += sval;
                }
                isX = !isX;
                Typr$1.U.P.lineTo(p, x, y);
              }
            } else if (v == "o8" || v == "o24") {
              var count = stack.length;
              var index = 0;
              while (index + 6 <= count) {
                c1x = x + stack.shift();
                c1y = y + stack.shift();
                c2x = c1x + stack.shift();
                c2y = c1y + stack.shift();
                x = c2x + stack.shift();
                y = c2y + stack.shift();
                Typr$1.U.P.curveTo(p, c1x, c1y, c2x, c2y, x, y);
                index += 6;
              }
              if (v == "o24") {
                x += stack.shift();
                y += stack.shift();
                Typr$1.U.P.lineTo(p, x, y);
              }
            } else if (v == "o11") {
              break;
            } else if (v == "o1234" || v == "o1235" || v == "o1236" || v == "o1237") {
              if (v == "o1234") {
                c1x = x + stack.shift();
                c1y = y;
                c2x = c1x + stack.shift();
                c2y = c1y + stack.shift();
                jpx = c2x + stack.shift();
                jpy = c2y;
                c3x = jpx + stack.shift();
                c3y = c2y;
                c4x = c3x + stack.shift();
                c4y = y;
                x = c4x + stack.shift();
                Typr$1.U.P.curveTo(p, c1x, c1y, c2x, c2y, jpx, jpy);
                Typr$1.U.P.curveTo(p, c3x, c3y, c4x, c4y, x, y);
              }
              if (v == "o1235") {
                c1x = x + stack.shift();
                c1y = y + stack.shift();
                c2x = c1x + stack.shift();
                c2y = c1y + stack.shift();
                jpx = c2x + stack.shift();
                jpy = c2y + stack.shift();
                c3x = jpx + stack.shift();
                c3y = jpy + stack.shift();
                c4x = c3x + stack.shift();
                c4y = c3y + stack.shift();
                x = c4x + stack.shift();
                y = c4y + stack.shift();
                stack.shift();
                Typr$1.U.P.curveTo(p, c1x, c1y, c2x, c2y, jpx, jpy);
                Typr$1.U.P.curveTo(p, c3x, c3y, c4x, c4y, x, y);
              }
              if (v == "o1236") {
                c1x = x + stack.shift();
                c1y = y + stack.shift();
                c2x = c1x + stack.shift();
                c2y = c1y + stack.shift();
                jpx = c2x + stack.shift();
                jpy = c2y;
                c3x = jpx + stack.shift();
                c3y = c2y;
                c4x = c3x + stack.shift();
                c4y = c3y + stack.shift();
                x = c4x + stack.shift();
                Typr$1.U.P.curveTo(p, c1x, c1y, c2x, c2y, jpx, jpy);
                Typr$1.U.P.curveTo(p, c3x, c3y, c4x, c4y, x, y);
              }
              if (v == "o1237") {
                c1x = x + stack.shift();
                c1y = y + stack.shift();
                c2x = c1x + stack.shift();
                c2y = c1y + stack.shift();
                jpx = c2x + stack.shift();
                jpy = c2y + stack.shift();
                c3x = jpx + stack.shift();
                c3y = jpy + stack.shift();
                c4x = c3x + stack.shift();
                c4y = c3y + stack.shift();
                if (Math.abs(c4x - x) > Math.abs(c4y - y)) {
                  x = c4x + stack.shift();
                } else {
                  y = c4y + stack.shift();
                }
                Typr$1.U.P.curveTo(p, c1x, c1y, c2x, c2y, jpx, jpy);
                Typr$1.U.P.curveTo(p, c3x, c3y, c4x, c4y, x, y);
              }
            } else if (v == "o14") {
              if (stack.length > 0 && !haveWidth) {
                width = stack.shift() + font.nominalWidthX;
                haveWidth = true;
              }
              if (stack.length == 4) {
                var adx = stack.shift();
                var ady = stack.shift();
                var bchar = stack.shift();
                var achar = stack.shift();
                var bind = Typr$1.CFF.glyphBySE(font, bchar);
                var aind = Typr$1.CFF.glyphBySE(font, achar);
                Typr$1.U._drawCFF(font.CharStrings[bind], state, font, pdct, p);
                state.x = adx;
                state.y = ady;
                Typr$1.U._drawCFF(font.CharStrings[aind], state, font, pdct, p);
              }
              if (open) {
                Typr$1.U.P.closePath(p);
                open = false;
              }
            } else if (v == "o19" || v == "o20") {
              var hasWidthArg;
              hasWidthArg = stack.length % 2 !== 0;
              if (hasWidthArg && !haveWidth) {
                width = stack.shift() + pdct.nominalWidthX;
              }
              nStems += stack.length >> 1;
              stack.length = 0;
              haveWidth = true;
              i += nStems + 7 >> 3;
            } else if (v == "o21") {
              if (stack.length > 2 && !haveWidth) {
                width = stack.shift() + pdct.nominalWidthX;
                haveWidth = true;
              }
              y += stack.pop();
              x += stack.pop();
              if (open)
                Typr$1.U.P.closePath(p);
              Typr$1.U.P.moveTo(p, x, y);
              open = true;
            } else if (v == "o22") {
              if (stack.length > 1 && !haveWidth) {
                width = stack.shift() + pdct.nominalWidthX;
                haveWidth = true;
              }
              x += stack.pop();
              if (open)
                Typr$1.U.P.closePath(p);
              Typr$1.U.P.moveTo(p, x, y);
              open = true;
            } else if (v == "o25") {
              while (stack.length > 6) {
                x += stack.shift();
                y += stack.shift();
                Typr$1.U.P.lineTo(p, x, y);
              }
              c1x = x + stack.shift();
              c1y = y + stack.shift();
              c2x = c1x + stack.shift();
              c2y = c1y + stack.shift();
              x = c2x + stack.shift();
              y = c2y + stack.shift();
              Typr$1.U.P.curveTo(p, c1x, c1y, c2x, c2y, x, y);
            } else if (v == "o26") {
              if (stack.length % 2) {
                x += stack.shift();
              }
              while (stack.length > 0) {
                c1x = x;
                c1y = y + stack.shift();
                c2x = c1x + stack.shift();
                c2y = c1y + stack.shift();
                x = c2x;
                y = c2y + stack.shift();
                Typr$1.U.P.curveTo(p, c1x, c1y, c2x, c2y, x, y);
              }
            } else if (v == "o27") {
              if (stack.length % 2) {
                y += stack.shift();
              }
              while (stack.length > 0) {
                c1x = x + stack.shift();
                c1y = y;
                c2x = c1x + stack.shift();
                c2y = c1y + stack.shift();
                x = c2x + stack.shift();
                y = c2y;
                Typr$1.U.P.curveTo(p, c1x, c1y, c2x, c2y, x, y);
              }
            } else if (v == "o10" || v == "o29") {
              var obj = v == "o10" ? pdct : font;
              if (stack.length == 0) {
                console.warn("error: empty stack");
              } else {
                var ind = stack.pop();
                var subr = obj.Subrs[ind + obj.Bias];
                state.x = x;
                state.y = y;
                state.nStems = nStems;
                state.haveWidth = haveWidth;
                state.width = width;
                state.open = open;
                Typr$1.U._drawCFF(subr, state, font, pdct, p);
                x = state.x;
                y = state.y;
                nStems = state.nStems;
                haveWidth = state.haveWidth;
                width = state.width;
                open = state.open;
              }
            } else if (v == "o30" || v == "o31") {
              var count, count1 = stack.length;
              var index = 0;
              var alternate = v == "o31";
              count = count1 & -3;
              index += count1 - count;
              while (index < count) {
                if (alternate) {
                  c1x = x + stack.shift();
                  c1y = y;
                  c2x = c1x + stack.shift();
                  c2y = c1y + stack.shift();
                  y = c2y + stack.shift();
                  if (count - index == 5) {
                    x = c2x + stack.shift();
                    index++;
                  } else {
                    x = c2x;
                  }
                  alternate = false;
                } else {
                  c1x = x;
                  c1y = y + stack.shift();
                  c2x = c1x + stack.shift();
                  c2y = c1y + stack.shift();
                  x = c2x + stack.shift();
                  if (count - index == 5) {
                    y = c2y + stack.shift();
                    index++;
                  } else {
                    y = c2y;
                  }
                  alternate = true;
                }
                Typr$1.U.P.curveTo(p, c1x, c1y, c2x, c2y, x, y);
                index += 4;
              }
            } else if ((v + "").charAt(0) == "o") {
              console.warn("Unknown operation: " + v, cmds);
              throw v;
            } else
              stack.push(v);
          }
          state.x = x;
          state.y = y;
          state.nStems = nStems;
          state.haveWidth = haveWidth;
          state.width = width;
          state.open = open;
        };
        Typr.Typr = Typr$1;
        return Typr;
      }
      var hasRequiredDist;
      function requireDist() {
        if (hasRequiredDist) return dist;
        hasRequiredDist = 1;
        dist.__esModule = true;
        var Typr_js_1 = requireTypr();
        var friendlyTags = { "aalt": "Access All Alternates", "abvf": "Above-base Forms", "abvm": "Above - base Mark Positioning", "abvs": "Above - base Substitutions", "afrc": "Alternative Fractions", "akhn": "Akhands", "blwf": "Below - base Forms", "blwm": "Below - base Mark Positioning", "blws": "Below - base Substitutions", "calt": "Contextual Alternates", "case": "Case - Sensitive Forms", "ccmp": "Glyph Composition / Decomposition", "cfar": "Conjunct Form After Ro", "cjct": "Conjunct Forms", "clig": "Contextual Ligatures", "cpct": "Centered CJK Punctuation", "cpsp": "Capital Spacing", "cswh": "Contextual Swash", "curs": "Cursive Positioning", "c2pc": "Petite Capitals From Capitals", "c2sc": "Small Capitals From Capitals", "dist": "Distances", "dlig": "Discretionary Ligatures", "dnom": "Denominators", "dtls": "Dotless Forms", "expt": "Expert Forms", "falt": "Final Glyph on Line Alternates", "fin2": "Terminal Forms #2", "fin3": "Terminal Forms #3", "fina": "Terminal Forms", "flac": "Flattened accent forms", "frac": "Fractions", "fwid": "Full Widths", "half": "Half Forms", "haln": "Halant Forms", "halt": "Alternate Half Widths", "hist": "Historical Forms", "hkna": "Horizontal Kana Alternates", "hlig": "Historical Ligatures", "hngl": "Hangul", "hojo": "Hojo Kanji Forms(JIS X 0212 - 1990 Kanji Forms)", "hwid": "Half Widths", "init": "Initial Forms", "isol": "Isolated Forms", "ital": "Italics", "jalt": "Justification Alternates", "jp78": "JIS78 Forms", "jp83": "JIS83 Forms", "jp90": "JIS90 Forms", "jp04": "JIS2004 Forms", "kern": "Kerning", "lfbd": "Left Bounds", "liga": "Standard Ligatures", "ljmo": "Leading Jamo Forms", "lnum": "Lining Figures", "locl": "Localized Forms", "ltra": "Left - to - right alternates", "ltrm": "Left - to - right mirrored forms", "mark": "Mark Positioning", "med2": "Medial Forms #2", "medi": "Medial Forms", "mgrk": "Mathematical Greek", "mkmk": "Mark to Mark Positioning", "mset": "Mark Positioning via Substitution", "nalt": "Alternate Annotation Forms", "nlck": "NLC Kanji Forms", "nukt": "Nukta Forms", "numr": "Numerators", "onum": "Oldstyle Figures", "opbd": "Optical Bounds", "ordn": "Ordinals", "ornm": "Ornaments", "palt": "Proportional Alternate Widths", "pcap": "Petite Capitals", "pkna": "Proportional Kana", "pnum": "Proportional Figures", "pref": "Pre - Base Forms", "pres": "Pre - base Substitutions", "pstf": "Post - base Forms", "psts": "Post - base Substitutions", "pwid": "Proportional Widths", "qwid": "Quarter Widths", "rand": "Randomize", "rclt": "Required Contextual Alternates", "rkrf": "Rakar Forms", "rlig": "Required Ligatures", "rphf": "Reph Forms", "rtbd": "Right Bounds", "rtla": "Right - to - left alternates", "rtlm": "Right - to - left mirrored forms", "ruby": "Ruby Notation Forms", "rvrn": "Required Variation Alternates", "salt": "Stylistic Alternates", "sinf": "Scientific Inferiors", "size": "Optical size", "smcp": "Small Capitals", "smpl": "Simplified Forms", "ssty": "Math script style alternates", "stch": "Stretching Glyph Decomposition", "subs": "Subscript", "sups": "Superscript", "swsh": "Swash", "titl": "Titling", "tjmo": "Trailing Jamo Forms", "tnam": "Traditional Name Forms", "tnum": "Tabular Figures", "trad": "Traditional Forms", "twid": "Third Widths", "unic": "Unicase", "valt": "Alternate Vertical Metrics", "vatu": "Vattu Variants", "vert": "Vertical Writing", "vhal": "Alternate Vertical Half Metrics", "vjmo": "Vowel Jamo Forms", "vkna": "Vertical Kana Alternates", "vkrn": "Vertical Kerning", "vpal": "Proportional Alternate Vertical Metrics", "vrt2": "Vertical Alternates and Rotation", "vrtr": "Vertical Alternates for Rotation", "zero": "Slashed Zero" };
        var Font2 = (
          /** @class */
          function() {
            function Font3(data) {
              var obj = Typr_js_1.Typr.parse(data);
              if (!obj.length || typeof obj[0] !== "object" || typeof obj[0].hasOwnProperty !== "function") {
                throw "unable to parse font";
              }
              for (var n in obj[0]) {
                this[n] = obj[0][n];
              }
              this.enabledGSUB = {};
            }
            Font3.prototype.getFamilyName = function() {
              return this.name && (this.name.typoFamilyName || this.name.fontFamily) || "";
            };
            Font3.prototype.getSubFamilyName = function() {
              return this.name && (this.name.typoSubfamilyName || this.name.fontSubfamily) || "";
            };
            Font3.prototype.glyphToPath = function(gid) {
              return Typr_js_1.Typr.U.glyphToPath(this, gid);
            };
            Font3.prototype.getPairAdjustment = function(gid1, gid2) {
              return Typr_js_1.Typr.U.getPairAdjustment(this, gid1, gid2);
            };
            Font3.prototype.stringToGlyphs = function(str) {
              return Typr_js_1.Typr.U.stringToGlyphs(this, str);
            };
            Font3.prototype.glyphsToPath = function(gls) {
              return Typr_js_1.Typr.U.glyphsToPath(this, gls);
            };
            Font3.prototype.pathToSVG = function(path, prec) {
              return Typr_js_1.Typr.U.pathToSVG(path, prec);
            };
            Font3.prototype.pathToContext = function(path, ctx) {
              return Typr_js_1.Typr.U.pathToContext(path, ctx);
            };
            Font3.prototype.lookupFriendlyName = function(table, feature) {
              if (this[table] !== void 0) {
                var tbl = this[table];
                var feat = tbl.featureList[feature];
                return this.featureFriendlyName(feat);
              }
              return "";
            };
            Font3.prototype.featureFriendlyName = function(feature) {
              if (friendlyTags[feature.tag]) {
                return friendlyTags[feature.tag];
              }
              if (feature.tag.match(/ss[0-2][0-9]/)) {
                var name_1 = "Stylistic Set " + Number(feature.tag.substr(2, 2)).toString();
                if (feature.featureParams) {
                  var version = Typr_js_1.Typr._bin.readUshort(this._data, feature.featureParams);
                  if (version === 0) {
                    var nameID = Typr_js_1.Typr._bin.readUshort(this._data, feature.featureParams + 2);
                    if (this.name && this.name[nameID] !== void 0) {
                      return name_1 + " - " + this.name[nameID];
                    }
                  }
                }
                return name_1;
              }
              if (feature.tag.match(/cv[0-9][0-9]/)) {
                return "Character Variant " + Number(feature.tag.substr(2, 2)).toString();
              }
              return "";
            };
            Font3.prototype.enableGSUB = function(featureNumber) {
              if (this.GSUB) {
                var feature = this.GSUB.featureList[featureNumber];
                if (feature) {
                  for (var i = 0; i < feature.tab.length; ++i) {
                    this.enabledGSUB[feature.tab[i]] = (this.enabledGSUB[feature.tab[i]] || 0) + 1;
                  }
                }
              }
            };
            Font3.prototype.disableGSUB = function(featureNumber) {
              if (this.GSUB) {
                var feature = this.GSUB.featureList[featureNumber];
                if (feature) {
                  for (var i = 0; i < feature.tab.length; ++i) {
                    if (this.enabledGSUB[feature.tab[i]] > 1) {
                      --this.enabledGSUB[feature.tab[i]];
                    } else {
                      delete this.enabledGSUB[feature.tab[i]];
                    }
                  }
                }
              }
            };
            Font3.prototype.codeToGlyph = function(code) {
              var g = Typr_js_1.Typr.U.codeToGlyph(this, code);
              if (this.GSUB) {
                var gls = [g];
                for (var n in this.enabledGSUB) {
                  var l = this.GSUB.lookupList[n];
                  Typr_js_1.Typr.U._applySubs(gls, 0, l, this.GSUB.lookupList);
                }
                if (gls.length === 1)
                  return gls[0];
              }
              return g;
            };
            return Font3;
          }()
        );
        dist.Font = Font2;
        return dist;
      }
      var distExports = requireDist();
      const typrPkg = /* @__PURE__ */ getDefaultExportFromCjs(distExports);
      const { Font } = typrPkg;
      function base64ToUint8Array(base64) {
        const data = window.atob(base64);
        const buffer = new Uint8Array(data.length);
        for (let index = 0; index < data.length; index += 1) {
          buffer[index] = data.charCodeAt(index);
        }
        return buffer;
      }
      function decrypt(iframeDocument) {
        var _a, _b;
        const styles = iframeDocument.querySelectorAll("style");
        let fontStyle = null;
        for (const style of styles) {
          if ((_a = style.textContent) == null ? void 0 : _a.includes("font-cxsecret")) {
            fontStyle = style;
            break;
          }
        }
        if (!(fontStyle == null ? void 0 : fontStyle.textContent)) {
          return;
        }
        const fontDataMatch = fontStyle.textContent.match(/base64,([\w\W]+?)'/);
        const fontData = fontDataMatch == null ? void 0 : fontDataMatch[1];
        if (!fontData) {
          return;
        }
        const font = new Font(base64ToUint8Array(fontData));
        const tableText = (_b = _GM_getResourceText) == null ? void 0 : _b("ttf");
        if (!tableText) {
          return;
        }
        const table = JSON.parse(tableText);
        const matchMap = {};
        for (let codePoint = 19968; codePoint < 40870; codePoint += 1) {
          const glyph = font.codeToGlyph(codePoint);
          if (!glyph) {
            continue;
          }
          const path = font.glyphToPath(glyph);
          const hash = md5(JSON.stringify(path)).slice(24);
          matchMap[codePoint] = table[hash];
        }
        const elements = iframeDocument.querySelectorAll(".font-cxsecret");
        for (const element of elements) {
          let html = element.innerHTML;
          for (const [encoded, decoded] of Object.entries(matchMap)) {
            const source = String.fromCharCode(Number(encoded));
            const target = String.fromCharCode(decoded);
            html = html.replace(new RegExp(source, "g"), target);
          }
          element.innerHTML = html;
          element.classList.remove("font-cxsecret");
        }
      }

    })
  };
}));

System.import("./__entry.js", "./");