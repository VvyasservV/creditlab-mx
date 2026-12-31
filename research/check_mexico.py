"""Independent check via pandas cluster covariance, from project root."""
import json,zipfile, pandas as pd
from math import isclose,sqrt
out=json.load(open('apps/web/mexico.json'))
assert len(out)==len(set((e['year'],e['key'],e['area']) for e in out))==140
for year in (2021,2024):
    with zipfile.ZipFile(f'data/raw/enif/{year}/enif_{year}_bd_csv.zip') as z:
        df=pd.read_csv(z.open('TMODULO.csv'),low_memory=False)
    w=df['FAC_ELE' if year==2021 else 'FAC_PER']
    def any_yes(prefix):
        return df.filter(regex='^'+prefix+'_[1-9]$').eq(1).any(axis=1)
    reserve=df.P4_10.where(df.P4_10<=5)
    choices=dict(accounts=any_yes('P5_4'),savingAccount=df.P5_4_4.eq(1),credit=any_yes('P6_2'),bankCard=df.P6_2_2.eq(1),
                 informal=any_yes('P5_1'),home=df.P5_1_6.eq(1),month=(reserve>=3).where(reserve.notna()),quarter=(reserve>=4).where(reserve.notna()))
    for k,i in [('lateBank',2),('lateStore',1)]:
        choices[k]=df[f"P6_{4 if year==2021 else 3}_{i}"].map({1:1,2:0}).where(df[f'P6_2_{i}']==1)
    ages=df['EDAD' if year==2021 else 'EDAD_V'].between(18,70)
    controls=(49.1,16.9,32.7) if year==2021 else (63.0,24.0,37.3)
    for key,target in zip(('accounts','savingAccount','credit'),controls):
        observed=100*w[ages & choices[key]].sum()/w[ages].sum()
        assert round(observed,1)==target,(year,key,observed)
    national={}
    for row in out:
        if row['year']!=year:continue
        val=choices[row['key']].astype(float)
        if row['area']:val=val.where(df.REGION==row['area'])
        sample=df.REGION.eq(row['area']) if row['area'] else df.REGION.notna()
        eligible=sample.copy()
        if row['key'] in ('lateBank','lateStore'):
            eligible &= (df.P6_2_2 if row['key']=='lateBank' else df.P6_2_1).eq(1)
        assert row['sample']==sample.sum()
        assert row['skipped']==(sample & ~eligible).sum()
        assert row['excluded']==(eligible & val.isna()).sum()
        xy=pd.DataFrame(dict(x=w*val.notna(),y=w*val.fillna(0)))
        assert val.count()==row['n'] and val.sum()==row['hits']
        assert xy.x.sum()==row['weight'] and xy.y.sum()==row['yesWeight']
        p=xy.y.sum()/xy.x.sum()
        clusters=xy.groupby([df.EST_DIS,df.UPM_DIS]).sum()
        h=clusters.groupby(level=0)
        c=h.cov().mul(h.size(),axis=0,level=0).groupby(level=1).sum()
        se=sqrt(c.loc['y','y'] + p*p*c.loc['x','x'] - 2*p*c.loc['x','y'])/xy.x.sum()
        influence=100*(clusters.y-p*clusters.x)/xy.x.sum()
        if not row['area']:
            national[row['key']]=influence
        else:
            residual=influence-national[row['key']]
            strata=residual.groupby(level=0)
            paired=sqrt((strata.var()*strata.size()).sum())
            assert isclose(paired,row['vsCountry']['se'],abs_tol=1e-8)
        for a,b in [(p,'p'),(se,'se'),(p-1.95996398454*se,'lo'),(p+1.95996398454*se,'hi')]:
            assert isclose(100*a,row[b],abs_tol=1e-8),(row,b,a)
    print(year,'70 verified')
