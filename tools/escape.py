#!/usr/bin/env python3
"""Escape non-ASCII chars in guitar-chords-bd sources to keep them pure ASCII.
JS files (js/*.js, tests/*.mjs): \\uXXXX escapes (safe inside string
literals, where all Bengali lives). HTML: &#xXXXX; numeric entities.
Idempotent: only raw chars > 127 are touched.
Run from the build root: python3 tools/escape.py
"""
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def esc_js(text):
    return ''.join(c if ord(c) < 128 else '\\u%04x' % ord(c) for c in text)


def esc_html(text):
    return ''.join(c if ord(c) < 128 else '&#x%x;' % ord(c) for c in text)


def main():
    targets = []
    for sub, fn in [('js', esc_js), ('tests', esc_js), ('', esc_html)]:
        d = os.path.join(ROOT, sub) if sub else ROOT
        for name in sorted(os.listdir(d)):
            if sub in ('js', 'tests') and not (name.endswith('.js') or name.endswith('.mjs')):
                continue
            if sub == '' and name != 'index.html':
                continue
            targets.append((os.path.join(d, name), fn))
    for path, fn in targets:
        with open(path, 'r', encoding='utf-8') as f:
            text = f.read()
        new = fn(text)
        if new != text:
            with open(path, 'w', encoding='utf-8') as f:
                f.write(new)
            print('escaped', os.path.relpath(path, ROOT))
        else:
            print('already ascii', os.path.relpath(path, ROOT))


if __name__ == '__main__':
    main()
