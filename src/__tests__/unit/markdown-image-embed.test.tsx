import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MarkdownRenderer } from '@/components/markdown-renderer';
import { ORIGINAL_IMAGE_TOKEN } from '@/lib/markdown-utils';

function render(content: string, originalImageUrl?: string | null) {
    return renderToStaticMarkup(
        <MarkdownRenderer content={content} originalImageUrl={originalImageUrl} />,
    );
}

describe('MarkdownRenderer 内嵌原题图片', () => {
    const original = 'data:image/png;base64,iVBORw0KGgo=';

    it('占位符在有原图时渲染为 img', () => {
        const html = render(`题干\n\n![原题图片](${ORIGINAL_IMAGE_TOKEN})`, original);
        expect(html).toContain('<img');
        expect(html).toContain(original);
        expect(html).toContain('题干');
    });

    it('占位符在无原图时被跳过，不留破图', () => {
        const html = render(`题干\n\n![原题图片](${ORIGINAL_IMAGE_TOKEN})`, null);
        expect(html).not.toContain('<img');
        expect(html).toContain('题干');
    });

    it('普通 markdown 图片照常渲染', () => {
        const html = render('![示意图](https://example.com/diagram.png)');
        expect(html).toContain('https://example.com/diagram.png');
    });

    it('等级分组的图片不会破坏 LaTeX 渲染', () => {
        const html = render(`$x^2$\n\n![原题图片](${ORIGINAL_IMAGE_TOKEN})`, original);
        expect(html).toContain('class="katex"');
        expect(html).toContain('<img');
    });
});
