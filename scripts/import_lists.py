"""Rebuild the Big Eight edition from a local cache or ISC. No message bodies are saved."""
import argparse,datetime,json,re,subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def parse(raw):
    text=raw.decode("latin1")
    bodies=re.findall(r"^=+ +cut to this line +=+\r?\n(.*?)^=+ +cut from this line +=+",text,re.M|re.S)
    if not bodies or len(set(bodies))!=1:
        raise ValueError("Directory missing or copies disagree")
    lines=bodies[0].splitlines()
    names=[line.split()[0] for line in lines if line.strip() and not line.startswith((" ","\t"))]
    if len(set(names))!=len(names) or any(not re.fullmatch("[A-Za-z0-9+._-]+",x) for x in names):
        raise ValueError("Unexpected or duplicated group name")
    if {name.split('.')[0] for name in names}!=set("comp humanities misc news rec sci soc talk".split()):
        raise ValueError("Expected all eight hierarchies")
    return set(names)
def compact(captures):
    names=sorted(set.union(*captures))
    rows=[]
    for name in names:
        edges=[]
        state=False
        for i,groups in enumerate(captures):
            if state!=(name in groups):
                state=not state
                edges.append(i)
        rows.append([name,edges])
    return rows
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('cache',type=Path)
    args=parser.parse_args();cache=args.cache;cache.mkdir(exist_ok=True,parents=True)
    cfg=json.loads((ROOT/'config/archive.json').read_text())
    captures=[]
    for day in cfg['dates']:
        if datetime.date.fromisoformat(day).strftime('%Y%m%d')!=day: raise ValueError(day)
        f=cache/day
        data=f.read_bytes() if f.exists() else subprocess.check_output(['curl','--fail','--silent','--show-error','--max-time','50','--retry','2',cfg['source']+day])
        groups=parse(data)
        if len(groups)<cfg['minimum_groups']:raise ValueError(day)
        captures.append(groups)
        if not f.exists():f.write_bytes(data)
    if cfg['dates']!=sorted(set(cfg['dates'])):raise ValueError('Expected unique dates in order')
    rows=compact(captures)
    target=ROOT/'web/data/groups.json'
    old=json.loads(target.read_text()) if target.exists() else {}
    if old.get('dates',[])!=cfg['dates'][:len(old.get('dates',[]))]:raise ValueError('Edition would lose or reorder dates')
    result=dict(source=cfg['source'],dates=cfg['dates'],rows=rows)
    tmp=target.with_suffix('.part')
    tmp.write_text(json.dumps(result,separators=(',',':'))+'\n')
    tmp.replace(target)
    print(len(rows),'names in',len(captures),'snapshots')
if __name__=='__main__':main()
