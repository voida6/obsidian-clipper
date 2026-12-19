// @vitest-environment jsdom
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import * as highlighter from './utils/highlighter';

vi.mock('./utils/highlighter');
vi.mock('./utils/storage-utils', () => ({
	loadSettings: vi.fn(async () => {}),
	generalSettings: { alwaysShowHighlights: false },
}));

beforeAll(async () => {
	vi.mocked(highlighter.getHighlights).mockReturnValue([]);
	await import('./content');
});

beforeEach(() => {
	document.head.innerHTML = '';
	document.body.innerHTML = '';
});

function ensureStylesheet(): HTMLLinkElement {
	window.__obsidianHighlighter!.ensureHighlighterCSS();
	return document.querySelector('link[rel="stylesheet"]')!;
}

describe('content stylesheet', () => {
	it('shares a stylesheet while it is loading and after it loads', () => {
		const link = ensureStylesheet();
		expect(link.href).toContain('/highlighter.css');
		expect(ensureStylesheet()).toBe(link);
		link.dispatchEvent(new Event('load'));
		expect(ensureStylesheet()).toBe(link);
		expect(document.querySelectorAll('link')).toHaveLength(1);
	});

	it('restores the stylesheet after navigation removes it', () => {
		const link = ensureStylesheet();
		link.dispatchEvent(new Event('load'));
		link.remove();
		const replacement = ensureStylesheet();
		expect(replacement).not.toBeNull();
		expect(replacement).not.toBe(link);
		expect(replacement.href).toBe(link.href);
		replacement.dispatchEvent(new Event('load'));
		expect(ensureStylesheet()).toBe(replacement);
	});

	it('restores a stylesheet removed before its load event', () => {
		const link = ensureStylesheet();
		link.remove();
		const replacement = ensureStylesheet();
		expect(replacement).not.toBeNull();
		expect(replacement).not.toBe(link);
		link.dispatchEvent(new Event('load'));
		expect(ensureStylesheet()).toBe(replacement);
		replacement.dispatchEvent(new Event('load'));
	});

	it('keeps an attached stylesheet after a loading error', () => {
		const link = ensureStylesheet();
		link.dispatchEvent(new Event('error'));
		expect(ensureStylesheet()).toBe(link);
		expect(document.querySelectorAll('link')).toHaveLength(1);
	});
});
