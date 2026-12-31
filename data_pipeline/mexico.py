"""ENIF domain ratios with Taylor linearization and stratified ultimate clusters."""
import csv, io, json, math, hashlib, zipfile
from collections import defaultdict
from pathlib import Path
from statistics import NormalDist
from .enif import FIELDS
ROOT=Path(__file__).resolve().parents[1]
Z=NormalDist().inv_cdf(.975)
KEYS=['accounts','savingAccount','credit','bankCard','lateBank','lateStore','informal','home','month','quarter']

def indicators(row,year):
    def group(prefix,n):
        values=[row[f'{prefix}_{i}'].strip() for i in range(1,n+1)]
        if set(values)-{'1','2'}: raise ValueError(prefix)
        return [v=='1' for v in values]
    accounts,credits,savings=group('P5_4',9),group('P6_2',9),group('P5_1',6)
    def late(number):
        if not credits[number-1]: return None
        value=row[FIELDS[year][0][:-1]+str(number)].strip()
        return {'1':True,'2':False,'8':None,'9':None}[value]
    time=row['P4_10'].strip()
    if time not in set('1234589'): raise ValueError('P4_10')
    def duration(n): return None if time in ('8','9') else int(time)>=n
    return [any(accounts),accounts[3],any(credits),credits[1],late(2),late(1),any(savings),savings[5],duration(3),duration(4)]

def estimate(design,totals,n,hits):
    # totals per PSU = (weighted numerator, weighted denominator)
    a=sum(t[0] for t in totals.values()); b=sum(t[1] for t in totals.values())
    if not b: return None
    p=a/b
    var=0
    for h,units in design.items():
        m=len(units)
        if m<2: raise ValueError('Singleton stratum '+str(h))
        scores=[]
        for unit in units:
            num,den=totals.get((h,unit),(0,0))
            scores.append((num-p*den)/b)
        mean=math.fsum(scores)/m
        var+=m/(m-1)*math.fsum((v-mean)**2 for v in scores)
    se=math.sqrt(var)
    cv=100*se/p if p else None
    quality='Baja' if cv is None or cv>=30 else 'Moderada' if cv>=15 else 'Alta'
    return dict(n=n,hits=hits,weight=b,yesWeight=a,p=100*p,se=100*se,
                lo=100*max(0,p-Z*se),hi=100*min(1,p+Z*se),cv=cv,quality=quality)

def applicable(row, key):
    if key == 'lateBank':
        return row['P6_2_2'].strip() == '1'
    if key == 'lateStore':
        return row['P6_2_1'].strip() == '1'
    return True

def contrast(a,b,se):
    gap=a-b
    return dict(pp=gap,se=se,lo=gap-Z*se,hi=gap+Z*se,clear=abs(gap)>Z*se)

def paired_se(design,regional,national,r,c):
    # Both ratios use the same sampled clusters, including those outside the region.
    def score(store,key,est):
        y,x=store.get(key,(0,0))
        return (100*y-est['p']*x)/est['weight']
    variance=0
    for h,units in design.items():
        d=[score(regional,(h,u),r)-score(national,(h,u),c) for u in units]
        m=len(d)
        avg=math.fsum(d)/m
        variance+=m/(m-1)*math.fsum((v-avg)**2 for v in d)
    return math.sqrt(variance)

def edition(year):
    path=ROOT/f'data/raw/enif/{year}/enif_{year}_bd_csv.zip'
    with (ROOT/'data/manifest_enif.csv').open() as f:
        expected=next(r['sha256'] for r in csv.DictReader(f) if r['edition']==str(year))
    if hashlib.sha256(path.read_bytes()).hexdigest()!=expected: raise ValueError('Check new release')
    design=defaultdict(set)
    stores=defaultdict(lambda:defaultdict(lambda:[0,0]))
    counts=defaultdict(lambda:[0,0])
    excluded=defaultdict(int)
    skipped=defaultdict(int)
    samples=defaultdict(int)
    seen=set()
    with zipfile.ZipFile(path) as z,io.TextIOWrapper(z.open('TMODULO.csv'),encoding='utf-8-sig') as file:
        for row in csv.DictReader(file):
            key=tuple(row[k] for k in ('FOLIO','VIV_SEL','HOGAR','N_REN'))
            h,u=row['EST_DIS'],row['UPM_DIS']
            region=int(row['REGION']);w=int(row[FIELDS[year][1]])
            if key in seen or not h or not u or region not in range(1,7) or w<=0: raise ValueError('Invalid row')
            seen.add(key);design[h].add(u)
            samples[0]+=1; samples[region]+=1
            for k,value in zip(KEYS,indicators(row,year),strict=True):
                if value is None:
                    tally=excluded if applicable(row,k) else skipped
                    for area in (0,region):
                        tally[k,area]+=1
                    continue
                for area in (0,region):
                    unit=stores[k,area][h,u]
                    unit[0]+=w*value;unit[1]+=w
                    counts[k,area][0]+=1;counts[k,area][1]+=value
    result=[]
    for k in KEYS:
        for area in range(7):
            est=estimate(design,stores[k,area],*counts[k,area])
            if not est: raise ValueError('Missing domain')
            missing,skip=excluded[k,area],skipped[k,area]
            if est['n']+missing+skip != samples[area]:
                raise ValueError('Inconsistent sample size')
            if area==0:
                national=est
            else:
                se=paired_se(design,stores[k,area],stores[k,0],est,national)
                est['vsCountry']=contrast(est['p'],national['p'],se)
            result.append(dict(year=year,area=area,key=k,sample=samples[area],
                               excluded=missing,skipped=skip,**est))
    print(year,len(seen),'rows',len(design),'strata',sum(map(len,design.values())),'PSUs')
    return result

if __name__=='__main__':
    data=edition(2021)+edition(2024)
    previous={(r['key'],r['area']):r for r in data if r['year']==2021}
    for r in data:
        if r['year']==2024:
            old=previous[r['key'],r['area']]
            r['vs2021']=contrast(r['p'],old['p'],math.hypot(r['se'],old['se']))
        if not r['area']: print(r['year'],r['key'],*(round(r[k],3) for k in ('p','lo','hi')))
    out=ROOT/'apps/web/mexico.json'
    out.write_text(json.dumps(data,ensure_ascii=False,allow_nan=False,indent=1)+'\n')
