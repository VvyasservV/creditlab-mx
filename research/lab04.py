"""ENIGH. Run python -m research.lab04 from root. Aggregates only."""
from itertools import product
from pathlib import Path
import hashlib
import json
import math
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.metrics import roc_auc_score, average_precision_score
from threadpoolctl import threadpool_limits
from data_pipeline.hogares import SHA

ROOT=Path(__file__).resolve().parents[1]
LEVELS=(5,4,4,5)
NAMES=['Integrantes del hogar','Personas ocupadas','Tamaño de la localidad','Tipo de hogar']

def features(d):
    return np.column_stack([d.tot_integ.clip(upper=5)-1,d.ocupados.clip(upper=3),
                            d.tam_loc-1,d.clase_hog-1])

def load(file,sha):
    path=ROOT/'data/raw/enigh'/file
    if hashlib.sha256(path.read_bytes()).hexdigest()!=sha:
        raise ValueError('Fuente inesperada')
    d=pd.read_csv(path)
    x=features(d)
    if not ((x>=0).all() and (x<LEVELS).all() and (d.factor>0).all()
            and d[['ing_cor','gasto_mon']].notna().all().all()):
        raise ValueError('Verificar campos')
    return d,x,(d.gasto_mon>d.ing_cor).to_numpy(int),d.factor.to_numpy(float)

def encode(x):
    return np.column_stack([np.eye(n)[x[:,j],1:] for j,n in enumerate(LEVELS)])

def explain(grid,table,x,w,z,v):
    # Integrate absent variables jointly over all weighted training patterns.
    mass=np.bincount(np.ravel_multi_index(x.T,LEVELS),weights=w,minlength=len(grid))/w.sum()
    test=np.bincount(np.ravel_multi_index(z.T,LEVELS),weights=v,minlength=len(grid))/v.sum()
    step=np.array([math.prod(LEVELS[j+1:]) for j in range(len(LEVELS))])
    k=len(step)
    values=[]
    for mask in range(2**k):
        selected=step*((mask>>np.arange(k))&1)
        ids=(grid@selected)[:,None]+grid@(step-selected)
        values.append(np.einsum('ijk,j->ik',table[ids],mass))
    effects=np.zeros((k,*table.shape))
    for j in range(k):
        for mask in range(2**k):
            if not mask&(1<<j):
                effects[j]+=(values[mask|(1<<j)]-values[mask])/(k*math.comb(k-1,mask.bit_count()))
    np.testing.assert_allclose(values[0]+effects.sum(0),table,atol=1e-10)
    return np.einsum('ijk,j->ki',np.abs(effects),test)

def design(d):
    u=d.groupby(['est_dis','upm']).ngroup().to_numpy()
    h=np.empty(u.max()+1,int)
    h[u]=d.groupby('est_dis').ngroup()
    m=np.bincount(h)
    assert m.min()>1
    def interval(value,linear):
        totals=np.bincount(u,linear)
        centered=totals-(np.bincount(h,totals)/m)[h]
        half=1.96*np.sqrt(np.sum(centered**2*m[h]/(m[h]-1)))
        return [value-half,value+half]
    return interval

def evaluate(d,y,w,p,baseline):
    ci=design(d)
    loss=(y-p)**2
    delta=loss-(y-baseline)**2
    diff=np.average(delta,weights=w)
    def metrics(mask,parts=None):
        weights=w[mask]/w[mask].sum()
        obs=np.dot(weights,y[mask])
        pred=np.dot(weights,p[mask])
        gap=pred-obs
        linear=np.zeros(len(y))
        linear[mask]=weights*(p[mask]-y[mask]-gap)
        if parts is not None:
            parts.append(linear)
        return dict(n=int(mask.sum()),observed=obs,predicted=pred,gap=gap,
                    interval=ci(gap,linear),brier=weights@loss[mask])
    age=d.edad_jefe.to_numpy()
    sex=d.sexo_jefe.to_numpy()
    partitions={'Sexo de la jefatura':{'Mujer':sex==2,'Hombre':sex==1},
                'Edad de la jefatura':{'Menos de 35 años':age<35,'35 a 59 años':(age>=35)&(age<60),'60 años o más':age>=60},
                'Localidad':{'Menos de 2,500 habitantes':d.tam_loc.to_numpy()==4,'2,500 habitantes o más':d.tam_loc.to_numpy()!=4}}
    audit={}
    contrasts={}
    for label,groups in partitions.items():
        assert (sum(groups.values())==1).all()
        parts=[]
        rows=[dict(label=name,**metrics(mask,parts)) for name,mask in groups.items()]
        audit[label]=rows
        difference=rows[-1]['gap']-rows[0]['gap']
        contrasts[label]=dict(delta=difference,interval=ci(difference,parts[-1]-parts[0]))
    return dict(**metrics(np.ones(len(y),bool)),auc=roc_auc_score(y,p,sample_weight=w),
                ap=average_precision_score(y,p,sample_weight=w),audit=audit,contrasts=contrasts,
                delta=diff,contrast=ci(diff,w*(delta-diff)/w.sum()))

def run():
    _,x,y,w=load('22.zip','d59914233c4fbac39034c90836c5e490c22f13a075218dc288e052d147fb5965')
    d,z,t,v=load('h.zip',SHA)
    grid=np.array(list(product(*(range(n) for n in LEVELS))))
    base=np.average(y,weights=w)
    models={'Regresión logística':LogisticRegression(max_iter=1000,tol=1e-9),
            'Random Forest':RandomForestClassifier(n_estimators=150,max_depth=6,min_samples_leaf=80,random_state=42),
            'Gradient Boosting':GradientBoostingClassifier(n_estimators=100,max_depth=2,min_samples_leaf=80,learning_rate=.05,random_state=42)}
    table=np.column_stack([model.fit(encode(x),y,sample_weight=w/w.mean()).predict_proba(encode(grid))[:,1] for model in models.values()])
    importance=explain(grid,table,x,w,z,v)
    predictions=table[np.ravel_multi_index(z.T,LEVELS)]
    out=dict(train=len(y),test=len(t),baseline=base,reference=np.average((t-base)**2,weights=v),models=[])
    for i,name in enumerate(models):
        result=evaluate(d,t,v,predictions[:,i],base)
        out['models'].append(dict(name=name,importance=dict(zip(NAMES,importance[i])),**result))
        print(name,result['observed'],result['predicted'],result['auc'],result['brier'],result['contrast'],importance[i])
    (ROOT/'apps/web/lab04.json').write_text(json.dumps(out,ensure_ascii=False,allow_nan=False,indent=1)+'\n')

if __name__=='__main__':
    with threadpool_limits(limits=1):
        run()
