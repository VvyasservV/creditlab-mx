"""ENIGH 2022–24. No external tracking service or individual exports."""
import os
os.environ.update(MLFLOW_ENABLE_TELEMETRY='false',MLFLOW_DISABLE_AGENT_HINT='1')
import json
from tempfile import TemporaryDirectory
from pathlib import Path
import numpy as np
from sklearn.metrics import roc_auc_score, average_precision_score
from threadpoolctl import threadpool_limits
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier
from catboost import CatBoostClassifier
import mlflow
from research.lab05 import OLD, matrix, splits
from research.lab04 import ROOT,SHA,load,design

NAMES=['XGBoost','LightGBM','CatBoost']
GRID=[(d,r) for d in (3,5) for r in (.04,.1)]

def build(i,depth,rate):
    args=dict(n_estimators=100,learning_rate=rate,max_depth=depth,random_state=42)
    if i==0:
        return XGBClassifier(**args,n_jobs=2,tree_method='hist',objective='binary:logistic')
    if i==1:
        return LGBMClassifier(**args,num_leaves=min(31,2**depth),min_child_samples=80,
                              n_jobs=2,verbosity=-1,deterministic=True,force_col_wise=True)
    return CatBoostClassifier(**args,thread_count=2,verbose=False,allow_writing_files=False)

def distribution(a,w,b,v):
    keys=np.union1d(a,b)
    def shares(z,weight):
        return np.bincount(np.searchsorted(keys,z),weights=weight,minlength=len(keys))/weight.sum()
    left,right=shares(a,w),shares(b,v)
    return dict(tv=float(abs(left-right).sum()/2),bins=[[int(k),float(x),float(y)] for k,x,y in zip(keys,left,right)])

def drift(a,w,b,v):
    def fields(d):
        return [d.tot_integ.clip(upper=5),d.ocupados.clip(upper=3),d.tam_loc,d.clase_hog,d.educa_jefe,
                *[np.digitize(d[k]/d.tot_integ,[0,.25,.5,.75],right=True) for k in ('ocupados','menores','p65mas')]]
    return [distribution(x,w,y,v) for x,y in zip(fields(a),fields(b))]

def train(i,x,y,w,folds):
    grid=[]
    for depth,rate in GRID:
        p=np.zeros(len(y))
        errors=[]
        for a,b in folds:
            model=build(i,depth,rate)
            model.fit(x[a],y[a],sample_weight=w[a]/w[a].mean())
            p[b]=model.predict_proba(x[b])[:,1]
            errors.append(float(np.average((p[b]-y[b])**2,weights=w[b])))
        grid.append(dict(depth=depth,rate=rate,folds=errors,score=float(np.average((p-y)**2,weights=w))))
    best=min(range(len(grid)),key=lambda j:grid[j]['score'])
    model=build(i,*GRID[best])
    model.fit(x,y,sample_weight=w/w.mean())
    print(NAMES[i],best,grid[best],flush=True)
    return model,dict(best=best,grid=grid)

def record(i,model,meta,metrics):
    with mlflow.start_run(run_name=NAMES[i]):
        mlflow.log_params(dict(train=2022,test=2024,seed=42,trees=100,inputs=27,folds=5,
                               train_hash=OLD,test_hash=SHA,**dict(zip(['depth','rate'],GRID[meta['best']]))))
        mlflow.log_metrics(metrics)
        for j,row in enumerate(meta['grid']):
            mlflow.log_metric('cv_brier',row['score'],step=j)
        mlflow.log_dict(meta,'selection.json')
        with TemporaryDirectory() as temp:
            path=Path(temp)/['model.ubj','model.txt','model.cbm'][i]
            (model.booster_ if i==1 else model).save_model(str(path))
            mlflow.log_artifact(str(path))

def run():
    db=ROOT/'.mlflow'
    db.mkdir(exist_ok=True)
    mlflow.set_tracking_uri('sqlite:///'+str(db/'runs.db'))
    experiment='CreditLab-ENIGH-06'
    if not mlflow.get_experiment_by_name(experiment):
        mlflow.create_experiment(experiment,artifact_location=(db/'artifacts').as_uri())
    mlflow.set_experiment(experiment)
    a,_,y,w=load('22.zip',OLD)
    folds=splits(a.groupby(['est_dis','upm']).ngroup().to_numpy())
    x=matrix(a)
    trained=[train(i,x,y,w,folds) for i in range(3)]
    b,_,t,v=load('h.zip',SHA)
    z=matrix(b)
    ci=design(b)
    result=dict(drift=drift(a,w,b,v),train=float(np.average(y,weights=w)),test=float(np.average(t,weights=v)),models=[])
    for i,(model,meta) in enumerate(trained):
        p=model.predict_proba(z)[:,1].astype(float)
        loss=(p-t)**2
        avg=float(np.average(loss,weights=v))
        metrics=dict(brier=avg,auc=float(roc_auc_score(t,p,sample_weight=v)),ap=float(average_precision_score(t,p,sample_weight=v)),predicted=float(np.average(p,weights=v)))
        record(i,model,meta,metrics)
        result['models'].append(dict(name=NAMES[i],**meta,**metrics,interval=ci(avg,v*(loss-avg)/v.sum())))
        print(NAMES[i],metrics)
    (ROOT/'apps/web/lab06.json').write_text(json.dumps(result,allow_nan=False,separators=(',',':'))+'\n')

if __name__=='__main__':
    with threadpool_limits(limits=1):
        run()
