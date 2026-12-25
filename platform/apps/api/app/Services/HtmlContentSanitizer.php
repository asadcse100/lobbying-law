<?php

namespace App\Services;

use DOMDocument;
use DOMElement;
use DOMNode;

class HtmlContentSanitizer
{
    private const ALLOWED_TAGS = [
        'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'del', 'ul', 'ol', 'li',
        'h2', 'h3', 'h4', 'blockquote', 'a', 'hr', 'div',
        'figure', 'figcaption', 'img', 'iframe', 'video', 'source',
    ];

    private const DROP_WITH_CONTENT = [
        'script', 'style', 'object', 'embed', 'svg', 'math',
        'form', 'input', 'button', 'textarea', 'select', 'audio',
    ];

    public static function clean(?string $html): string
    {
        if ($html === null || trim($html) === '') {
            return '';
        }

        $previous = libxml_use_internal_errors(true);
        $document = new DOMDocument('1.0', 'UTF-8');
        $document->loadHTML(
            '<!doctype html><html><body><div id="rich-content-root">'.$html.'</div></body></html>',
            LIBXML_NONET | LIBXML_HTML_NODEFDTD
        );

        $root = $document->getElementById('rich-content-root');
        if (! $root) {
            libxml_clear_errors();
            libxml_use_internal_errors($previous);

            return e(strip_tags($html));
        }

        self::sanitizeChildren($root);

        $result = '';
        foreach ($root->childNodes as $child) {
            $result .= $document->saveHTML($child);
        }

        libxml_clear_errors();
        libxml_use_internal_errors($previous);

        return $result;
    }

    private static function sanitizeChildren(DOMNode $parent): void
    {
        $children = [];
        foreach ($parent->childNodes as $child) {
            $children[] = $child;
        }

        foreach ($children as $child) {
            if ($child instanceof \DOMComment) {
                $parent->removeChild($child);
                continue;
            }

            if (! $child instanceof DOMElement) {
                continue;
            }

            $tag = strtolower($child->tagName);

            if (in_array($tag, self::DROP_WITH_CONTENT, true)) {
                $parent->removeChild($child);
                continue;
            }

            if (! in_array($tag, self::ALLOWED_TAGS, true)) {
                self::sanitizeChildren($child);
                while ($child->firstChild) {
                    $parent->insertBefore($child->firstChild, $child);
                }
                $parent->removeChild($child);
                continue;
            }

            self::sanitizeChildren($child);
            self::sanitizeAttributes($child, $tag);

            if ($tag === 'img' && ! self::safeMediaUrl($child->getAttribute('src'))) {
                $parent->removeChild($child);
                continue;
            }

            if ($tag === 'iframe' && ! self::safeEmbedUrl($child->getAttribute('src'))) {
                $parent->removeChild($child);
                continue;
            }

            if ($tag === 'video' && ! self::safeMediaUrl($child->getAttribute('src')) && $child->getElementsByTagName('source')->length === 0) {
                $parent->removeChild($child);
                continue;
            }

            if ($tag === 'source' && ! self::safeMediaUrl($child->getAttribute('src'))) {
                $parent->removeChild($child);
                continue;
            }

            if ($tag === 'a') {
                $href = trim($child->getAttribute('href'));
                if (! self::safeHref($href)) {
                    $child->removeAttribute('href');
                }
                if ($child->getAttribute('target') === '_blank') {
                    $child->setAttribute('rel', 'noopener noreferrer');
                } else {
                    $child->removeAttribute('target');
                    $child->removeAttribute('rel');
                }
            }
        }
    }

    private static function sanitizeAttributes(DOMElement $element, string $tag): void
    {
        $allowed = match ($tag) {
            'a' => ['href', 'target', 'rel'],
            'img' => ['src', 'alt', 'title', 'width', 'height', 'loading'],
            'iframe' => ['src', 'title', 'allow', 'allowfullscreen', 'referrerpolicy', 'loading'],
            'video' => ['src', 'controls', 'playsinline', 'preload', 'poster', 'width', 'height'],
            'source' => ['src', 'type'],
            default => [],
        };

        if (in_array($tag, ['p', 'h2', 'h3', 'h4', 'blockquote', 'div', 'figure'], true)) {
            $allowed[] = 'style';
        }

        $attributes = [];
        foreach ($element->attributes as $attribute) {
            $attributes[] = $attribute->name;
        }

        foreach ($attributes as $attribute) {
            if (! in_array($attribute, $allowed, true)) {
                $element->removeAttribute($attribute);
            }
        }

        if ($element->hasAttribute('style')) {
            $alignment = strtolower(trim((string) $element->getAttribute('style')));
            $alignment = preg_replace('/\s+/', '', $alignment) ?? '';
            if (in_array($alignment, ['text-align:left', 'text-align:center', 'text-align:right', 'text-align:justify'], true)) {
                $element->setAttribute('style', $alignment);
            } else {
                $element->removeAttribute('style');
            }
        }

        foreach (['width', 'height'] as $dimension) {
            if ($element->hasAttribute($dimension)) {
                $value = trim($element->getAttribute($dimension));
                if (! preg_match('/^\d{1,4}$/', $value)) {
                    $element->removeAttribute($dimension);
                }
            }
        }

        if ($tag === 'img' && $element->hasAttribute('loading') && $element->getAttribute('loading') !== 'lazy') {
            $element->removeAttribute('loading');
        }

        if ($tag === 'source' && $element->hasAttribute('type')
            && ! in_array($element->getAttribute('type'), ['video/mp4', 'video/webm', 'video/ogg'], true)) {
            $element->removeAttribute('type');
        }

        if ($tag === 'video') {
            foreach (['controls', 'playsinline'] as $attribute) {
                if ($element->hasAttribute($attribute)) {
                    $element->setAttribute($attribute, $attribute);
                }
            }
            if ($element->hasAttribute('preload')
                && ! in_array($element->getAttribute('preload'), ['none', 'metadata', 'auto'], true)) {
                $element->removeAttribute('preload');
            }
            if ($element->hasAttribute('poster') && ! self::safeMediaUrl($element->getAttribute('poster'))) {
                $element->removeAttribute('poster');
            }
        }

        if ($tag === 'iframe') {
            if ($element->hasAttribute('allowfullscreen')) {
                $element->setAttribute('allowfullscreen', 'allowfullscreen');
            }
            if ($element->hasAttribute('referrerpolicy')
                && $element->getAttribute('referrerpolicy') !== 'strict-origin-when-cross-origin') {
                $element->removeAttribute('referrerpolicy');
            }
            $element->setAttribute('loading', 'lazy');
        }
    }

    private static function safeMediaUrl(string $url): bool
    {
        $url = trim($url);
        if ($url === '' || str_contains($url, '\\') || preg_match('/[\x00-\x20]/', $url)) {
            return false;
        }

        if (str_starts_with($url, '/')) {
            return ! str_starts_with($url, '//');
        }

        return filter_var($url, FILTER_VALIDATE_URL)
            && strtolower((string) parse_url($url, PHP_URL_SCHEME)) === 'https';
    }

    private static function safeEmbedUrl(string $url): bool
    {
        if (! filter_var($url, FILTER_VALIDATE_URL)
            || strtolower((string) parse_url($url, PHP_URL_SCHEME)) !== 'https') {
            return false;
        }

        $host = strtolower((string) parse_url($url, PHP_URL_HOST));
        $path = (string) parse_url($url, PHP_URL_PATH);

        if (in_array($host, ['youtube-nocookie.com', 'www.youtube-nocookie.com'], true)) {
            return (bool) preg_match('#^/embed/[A-Za-z0-9_-]{6,}$#', $path);
        }

        if ($host === 'player.vimeo.com') {
            return (bool) preg_match('#^/video/\d+$#', $path);
        }

        return false;
    }

    private static function safeHref(string $href): bool
    {
        if ($href === '' || str_starts_with($href, '#') || str_starts_with($href, '/')) {
            return ! str_starts_with($href, '//') && ! str_contains($href, '\\');
        }

        $scheme = strtolower((string) parse_url($href, PHP_URL_SCHEME));

        return in_array($scheme, ['http', 'https', 'mailto', 'tel'], true);
    }
}
