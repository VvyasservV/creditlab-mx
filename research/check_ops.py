"""Verify the local run store and score the saved models without retraining."""
import json
import sqlite3
from pathlib import Path
from urllib.parse import unquote,urlparse
import numpy as np
import xgboost as xgb
import lightgbm as lgb
from catboost import CatBoostClassifier
from sklearn.metrics import roc_auc_score,average_precision_score
from research.lab05 import matrix
from research.lab04 import ROOT,load,SHA

def check():
    d,_,y,w=load('h.zip',SHA)
    x=matrix(d)
    results=json.loads((ROOT/'apps/web/lab06.json').read_text())
    with sqlite3.connect((ROOT/'.mlflow/runs.db').as_uri()+'?mode=ro',uri=True) as db:
        for m in results['models']:
            run,uri=db.execute("""SELECT run_uuid,artifact_uri FROM runs JOIN experiments USING(experiment_id)
            WHERE runs.name=? AND experiments.name='CreditLab-ENIGH-06' AND status='FINISHED'
            ORDER BY end_time DESC LIMIT 1""",(m['name'],)).fetchone()
            path=Path(unquote(urlparse(uri).path))
            assert path.resolve().is_relative_to((ROOT/'.mlflow/artifacts').resolve())
            metrics=dict(db.execute('SELECT key,value FROM latest_metrics WHERE run_uuid=?',(run,)))
            assert json.loads((path/'selection.json').read_text())['grid']==m['grid']
            if m['name']=='XGBoost':
                model=xgb.XGBClassifier(n_jobs=2)
                model.load_model(str(path/'model.ubj'))
                p=model.predict_proba(x)[:,1]
            elif m['name']=='LightGBM':
                p=lgb.Booster(model_file=str(path/'model.txt')).predict(x,num_threads=2)
            else:
                p=CatBoostClassifier().load_model(str(path/'model.cbm')).predict_proba(x)[:,1]
            p=p.astype(float)
            for key,v in dict(predicted=np.average(p,weights=w),brier=np.average((p-y)**2,weights=w),
                              auc=roc_auc_score(y,p,sample_weight=w),ap=average_precision_score(y,p,sample_weight=w)).items():
                np.testing.assert_allclose([m[key],metrics[key]],v,atol=1e-9,rtol=0)
            print(m['name'],'OK')

if __name__=='__main__':
    check()
