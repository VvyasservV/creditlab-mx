"""ENIGH 2022 grouped tuning, 2024 transfer. Only aggregates leave this script."""
import json
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from sklearn.model_selection import GroupKFold
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, average_precision_score
from threadpoolctl import threadpool_limits
from research.lab04 import ROOT, SHA, load, encode, features, design

OLD='d59914233c4fbac39034c90836c5e490c22f13a075218dc288e052d147fb5965'
GRID=[
 [(c,) for c in (.001,.01,.1,1)],
 [(depth,leaf) for depth in (6,12) for leaf in (40,150)],
 [(depth,rate) for depth in (2,3) for rate in (.05,.12)]]

def matrix(d):
    if not (d.tot_integ.gt(0).all() and d.educa_jefe.isin(range(1,12)).all()):
        raise ValueError('Schema')
    return np.column_stack([encode(features(d)),d.ocupados/d.tot_integ,
        d.menores/d.tot_integ,d.p65mas/d.tot_integ,
        np.eye(11)[d.educa_jefe.to_numpy()-1,1:]])

def estimator(i,args):
    if i==0:
        return LogisticRegression(C=args[0],tol=1e-8,max_iter=1000)
    if i==1:
        return RandomForestClassifier(n_estimators=80,max_depth=args[0],min_samples_leaf=args[1],random_state=42)
    return GradientBoostingClassifier(n_estimators=70,max_depth=args[0],learning_rate=args[1],min_samples_leaf=80,random_state=42)

def splits(groups):
    folds=list(GroupKFold(5).split(groups,groups=groups))
    for a,b in folds:
        assert not np.intersect1d(groups[a],groups[b]).size
    np.testing.assert_array_equal(np.sort(np.concatenate([b for _,b in folds])),np.arange(len(groups)))
    return folds

def logit(p):
    p=np.clip(p,1e-6,1-1e-6)
    return np.log(p/(1-p))[:,None]

def fit(i,x,y,w,folds):
    def candidate(args):
        pred=np.zeros(len(y))
        errors=[]
        for a,b in folds:
            model=estimator(i,args).fit(x[a],y[a],sample_weight=w[a]/w[a].mean())
            pred[b]=model.predict_proba(x[b])[:,1]
            errors.append(np.average((pred[b]-y[b])**2,weights=w[b]))
        return dict(args=list(args),score=np.average((pred-y)**2,weights=w),errors=errors),pred
    with ThreadPoolExecutor(max_workers=3) as pool:
        results=list(pool.map(candidate,GRID[i]))
    best=min(range(len(results)),key=lambda j:results[j][0]['score'])
    choice,oof=results[best]
    cal=LogisticRegression(C=1e5,tol=1e-9).fit(logit(oof),y,sample_weight=w/w.mean())
    model=estimator(i,choice['args']).fit(x,y,sample_weight=w/w.mean())
    print(i,best,choice,flush=True)
    return model,cal,dict(best=best,grid=[r for r,_ in results],intercept=cal.intercept_[0],slope=cal.coef_[0,0])

def evaluate(d,y,w,p,ref):
    ci=design(d)
    def avg(v):
        return np.average(v,weights=w)
    def interval(v):
        return ci(avg(v),w*(v-avg(v))/w.sum())
    loss=(y-p)**2
    delta=loss-(y-ref)**2
    age=d.edad_jefe.to_numpy()
    partitions={
      'Edad de la jefatura':(age,[35,60],['Menos de 35 años','35 a 59 años','60 años o más']),
      'Sexo de la jefatura':(d.sexo_jefe,[2],['Hombre','Mujer']),
      'Personas ocupadas':(d.ocupados,[1,2,3],['Ninguna','Una','Dos','Tres o más']),
      'Tamaño del hogar':(d.tot_integ,[2,4,6],['Una persona','2 o 3 personas','4 o 5 personas','6 o más personas']),
      'Localidad':(d.tam_loc,[4],['2,500 habitantes o más','Menos de 2,500 habitantes']),
      'Estimación del modelo':(p,[.1,.15,.2,.3],['Menos de 10 %','10 a menos de 15 %','15 a menos de 20 %','20 a menos de 30 %','30 % o más'])}
    groups={}
    for name,(col,cuts,labels) in partitions.items():
        bins=np.digitize(col,cuts)
        groups[name]=[]
        for j,label in enumerate(labels):
            mask=bins==j
            if mask.sum()<100:
                continue
            weights=w*mask
            weights/=weights.sum()
            gap=weights@(p-y)
            groups[name].append(dict(label=label,n=int(mask.sum()),observed=weights@y,predicted=weights@p,
                gap=gap,brier=weights@loss,interval=ci(gap,weights*(p-y-gap))))
    return dict(predicted=avg(p),brier=avg(loss),auc=roc_auc_score(y,p,sample_weight=w),
                ap=average_precision_score(y,p,sample_weight=w),delta=avg(delta),interval=interval(delta),groups=groups)

def run():
    d,base,y,w=load('22.zip',OLD)
    x=matrix(d)
    groups=d.groupby(['est_dis','upm']).ngroup().to_numpy()
    folds=splits(groups)
    fitted=[fit(i,x,y,w,folds) for i in range(3)]
    original=[LogisticRegression(max_iter=1000,tol=1e-9),
        RandomForestClassifier(n_estimators=150,max_depth=6,min_samples_leaf=80,random_state=42),
        GradientBoostingClassifier(n_estimators=100,max_depth=2,min_samples_leaf=80,learning_rate=.05,random_state=42)]
    for model in original:
        model.fit(encode(base),y,sample_weight=w/w.mean())
    test,z,t,v=load('h.zip',SHA)
    expanded=matrix(test)
    out=dict(folds=[len(b) for _,b in folds],units=len(np.unique(groups)),observed=np.average(t,weights=v),models=[])
    for i,(model,cal,meta) in enumerate(fitted):
        ref=original[i].predict_proba(encode(z))[:,1]
        raw=model.predict_proba(expanded)[:,1]
        adjusted=cal.predict_proba(logit(raw))[:,1]
        meta['results']=[evaluate(test,t,v,p,ref) for p in (ref,raw,adjusted)]
        meta['calibration']=evaluate(test,t,v,adjusted,raw)['interval']
        print([(r['brier'],r['auc'],r['predicted']) for r in meta['results']])
        out['models'].append(meta)
    (ROOT/'apps/web/lab05.json').write_text(json.dumps(out,ensure_ascii=False,allow_nan=False,separators=(',',':'))+'\n')

if __name__=='__main__':
    with threadpool_limits(limits=1):
        run()
