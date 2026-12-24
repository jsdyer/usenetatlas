"""Extract only aggregate tallies from selected public ISC results. Never save voter lists."""
from email.utils import parsedate_to_datetime
import json
from pathlib import Path
import re
import sys
from datetime import date

BASE = 'https://ftp.isc.org/pub/usenet/news.announce.newgroups/'
GROUP = r'(?:rec|sci|comp|misc)\.[a-z0-9.+_-]+'
TABLE = re.compile(r'^\s*(\d+)\s+(\d+)\s*:\s*(?:Yes|No)\s+(?:Yes|No)\s*:\s*(Yes|No)\s*:\s*('+ GROUP +r')(?=\s|$)',re.I|re.M)
SINGLE = re.compile('('+GROUP+r')\s+(passes|fails)\s+(\d+)\s*:\s*(\d+)\b',re.I)
def extract(key, text):
    if not re.fullmatch(GROUP, key, re.I):
        return []
    out = []
    for post in re.split(r'^Subject:\s*RESULTS?\s*:\s*', text, flags=re.I|re.M)[1:]:
        title = post.splitlines()[0]
        message = re.split(r'\nFrom \S+ |\nSubject: ', post, maxsplit=1)[0]
        sent = re.search(r'^Date: (.*)$',message[:1900],re.M)
        if not sent:
            continue
        day = parsedate_to_datetime(sent[1]).date().isoformat()
        hits = TABLE.findall(message[:4800])
        if not hits and (m:=SINGLE.fullmatch(title.strip())):
            hits = [(m[3],m[4],'Yes' if m[2].lower()=='passes' else 'No',m[1])]
        for yes,no,passed,name in hits:
            y,n = int(yes),int(no)
            won = passed.lower()=='yes'
            if won != (y>=2*n and y-n>=100) or not y+n:
                raise ValueError((key,day,name,y,n,won))
            out.append((day,name,y,n,won,key))
    return out

if __name__=='__main__':
    cache = Path(sys.argv[1])
    entries = set()
    for file in sorted(cache.iterdir()):
        if file.is_file():
            entries.update(extract(file.name, file.read_text(encoding='latin1')))
    if not entries:
        raise SystemExit('No reported totals found')
    # Several identical notices were sent twice in the same week.
    chosen, seen = [], {}
    for row in sorted(entries):
        day = date.fromisoformat(row[0])
        if row[1:] in seen and (day-seen[row[1:]]).days<=7:
            continue
        chosen.append(row)
        seen[row[1:]] = day
    entries = chosen
    path=Path(__file__).resolve().parents[1]/'web/data/ballots.json'
    obj = dict(base=BASE,rows=sorted(entries))
    path.write_text(json.dumps(obj,separators=(',',':'))+'\n')
    print(len(entries),'tallies from',len({r[5] for r in entries}),'source files')
