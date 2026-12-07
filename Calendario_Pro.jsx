/*
 * Calendário Pro — gerador de calendários para Adobe Illustrator
 * --------------------------------------------------------------
 * Autora: Cecilia Moronari Leite
 * Licença: CC BY-NC-SA 4.0 — pode usar, modificar e compartilhar; não pode vender.
 * https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br
 *
 * Uso: Arquivo ▸ Scripts ▸ Outro script… e escolha este arquivo
 * (ou copie-o para a pasta Presets/<idioma>/Scripts do Illustrator).
 *
 * Gera vetores e textos 100% editáveis na prancheta ativa.
 * Medidas em milímetros (mm); tamanhos de fonte e espessuras de traço em pontos (pt).
 * As configurações são salvas automaticamente na pasta de dados do usuário.
 */

#target illustrator
#targetengine "calendarioPro"

(function () {

    var SCRIPT_NAME = "Calendário Pro";
    var MM = 2.834645669;
    var SETTINGS_FILE = new File(Folder.userData + "/CalendarioPro_Settings_v1.json");

    // ------------------------------------------------------------------
    // Idiomas
    // ------------------------------------------------------------------
    var LANGS = {
        pt: { label: "Português",
              months: ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"],
              days:   ["D","S","T","Q","Q","S","S"], listTitle: "Feriados" },
        en: { label: "English",
              months: ["January","February","March","April","May","June","July","August","September","October","November","December"],
              days:   ["Su","Mo","Tu","We","Th","Fr","Sa"], listTitle: "Holidays" },
        es: { label: "Español",
              months: ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"],
              days:   ["D","L","M","X","J","V","S"], listTitle: "Festivos" },
        fr: { label: "Français",
              months: ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"],
              days:   ["D","L","M","M","J","V","S"], listTitle: "Jours fériés" },
        ar: { label: "العربية (Árabe)",
              months: ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"],
              days:   ["أحد","إثنين","ثلاثاء","أربعاء","خميس","جمعة","سبت"], listTitle: "العطل" },
        custom: { label: "Personalizado", months: null, days: null, listTitle: null }
    };
    var LANG_KEYS = ["pt", "en", "es", "fr", "ar", "custom"];

    // ------------------------------------------------------------------
    // Padrões
    // ------------------------------------------------------------------
    function defaults() {
        var now = new Date();
        return {
            lang: "pt",
            year: now.getFullYear() + (now.getMonth() >= 8 ? 1 : 0),
            cols: 4, rows: 3,
            sizeMode: "fit",          // fit | exact
            margin: 12, gapX: 6, gapY: 6,
            rtl: false,
            weekStart: 0,             // 0 = domingo, 1 = segunda
            weekend: [true, false, false, false, false, false, true], // dom..sáb
            single: false, singleMonth: 0,
            target: "active",         // active | perArtboard
            startArtboard: 1, firstMonth: 0, monthCount: 12,
            showYearTitle: true, monthTitleYear: false,
            titleAlign: "center",     // center | left
            numPos: "center",         // center | corner
            showAdjacent: false,
            sixRows: true,
            easternDigits: false,

            // Cartão do mês
            card: true, cardPad: 4, cardRadius: 3,
            cardFill: "#FFFFFF", cardStroke: "#DDDDDD", cardStrokeW: 0.5,

            // Células
            drawCells: false, drawBlank: false,
            cellGap: 0.6, cellRadius: 1,
            cellFill: "#F4F4F4", cellWeekendFill: "#FBEAEA", cellHolidayFill: "#FFE3C2",
            cellStroke: "", cellStrokeW: 0,

            // Barra de dias da semana
            headerStyle: "bar",       // bar | cells | none
            headerH: 6, headerRadius: 1,
            headerFill: "#222222", headerStroke: "", headerStrokeW: 0,
            headerWeekendOnly: false,

            // Destaques
            hlShape: "circle",        // none | circle | square | rounded | pill
            hlScope: "holidays",      // holidays | both
            hlPad: 0.8,
            hlFill: "#E8553D", hlStroke: "", hlStrokeW: 0, hlTextColor: "#FFFFFF",

            // Grade exata (modo planner)
            colW: 9, rowH: 8,

            // Tipografia
            fontYear: "", fontMonth: "", fontWeek: "", fontDay: "", fontList: "",
            sizeYear: 48, sizeMonth: 13, sizeWeek: 6.5, sizeDay: 8.5, sizeList: 6.5,

            // Cores de texto
            colYear: "#222222", colMonth: "#222222",
            colWeek: "#FFFFFF", colWeekWeekend: "#FFFFFF",
            colDay: "#333333", colWeekend: "#D0342C", colHoliday: "#E8553D",
            colAdjacent: "#BBBBBB", colList: "#333333",

            // Nomes
            months: LANGS.pt.months.slice(0),
            days: LANGS.pt.days.slice(0),

            // Feriados
            holidaysText: "",
            listMode: "card",         // none | month | card
            listTitle: "Feriados"
        };
    }

    // ------------------------------------------------------------------
    // Utilidades
    // ------------------------------------------------------------------
    function trim(s) { return String(s).replace(/^\s+|\s+$/g, ""); }
    function pad2(n) { return (n < 10 ? "0" : "") + n; }
    function num(v, def) { var n = parseFloat(String(v).replace(",", ".")); return isNaN(n) ? def : n; }
    function toInt(v, def) { var n = parseInt(v, 10); return isNaN(n) ? def : n; }

    function stringify(v, ind) {
        ind = ind || "";
        if (v === null || v === undefined) return "null";
        if (typeof v === "boolean" || typeof v === "number") return String(v);
        if (typeof v === "string") {
            return '"' + v.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\r\n|\r|\n/g, "\\n").replace(/\t/g, "\\t") + '"';
        }
        if (v instanceof Array) {
            var a = [];
            for (var i = 0; i < v.length; i++) a.push(stringify(v[i]));
            return "[" + a.join(", ") + "]";
        }
        var out = [], ni = ind + "  ";
        for (var k in v) if (v.hasOwnProperty(k)) out.push(ni + '"' + k + '": ' + stringify(v[k], ni));
        return "{\n" + out.join(",\n") + "\n" + ind + "}";
    }

    function loadSettings() {
        var s = defaults();
        try {
            if (SETTINGS_FILE.exists) {
                SETTINGS_FILE.encoding = "UTF-8";
                SETTINGS_FILE.open("r");
                var txt = SETTINGS_FILE.read();
                SETTINGS_FILE.close();
                var obj = eval("(" + txt + ")");
                for (var k in obj) if (obj.hasOwnProperty(k) && s.hasOwnProperty(k)) s[k] = obj[k];
            }
        } catch (e) {}
        return s;
    }

    function saveSettings(s) {
        try {
            SETTINGS_FILE.encoding = "UTF-8";
            SETTINGS_FILE.open("w");
            SETTINGS_FILE.write(stringify(s));
            SETTINGS_FILE.close();
            return true;
        } catch (e) { return false; }
    }

    // Cores ------------------------------------------------------------
    function parseHex(hex) {
        hex = trim(hex || "").replace("#", "");
        if (hex.length === 3) hex = hex.charAt(0) + hex.charAt(0) + hex.charAt(1) + hex.charAt(1) + hex.charAt(2) + hex.charAt(2);
        if (!/^[0-9a-fA-F]{6}$/.test(hex)) return null;
        return [parseInt(hex.substr(0, 2), 16), parseInt(hex.substr(2, 2), 16), parseInt(hex.substr(4, 2), 16)];
    }

    var IS_CMYK = false;
    function makeColor(hex) {
        var rgb = parseHex(hex);
        if (!rgb) return null;
        if (IS_CMYK) {
            var r = rgb[0] / 255, g = rgb[1] / 255, b = rgb[2] / 255;
            var k = 1 - Math.max(r, g, b);
            var c = new CMYKColor();
            if (k >= 1) { c.cyan = 0; c.magenta = 0; c.yellow = 0; c.black = 100; return c; }
            c.cyan = (1 - r - k) / (1 - k) * 100;
            c.magenta = (1 - g - k) / (1 - k) * 100;
            c.yellow = (1 - b - k) / (1 - k) * 100;
            c.black = k * 100;
            return c;
        }
        var col = new RGBColor();
        col.red = rgb[0]; col.green = rgb[1]; col.blue = rgb[2];
        return col;
    }

    function styleShape(item, fillHex, strokeHex, strokeW) {
        var f = makeColor(fillHex);
        item.filled = !!f;
        if (f) item.fillColor = f;
        var s = makeColor(strokeHex);
        if (s && strokeW > 0) {
            item.stroked = true;
            item.strokeColor = s;
            item.strokeWidth = strokeW;
        } else {
            item.stroked = false;
        }
        return item;
    }

    // Fontes -----------------------------------------------------------
    var FONT_CACHE = {};
    function getFont(name) {
        if (!name) return null;
        if (FONT_CACHE.hasOwnProperty(name)) return FONT_CACHE[name];
        var f = null;
        try { f = app.textFonts.getByName(name); } catch (e) { f = null; }
        FONT_CACHE[name] = f;
        return f;
    }

    var ALL_FONTS = null;
    function allFonts() {
        if (ALL_FONTS) return ALL_FONTS;
        ALL_FONTS = [];
        var tf = app.textFonts;
        for (var i = 0; i < tf.length; i++) {
            try {
                ALL_FONTS.push({ name: tf[i].name, label: tf[i].family + " — " + tf[i].style });
            } catch (e) {}
        }
        return ALL_FONTS;
    }

    // Formas -----------------------------------------------------------
    function rect(container, left, top, w, h, radius) {
        if (w <= 0 || h <= 0) return null;
        if (radius > 0) {
            var r = Math.min(radius, w / 2, h / 2);
            return container.pathItems.roundedRectangle(top, left, w, h, r, r);
        }
        return container.pathItems.rectangle(top, left, w, h);
    }

    function digits(str, eastern) {
        if (!eastern) return str;
        var map = ["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
        return String(str).replace(/[0-9]/g, function (d) { return map[parseInt(d, 10)]; });
    }

    function addText(container, str, x, baseline, fontName, size, colorHex, just) {
        var tf = container.textFrames.pointText([x, baseline]);
        tf.contents = str;
        var ca = tf.textRange.characterAttributes;
        ca.size = size;
        var f = getFont(fontName);
        if (f) ca.textFont = f;
        var c = makeColor(colorHex);
        if (c) ca.fillColor = c;
        tf.textRange.paragraphAttributes.justification = just || Justification.CENTER;
        return tf;
    }

    // Feriados ---------------------------------------------------------
    function easter(y) {
        var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
        var f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
        var h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
        var l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
        var month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
        return new Date(y, month - 1, day);
    }
    function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
    function iso(d) { return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate()); }

    function brazilHolidays(y) {
        var e = easter(y);
        var list = [
            [y + "-01-01", "Confraternização Universal"],
            [iso(addDays(e, -48)), "Carnaval (ponto facultativo)"],
            [iso(addDays(e, -47)), "Carnaval (ponto facultativo)"],
            [iso(addDays(e, -2)), "Sexta-feira Santa"],
            [y + "-04-21", "Tiradentes"],
            [y + "-05-01", "Dia do Trabalho"],
            [iso(addDays(e, 60)), "Corpus Christi (ponto facultativo)"],
            [y + "-09-07", "Independência do Brasil"],
            [y + "-10-12", "Nossa Senhora Aparecida"],
            [y + "-11-02", "Finados"],
            [y + "-11-15", "Proclamação da República"],
            [y + "-11-20", "Dia Nacional de Zumbi e da Consciência Negra"],
            [y + "-12-25", "Natal"]
        ];
        list.sort(function (a, b) { return a[0] < b[0] ? -1 : (a[0] > b[0] ? 1 : 0); });
        var out = [];
        for (var i = 0; i < list.length; i++) out.push(list[i][0] + ", " + list[i][1]);
        return out.join("\n");
    }

    // Retorna { map: {"m-d": [nomes]}, list: [{m,d,name}] } só do ano escolhido
    function parseHolidays(text, year) {
        var res = { map: {}, list: [] };
        var lines = String(text || "").split(/\r\n|\r|\n/);
        for (var i = 0; i < lines.length; i++) {
            var ln = trim(lines[i]);
            if (!ln) continue;
            var y, m, d, name, mt;
            if ((mt = ln.match(/^(\d{4})-(\d{1,2})-(\d{1,2})\s*(?:[,;\t]\s*(.*))?$/))) {
                y = +mt[1]; m = +mt[2]; d = +mt[3]; name = mt[4] || "";
            } else if ((mt = ln.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})\s*(?:[,;\t]\s*(.*))?$/))) {
                d = +mt[1]; m = +mt[2]; y = +mt[3]; name = mt[4] || "";
            } else continue;
            if (y !== year || m < 1 || m > 12 || d < 1 || d > 31) continue;
            name = trim(name).replace(/^"|"$/g, "");
            var key = (m - 1) + "-" + d;
            if (!res.map[key]) res.map[key] = [];
            res.map[key].push(name);
            res.list.push({ m: m - 1, d: d, name: name });
        }
        res.list.sort(function (a, b) { return (a.m * 40 + a.d) - (b.m * 40 + b.d); });
        return res;
    }

    // ------------------------------------------------------------------
    // Geração
    // ------------------------------------------------------------------
    var LAST_NOTE = "";

    // Feriados filtrados para os meses de uma página (todos do mesmo ano)
    function holidaysFor(S, items) {
        var hol = parseHolidays(S.holidaysText, items[0].y);
        var keep = {};
        for (var i = 0; i < items.length; i++) keep[items[i].m] = true;
        var list = [], map = {};
        for (var j = 0; j < hol.list.length; j++) {
            var it = hol.list[j];
            if (!keep[it.m]) continue;
            list.push(it);
            var k = it.m + "-" + it.d;
            if (!map[k]) map[k] = [];
            map[k].push(it.name);
        }
        return { list: list, map: map };
    }

    function generate(S) {
        var doc = app.documents.length ? app.activeDocument : app.documents.add(DocumentColorSpace.CMYK, 297 * MM, 420 * MM);
        IS_CMYK = (doc.documentColorSpace === DocumentColorSpace.CMYK);
        LAST_NOTE = "";

        // monta as páginas: [{ abIndex, items: [{m, y}] }]
        var pages = [];
        if (S.target === "perArtboard") {
            var start = Math.max(1, S.startArtboard) - 1;
            var count = Math.min(12, Math.max(1, S.monthCount));
            var available = doc.artboards.length - start;
            if (available <= 0) return "O documento tem só " + doc.artboards.length + " prancheta(s). Ajuste a prancheta inicial.";
            if (available < count) {
                LAST_NOTE = "Só há " + available + " prancheta(s) a partir da nº " + (start + 1) + ": gerados " + available + " de " + count + " meses.";
                count = available;
            }
            for (var p = 0; p < count; p++) {
                var mAbs = S.firstMonth + p;
                pages.push({ abIndex: start + p, items: [{ m: mAbs % 12, y: S.year + Math.floor(mAbs / 12) }], single: true });
            }
        } else {
            var items = [];
            if (S.single) items.push({ m: S.singleMonth, y: S.year });
            else for (var i = 0; i < 12; i++) items.push({ m: i, y: S.year });
            pages.push({ abIndex: doc.artboards.getActiveArtboardIndex(), items: items, single: S.single });
        }

        var layer = doc.layers.add();
        layer.name = "Calendário " + S.year;

        for (var pi = 0; pi < pages.length; pi++) {
            var pg = pages[pi];
            var root = layer.groupItems.add();
            root.name = (pages.length > 1 ? "Prancheta " + (pg.abIndex + 1) + " – " + S.months[pg.items[0].m] + " " + pg.items[0].y
                                          : "Calendário " + S.year);
            var err = layoutPage(S, root, doc.artboards[pg.abIndex].artboardRect, pg.items, pg.single);
            if (err) {
                try { layer.remove(); } catch (e) {}
                return err + (pages.length > 1 ? " (prancheta " + (pg.abIndex + 1) + ")" : "");
            }
        }

        app.redraw();
        return layer;
    }

    function layoutPage(S, root, ab, items, single) {
        var L = ab[0], T = ab[1], R = ab[2], B = ab[3];
        var year = items[0].y;
        var hol = holidaysFor(S, items);

        var cols = single ? 1 : Math.max(1, S.cols);
        var rows = single ? 1 : Math.max(1, S.rows);
        if (cols * rows < items.length) rows = Math.ceil(items.length / cols);

        // conversões
        var margin = S.margin * MM, gapX = S.gapX * MM, gapY = S.gapY * MM;
        var pad = S.card ? S.cardPad * MM : 0;
        var headerH = Math.max(S.headerH * MM, S.sizeWeek * 1.6);
        var titleH = S.sizeMonth * 1.9;
        var cellGap = S.cellGap * MM;
        var lineH = S.sizeList * 1.4;

        // linhas máximas da lista por mês
        var monthListH = 0;
        if (S.listMode === "month" && hol.list.length) {
            var maxLines = 0;
            for (var mi = 0; mi < items.length; mi++) {
                var cnt = 0;
                for (var h = 0; h < hol.list.length; h++) if (hol.list[h].m === items[mi].m) cnt++;
                if (cnt > maxLines) maxLines = cnt;
            }
            monthListH = maxLines ? (maxLines * lineH + S.sizeList * 0.8) : 0;
        }

        // cartão de lista: num slot livre ou abaixo
        var listInSlot = false, belowListH = 0, LIST_COLS = single ? 2 : 3;
        var useListCard = (S.listMode === "card" && hol.list.length > 0);
        if (useListCard) {
            if (cols * rows > items.length) listInSlot = true;
            else belowListH = gapY + (S.card ? 2 * S.cardPad * MM : 0) + titleH + Math.ceil(hol.list.length / LIST_COLS) * lineH + lineH;
        }

        var yearTitleH = S.showYearTitle ? (S.sizeYear * 1.15 + gapY) : 0;

        var blockW, blockH, colW, rowH;
        if (S.sizeMode === "fit") {
            var availW = (R - L) - 2 * margin;
            var availH = (T - B) - 2 * margin - yearTitleH - belowListH;
            blockW = (availW - (cols - 1) * gapX) / cols;
            blockH = (availH - (rows - 1) * gapY) / rows;
            colW = (blockW - 2 * pad) / 7;
            rowH = (blockH - 2 * pad - titleH - headerH - monthListH) / 6;
            if (colW <= 0 || rowH <= 0) {
                return "Não há espaço suficiente na prancheta. Reduza margens, espaçamentos, fontes ou linhas/colunas.";
            }
        } else {
            colW = S.colW * MM; rowH = S.rowH * MM;
            blockW = 7 * colW + 2 * pad;
            blockH = 2 * pad + titleH + headerH + 6 * rowH + monthListH;
        }

        var totalW = cols * blockW + (cols - 1) * gapX;
        var originX = (S.sizeMode === "fit") ? L + margin : L + ((R - L) - totalW) / 2;
        var originY = T - margin;

        // título do ano
        if (S.showYearTitle) {
            var yt = addText(root, digits(String(year), S.easternDigits), originX + totalW / 2, originY - S.sizeYear * 0.8,
                S.fontYear, S.sizeYear, S.colYear, Justification.CENTER);
            yt.name = "Ano";
        }
        var gridOriginY = originY - yearTitleH;

        // meses
        for (var idx = 0; idx < items.length; idx++) {
            var c = idx % cols, r = Math.floor(idx / cols);
            if (S.rtl) c = cols - 1 - c;
            var x = originX + c * (blockW + gapX);
            var y = gridOriginY - r * (blockH + gapY);
            drawMonth(root, S, items[idx].m, items[idx].y, x, y, blockW, blockH, colW, rowH, pad, titleH, headerH, cellGap, hol, monthListH, lineH);
        }

        // cartão de feriados
        if (useListCard) {
            var lx, ly, lw, lh, lcols;
            if (listInSlot) {
                var si = items.length;
                var sc = si % cols, sr = Math.floor(si / cols);
                if (S.rtl) sc = cols - 1 - sc;
                lx = originX + sc * (blockW + gapX);
                ly = gridOriginY - sr * (blockH + gapY);
                lw = blockW; lh = blockH; lcols = 1;
            } else {
                lx = originX;
                ly = gridOriginY - rows * blockH - (rows - 1) * gapY - gapY;
                lw = totalW; lh = belowListH - gapY; lcols = LIST_COLS;
            }
            drawListCard(root, S, hol, lx, ly, lw, lh, lcols, titleH);
        }
        return null;
    }

    function drawMonth(root, S, m, year, x, y, bw, bh, colW, rowH, pad, titleH, headerH, cellGap, hol, monthListH, lineH) {
        var g = root.groupItems.add();
        g.name = S.months[m] + " " + year;

        // cartão
        if (S.card) {
            var card = rect(g, x, y, bw, bh, S.cardRadius * MM);
            if (card) { styleShape(card, S.cardFill, S.cardStroke, S.cardStrokeW); card.name = "Cartão"; }
        }

        // título do mês
        var title = S.months[m] + (S.monthTitleYear ? " " + digits(String(year), S.easternDigits) : "");
        var tBase = y - pad - titleH * 0.68;
        if (S.titleAlign === "left") {
            if (S.rtl) addText(g, title, x + bw - pad, tBase, S.fontMonth, S.sizeMonth, S.colMonth, Justification.RIGHT);
            else addText(g, title, x + pad, tBase, S.fontMonth, S.sizeMonth, S.colMonth, Justification.LEFT);
        } else {
            addText(g, title, x + bw / 2, tBase, S.fontMonth, S.sizeMonth, S.colMonth, Justification.CENTER);
        }

        var gridX = x + pad;
        var headerTop = y - pad - titleH;

        function colX(i) { return gridX + (S.rtl ? (6 - i) : i) * colW; }
        function weekdayOf(i) { return (S.weekStart + i) % 7; }
        function isWeekendCol(i) { return !!S.weekend[weekdayOf(i)]; }

        // barra de dias da semana
        var hr = S.headerRadius * MM;
        if (S.headerStyle === "bar" && !S.headerWeekendOnly) {
            var bar = rect(g, gridX, headerTop, 7 * colW, headerH, hr);
            if (bar) styleShape(bar, S.headerFill, S.headerStroke, S.headerStrokeW);
        } else if (S.headerStyle !== "none") {
            for (var hi = 0; hi < 7; hi++) {
                if (S.headerWeekendOnly && !isWeekendCol(hi)) continue;
                var inset = (S.headerStyle === "cells") ? cellGap / 2 : 0;
                var hc = rect(g, colX(hi) + inset, headerTop, colW - 2 * inset, headerH, hr);
                if (hc) styleShape(hc, S.headerFill, S.headerStroke, S.headerStrokeW);
            }
        }
        for (var di = 0; di < 7; di++) {
            var wd = weekdayOf(di);
            addText(g, S.days[wd], colX(di) + colW / 2, headerTop - headerH / 2 - S.sizeWeek * 0.35,
                S.fontWeek, S.sizeWeek, isWeekendCol(di) ? S.colWeekWeekend : S.colWeek, Justification.CENTER);
        }

        // grade de dias
        var gridTop = headerTop - headerH;
        var first = new Date(year, m, 1).getDay();
        var offset = (first - S.weekStart + 7) % 7;
        var nDays = new Date(year, m + 1, 0).getDate();
        var prevDays = new Date(year, m, 0).getDate();
        var rowsUsed = S.sixRows ? 6 : Math.ceil((offset + nDays) / 7);

        for (var k = 0; k < rowsUsed * 7; k++) {
            var col = k % 7, row = Math.floor(k / 7);
            var cx = colX(col), cy = gridTop - row * rowH;
            var day = k - offset + 1;
            var inMonth = day >= 1 && day <= nDays;
            var weekend = isWeekendCol(col);
            var holidayNames = inMonth ? hol.map[m + "-" + day] : null;
            var isHol = !!holidayNames;

            // célula
            if (S.drawCells && (inMonth || S.drawBlank)) {
                var fill = isHol ? S.cellHolidayFill : (weekend ? S.cellWeekendFill : S.cellFill);
                if (!inMonth) fill = S.cellFill;
                var cell = rect(g, cx + cellGap / 2, cy - cellGap / 2, colW - cellGap, rowH - cellGap, S.cellRadius * MM);
                if (cell) styleShape(cell, fill, S.cellStroke, S.cellStrokeW);
            }

            var label = null, color = S.colDay;
            if (inMonth) {
                label = String(day);
                color = isHol ? S.colHoliday : (weekend ? S.colWeekend : S.colDay);
            } else if (S.showAdjacent) {
                label = String(day < 1 ? prevDays + day : day - nDays);
                color = S.colAdjacent;
            }
            if (label === null) continue;
            label = digits(label, S.easternDigits);

            var highlight = inMonth && S.hlShape !== "none" && (isHol || (S.hlScope === "both" && weekend));
            if (highlight) color = S.hlTextColor;

            var tx, tb, just, inner = Math.max(cellGap, 1.2 * MM);
            if (S.numPos === "corner") {
                just = S.rtl ? Justification.RIGHT : Justification.LEFT;
                tx = S.rtl ? cx + colW - inner : cx + inner;
                tb = cy - inner - S.sizeDay * 0.75;
            } else {
                just = Justification.CENTER;
                tx = cx + colW / 2;
                tb = cy - rowH / 2 - S.sizeDay * 0.35;
            }
            var tf = addText(g, label, tx, tb, S.fontDay, S.sizeDay, color, just);

            if (highlight) {
                var gb = tf.geometricBounds; // [L, T, R, B]
                var tw = gb[2] - gb[0];
                var hcx = (gb[0] + gb[2]) / 2;
                var hcy = tb + S.sizeDay * 0.36;
                var p = S.hlPad * MM;
                var hh = S.sizeDay * 0.75 + 2 * p;
                var hw;
                var shape;
                if (S.hlShape === "pill") {
                    hw = Math.max(tw + 2 * p + hh * 0.3, hh);
                    shape = g.pathItems.roundedRectangle(hcy + hh / 2, hcx - hw / 2, hw, hh, hh / 2, hh / 2);
                } else {
                    var d = Math.max(tw + 2 * p, hh);
                    if (S.hlShape === "circle") shape = g.pathItems.ellipse(hcy + d / 2, hcx - d / 2, d, d);
                    else if (S.hlShape === "rounded") shape = g.pathItems.roundedRectangle(hcy + d / 2, hcx - d / 2, d, d, d * 0.25, d * 0.25);
                    else shape = g.pathItems.rectangle(hcy + d / 2, hcx - d / 2, d, d);
                }
                styleShape(shape, S.hlFill, S.hlStroke, S.hlStrokeW);
                shape.move(tf, ElementPlacement.PLACEAFTER); // atrás do número
            }
        }

        // lista de feriados do mês
        if (S.listMode === "month" && monthListH > 0) {
            var ly = gridTop - 6 * rowH - S.sizeList * 1.2;
            for (var h = 0; h < hol.list.length; h++) {
                var it = hol.list[h];
                if (it.m !== m) continue;
                var txt = digits(pad2(it.d), S.easternDigits) + "  " + it.name;
                if (S.rtl) addText(g, txt, x + bw - pad, ly, S.fontList, S.sizeList, S.colList, Justification.RIGHT);
                else addText(g, txt, x + pad, ly, S.fontList, S.sizeList, S.colList, Justification.LEFT);
                ly -= lineH;
            }
        }
    }

    function drawListCard(root, S, hol, x, y, w, h, ncols, titleH) {
        var g = root.groupItems.add();
        g.name = "Lista de feriados";
        var pad = S.card ? S.cardPad * MM : 0;
        if (S.card) {
            var card = rect(g, x, y, w, h, S.cardRadius * MM);
            if (card) styleShape(card, S.cardFill, S.cardStroke, S.cardStrokeW);
        }
        var tBase = y - pad - titleH * 0.68;
        if (S.titleAlign === "left") {
            if (S.rtl) addText(g, S.listTitle, x + w - pad, tBase, S.fontMonth, S.sizeMonth, S.colMonth, Justification.RIGHT);
            else addText(g, S.listTitle, x + pad, tBase, S.fontMonth, S.sizeMonth, S.colMonth, Justification.LEFT);
        } else {
            addText(g, S.listTitle, x + w / 2, tBase, S.fontMonth, S.sizeMonth, S.colMonth, Justification.CENTER);
        }

        var lines = [];
        for (var i = 0; i < hol.list.length; i++) {
            var it = hol.list[i];
            lines.push(digits(pad2(it.d) + "/" + pad2(it.m + 1), S.easternDigits) + "  " + it.name);
        }
        var boxTop = y - pad - titleH;
        var boxH = h - 2 * pad - titleH;
        if (boxH <= 0 || w - 2 * pad <= 0) return;
        var path = g.pathItems.rectangle(boxTop, x + pad, w - 2 * pad, boxH);
        var tf = g.textFrames.areaText(path);
        tf.contents = lines.join("\r");
        var ca = tf.textRange.characterAttributes;
        ca.size = S.sizeList;
        ca.leading = S.sizeList * 1.4;
        ca.autoLeading = false;
        var f = getFont(S.fontList);
        if (f) ca.textFont = f;
        var c = makeColor(S.colList);
        if (c) ca.fillColor = c;
        tf.textRange.paragraphAttributes.justification = S.rtl ? Justification.RIGHT : Justification.LEFT;
        if (ncols > 1) {
            try { tf.columnCount = ncols; tf.columnGutter = 6 * MM; } catch (e) {}
        }
    }

    // ------------------------------------------------------------------
    // Interface
    // ------------------------------------------------------------------
    function buildUI(S) {
        var w = new Window("dialog", SCRIPT_NAME);
        w.orientation = "column";
        w.alignChildren = ["fill", "top"];

        var tabs = w.add("tabbedpanel");
        tabs.alignChildren = ["fill", "top"];
        tabs.preferredSize = [560, 470];

        var getters = {}; // chave -> function() valor

        function tab(title) {
            var t = tabs.add("tab", undefined, title);
            t.orientation = "column";
            t.alignChildren = ["fill", "top"];
            t.margins = 12;
            return t;
        }
        function row(parent) {
            var r = parent.add("group");
            r.orientation = "row";
            r.alignChildren = ["left", "center"];
            return r;
        }
        function label(parent, txt, wdt) {
            var s = parent.add("statictext", undefined, txt);
            if (wdt) s.preferredSize.width = wdt;
            return s;
        }
        function numField(parent, key, lbl, lw, fw, isInt) {
            var r = row(parent);
            label(r, lbl, lw || 150);
            var e = r.add("edittext", undefined, String(S[key]));
            e.characters = fw || 6;
            getters[key] = function () { return isInt ? toInt(e.text, S[key]) : num(e.text, S[key]); };
            return e;
        }
        function check(parent, key, lbl) {
            var c = parent.add("checkbox", undefined, lbl);
            c.value = !!S[key];
            getters[key] = function () { return c.value; };
            return c;
        }
        function drop(parent, key, lbl, items, lw) { // items: [[valor, rótulo], ...]
            var r = row(parent);
            label(r, lbl, lw || 150);
            var labels = [];
            for (var i = 0; i < items.length; i++) labels.push(items[i][1]);
            var d = r.add("dropdownlist", undefined, labels);
            d.selection = 0;
            for (var j = 0; j < items.length; j++) if (items[j][0] === S[key]) d.selection = j;
            getters[key] = function () { return items[d.selection ? d.selection.index : 0][0]; };
            return d;
        }
        function colorField(parent, key, lbl, lw) {
            var r = row(parent);
            label(r, lbl, lw || 170);
            var e = r.add("edittext", undefined, S[key]);
            e.characters = 9;
            var sw = r.add("panel");
            sw.preferredSize = [22, 18];
            function paint() {
                var rgb = parseHex(e.text);
                try {
                    if (rgb) sw.graphics.backgroundColor = sw.graphics.newBrush(sw.graphics.BrushType.SOLID_COLOR, [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255, 1]);
                    else sw.graphics.backgroundColor = sw.graphics.newBrush(sw.graphics.BrushType.SOLID_COLOR, [0.85, 0.85, 0.85, 0]);
                } catch (er) {}
            }
            paint();
            e.onChanging = paint;
            var b = r.add("button", undefined, "Escolher");
            b.preferredSize.width = 70;
            b.onClick = function () {
                try {
                    var rgb = parseHex(e.text) || [255, 255, 255];
                    var res = $.colorPicker((rgb[0] << 16) | (rgb[1] << 8) | rgb[2]);
                    if (res >= 0) {
                        var hex = res.toString(16).toUpperCase();
                        while (hex.length < 6) hex = "0" + hex;
                        e.text = "#" + hex;
                        paint();
                        e.notify("onChange");
                        sw.hide(); sw.show();
                    }
                } catch (er) { alert("Seletor de cores indisponível. Digite o HEX (ex.: #E8553D)."); }
            };
            var x = r.add("button", undefined, "Sem cor");
            x.preferredSize.width = 64;
            x.onClick = function () { e.text = ""; paint(); sw.hide(); sw.show(); e.notify("onChange"); };
            getters[key] = function () { return trim(e.text); };
        }
        function fontField(parent, key, sizeKey, lbl) {
            var r = row(parent);
            label(r, lbl, 120);
            var e = r.add("edittext", undefined, S[key]);
            e.characters = 22;
            e.helpTip = "Nome PostScript da fonte. Vazio = fonte padrão do documento.";
            var b = r.add("button", undefined, "Escolher…");
            b.onClick = function () { var n = pickFont(e.text); if (n !== null) { e.text = n; e.notify("onChange"); } };
            label(r, "pt");
            var s = r.add("edittext", undefined, String(S[sizeKey]));
            s.characters = 5;
            getters[key] = function () { return trim(e.text); };
            getters[sizeKey] = function () { return num(s.text, S[sizeKey]); };
        }

        // ---------------- Geral ----------------
        var tG = tab("Geral");
        var pG1 = tG.add("panel", undefined, "Calendário");
        pG1.alignChildren = ["left", "top"]; pG1.margins = 12;
        var langItems = [];
        for (var li = 0; li < LANG_KEYS.length; li++) langItems.push([LANG_KEYS[li], LANGS[LANG_KEYS[li]].label]);
        var langDrop = drop(pG1, "lang", "Idioma", langItems);
        numField(pG1, "year", "Ano", 150, 6, true);
        drop(pG1, "weekStart", "Semana começa em", [[0, "Domingo"], [1, "Segunda-feira"], [6, "Sábado"]]);
        var rWE = row(pG1);
        label(rWE, "Fim de semana", 150);
        var weNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"], weChecks = [];
        for (var wi = 0; wi < 7; wi++) { var cb = rWE.add("checkbox", undefined, weNames[wi]); cb.value = !!S.weekend[wi]; weChecks.push(cb); }
        getters.weekend = function () { var a = []; for (var i = 0; i < 7; i++) a.push(weChecks[i].value); return a; };

        var pG2 = tG.add("panel", undefined, "Layout");
        pG2.alignChildren = ["left", "top"]; pG2.margins = 12;
        var rLay = row(pG2);
        label(rLay, "Colunas × linhas", 150);
        var eCols = rLay.add("edittext", undefined, String(S.cols)); eCols.characters = 3;
        label(rLay, "×");
        var eRows = rLay.add("edittext", undefined, String(S.rows)); eRows.characters = 3;
        getters.cols = function () { return toInt(eCols.text, S.cols); };
        getters.rows = function () { return toInt(eRows.text, S.rows); };
        var rSp = row(pG2);
        label(rSp, "Espaçamento H / V (mm)", 150);
        var eGX = rSp.add("edittext", undefined, String(S.gapX)); eGX.characters = 4;
        var eGY = rSp.add("edittext", undefined, String(S.gapY)); eGY.characters = 4;
        getters.gapX = function () { return num(eGX.text, S.gapX); };
        getters.gapY = function () { return num(eGY.text, S.gapY); };
        numField(pG2, "margin", "Margem da prancheta (mm)");
        drop(pG2, "sizeMode", "Tamanho", [["fit", "Ajustar à prancheta ativa"], ["exact", "Medidas exatas (aba Grade)"]]);
        drop(pG2, "titleAlign", "Título do mês", [["center", "Centralizado"], ["left", "Alinhado ao início"]]);
        drop(pG2, "numPos", "Número do dia", [["center", "Centro da célula"], ["corner", "Canto superior (planner)"]]);

        var pG3 = tG.add("panel", undefined, "Opções");
        pG3.orientation = "row"; pG3.alignChildren = ["left", "top"]; pG3.margins = 12;
        var cA = pG3.add("group"); cA.orientation = "column"; cA.alignChildren = ["left", "top"];
        var cB = pG3.add("group"); cB.orientation = "column"; cB.alignChildren = ["left", "top"];
        check(cA, "showYearTitle", "Título com o ano no topo");
        check(cA, "card", "Cartão atrás de cada mês");
        check(cA, "rtl", "Direita para a esquerda (RTL)");
        check(cA, "easternDigits", "Algarismos arábico-orientais");
        check(cB, "sixRows", "Sempre 6 semanas por mês");
        check(cB, "showAdjacent", "Mostrar dias dos meses vizinhos");
        check(cB, "monthTitleYear", "Ano junto ao nome do mês");
        var rSingle = row(cB);
        var cSingle = check(rSingle, "single", "Só um mês:");
        var monthDrop = rSingle.add("dropdownlist", undefined, S.months);
        monthDrop.selection = S.singleMonth;
        getters.singleMonth = function () { return monthDrop.selection ? monthDrop.selection.index : 0; };

        // ---------------- Pranchetas ----------------
        var tP = tab("Pranchetas");
        var pP = tP.add("panel", undefined, "Onde gerar");
        pP.alignChildren = ["left", "top"]; pP.margins = 12;
        drop(pP, "target", "Gerar em", [["active", "Prancheta ativa (layout da aba Geral)"], ["perArtboard", "Um mês por prancheta"]]);
        var pP2 = tP.add("panel", undefined, "Um mês por prancheta");
        pP2.alignChildren = ["left", "top"]; pP2.margins = 12;
        var rFM = row(pP2);
        label(rFM, "Primeiro mês", 150);
        var firstDrop = rFM.add("dropdownlist", undefined, S.months);
        firstDrop.selection = S.firstMonth;
        getters.firstMonth = function () { return firstDrop.selection ? firstDrop.selection.index : 0; };
        numField(pP2, "monthCount", "Quantidade de meses (1–12)", 150, 4, true);
        numField(pP2, "startArtboard", "A partir da prancheta nº", 150, 4, true);
        var abCount = 0;
        try { abCount = app.documents.length ? app.activeDocument.artboards.length : 0; } catch (e) {}
        var pNote = pP2.add("statictext", undefined,
            "Este documento tem " + abCount + " prancheta(s). Cada mês ocupa uma prancheta, na ordem do painel Pranchetas, " +
            "usando todas as opções de estilo das outras abas. Se a sequência passar de dezembro, continua no ano seguinte " +
            "(ex.: julho/2027 a junho/2028).", { multiline: true });
        pNote.preferredSize = [500, 60];

        // ---------------- Tipografia ----------------
        var tT = tab("Tipografia");
        var pT = tT.add("panel", undefined, "Fontes e tamanhos");
        pT.alignChildren = ["left", "top"]; pT.margins = 12;
        fontField(pT, "fontYear", "sizeYear", "Ano");
        fontField(pT, "fontMonth", "sizeMonth", "Nome do mês");
        fontField(pT, "fontWeek", "sizeWeek", "Dias da semana");
        fontField(pT, "fontDay", "sizeDay", "Números");
        fontField(pT, "fontList", "sizeList", "Lista de feriados");
        var note = tT.add("statictext", undefined,
            "“Escolher…” carrega todas as fontes instaladas na primeira vez (pode demorar com muitas fontes). " +
            "Deixe em branco para usar a fonte padrão do documento.", { multiline: true });
        note.preferredSize = [520, 40];

        // ---------------- Cores ----------------
        var tC = tab("Cores");
        var pC = tC.add("panel", undefined, "Cores do texto (HEX)");
        pC.alignChildren = ["left", "top"]; pC.margins = 12;
        colorField(pC, "colYear", "Ano");
        colorField(pC, "colMonth", "Nome do mês / títulos");
        colorField(pC, "colWeek", "Dias da semana");
        colorField(pC, "colWeekWeekend", "Dias da semana (fim de sem.)");
        colorField(pC, "colDay", "Dias úteis");
        colorField(pC, "colWeekend", "Fins de semana");
        colorField(pC, "colHoliday", "Feriados");
        colorField(pC, "colAdjacent", "Dias de meses vizinhos");
        colorField(pC, "colList", "Lista de feriados");

        // ---------------- Nomes ----------------
        var tN = tab("Nomes");
        var nWrap = tN.add("group"); nWrap.orientation = "row"; nWrap.alignChildren = ["left", "top"];
        var pM = nWrap.add("panel", undefined, "Meses"); pM.alignChildren = ["left", "top"]; pM.margins = 12;
        var pD = nWrap.add("panel", undefined, "Dias da semana"); pD.alignChildren = ["left", "top"]; pD.margins = 12;
        var mFields = [], dFields = [];
        for (var mi2 = 0; mi2 < 12; mi2++) {
            var rm = row(pM); label(rm, pad2(mi2 + 1), 22);
            var em = rm.add("edittext", undefined, S.months[mi2]); em.characters = 16; mFields.push(em);
        }
        var dLabels = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
        for (var di2 = 0; di2 < 7; di2++) {
            var rd = row(pD); label(rd, dLabels[di2], 60);
            var ed = rd.add("edittext", undefined, S.days[di2]); ed.characters = 10; dFields.push(ed);
        }
        getters.months = function () { var a = []; for (var i = 0; i < 12; i++) a.push(mFields[i].text); return a; };
        getters.days = function () { var a = []; for (var i = 0; i < 7; i++) a.push(dFields[i].text); return a; };

        // ---------------- Feriados ----------------
        var tH = tab("Feriados");
        tH.add("statictext", undefined, "Um evento por linha:  AAAA-MM-DD, Nome   (ou  DD/MM/AAAA, Nome)");
        var eHol = tH.add("edittext", undefined, S.holidaysText, { multiline: true, scrolling: true });
        eHol.preferredSize = [520, 240];
        getters.holidaysText = function () { return eHol.text; };
        var rHB = row(tH);
        var bImp = rHB.add("button", undefined, "Importar CSV/TXT…");
        var bBR = rHB.add("button", undefined, "Adicionar feriados nacionais do Brasil");
        var bClr = rHB.add("button", undefined, "Limpar");
        bImp.onClick = function () {
            var f = File.openDialog("Escolha um arquivo CSV ou TXT (AAAA-MM-DD, Nome)");
            if (!f) return;
            f.encoding = "UTF-8";
            if (!f.open("r")) { alert("Não foi possível abrir o arquivo."); return; }
            var t = f.read(); f.close();
            t = t.replace(/^﻿/, "");
            eHol.text = trim(eHol.text) ? trim(eHol.text) + "\n" + trim(t) : trim(t);
            eHol.notify("onChange");
        };
        bBR.onClick = function () {
            var y = getters.year();
            var t = brazilHolidays(y);
            eHol.text = trim(eHol.text) ? trim(eHol.text) + "\n" + t : t;
            eHol.notify("onChange");
        };
        bClr.onClick = function () { eHol.text = ""; eHol.notify("onChange"); };
        var pHL = tH.add("panel", undefined, "Lista de eventos");
        pHL.alignChildren = ["left", "top"]; pHL.margins = 12;
        drop(pHL, "listMode", "Exibir lista", [["none", "Não exibir"], ["month", "Abaixo de cada mês"], ["card", "Cartão separado"]]);
        var rLT = row(pHL); label(rLT, "Título do cartão", 150);
        var eLT = rLT.add("edittext", undefined, S.listTitle); eLT.characters = 24;
        getters.listTitle = function () { return eLT.text; };

        // ---------------- Cartões e células ----------------
        var tA = tab("Cartões e células");
        var aWrap = tA.add("group"); aWrap.orientation = "row"; aWrap.alignChildren = ["fill", "top"];
        var aL = aWrap.add("group"); aL.orientation = "column"; aL.alignChildren = ["fill", "top"];
        var aR = aWrap.add("group"); aR.orientation = "column"; aR.alignChildren = ["fill", "top"];

        var pCard = aL.add("panel", undefined, "Cartão do mês");
        pCard.alignChildren = ["left", "top"]; pCard.margins = 10;
        numField(pCard, "cardPad", "Respiro interno (mm)", 130);
        numField(pCard, "cardRadius", "Raio do canto (mm)", 130);
        numField(pCard, "cardStrokeW", "Espessura do traço (pt)", 130);
        colorField(pCard, "cardFill", "Preenchimento", 90);
        colorField(pCard, "cardStroke", "Traço", 90);

        var pHead = aL.add("panel", undefined, "Barra dos dias da semana");
        pHead.alignChildren = ["left", "top"]; pHead.margins = 10;
        drop(pHead, "headerStyle", "Estilo", [["bar", "Barra contínua"], ["cells", "Células individuais"], ["none", "Sem fundo"]], 130);
        numField(pHead, "headerH", "Altura (mm)", 130);
        numField(pHead, "headerRadius", "Raio do canto (mm)", 130);
        numField(pHead, "headerStrokeW", "Espessura do traço (pt)", 130);
        check(pHead, "headerWeekendOnly", "Fundo só nos fins de semana");
        colorField(pHead, "headerFill", "Preenchimento", 90);
        colorField(pHead, "headerStroke", "Traço", 90);

        var pCell = aR.add("panel", undefined, "Células dos dias");
        pCell.alignChildren = ["left", "top"]; pCell.margins = 10;
        check(pCell, "drawCells", "Desenhar células");
        check(pCell, "drawBlank", "Incluir células vazias");
        numField(pCell, "cellGap", "Espaço entre células (mm)", 140);
        numField(pCell, "cellRadius", "Raio do canto (mm)", 140);
        numField(pCell, "cellStrokeW", "Espessura do traço (pt)", 140);
        colorField(pCell, "cellFill", "Dias comuns", 90);
        colorField(pCell, "cellWeekendFill", "Fins de semana", 90);
        colorField(pCell, "cellHolidayFill", "Feriados", 90);
        colorField(pCell, "cellStroke", "Traço", 90);

        // ---------------- Destaques e grade ----------------
        var tD = tab("Destaques e grade");
        var pHl = tD.add("panel", undefined, "Destaque sobre o número");
        pHl.alignChildren = ["left", "top"]; pHl.margins = 12;
        drop(pHl, "hlShape", "Forma", [["none", "Nenhuma"], ["circle", "Círculo"], ["square", "Quadrado"], ["rounded", "Quadrado arredondado"], ["pill", "Pílula"]]);
        drop(pHl, "hlScope", "Aplicar em", [["holidays", "Só feriados"], ["both", "Feriados e fins de semana"]]);
        numField(pHl, "hlPad", "Respiro (mm)");
        numField(pHl, "hlStrokeW", "Espessura do traço (pt)");
        colorField(pHl, "hlFill", "Preenchimento");
        colorField(pHl, "hlStroke", "Traço");
        colorField(pHl, "hlTextColor", "Cor do número destacado");

        var pGrid = tD.add("panel", undefined, "Grade exata (usada em “Medidas exatas”)");
        pGrid.alignChildren = ["left", "top"]; pGrid.margins = 12;
        numField(pGrid, "colW", "Largura da coluna (mm)");
        numField(pGrid, "rowH", "Altura da linha (mm)");

        // Troca de idioma preenche os nomes
        langDrop.onChange = function () {
            var L = LANGS[LANG_KEYS[langDrop.selection.index]];
            if (!L.months) return;
            for (var i = 0; i < 12; i++) mFields[i].text = L.months[i];
            for (var j = 0; j < 7; j++) dFields[j].text = L.days[j];
            eLT.text = L.listTitle;
            monthDrop.removeAll();
            for (var k = 0; k < 12; k++) monthDrop.add("item", L.months[k]);
            monthDrop.selection = 0;
            var fSel = firstDrop.selection ? firstDrop.selection.index : 0;
            firstDrop.removeAll();
            for (var k2 = 0; k2 < 12; k2++) firstDrop.add("item", L.months[k2]);
            firstDrop.selection = fSel;
            var isAr = LANG_KEYS[langDrop.selection.index] === "ar";
            if (isAr) { weChecks[5].value = true; weChecks[6].value = true; weChecks[0].value = false; }
        };

        // ---------------- Prévia ----------------
        var previewLayer = null;
        function clearPreview() {
            if (previewLayer) {
                try { previewLayer.remove(); } catch (e) {}
                previewLayer = null;
                try { app.redraw(); } catch (e2) {}
            }
        }
        function refreshPreview() {
            clearPreview();
            var r;
            try { r = generate(collect()); }
            catch (e) { pvStatus.text = "Erro: " + e; return; }
            if (typeof r === "string") { pvStatus.text = r; try { app.redraw(); } catch (e3) {} return; }
            previewLayer = r;
            previewLayer.name = "Prévia do calendário";
            pvStatus.text = LAST_NOTE || "Prévia atualizada.";
        }
        function settingChanged() {
            if (cPrev.value && cAuto.value) refreshPreview();
        }
        // liga a prévia automática a todos os campos das abas
        function hook(container) {
            for (var i = 0; i < container.children.length; i++) {
                var c = container.children[i];
                var evt = null;
                if (c.type === "edittext" || c.type === "dropdownlist") evt = "onChange";
                else if (c.type === "checkbox") evt = "onClick";
                if (evt) {
                    (function (ctrl, ev) {
                        var prev = ctrl[ev];
                        ctrl[ev] = function () { if (prev) prev.apply(this, arguments); settingChanged(); };
                    })(c, evt);
                }
                if (c.children && c.children.length) hook(c);
            }
        }
        hook(tabs);

        var pPrev = w.add("panel", undefined, "Prévia");
        pPrev.orientation = "row";
        pPrev.alignChildren = ["left", "center"];
        pPrev.margins = 10;
        var cPrev = pPrev.add("checkbox", undefined, "Pré-visualizar na prancheta");
        var cAuto = pPrev.add("checkbox", undefined, "Atualizar automaticamente");
        cAuto.value = true;
        var bPrev = pPrev.add("button", undefined, "Atualizar agora");
        var pvStatus = pPrev.add("statictext", undefined, "");
        pvStatus.preferredSize.width = 230;
        cPrev.onClick = function () { if (cPrev.value) refreshPreview(); else { clearPreview(); pvStatus.text = ""; } };
        cAuto.onClick = function () { if (cPrev.value && cAuto.value) refreshPreview(); };
        bPrev.onClick = function () { cPrev.value = true; refreshPreview(); };
        w.onClose = function () { clearPreview(); };

        // ---------------- Botões ----------------
        var btns = w.add("group");
        btns.alignment = ["fill", "bottom"];
        var bReset = btns.add("button", undefined, "Restaurar padrões");
        var bSave = btns.add("button", undefined, "Salvar configurações");
        var spacer = btns.add("group"); spacer.alignment = ["fill", "center"];
        var bCancel = btns.add("button", undefined, "Cancelar", { name: "cancel" });
        var bOk = btns.add("button", undefined, "Gerar calendário", { name: "ok" });

        function collect() {
            var out = defaults();
            for (var k in out) if (out.hasOwnProperty(k)) out[k] = getters[k] ? getters[k]() : S[k];
            return out;
        }

        var result = { action: null, settings: null };
        bSave.onClick = function () {
            alert(saveSettings(collect()) ? "Configurações salvas." : "Não foi possível salvar as configurações.");
        };
        bReset.onClick = function () {
            if (confirm("Restaurar todas as opções para o padrão?")) { result.action = "reset"; w.close(2); }
        };
        bOk.onClick = function () { result.action = "ok"; result.settings = collect(); w.close(1); };
        bCancel.onClick = function () { result.action = "cancel"; w.close(0); };

        w.show();
        return result;
    }

    function pickFont(current) {
        var fonts = allFonts();
        var d = new Window("dialog", "Escolher fonte");
        d.alignChildren = ["fill", "top"];
        var r = d.add("group");
        r.add("statictext", undefined, "Buscar:");
        var q = r.add("edittext", undefined, ""); q.characters = 30; q.active = true;
        var lb = d.add("listbox", undefined, [], { multiselect: false });
        lb.preferredSize = [420, 320];
        var info = d.add("statictext", undefined, "");
        info.preferredSize.width = 420;
        var shown = [];
        function fill() {
            var term = q.text.toLowerCase();
            lb.removeAll(); shown = [];
            for (var i = 0; i < fonts.length && shown.length < 400; i++) {
                if (!term || fonts[i].label.toLowerCase().indexOf(term) >= 0 || fonts[i].name.toLowerCase().indexOf(term) >= 0) {
                    lb.add("item", fonts[i].label);
                    shown.push(fonts[i]);
                    if (fonts[i].name === current) lb.selection = lb.items.length - 1;
                }
            }
            info.text = shown.length + " fonte(s) exibida(s) de " + fonts.length + (shown.length >= 400 ? " — refine a busca" : "");
        }
        fill();
        q.onChanging = fill;
        var b = d.add("group"); b.alignment = ["right", "bottom"];
        var none = b.add("button", undefined, "Padrão do documento");
        b.add("button", undefined, "Cancelar", { name: "cancel" });
        var ok = b.add("button", undefined, "OK", { name: "ok" });
        var res = null;
        none.onClick = function () { res = ""; d.close(1); };
        ok.onClick = function () { if (lb.selection) res = shown[lb.selection.index].name; d.close(1); };
        lb.onDoubleClick = ok.onClick;
        d.show();
        return res;
    }

    // ------------------------------------------------------------------
    // Execução
    // ------------------------------------------------------------------
    var settings = loadSettings();
    while (true) {
        var r = buildUI(settings);
        if (r.action === "reset") { settings = defaults(); continue; }
        if (r.action !== "ok") return;
        settings = r.settings;
        saveSettings(settings);
        try {
            var res = generate(settings);
            if (typeof res === "string") alert(res);
            else if (LAST_NOTE) alert(LAST_NOTE);
        } catch (e) {
            alert("Erro ao gerar o calendário:\n" + e + (e.line ? "\n(linha " + e.line + ")" : ""));
        }
        return;
    }
})();
