<?php

namespace Tests\Feature;

use App\Services\HtmlContentSanitizer;
use PHPUnit\Framework\TestCase;

class HtmlContentSanitizerTest extends TestCase
{
    public function test_it_preserves_uploaded_images_and_safe_video_embeds(): void
    {
        $html = '<p>Research note</p>'
            .'<figure><img src="/storage/cms/editor/brief.webp" alt="Brief cover" loading="lazy"><figcaption>Brief cover</figcaption></figure>'
            .'<figure><iframe src="https://www.youtube-nocookie.com/embed/AbCdEf12345" title="Video briefing" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></figure>'
            .'<figure><video controls playsinline preload="metadata" src="/storage/media/brief.mp4"></video></figure>';

        $clean = HtmlContentSanitizer::clean($html);

        $this->assertStringContainsString('<img', $clean);
        $this->assertStringContainsString('/storage/cms/editor/brief.webp', $clean);
        $this->assertStringContainsString('<iframe', $clean);
        $this->assertStringContainsString('youtube-nocookie.com/embed/AbCdEf12345', $clean);
        $this->assertStringContainsString('<video', $clean);
        $this->assertStringContainsString('/storage/media/brief.mp4', $clean);
    }

    public function test_it_removes_unsafe_image_and_video_sources_and_script_attributes(): void
    {
        $html = '<img src="javascript:alert(1)" onerror="alert(1)" alt="bad">'
            .'<iframe src="https://evil.example/embed/123" onload="alert(1)"></iframe>'
            .'<script>alert(1)</script>'
            .'<img src="https://safe.example/image.webp" onerror="alert(1)" alt="safe">';

        $clean = HtmlContentSanitizer::clean($html);

        $this->assertStringNotContainsString('javascript:', $clean);
        $this->assertStringNotContainsString('evil.example', $clean);
        $this->assertStringNotContainsString('<script', $clean);
        $this->assertStringNotContainsString('onerror', $clean);
        $this->assertStringContainsString('https://safe.example/image.webp', $clean);
    }

    public function test_it_keeps_only_safe_text_alignment_styles(): void
    {
        $clean = HtmlContentSanitizer::clean(
            '<p style="text-align: center; color: red" onclick="alert(1)">Aligned</p>'
            .'<p style="background:url(javascript:alert(1))">Unsafe style</p>'
        );

        $this->assertStringContainsString('style="text-align:center"', $clean);
        $this->assertStringNotContainsString('color:', $clean);
        $this->assertStringNotContainsString('javascript:', $clean);
        $this->assertStringNotContainsString('onclick', $clean);
    }
}
