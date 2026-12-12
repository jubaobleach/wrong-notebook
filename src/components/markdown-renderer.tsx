import React from 'react';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import { normalizeMathMarkdown } from '@/lib/math-markdown';
import { ORIGINAL_IMAGE_TOKEN, resolveMarkdownImageSrc } from '@/lib/markdown-utils';
import 'katex/dist/katex.min.css';

interface MarkdownRendererProps {
    content: string;
    className?: string;
    /**
     * 原题图片地址。正文中的 `![原题图片](attachment:original)` 占位符
     * 会被替换成该地址，从而把图片直接渲染进题目正文里。
     */
    originalImageUrl?: string | null;
}

export function MarkdownRenderer({ content, className = '', originalImageUrl }: MarkdownRendererProps) {
    const processedContent = normalizeMathMarkdown(content || '');

    return (
        <div className={`markdown-content overflow-x-auto min-w-0 ${className}`}>
            <ReactMarkdown
                remarkPlugins={[remarkMath, remarkGfm]}
                rehypePlugins={[rehypeKatex]}
                // react-markdown 的默认 URL 过滤会清空未知协议（attachment:），
                // 导致我们的占位符传不到自定义 img 组件。这里在默认过滤之外只放行占位符本身。
                urlTransform={(url) => (url === ORIGINAL_IMAGE_TOKEN ? url : defaultUrlTransform(url))}
                components={{
                    // 自定义样式
                    h1: ({ node, ...props }) => <h1 className="text-2xl font-bold mt-6 mb-4" {...props} />,
                    h2: ({ node, ...props }) => <h2 className="text-xl font-bold mt-5 mb-3" {...props} />,
                    h3: ({ node, ...props }) => <h3 className="text-lg font-bold mt-4 mb-2" {...props} />,
                    p: ({ node, ...props }) => <p className="mb-3 leading-relaxed" {...props} />,
                    ul: ({ node, ...props }) => <ul className="list-disc list-inside mb-3 space-y-1" {...props} />,
                    ol: ({ node, ...props }) => <ol className="list-decimal list-inside mb-3 space-y-1" {...props} />,
                    li: ({ node, ...props }) => <li className="ml-4" {...props} />,
                    blockquote: ({ node, ...props }) => (
                        <blockquote className="border-l-4 border-primary pl-4 italic my-4 text-muted-foreground" {...props} />
                    ),
                    code: ({ node, inline, className, children, ...props }: any) => {
                        if (inline) {
                            return <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono text-foreground" {...props}>{children}</code>;
                        }
                        return (
                            <code className="block bg-muted p-4 rounded-lg overflow-x-auto my-3 font-mono text-sm" {...props}>
                                {children}
                            </code>
                        );
                    },
                    table: ({ node, ...props }) => (
                        <div className="overflow-x-auto my-4">
                            <table className="min-w-full border-collapse border border-border" {...props} />
                        </div>
                    ),
                    th: ({ node, ...props }) => (
                        <th className="border border-border px-4 py-2 bg-muted font-semibold text-left" {...props} />
                    ),
                    td: ({ node, ...props }) => (
                        <td className="border border-border px-4 py-2" {...props} />
                    ),
                    strong: ({ node, ...props }) => <strong className="font-bold text-foreground" {...props} />,
                    em: ({ node, ...props }) => <em className="italic" {...props} />,
                    img: ({ node, src, alt, ...props }) => {
                        const resolved = resolveMarkdownImageSrc(src as string, originalImageUrl);
                        // 占位符存在但记录没有原图时静默跳过，避免渲染破图
                        if (!resolved) return null;
                        return (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={resolved}
                                alt={alt || ''}
                                className="my-3 max-w-full rounded-lg border"
                                loading="lazy"
                                {...props}
                            />
                        );
                    },
                }}
            >
                {processedContent}
            </ReactMarkdown>
        </div>
    );
}
