// Derived from Exameow (Apache-2.0). Changes: bounded JSC adapter; native image extraction.
(function(global) {
const modules = {}, cache = {};
modules["types"] = function(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Difficulty = exports.QuestionType = void 0;
var QuestionType;
(function (QuestionType) {
    QuestionType["SingleChoice"] = "single_choice";
    QuestionType["MultiChoice"] = "multi_choice";
    QuestionType["TrueFalse"] = "true_false";
    QuestionType["FillBlank"] = "fill_blank";
    QuestionType["ShortAnswer"] = "short_answer";
})(QuestionType || (exports.QuestionType = QuestionType = {}));
var Difficulty;
(function (Difficulty) {
    Difficulty["Easy"] = "easy";
    Difficulty["Medium"] = "medium";
    Difficulty["Hard"] = "hard";
})(Difficulty || (exports.Difficulty = Difficulty = {}));

};
modules["templateSchema"] = function(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TEMPLATE_LOCALES = exports.TEMPLATE_COPY = void 0;
exports.normalizeHeaderKey = normalizeHeaderKey;
function normalizeHeaderKey(value) {
    return value
        .trim()
        .toLowerCase()
        .replace(/[’‘]/g, "'")
        .replace(/\s+/g, '');
}
function optionHeaders(prefix, suffix) {
    return Array.from({ length: 8 }, (_, i) => `${prefix}${String.fromCharCode(65 + i)}${suffix}`);
}
/**
 * Single source of truth for XLSX template headers. The importer derives its
 * header aliases from these values, so any template we generate always imports.
 */
exports.TEMPLATE_COPY = {
    zh: {
        headers: {
            stem: '题干',
            type: '题型',
            options: optionHeaders('选项', ''),
            answer: '正确答案',
            analysis: '解析',
            subject: '学科',
            chapter: '章节',
            difficulty: '难度',
            stemImage: '题干图',
            optionImages: optionHeaders('选项', '图'),
        },
        sample: {
            typeValue: '单选题',
            stem: 'Exameow 的 AI 接口协议是什么类型？',
            optionA: 'OpenAI 兼容 API',
            optionB: 'WebSocket',
            analysis: 'Exameow 兼容所有 OpenAI 格式的 API，支持对接任何 OpenAI 兼容的服务商。',
            chapter: '第一章 基础',
        },
    },
    'zh-TW': {
        headers: {
            stem: '題幹',
            type: '題型',
            options: optionHeaders('選項', ''),
            answer: '正確答案',
            analysis: '解析',
            subject: '學科',
            chapter: '章節',
            difficulty: '難度',
            stemImage: '題幹圖',
            optionImages: optionHeaders('選項', '圖'),
        },
        sample: {
            typeValue: '單選題',
            stem: 'Exameow 的 AI 介面協定是什麼類型？',
            optionA: 'OpenAI 相容 API',
            optionB: 'WebSocket',
            analysis: 'Exameow 相容所有 OpenAI 格式的 API，支援對接任何 OpenAI 相容的服務商。',
            chapter: '第一章 基礎',
        },
    },
    en: {
        headers: {
            stem: 'Question',
            type: 'Type',
            options: optionHeaders('Option ', ''),
            answer: 'Answer',
            analysis: 'Analysis',
            subject: 'Subject',
            chapter: 'Chapter',
            difficulty: 'Difficulty',
            stemImage: 'Stem image',
            optionImages: optionHeaders('Option ', ' image'),
        },
        sample: {
            typeValue: 'Single Choice',
            stem: 'What type of AI API protocol does Exameow use?',
            optionA: 'OpenAI-compatible API',
            optionB: 'WebSocket',
            analysis: 'Exameow works with any OpenAI-compatible API provider.',
            chapter: 'Chapter 1 Basics',
        },
    },
    ja: {
        headers: {
            stem: '問題文',
            type: '問題形式',
            options: optionHeaders('選択肢', ''),
            answer: '正解',
            analysis: '解説',
            subject: '科目',
            chapter: '章',
            difficulty: '難易度',
            stemImage: '問題文の画像',
            optionImages: optionHeaders('選択肢', 'の画像'),
        },
        sample: {
            typeValue: '単一選択',
            stem: 'Exameow が利用する AI API のプロトコルはどれですか？',
            optionA: 'OpenAI 互換 API',
            optionB: 'WebSocket',
            analysis: 'Exameow は OpenAI 形式の API に対応しています。',
            chapter: '第1章 基礎',
        },
    },
    ko: {
        headers: {
            stem: '문제',
            type: '유형',
            options: optionHeaders('보기 ', ''),
            answer: '정답',
            analysis: '해설',
            subject: '과목',
            chapter: '단원',
            difficulty: '난이도',
            stemImage: '문제 이미지',
            optionImages: optionHeaders('보기 ', ' 이미지'),
        },
        sample: {
            typeValue: '단일 선택',
            stem: 'Exameow가 사용하는 AI API 프로토콜은 무엇인가요?',
            optionA: 'OpenAI 호환 API',
            optionB: 'WebSocket',
            analysis: 'Exameow는 모든 OpenAI 호환 API와 함께 동작합니다.',
            chapter: '1장 기초',
        },
    },
    es: {
        headers: {
            stem: 'Enunciado',
            type: 'Tipo',
            options: optionHeaders('Opción ', ''),
            answer: 'Respuesta',
            analysis: 'Análisis',
            subject: 'Materia',
            chapter: 'Capítulo',
            difficulty: 'Dificultad',
            stemImage: 'Imagen del enunciado',
            optionImages: optionHeaders('Imagen de la opción ', ''),
        },
        sample: {
            typeValue: 'Opción única',
            stem: '¿Qué tipo de protocolo de API de IA usa Exameow?',
            optionA: 'API compatible con OpenAI',
            optionB: 'WebSocket',
            analysis: 'Exameow funciona con cualquier proveedor de API compatible con OpenAI.',
            chapter: 'Capítulo 1: Fundamentos',
        },
    },
    fr: {
        headers: {
            stem: 'Énoncé',
            type: 'Type',
            options: optionHeaders('Option ', ''),
            answer: 'Réponse',
            analysis: 'Analyse',
            subject: 'Matière',
            chapter: 'Chapitre',
            difficulty: 'Difficulté',
            stemImage: 'Image de l’énoncé',
            optionImages: optionHeaders('Image de l’option ', ''),
        },
        sample: {
            typeValue: 'Choix unique',
            stem: 'Quel type de protocole d’API IA Exameow utilise-t-il ?',
            optionA: 'API compatible OpenAI',
            optionB: 'WebSocket',
            analysis: 'Exameow fonctionne avec tout fournisseur d’API compatible OpenAI.',
            chapter: 'Chapitre 1 : Bases',
        },
    },
    de: {
        headers: {
            stem: 'Frage',
            type: 'Typ',
            options: optionHeaders('Option ', ''),
            answer: 'Antwort',
            analysis: 'Analyse',
            subject: 'Fach',
            chapter: 'Kapitel',
            difficulty: 'Schwierigkeit',
            stemImage: 'Fragebild',
            optionImages: optionHeaders('Bild zu Option ', ''),
        },
        sample: {
            typeValue: 'Einzelauswahl',
            stem: 'Welches KI-API-Protokoll verwendet Exameow?',
            optionA: 'OpenAI-kompatible API',
            optionB: 'WebSocket',
            analysis: 'Exameow funktioniert mit jedem OpenAI-kompatiblen API-Anbieter.',
            chapter: 'Kapitel 1: Grundlagen',
        },
    },
    ru: {
        headers: {
            stem: 'Вопрос',
            type: 'Тип',
            options: optionHeaders('Вариант ', ''),
            answer: 'Ответ',
            analysis: 'Разбор',
            subject: 'Предмет',
            chapter: 'Глава',
            difficulty: 'Сложность',
            stemImage: 'Изображение вопроса',
            optionImages: optionHeaders('Изображение варианта ', ''),
        },
        sample: {
            typeValue: 'Одиночный выбор',
            stem: 'Какой тип протокола AI API использует Exameow?',
            optionA: 'API, совместимый с OpenAI',
            optionB: 'WebSocket',
            analysis: 'Exameow работает с любым API-провайдером, совместимым с OpenAI.',
            chapter: 'Глава 1. Основы',
        },
    },
    ar: {
        headers: {
            stem: 'نص السؤال',
            type: 'النوع',
            options: optionHeaders('الخيار ', ''),
            answer: 'الإجابة',
            analysis: 'التحليل',
            subject: 'المادة',
            chapter: 'الفصل',
            difficulty: 'الصعوبة',
            stemImage: 'صورة السؤال',
            optionImages: optionHeaders('صورة الخيار ', ''),
        },
        sample: {
            typeValue: 'اختيار واحد',
            stem: 'ما نوع بروتوكول واجهة الذكاء الاصطناعي الذي يستخدمه Exameow؟',
            optionA: 'واجهة متوافقة مع OpenAI',
            optionB: 'WebSocket',
            analysis: 'يعمل Exameow مع أي مزود واجهة متوافق مع OpenAI.',
            chapter: 'الفصل الأول: الأساسيات',
        },
    },
};
exports.TEMPLATE_LOCALES = Object.keys(exports.TEMPLATE_COPY);

};
modules["questionMedia"] = function(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LAST_MEDIA_COLUMN = exports.FIRST_MEDIA_COLUMN = exports.MEDIA_COLUMNS = void 0;
exports.mediaColumnIndex = mediaColumnIndex;
exports.mediaIds = mediaIds;
exports.allMediaIds = allMediaIds;
exports.countMedia = countMedia;
exports.headerRole = headerRole;
exports.imageTargetForHeader = imageTargetForHeader;
exports.imageTargetForColumn = imageTargetForColumn;
const templateSchema_1 = require("@/utils/templateSchema");
/** Image columns follow the 15 text columns: stem, then options A–H. */
exports.MEDIA_COLUMNS = [
    { index: 15, target: 'stem', header: '题干图' },
    ...Array.from({ length: 8 }, (_, i) => ({
        index: 16 + i,
        target: 'option',
        optionIndex: i,
        header: `选项${String.fromCharCode(65 + i)}图`,
    })),
];
exports.FIRST_MEDIA_COLUMN = exports.MEDIA_COLUMNS[0].index;
exports.LAST_MEDIA_COLUMN = exports.MEDIA_COLUMNS[exports.MEDIA_COLUMNS.length - 1].index;
function mediaColumnIndex(media) {
    if (media.target === 'stem')
        return exports.FIRST_MEDIA_COLUMN;
    const optionIndex = Math.min(7, Math.max(0, media.optionIndex ?? 0));
    return exports.FIRST_MEDIA_COLUMN + 1 + optionIndex;
}
function mediaIds(media, target, optionIndex) {
    if (!media)
        return [];
    return media
        .filter((item) => target === 'stem'
        ? item.target === 'stem'
        : item.target === 'option' && (item.optionIndex ?? 0) === (optionIndex ?? 0))
        .map((item) => item.id);
}
function allMediaIds(media) {
    return media?.map((item) => item.id) ?? [];
}
function countMedia(questions) {
    return questions.reduce((sum, q) => sum + (q.media?.length ?? 0), 0);
}
const COPIES = Object.values(templateSchema_1.TEMPLATE_COPY);
const STEM_KEYS = new Set(['题目', '题', 'stem', 'question', 'title', '内容', 'q']);
const TYPE_KEYS = new Set(['类型', 'type', 'qt', '种类']);
const ANSWER_KEYS = new Set(['答案', '正确', 'answer', 'ans', '标准', 'key']);
const ANALYSIS_KEYS = new Set(['解析', '分析', 'analysis', 'explanation', '详解', '解释']);
const SUBJECT_KEYS = new Set(['学科', '科目', '课程', 'subject', 'course', 'discipline']);
const CHAPTER_KEYS = new Set(['章节', 'chapter', 'unit', '模块']);
const DIFFICULTY_KEYS = new Set([
    '难度', '難度', '難易度', '难易度', 'difficulty', 'dificultad', 'difficulté',
    'schwierigkeit', 'сложность', 'مستوىالصعوبة', '난이도',
]);
const COMBINED_OPTION_KEYS = new Set([
    '选项', '選項', '所有选项', '全部选项', '选项内容', 'options', 'option',
    'optionscontent', 'choices', 'choice', '선택', '선택지', 'opciones', 'optionen',
    'варианты', 'الخيارات',
]);
const STEM_IMAGE_KEYS = new Set(['图片', '配图', 'image', 'images']);
const OPTION_KEYS = new Map();
const OPTION_IMAGE_KEYS = new Map();
for (const copy of COPIES) {
    const { headers } = copy;
    STEM_KEYS.add((0, templateSchema_1.normalizeHeaderKey)(headers.stem));
    TYPE_KEYS.add((0, templateSchema_1.normalizeHeaderKey)(headers.type));
    ANSWER_KEYS.add((0, templateSchema_1.normalizeHeaderKey)(headers.answer));
    ANALYSIS_KEYS.add((0, templateSchema_1.normalizeHeaderKey)(headers.analysis));
    SUBJECT_KEYS.add((0, templateSchema_1.normalizeHeaderKey)(headers.subject));
    CHAPTER_KEYS.add((0, templateSchema_1.normalizeHeaderKey)(headers.chapter));
    DIFFICULTY_KEYS.add((0, templateSchema_1.normalizeHeaderKey)(headers.difficulty));
    STEM_IMAGE_KEYS.add((0, templateSchema_1.normalizeHeaderKey)(headers.stemImage));
    headers.options.forEach((header, index) => OPTION_KEYS.set((0, templateSchema_1.normalizeHeaderKey)(header), index));
    headers.optionImages.forEach((header, index) => OPTION_IMAGE_KEYS.set((0, templateSchema_1.normalizeHeaderKey)(header), index));
}
const OPTION_PATTERN = /(?:选项|選項|選択肢|보기|선택지|opción|option|variante|вариант|الخيار)([a-h])$/;
/** Classifies an XLSX header (in any supported locale) to a column role. */
function headerRole(header) {
    const key = (0, templateSchema_1.normalizeHeaderKey)(header).replace(/[（(][^）)]*[）)]/g, '');
    if (!key)
        return null;
    if (STEM_IMAGE_KEYS.has(key))
        return 'stemImage';
    const optionImage = OPTION_IMAGE_KEYS.get(key);
    if (optionImage !== undefined)
        return `optionImage:${optionImage}`;
    if (STEM_KEYS.has(key))
        return 'stem';
    if (TYPE_KEYS.has(key))
        return 'type';
    if (ANSWER_KEYS.has(key))
        return 'answer';
    if (ANALYSIS_KEYS.has(key))
        return 'analysis';
    if (SUBJECT_KEYS.has(key))
        return 'subject';
    if (CHAPTER_KEYS.has(key))
        return 'chapter';
    if (DIFFICULTY_KEYS.has(key))
        return 'difficulty';
    if (COMBINED_OPTION_KEYS.has(key))
        return 'combinedOptions';
    if (/^[a-h]$/.test(key))
        return 'option';
    if (OPTION_KEYS.has(key))
        return 'option';
    if (OPTION_PATTERN.test(key))
        return 'option';
    if (key.includes('选项') || key.includes('選項') || key.includes('option'))
        return 'option';
    return null;
}
/**
 * Maps an XLSX image-column header to a field. Supports the canonical headers
 * written by the exporter in every supported locale.
 */
function imageTargetForHeader(header) {
    const role = headerRole(header);
    if (role === 'stemImage')
        return { target: 'stem' };
    if (typeof role === 'string' && role.startsWith('optionImage:')) {
        return { target: 'option', optionIndex: Number(role.split(':')[1]) };
    }
    return null;
}
function imageTargetForColumn(columnIndex) {
    const column = exports.MEDIA_COLUMNS.find((item) => item.index === columnIndex);
    if (!column)
        return { target: 'stem' };
    return column.target === 'stem'
        ? { target: 'stem' }
        : { target: 'option', optionIndex: column.optionIndex };
}

};
modules["questionLabels"] = function(exports, require) {
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeQuestionTypeLabel = normalizeQuestionTypeLabel;
exports.normalizeDifficultyLabel = normalizeDifficultyLabel;
const shared_1 = require("@exameow/shared");
function normalizeLabel(value) {
    return value.trim().toLowerCase().replace(/\s+/g, '');
}
const TYPE_HINTS = {
    [shared_1.QuestionType.SingleChoice]: ['单选', '單選', 'single', '単一選択', '単一', '단일', 'única', 'unica', 'choixunique', 'einzelauswahl', 'одиночный', 'اختيارواحد'],
    [shared_1.QuestionType.MultiChoice]: ['多选', '多選', '多项', 'multi', '複数', '복수', '다중', 'múltiple', 'multiple', 'mehrfach', 'множествен', 'متعدد'],
    [shared_1.QuestionType.TrueFalse]: ['判断', '判斷', 'true', 'false', '对错', '對錯', '是非', '正誤', '참', '거짓', 'verdadero', 'falso', 'vrai', 'faux', 'wahr', 'falsch', 'верно', 'неверно', 'صح', 'خطأ'],
    [shared_1.QuestionType.FillBlank]: ['填空', 'fill', 'blank', '穴埋め', '빈칸', 'completar', 'trous', 'lücke', 'пропуск', 'فراغ'],
    [shared_1.QuestionType.ShortAnswer]: ['简答', '簡答', '问答', '問答', 'short', 'essay', '主观', '主觀', '記述', '서술', 'respuestacorta', 'réponsecourte', 'kurzantwort', 'краткий', 'إجابةقصيرة'],
};
const TYPE_ORDER = [
    shared_1.QuestionType.TrueFalse,
    shared_1.QuestionType.MultiChoice,
    shared_1.QuestionType.SingleChoice,
    shared_1.QuestionType.FillBlank,
    shared_1.QuestionType.ShortAnswer,
];
/** Recognizes a question type label in any supported locale. */
function normalizeQuestionTypeLabel(label) {
    const value = normalizeLabel(label);
    if (!value)
        return null;
    for (const type of TYPE_ORDER) {
        if (TYPE_HINTS[type].some((hint) => value.includes(hint)))
            return type;
    }
    return null;
}
/** Recognizes a difficulty label in any supported locale. */
function normalizeDifficultyLabel(label) {
    switch (normalizeLabel(label)) {
        case '简单':
        case '簡單':
        case 'easy':
        case '易':
        case '簡単':
        case '쉬움':
        case 'fácil':
        case 'facile':
        case 'leicht':
        case 'легко':
        case 'سهل':
            return shared_1.Difficulty.Easy;
        case '中等':
        case '适中':
        case '適中':
        case 'medium':
        case '中':
        case '普通':
        case '보통':
        case 'medio':
        case 'moyen':
        case 'mittel':
        case 'средне':
        case 'متوسط':
            return shared_1.Difficulty.Medium;
        case '困难':
        case '困難':
        case 'hard':
        case '难':
        case '難':
        case '難しい':
        case '어려움':
        case 'difícil':
        case 'difficile':
        case 'schwer':
        case 'сложно':
        case 'صعب':
            return shared_1.Difficulty.Hard;
        default:
            return undefined;
    }
}

};
modules["importParser"] = function(exports, require) {
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeDifficulty = void 0;
exports.splitOptionsCell = splitOptionsCell;
exports.detectOptionsDelimiter = detectOptionsDelimiter;
exports.parseWithMapping = parseWithMapping;
exports.analyzeCSV = analyzeCSV;
exports.analyzeExcel = analyzeExcel;
exports.parseCSV = parseCSV;
exports.parseExcel = parseExcel;
exports.analyzeRows = analyzeRows;
exports.detectXlsxFormat = detectXlsxFormat;
exports.buildImageColumnMap = buildImageColumnMap;
exports.stripInlineImageText = stripInlineImageText;
const XLSX = __importStar(require("xlsx"));
const xlsxMediaParser_1 = require("@/utils/xlsxMediaParser");
const questionMedia_1 = require("@/utils/questionMedia");
const questionLabels_1 = require("@/utils/questionLabels");
const ST = 'single_choice';
const MT = 'multi_choice';
const TF = 'true_false';
const FB = 'fill_blank';
const SA = 'short_answer';
function normalize(s) {
    return s.trim().toLowerCase().replace(/\s+/g, '');
}
const INLINE_IMAGE_PATTERN = /(?:_xlfn\.)?DISPIMG\s*\(\s*"[^"]*"\s*(?:,\s*\d+\s*)?\)/gi;
/** WPS in-cell images replace the text value with a DISPIMG formula. */
function stripInlineImageText(value) {
    if (!value || !value.toUpperCase().includes('DISPIMG'))
        return value;
    return value.replace(INLINE_IMAGE_PATTERN, '').replace(/^=+/, '').trim();
}
exports.normalizeDifficulty = questionLabels_1.normalizeDifficultyLabel;
function looksLikeHeader(cell) {
    if (!cell || cell.trim().length === 0)
        return false;
    const t = cell.trim();
    if (/^\d+$/.test(t))
        return false;
    if (t.length > 30)
        return false;
    return (0, questionMedia_1.headerRole)(t) !== null || (0, questionLabels_1.normalizeQuestionTypeLabel)(t) !== null;
}
function isHeaderRow(row) {
    if (!row || row.length === 0)
        return false;
    if (detectColumnType(String(row[1] ?? '')) !== null)
        return false;
    const totalCells = row.length;
    const headerCells = row.filter(c => {
        const s = String(c ?? '').trim();
        return s.length > 0 && looksLikeHeader(String(c ?? ''));
    }).length;
    return headerCells >= 2 && headerCells / totalCells >= 0.4;
}
function detectColumnType(val) {
    return (0, questionLabels_1.normalizeQuestionTypeLabel)(val);
}
function detectColumnTypeFromQA(stem, answer, hasOptions) {
    if (hasOptions && answer.length <= 3) {
        if (answer.includes(',') || answer.includes(';') || answer.includes('、') || answer.length > 1) {
            return MT;
        }
        return ST;
    }
    const judgeKeys = ['对', '错', '√', '×', '正确', '错误', 'true', 'false', '是', '否'];
    if (judgeKeys.some(k => answer.trim().replace(/[.。]/g, '') === k || answer.trim().toLowerCase() === k)) {
        return TF;
    }
    if (hasOptions)
        return ST;
    if (!stem.includes('_____') && !answer.includes('填空'))
        return SA;
    return FB;
}
function buildColumnMap(headers) {
    const map = {
        stem: null, type: null, options: [], combinedOptions: null,
        optionsDelimiter: '', answer: null, analysis: null, subject: null, chapter: null, difficulty: null,
    };
    for (let i = 0; i < headers.length; i++) {
        const role = (0, questionMedia_1.headerRole)(headers[i] ?? '');
        if (!role)
            continue;
        switch (role) {
            case 'stem':
                if (map.stem === null)
                    map.stem = i;
                break;
            case 'type':
                if (map.type === null)
                    map.type = i;
                break;
            case 'answer':
                if (map.answer === null)
                    map.answer = i;
                break;
            case 'analysis':
                if (map.analysis === null)
                    map.analysis = i;
                break;
            case 'subject':
                if (map.subject === null)
                    map.subject = i;
                break;
            case 'chapter':
                if (map.chapter === null)
                    map.chapter = i;
                break;
            case 'difficulty':
                if (map.difficulty === null)
                    map.difficulty = i;
                break;
            case 'combinedOptions':
                if (map.combinedOptions === null)
                    map.combinedOptions = i;
                break;
            case 'option':
                map.options.push(i);
                break;
            case 'stemImage':
                break;
            default:
                break;
        }
    }
    return map;
}
function applyPositionalFallback(map, columnCount) {
    if (columnCount === 2) {
        map.stem = 0;
        map.answer = 1;
        return;
    }
    if (columnCount >= 3) {
        map.stem = 0;
        map.answer = columnCount - 2;
        if (columnCount >= 4)
            map.analysis = columnCount - 1;
        for (let i = 1; i < Math.min(columnCount - 2, 9); i++) {
            map.options.push(i);
        }
    }
}
function isCanonicalHeaderlessRow(row) {
    return row.length >= 15 && detectColumnType(row[1] ?? '') !== null;
}
function applyCanonicalHeaderlessFallback(map) {
    map.stem = 0;
    map.type = 1;
    map.options = [2, 3, 4, 5, 6, 7, 8, 9];
    map.answer = 10;
    map.analysis = 11;
    map.subject = 12;
    map.chapter = 13;
    map.difficulty = 14;
}
function typeLabelToEnum(label) {
    return (0, questionLabels_1.normalizeQuestionTypeLabel)(label) ?? SA;
}
const OPTION_PREFIX_SPLIT = /\s*[A-Ha-h][.、．:：)）]\s*/;
const OPTION_PREFIX_STRIP = /^\s*[A-Ha-h][.、．:：)）]\s*/;
function stripOptionPrefix(s) {
    return s.replace(OPTION_PREFIX_STRIP, '').replace(/[;；|、]\s*$/, '').trim();
}
function splitWithDelimiter(cell, delimiter) {
    return cell
        .split(delimiter)
        .map(p => stripOptionPrefix(p))
        .filter(p => p.length > 0);
}
function splitOptionsCell(cell, delimiter) {
    const text = (cell ?? '').trim();
    if (!text)
        return [];
    if (delimiter === 'prefix') {
        const parts = text.split(OPTION_PREFIX_SPLIT).map(p => p.trim()).filter(p => p.length > 0);
        return parts.length > 0 ? parts : [text];
    }
    if (delimiter) {
        return splitWithDelimiter(text, delimiter === '\\n' ? '\n' : delimiter);
    }
    const candidates = [
        {
            name: '\\n',
            test: () => {
                if (!/\r?\n/.test(text))
                    return null;
                return splitWithDelimiter(text, '\n');
            },
        },
        { name: '；', test: () => (text.includes('；') ? splitWithDelimiter(text, '；') : null) },
        { name: ';', test: () => (text.includes(';') ? splitWithDelimiter(text, ';') : null) },
        { name: '|', test: () => (text.includes('|') ? splitWithDelimiter(text, '|') : null) },
        { name: '、', test: () => (text.includes('、') ? splitWithDelimiter(text, '、') : null) },
        {
            name: 'prefix',
            test: () => {
                if (!OPTION_PREFIX_STRIP.test(text))
                    return null;
                const parts = text.split(OPTION_PREFIX_SPLIT).map(p => p.trim()).filter(p => p.length > 0);
                return parts.length >= 2 ? parts : null;
            },
        },
    ];
    for (const c of candidates) {
        const parts = c.test();
        if (parts && parts.length >= 2)
            return parts;
    }
    return [text];
}
function detectOptionsDelimiter(cells) {
    for (const cell of cells) {
        const text = (cell ?? '').trim();
        if (!text)
            continue;
        if (/\r?\n/.test(text) && splitWithDelimiter(text, '\n').length >= 2)
            return '\\n';
        for (const d of ['；', ';', '|', '、']) {
            if (text.includes(d) && splitWithDelimiter(text, d).length >= 2)
                return d;
        }
        if (OPTION_PREFIX_STRIP.test(text)) {
            const parts = text.split(OPTION_PREFIX_SPLIT).filter(p => p.trim().length > 0);
            if (parts.length >= 2)
                return 'prefix';
        }
    }
    return '';
}
function rowsHaveChoiceQuestions(rows, map) {
    if (map.type !== null) {
        for (const row of rows.slice(0, 50)) {
            const t = (row[map.type] ?? '').trim();
            const qt = detectColumnType(t);
            if (qt === ST || qt === MT)
                return true;
        }
        return false;
    }
    if (map.answer !== null) {
        let letterAnswers = 0;
        let total = 0;
        for (const row of rows.slice(0, 50)) {
            const a = (row[map.answer] ?? '').trim();
            if (!a)
                continue;
            total++;
            if (/^[A-Ha-h]{1,4}$/.test(a))
                letterAnswers++;
        }
        return total > 0 && letterAnswers / total >= 0.3;
    }
    return false;
}
function computeMissing(rows, map, strict) {
    const missing = [];
    if (map.stem === null)
        missing.push('stem');
    if (map.answer === null)
        missing.push('answer');
    if (strict && map.options.length === 0 && map.combinedOptions === null) {
        if (rowsHaveChoiceQuestions(rows, map))
            missing.push('options');
    }
    return missing;
}
function analyzeRows(rawRows, forceNativeXlsx) {
    if (rawRows.length === 0)
        return null;
    const firstRow = (rawRows[0] ?? []).map(c => String(c ?? ''));
    if (forceNativeXlsx) {
        return {
            headers: firstRow,
            rows: rawRows.slice(1),
            hasHeader: true,
            mapping: buildColumnMap(firstRow),
            missing: [],
        };
    }
    const isCanonicalHeaderless = isCanonicalHeaderlessRow(firstRow);
    const hasHeader = !isCanonicalHeaderless && isHeaderRow(firstRow);
    let headers;
    let rows;
    let mapping;
    if (hasHeader) {
        headers = firstRow;
        rows = rawRows.slice(1);
        mapping = buildColumnMap(headers);
    }
    else {
        const columnCount = Math.max(...rawRows.map(r => r.length), 0);
        headers = Array.from({ length: columnCount }, (_, i) => `Column ${i + 1}`);
        rows = rawRows;
        mapping = buildColumnMap([]);
        if (isCanonicalHeaderless) {
            applyCanonicalHeaderlessFallback(mapping);
        }
        else {
            applyPositionalFallback(mapping, columnCount);
        }
    }
    if (mapping.combinedOptions !== null) {
        const ci = mapping.combinedOptions;
        const samples = rows.slice(0, 20).map(r => r[ci] ?? '');
        mapping.optionsDelimiter = detectOptionsDelimiter(samples);
    }
    const missing = hasHeader ? computeMissing(rows, mapping, true) : [];
    return { headers, rows, hasHeader, mapping, missing };
}
function buildImageColumnMap(headers, forceNativeXlsx) {
    const map = new Map();
    headers.forEach((header, index) => {
        const target = (0, questionMedia_1.imageTargetForHeader)(header);
        if (target)
            map.set(index, target);
    });
    if (map.size > 0)
        return map;
    if (forceNativeXlsx || headers.length > questionMedia_1.MEDIA_COLUMNS[0].index) {
        for (const column of questionMedia_1.MEDIA_COLUMNS) {
            map.set(column.index, (0, questionMedia_1.imageTargetForColumn)(column.index));
        }
    }
    return map;
}
function parseWithMapping(analysis, mapping, source, storedImagesByRow) {
    const questions = [];
    const rows = analysis.rows;
    const sheetRowOffset = (analysis.hasHeader ? 1 : 0) + (analysis.rowOffset ?? 0);
    for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        if (!row || row.length === 0)
            continue;
        const stored = storedImagesByRow?.get(i + sheetRowOffset) ?? [];
        const allBlank = row.every(c => !c || c.trim() === '') && stored.length === 0;
        if (allBlank)
            continue;
        const stem = mapping.stem !== null ? (row[mapping.stem] ?? '').trim() : '';
        const media = [];
        for (const image of stored) {
            const imageColumn = analysis.imageColumns?.get(image.col);
            if (imageColumn) {
                if (imageColumn.target === 'option') {
                    const letter = imageColumn.optionIndex ?? 0;
                    const textColumn = 2 + letter;
                    const position = mapping.options.indexOf(textColumn);
                    media.push({
                        id: image.id,
                        target: 'option',
                        optionIndex: position >= 0 ? position : letter,
                    });
                }
                else {
                    media.push({ id: image.id, target: 'stem' });
                }
                continue;
            }
            if (image.col === 0) {
                media.push({ id: image.id, target: 'stem' });
                continue;
            }
            const position = mapping.options.indexOf(image.col);
            if (position >= 0) {
                media.push({ id: image.id, target: 'option', optionIndex: position });
            }
        }
        if (!stem && media.length === 0)
            continue;
        let qtype = SA;
        if (mapping.type !== null) {
            const t = (row[mapping.type] ?? '').trim();
            qtype = typeLabelToEnum(t);
        }
        const options = [];
        if (mapping.combinedOptions !== null) {
            const cell = (row[mapping.combinedOptions] ?? '').trim();
            if (cell) {
                options.push(...splitOptionsCell(cell, mapping.optionsDelimiter || undefined));
            }
        }
        else {
            for (const oi of mapping.options) {
                const option = (row[oi] ?? '').trim();
                // Keep gaps so a later option (for example H) retains its answer letter.
                options.push(option);
            }
            while (options.length > 0 && options[options.length - 1] === '')
                options.pop();
        }
        let maxOptionIndex = -1;
        for (const item of media) {
            if (item.target === 'option') {
                maxOptionIndex = Math.max(maxOptionIndex, item.optionIndex ?? 0);
            }
        }
        while (options.length <= maxOptionIndex)
            options.push('');
        const answer = mapping.answer !== null ? (row[mapping.answer] ?? '').trim() : '';
        const analysisText = mapping.analysis !== null ? (row[mapping.analysis] ?? '').trim() : '';
        const difficulty = mapping.difficulty !== null
            ? (0, exports.normalizeDifficulty)(row[mapping.difficulty] ?? '')
            : undefined;
        if (!qtype || qtype === SA) {
            const inferred = detectColumnTypeFromQA(stem, answer, options.length > 0);
            if (inferred)
                qtype = inferred;
        }
        questions.push({
            id: `${source}-${i + 1}`,
            type: qtype,
            stem,
            options,
            answer,
            analysis: analysisText,
            subject: mapping.subject !== null ? (row[mapping.subject] ?? '').trim() || undefined : undefined,
            chapter: mapping.chapter !== null ? (row[mapping.chapter] ?? '').trim() || undefined : undefined,
            difficulty,
            ...(media.length > 0 ? { media } : {}),
        });
    }
    return questions;
}
function detectXlsxFormat(headers) {
    if (isCanonicalHeaderlessRow(headers))
        return false;
    if (headers.length < 11)
        return false;
    const checks = [
        normalize(headers[0] ?? '').includes('题干'),
        normalize(headers[1] ?? '').includes('题型'),
        normalize(headers[10] ?? '').includes('答案') || normalize(headers[10] ?? '').includes('正确'),
    ];
    return checks.filter(Boolean).length >= 2;
}
function analyzeCSV(text) {
    const rows = parseCSVText(text).filter(r => r.some(c => c.trim() !== ''));
    if (rows.length === 0)
        return null;
    if (rows.length < 2 && !isCanonicalHeaderlessRow(rows[0] ?? []))
        return null;
    return analyzeRows(rows, false);
}
function analyzeExcel(buffer) {
    const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array', bookFiles: true });
    const sheetName = workbook.SheetNames[0];
    if (!sheetName)
        return null;
    const sheet = workbook.Sheets[sheetName];
    if (!sheet)
        return null;
    const rawRows = XLSX.utils.sheet_to_json(sheet, {
        header: 1,
        defval: '',
        blankrows: true,
    });
    const rows = rawRows.filter((r) => r !== undefined).map(r => r.map(c => stripInlineImageText(String(c ?? ''))));
    if (rows.length === 0)
        return null;
    const headers = rows[0] ?? [];
    const forceNativeXlsx = detectXlsxFormat(headers);
    const analysis = analyzeRows(rows, forceNativeXlsx);
    if (!analysis)
        return null;
    analysis.imageColumns = buildImageColumnMap(headers, forceNativeXlsx);
    const rangeStartRow = sheet['!ref'] ? XLSX.utils.decode_range(sheet['!ref']).s.r : 0;
    analysis.rowOffset = rangeStartRow;
    const files = workbook.files;
    if (files) {
        analysis.imagesByRow = (0, xlsxMediaParser_1.groupImagesByRow)((0, xlsxMediaParser_1.extractXlsxImages)(files));
    }
    return analysis;
}
function parseCSV(text) {
    const analysis = analyzeCSV(text);
    if (!analysis)
        return { questions: [], source: 'csv' };
    return { questions: parseWithMapping(analysis, analysis.mapping, 'csv'), source: 'csv' };
}
function parseExcel(buffer, fileName) {
    const analysis = analyzeExcel(buffer);
    if (!analysis)
        return { questions: [], source: 'excel' };
    const source = fileName.toLowerCase().endsWith('.xlsx') ? 'xlsx' : 'excel';
    return { questions: parseWithMapping(analysis, analysis.mapping, source), source };
}
function parseCSVText(text) {
    const rows = [];
    let row = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (inQuotes) {
            if (ch === '"') {
                if (i + 1 < text.length && text[i + 1] === '"') {
                    current += '"';
                    i++;
                }
                else {
                    inQuotes = false;
                }
            }
            else {
                current += ch;
            }
        }
        else {
            if (ch === '"') {
                inQuotes = true;
            }
            else if (ch === ',') {
                row.push(current.trim());
                current = '';
            }
            else if (ch === '\n' || ch === '\r') {
                if (ch === '\r' && i + 1 < text.length && text[i + 1] === '\n')
                    i++;
                row.push(current.trim());
                current = '';
                if (row.some(c => c !== ''))
                    rows.push(row);
                row = [];
            }
            else {
                current += ch;
            }
        }
    }
    row.push(current.trim());
    if (row.some(c => c !== ''))
        rows.push(row);
    return rows;
}

};
function requireModule(id) {
  if (id === 'xlsx') return global.XLSX;
  if (id === '@/utils/xlsxMediaParser') return { extractXlsxImages: () => [], groupImagesByRow: () => new Map() };
  const name = id === '@exameow/shared' ? 'types' : id.replace('@/utils/', '');
  if (!modules[name]) throw new Error('不支持的解析模块');
  if (!cache[name]) { cache[name] = {}; modules[name](cache[name], requireModule); }
  return cache[name];
}
const parser = requireModule('importParser');
const mediaRules = requireModule('questionMedia');
function bounded(analysis, sheets) {
  if (!analysis) throw new Error('文件中未找到题目');
  if (analysis.rows.length > 10000 || analysis.headers.length > 64) throw new Error('单次最多导入 10000 题、64 列');
  let cells = 0, characters = 0;
  for (const row of analysis.rows) {
    if (row.length > 64) throw new Error('表格最多支持 64 列');
    cells += row.length;
    for (const cell of row) {
      if (String(cell).length > 200000) throw new Error('单元格内容过长，请拆分后导入');
      characters += String(cell).length;
    }
  }
  if (cells > 250000 || characters > 8 * 1024 * 1024) throw new Error('表格内容过大，请拆分后导入');
  return JSON.stringify({
    headers: analysis.headers, rows: analysis.rows, hasHeader: analysis.hasHeader,
    mapping: analysis.mapping, missing: analysis.missing, rowOffset: analysis.rowOffset || 0,
    imageColumns: Array.from(analysis.imageColumns || []), sheetCount: sheets || 1
  });
}
global.VitalSpreadsheet = {
  header(serialized, hasHeader) {
    const a = JSON.parse(serialized);
    if (a.hasHeader === hasHeader) return serialized;
    const raw = a.hasHeader ? [a.headers, ...a.rows] : a.rows;
    const columns = Math.max(...raw.map(row => row.length));
    a.headers = hasHeader ? Array.from({ length: columns }, (_, i) => (raw[0] || [])[i] || '') : Array.from({ length: columns }, (_, i) => `Column ${i + 1}`);
    a.rows = hasHeader ? raw.slice(1) : raw;
    a.hasHeader = hasHeader;
    a.imageColumns = parser.buildImageColumnMap(hasHeader ? a.headers : [], hasHeader && parser.detectXlsxFormat(a.headers));
    return bounded(a, a.sheetCount);
  },
  analyzeCSV(text) { return bounded(parser.analyzeCSV(text), 1); },
  analyzeWorkbook(base64) {
    const workbook = global.XLSX.read(base64, { type: 'base64', sheetRows: 10002, cellFormula: false, cellHTML: false, cellStyles: false, bookVBA: false });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    if (!sheet || !sheet['!ref']) throw new Error('文件中未找到工作表或题目');
    const range = global.XLSX.utils.decode_range(sheet['!fullref'] || sheet['!ref']);
    if (range.e.r > 10001 || range.e.c > 63) throw new Error('单次最多导入 10000 题、64 列，请将内容移到工作表前部或拆分文件');
    const rows = global.XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', blankrows: true })
      .map(row => row.map(value => parser.stripInlineImageText(String(value == null ? '' : value))));
    const native = parser.detectXlsxFormat(rows[0] || []);
    const analysis = parser.analyzeRows(rows, native);
    if (!analysis) throw new Error('文件中未找到题目');
    analysis.rowOffset = global.XLSX.utils.decode_range(sheet['!ref']).s.r;
    analysis.imageColumns = parser.buildImageColumnMap(analysis.hasHeader ? analysis.headers : [], native);
    return bounded(analysis, workbook.SheetNames.length);
  },
  parse(serialized, mapped, images) {
    const analysis = JSON.parse(serialized), mapping = JSON.parse(mapped);
    analysis.imageColumns = new Map(analysis.imageColumns);
    const stored = new Map();
    for (const image of JSON.parse(images)) {
      if (!stored.has(image.row)) stored.set(image.row, []);
      stored.get(image.row).push({ id: image.id, col: image.col });
    }
    const questions = parser.parseWithMapping(analysis, mapping, 'spreadsheet', stored);
    if (!questions.length) throw new Error('当前列匹配未找到题目，请检查题干列');
    if (questions.some(q => q.options.length > 8)) throw new Error('每道题最多支持 A–H 八个选项');
    return JSON.stringify(questions);
  },
  imageTargets(headers) { return JSON.stringify(headers.map(h => mediaRules.imageTargetForHeader(h))); }
};

})(this);
