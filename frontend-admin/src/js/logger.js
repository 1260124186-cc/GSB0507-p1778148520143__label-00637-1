// Logger - 轻量日志模块，用于问题定位与调试

const LOG_LEVELS = { debug: 0, info: 1, warn: 2, error: 3 };
const STORAGE_KEY = 'orderLoanDemo_logs';
const MAX_BUFFER = 100;
const MAX_STORAGE_ENTRIES = 50;

let level = typeof window !== 'undefined' && window.__ORDER_LOAN_DEBUG__ ? 'debug' : 'info';
let buffer = [];

function timestamp() {
    const d = new Date();
    return d.toISOString();
}

function format(severity, tag, message, meta) {
    const entry = {
        time: timestamp(),
        level: severity,
        tag: tag || 'app',
        message: typeof message === 'string' ? message : (message?.message || String(message)),
        meta: meta != null ? (typeof meta === 'object' && !(meta instanceof Error) ? meta : { value: meta }) : undefined
    };
    if (meta instanceof Error) {
        entry.stack = meta.stack;
        entry.message = meta.message || entry.message;
    }
    return entry;
}

function write(severity, tag, message, meta) {
    if (LOG_LEVELS[severity] == null || LOG_LEVELS[severity] < LOG_LEVELS[level]) return;
    const entry = format(severity, tag, message, meta);
    buffer.push(entry);
    if (buffer.length > MAX_BUFFER) buffer.shift();

    const prefix = `[${entry.time}] [${entry.level}] [${entry.tag}]`;
    const cons = severity === 'error' ? console.error : severity === 'warn' ? console.warn : console.log;
    if (entry.meta || entry.stack) {
        cons(prefix, entry.message, entry.meta || entry.stack || '');
    } else {
        cons(prefix, entry.message);
    }
}

function persist() {
    try {
        const toStore = buffer.slice(-MAX_STORAGE_ENTRIES);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toStore));
    } catch (e) {
        console.warn('Logger: 无法写入 localStorage', e);
    }
}

/**
 * 设置日志级别
 * @param {'debug'|'info'|'warn'|'error'} lvl
 */
export function setLevel(lvl) {
    if (LOG_LEVELS[lvl] != null) level = lvl;
}

/**
 * 获取当前日志级别
 */
export function getLevel() {
    return level;
}

/**
 * 获取内存中的日志条目（最近 N 条）
 * @param {number} n
 * @returns {Array}
 */
export function getRecent(n = 50) {
    return buffer.slice(-Math.min(n, buffer.length));
}

/**
 * 清空内存缓冲区
 */
export function clearBuffer() {
    buffer = [];
}

/**
 * 将当前缓冲区持久化到 localStorage
 */
export function flush() {
    persist();
}

/**
 * 从 localStorage 读取已持久化的日志（用于问题排查）
 * @returns {Array}
 */
export function loadPersisted() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

export const logger = {
    debug(tag, message, meta) {
        write('debug', tag, message, meta);
    },
    info(tag, message, meta) {
        write('info', tag, message, meta);
    },
    warn(tag, message, meta) {
        write('warn', tag, message, meta);
    },
    error(tag, message, meta) {
        write('error', tag, message, meta);
        persist();
    }
};

export default logger;
