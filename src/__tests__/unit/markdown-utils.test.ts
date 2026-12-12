import { describe, it, expect } from 'vitest';
import {
    ORIGINAL_IMAGE_TOKEN,
    buildOriginalImageSnippet,
    cleanMarkdown,
    hasOriginalImageToken,
    resolveMarkdownImageSrc,
    stripOriginalImageTokens,
} from '@/lib/markdown-utils';

describe('原题图片占位符', () => {
    const original = 'data:image/jpeg;base64,AAAA';

    it('插入片段使用轻量占位符而不是把 Base64 写进正文', () => {
        const snippet = buildOriginalImageSnippet('题目');
        expect(snippet).toContain(`attachment:original`);
        expect(snippet).not.toContain('base64');
    });

    it('已存在占位符时不重复插入', () => {
        const content = `题目\n\n![原题图片](${ORIGINAL_IMAGE_TOKEN})`;
        expect(hasOriginalImageToken(content)).toBe(true);
        expect(buildOriginalImageSnippet(content)).toBe('');
    });

    it('hasOriginalImageToken 不受正则 lastIndex 影响，可反复调用', () => {
        const content = `![x](${ORIGINAL_IMAGE_TOKEN})`;
        expect(hasOriginalImageToken(content)).toBe(true);
        expect(hasOriginalImageToken(content)).toBe(true);
    });

    it('resolveMarkdownImageSrc 把占位符解析为原图地址', () => {
        expect(resolveMarkdownImageSrc(ORIGINAL_IMAGE_TOKEN, original)).toBe(original);
    });

    it('没有原图时占位符解析为 null（由渲染器跳过）', () => {
        expect(resolveMarkdownImageSrc(ORIGINAL_IMAGE_TOKEN, '')).toBeNull();
        expect(resolveMarkdownImageSrc(ORIGINAL_IMAGE_TOKEN, null)).toBeNull();
    });

    it('普通图片地址原样返回', () => {
        expect(resolveMarkdownImageSrc('https://example.com/a.png', original)).toBe('https://example.com/a.png');
    });

    it('stripOriginalImageTokens 只移除占位符，保留其他图片', () => {
        const content = `题干\n\n![原题图片](${ORIGINAL_IMAGE_TOKEN})\n\n![其他](https://example.com/x.png)`;
        const stripped = stripOriginalImageTokens(content);
        expect(stripped).not.toContain(ORIGINAL_IMAGE_TOKEN);
        expect(stripped).toContain('https://example.com/x.png');
    });

    it('cleanMarkdown 的摘要里不出现原图占位文字', () => {
        const content = `一块三角形的草坪，底是 $3m$。\n\n![原题图片](${ORIGINAL_IMAGE_TOKEN})`;
        const text = cleanMarkdown(content);
        expect(text).toContain('一块三角形的草坪');
        expect(text).not.toContain('原题图片');
        expect(text).not.toContain(ORIGINAL_IMAGE_TOKEN);
    });
});
