import { remark } from 'remark';
import stripMarkdown from 'strip-markdown';

/**
 * 题目正文中引用「原题图片」的占位地址。
 *
 * 图片本身已经以 Base64 存在 ErrorItem.originalImageUrl 里，
 * 若在 questionText 中再写一遍 data URL，等于把图片存两遍（单题动辄数百 KB）。
 * 因此正文里只写轻量占位符，渲染时由 MarkdownRenderer 的 originalImageUrl 参数解析。
 */
export const ORIGINAL_IMAGE_TOKEN = 'attachment:original';

/** 匹配正文里的原题图片占位 markdown：![任意alt](attachment:original) */
const ATTACHMENT_IMAGE_PATTERN = /!\[[^\]]*\]\(attachment:original\)/g;

/**
 * 解析 markdown 图片地址：把占位符替换成真实图片地址。
 * 返回 null 表示该图片无法解析（例如记录没有原图），调用方应跳过渲染。
 */
export function resolveMarkdownImageSrc(
    src: string | undefined | null,
    originalImageUrl?: string | null,
): string | null {
    if (!src) return null;
    if (src === ORIGINAL_IMAGE_TOKEN) {
        return originalImageUrl && originalImageUrl.trim() ? originalImageUrl : null;
    }
    return src;
}

/** 移除正文中的原题图片占位符（不含真实图片链接） */
export function stripOriginalImageTokens(content: string): string {
    if (!content) return "";
    return content.replace(ATTACHMENT_IMAGE_PATTERN, "").replace(/\n{3,}/g, "\n\n").trim();
}

/** 正文是否已经引用了原题图片 */
export function hasOriginalImageToken(content: string | null | undefined): boolean {
    if (!content) return false;
    ATTACHMENT_IMAGE_PATTERN.lastIndex = 0;
    return ATTACHMENT_IMAGE_PATTERN.test(content);
}

/**
 * 生成插入到正文的原题图片 markdown 片段。
 * 已存在占位符时不重复插入。
 */
export function buildOriginalImageSnippet(content: string | null | undefined): string {
    if (hasOriginalImageToken(content)) return "";
    return `\n\n![原题图片](${ORIGINAL_IMAGE_TOKEN})\n`;
}

/**
 * Clean markdown content to plain text.
 * Note: This function is synchronous and uses remark.processSync.
 */
export function cleanMarkdown(content: string): string {
    if (!content) return "";

    try {
        // 0. 原题图片占位符在纯文本摘要里没有意义，先移除，
        //    否则列表卡片会显示「原题图片」这几个字。
        let text = stripOriginalImageTokens(content).replace(/\\_/g, '_');

        // 2. Use remark to strip markdown formatting
        const file = remark().use(stripMarkdown as any).processSync(text);
        text = String(file);

        // 3. Post-processing: specific cleanups for this app
        // Remove common LaTeX commands that might remain as plain text
        text = text
            // Layout commands
            .replace(/\\left/g, '')
            .replace(/\\right/g, '')
            .replace(/\\begin\{.*?\}/g, '')
            .replace(/\\end\{.*?\}/g, '')
            .replace(/\\text\{.*?\}/g, '')
            .replace(/\\mbox\{.*?\}/g, '')
            // Math structures (Simple recursive patterns are not supported in JS regex, so we handle basic cases)
            .replace(/\\frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g, '$1/$2')
            .replace(/\\sqrt\s*\{([^{}]+)\}/g, '√$1')
            .replace(/\^\{([^{}]+)\}/g, '^$1')
            .replace(/_\{([^{}]+)\}/g, '_$1')
            // Symbols map
            .replace(/\\times/g, '×')
            .replace(/\\div/g, '÷')
            .replace(/\\cdot/g, '·')
            .replace(/\\le/g, '≤')
            .replace(/\\ge/g, '≥')
            .replace(/\\neq/g, '≠')
            .replace(/\\approx/g, '≈')
            .replace(/\\pm/g, '±')
            .replace(/\\infty/g, '∞')
            .replace(/\\circ/g, '°')
            .replace(/\\triangle/g, '△')
            .replace(/\\angle/g, '∠')
            .replace(/\\because/g, '∵')
            .replace(/\\therefore/g, '∴')
            // Explicitly remove math delimiters ($)
            .replace(/\$/g, '')
            // Cleanup remaining backslashes
            .replace(/\\/g, '')
            .trim();

        return text;
    } catch (error) {
        console.error("Failed to strip markdown:", error);
        // Fallback to original content if stripping fails
        return content;
    }
}
