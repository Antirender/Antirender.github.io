#!/usr/bin/env python3
"""Site check (December 2026). Python's standard library only, so it runs anywhere, GitHub Actions included.

    python3 .github/tools/check.py          errors and warnings; the exit code is 1 when there is an error
    python3 .github/tools/check.py -q       errors only
    python3 .github/tools/check.py --chars  print every character the pages set in the heading font (for rebuilding it)

Errors (things a visitor would hit):
  1. a link, image, video, script or stylesheet that points at a local file which is not there
  2. two elements with the same id on one page; an <img> with no alt
  3. a page with a language menu that does not load assets/lang.js before its own language code
  4. a page whose early language script (top of <head>) differs from the one on index.html
  5. a word that must stay off the site (private-words.txt, kept on this computer only)
  6. a heading character missing from the heading font, so it would show in the system font. Only text in the
     markup and in the page dictionaries is seen; words that scripts build (the chapter menu, the scramble) were
     added to the font from the browser and are not checked here
Warnings (worth a look, not always wrong):
  7. colours written as literals instead of css/tokens.css variables
  8. phrases the case studies avoid (first person, "rather than" and the like)
It lives in .github because GitHub Pages does not publish that folder. blank.py beside it looks at the colours in a browser.
Pages: every .html in the root folder and in work/, except index-old.html (kept as it is). Checks 3 and 4 apply to
pages with a language menu, check 6 to pages that load assets/fonts/type.css."""
import collections, glob, html.parser, os, re, sys, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
QUIET = '-q' in sys.argv
SKIP_PAGES = {'index-old.html'}
# the words themselves are in private-words.txt beside this file, which git ignores: a public list of private words
# would publish them. Without that file (GitHub Actions) check 5 is skipped, and the last line says so.
PRIVATE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'private-words.txt')
BANNED = [w.strip() for w in open(PRIVATE, encoding='utf-8') if w.strip() and w[0] != '#'] if os.path.exists(PRIVATE) else []
AVOID = [r'\bI\b(?!\s*/)', r'\bmy\b', r'rather than', r'instead of', '不是', '不能', '而是', '无法', 'ではなく', r'\bsondern\b', r'\bstatt\b']
# the heading font: where css/shared.css, css/site.css and work/style.css use var(--font-head)
HEAD_TAGS = {'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'b', 'strong', 'th', 'summary', 'legend', 'label', 'button', 'nav'}
HEAD_CLASSES = {'btn', 'brand', 'chip', 'row-cat', 'step-tag', 'skip-link', 'rv2-role'}
FONT_RANGE = lambda c: 0x2E80 <= c <= 0x9FFF or 0xF900 <= c <= 0xFAFF or 0xFE30 <= c <= 0xFE4F or 0xFF00 <= c <= 0xFFEF
TITLE_FONT = {0x4EA1, 0x68A6, 0x9003, 0x9B47}  # drawn by the -titles file
# heading characters the font files in the repo have never held: adding them needs the full Resource Han Rounded
# font, a download. Listed as warnings, so only a new gap stops the check.
KNOWN_GAPS = set()  # 儿 捕 矩 罠 stood here until later on 23 December 2026; they are in the -more file now
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'}

errors, warnings = collections.defaultdict(list), collections.defaultdict(list)
def rel(p): return os.path.relpath(p, ROOT)
def read(p):
    with open(p, encoding='utf-8') as f: return f.read()
def line_of(text, i): return text.count('\n', 0, i) + 1
def blank_comments(s):  # keep offsets, so line numbers stay true
    return re.sub(r'<!--.*?-->', lambda m: re.sub(r'[^\n]', ' ', m.group(0)), s, flags=re.S)

pages = sorted(p for p in glob.glob(os.path.join(ROOT, '*.html')) + glob.glob(os.path.join(ROOT, 'work', '*.html'))
               if os.path.basename(p) not in SKIP_PAGES)

class Page(html.parser.HTMLParser):
    """ids, attributes that point at files, alt text, and the text drawn in the heading font"""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids, self.refs, self.no_alt, self.stack, self.head_text, self.head_keys = [], [], [], [], [], []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs); line = self.getpos()[0]
        if a.get('id'): self.ids.append((a['id'], line))
        for k in ('href', 'src', 'poster', 'data-src'):
            if a.get(k): self.refs.append((a[k], line, tag))
        for k in ('srcset', 'data-srcset'):
            for part in (a.get(k) or '').split(','):
                if part.strip(): self.refs.append((part.strip().split()[0], line, tag))
        if tag == 'img' and 'alt' not in a: self.no_alt.append(line)
        inside = (self.stack and self.stack[-1]) or tag in HEAD_TAGS or bool(HEAD_CLASSES & set((a.get('class') or '').split()))
        if inside and a.get('data-i18n'): self.head_keys.append(a['data-i18n'])
        if tag not in VOID: self.stack.append(inside)
    def handle_endtag(self, tag):
        if tag not in VOID and self.stack: self.stack.pop()
    def handle_data(self, d):
        if self.stack and self.stack[-1]: self.head_text.append(d)

# ---------- 1 to 6, page by page ----------
early_ref = None
dict_src = read(os.path.join(ROOT, 'assets', 'site.js'))
font_chars = set()
for line in read(os.path.join(ROOT, '.github', 'tools', 'heading-chars.txt')).splitlines():
    if not line.startswith('#'): font_chars.update(ord(c) for c in line)
heading_need = collections.defaultdict(set)  # character -> pages
all_heading_chars = set()

for p in pages:
    raw = read(p); live = blank_comments(raw); name = rel(p)
    pg = Page(); pg.feed(re.sub(r'<(script|style)\b([^>]*)>.*?</\1>', lambda m: '<%s%s></%s>' % (m.group(1), m.group(2), m.group(1)) + '\n' * m.group(0).count('\n'), live, flags=re.S))
    # 1 local files
    for ref, ln, tag in pg.refs:
        u = urllib.parse.urlsplit(ref)
        if u.scheme or ref.startswith(('//', '#', 'mailto:', 'tel:', 'data:', 'javascript:')) or not u.path: continue
        path = urllib.parse.unquote(u.path)
        target = os.path.join(ROOT, path.lstrip('/')) if path.startswith('/') else os.path.join(os.path.dirname(p), path)
        if path.endswith('/') or os.path.isdir(target): target = os.path.join(target, 'index.html')
        if not os.path.exists(target): errors['missing file'].append('%s:%d <%s> %s' % (name, ln, tag, ref))
    # 2 ids and alt
    seen = collections.defaultdict(list)
    for i, ln in pg.ids: seen[i].append(str(ln))
    for i, lns in seen.items():
        if len(lns) > 1: errors['duplicate id'].append('%s id="%s" on lines %s' % (name, i, ', '.join(lns)))
    for ln in pg.no_alt: errors['img without alt'].append('%s:%d' % (name, ln))
    menu = 'class="lang-sel"' in live
    # 3 lang.js first
    if menu:
        srcs = [(m.start(), m.group(1)) for m in re.finditer(r'<script\b[^>]*\bsrc="([^"]+)"', live)]
        at = [i for i, s in srcs if s.endswith('assets/lang.js')]
        own = [i for i, s in srcs if s.endswith(('assets/site.js', 'assets/case.js'))] + [m.start() for m in re.finditer(r'<script>(?=(?:(?!</script>).)*SiteLang\.on)', live, re.S)]
        if not at: errors['no assets/lang.js'].append(name)
        elif own and min(own) < at[0]: errors['assets/lang.js after the page language code'].append(name)
    # 4 the early language script
    m = re.search(r'<script>((?:(?!</script>).)*siteLang(?:(?!</script>).)*)</script>', live[:live.find('</head>')], re.S)
    if not m:
        if menu: errors['no early language script'].append(name)
    else:
        body = re.sub(r'\s+', ' ', re.sub(r'/\*.*?\*/', '', m.group(1), flags=re.S)).strip()  # the code, notes aside
        if name == 'index.html': early_ref = body
        pg.early = body
    # 5 words that stay off the site (comments too: they ship with the page)
    for pat in BANNED:
        for mm in re.finditer(pat, raw):
            errors['word that stays off the site'].append('%s:%d %s' % (name, line_of(raw, mm.start()), mm.group(0)))
    # 6 heading text, from the markup and from the dictionaries its data-i18n keys point at
    words = ''.join(pg.head_text)
    scripts = dict_src + ''.join(re.findall(r'<script>(.*?)</script>', live, re.S))
    for k in set(pg.head_keys):
        for v in re.findall(r'''(['"])%s\1\s*:\s*(['"])((?:\\.|(?!\2).)*)\2''' % re.escape(k), scripts): words += v[2]
    if 'type.css' not in live: words = ''
    all_heading_chars.update(c for c in words if FONT_RANGE(ord(c)))
    for c in set(words):
        if FONT_RANGE(ord(c)) and ord(c) not in TITLE_FONT and ord(c) not in font_chars: heading_need[c].add(name)
    # 8 phrases the case studies avoid: visible text only, quotations left out (a tester's or a screen's own words)
    if name.startswith('work/'):
        text = re.sub(r'<[^>]+>', ' ', re.sub(r'<(script|style|blockquote|q)\b.*?</\1>', ' ', live, flags=re.S))
        text = re.sub(r'“[^”]*”|「[^」]*」|『[^』]*』|„[^“”]*[“”]|«[^»]*»|&quot;.*?&quot;', ' ', text)
        hits = ['%s %d' % (re.sub(r'\\b|\(\?!.*?\)', '', pat), n) for pat in AVOID for n in [len(re.findall(pat, text))] if n]
        if hits: warnings['case study phrases'].append('%s: %s' % (name, ', '.join(hits)))
    pages[pages.index(p)] = (p, pg)

for p, pg in pages:
    if getattr(pg, 'early', None) and early_ref and pg.early != early_ref:
        errors['early language script differs from index.html'].append(rel(p))
if '--chars' in sys.argv:
    print(''.join(sorted(all_heading_chars))); sys.exit(0)
for c, ps in sorted(heading_need.items()):
    (warnings['heading character the font files never held'] if ord(c) in KNOWN_GAPS else errors['heading character not in the heading font']).append('%s U+%04X on %s' % (c, ord(c), ', '.join(sorted(ps)[:3]) + (' and %d more' % (len(ps) - 3) if len(ps) > 3 else '')))

# ---------- 7 colour literals ----------
COLOR = re.compile(r'#[0-9a-fA-F]{3,8}\b|\brgba?\([^)]*\)|\bhsla?\([^)]*\)')
def colours(css):
    css = re.sub(r'/\*.*?\*/', lambda m: re.sub(r'[^\n]', ' ', m.group(0)), css, flags=re.S)
    return [(line_of(css, m.start()), m.group(0)) for m in COLOR.finditer(css)]
for f in sorted(glob.glob(os.path.join(ROOT, 'css', '*.css')) + [os.path.join(ROOT, 'work', 'style.css')]):
    if f.endswith('tokens.css'): continue
    found = colours(read(f))
    if found: warnings['colour literals'].append('%s: %d (first at line %d, %s)' % (rel(f), len(found), found[0][0], found[0][1]))
for p, pg in pages:
    live = blank_comments(read(p)); n = 0
    for m in re.finditer(r'<style[^>]*>(.*?)</style>', live, re.S): n += len(colours(m.group(1)))
    n += sum(len(COLOR.findall(s)) for s in re.findall(r'\sstyle="([^"]*)"', live))
    if n: warnings['colour literals'].append('%s: %d in its own styles' % (rel(p), n))

# ---------- report ----------
def show(title, groups):
    for k, items in groups.items():
        print('\n%s: %s (%d)' % (title, k, len(items)))
        for it in items[:25]: print('  ' + it)
        if len(items) > 25: print('  ... and %d more' % (len(items) - 25))
print('Checked %d pages.' % len(pages))
show('ERROR', errors)
if not QUIET: show('warning', warnings)
if not BANNED: print('\nCheck 5 skipped: private-words.txt is not on this computer')
print('\n%d errors, %d warnings' % (sum(map(len, errors.values())), sum(map(len, warnings.values()))))
sys.exit(1 if errors else 0)
