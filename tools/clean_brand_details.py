"""Remove social promotion and omit the unit number in site-owned address text."""
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess

SOCIAL = re.compile(r'(?:^|[/.])(?:facebook\.com|facebook\.net|fbcdn\.net|fb\.com|twitter\.com|x\.com|instagram\.com|linkedin\.com|pinterest\.[a-z.]+|plus\.google\.com|tiktok\.com|youtube\.com|youtu\.be)(?:[/:?]|$)',re.I)
SOCIAL_CLASSES = {'et-social-icons','et_pb_member_social_links','et_pb_social_media_follow','dd_outer','dd_button_v'}

class SocialBlocks(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=False)
        self.source = source
        self.offsets = [0]
        for line in source.splitlines(keepends=True):self.offsets.append(self.offsets[-1]+len(line))
        self.active = None
        self.ranges = []
        self.feed(source)
    def position(self):
        line,col=self.getpos();return self.offsets[line-1]+col
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if self.active:
            if tag==self.active[0]:self.active[2]+=1
            return
        classes=set(a.get('class','').split())
        if tag in {'ul','div','li'} and classes.intersection(SOCIAL_CLASSES):
            self.active=[tag,self.position(),1]
    def handle_endtag(self,tag):
        if self.active and tag==self.active[0]:
            self.active[2]-=1
            if self.active[2]==0:
                self.ranges.append((self.active[1],self.source.index('>',self.position())+1));self.active=None

def clean(source):
    blocks=SocialBlocks(source)
    for start,end in reversed(blocks.ranges):source=source[:start]+source[end:]
    def anchor(m):
        opening,inner=m.group(1),m.group(2)
        href=re.search(r'\bhref\s*=\s*[\"\x27]([^\"\x27]*)',opening,re.I)
        if not href or not SOCIAL.search(href[1]):return m[0]
        if 'class="icon"' in opening or 'class="et_pb_font_icon"' in inner:return ''
        return inner
    source=re.sub(r'(<a\b[^>]*>)(.*?)</a\s*>',anchor,source,flags=re.I|re.S)
    def script(m):
        src=re.search(r'\bsrc\s*=\s*[\"\x27]([^\"\x27]*)',m[0],re.I)
        if src and (SOCIAL.search(src[1]) or 'apis.google.com/js/plusone' in src[1]):return ''
        return m[0]
    source=re.sub(r'<script\b[^>]*>.*?</script\s*>',script,source,flags=re.I|re.S)
    source=re.sub(r'(Penyes)(?:,\s*|\s+|%2c%20|%2c\+|%20|\+)1b(?=\b|%)',r'\1',source,flags=re.I)
    return source

def main():
    changed=[]
    for name in subprocess.check_output(['git','ls-files','*.html']).decode().splitlines():
        if name.startswith('cdn-cgi/'):continue
        p=Path(name);old=p.read_text();new=clean(old)
        if new!=old:p.write_text(new);changed.append(name)
    print(f'Updated {len(changed)} pages.')

if __name__=='__main__':main()
