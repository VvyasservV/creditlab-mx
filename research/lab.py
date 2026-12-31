"""Run from project root with python -m research.lab. No individual exports."""
import csv
import hashlib
import io
import json
import zipfile
from collections import defaultdict
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, roc_auc_score
from sklearn.model_selection import GroupKFold
from sklearn.tree import DecisionTreeClassifier

from data_pipeline.enif import FIELDS
from data_pipeline.mexico import ROOT, Z

HERE = Path(__file__).parent
MODELS = ('Constante', 'Logística', 'Árbol')
REGIONS = ('Noroeste','Noreste','Occidente y Bajío','Ciudad de México','Centro Sur y Oriente','Sur')


@dataclass
class Survey:
    x: np.ndarray
    y: np.ndarray
    w: np.ndarray
    groups: np.ndarray
    regions: np.ndarray
    design: dict
    missing: int


def features(row):
    binary = [{'1': 1, '2': 0}[row[k].strip()] for k in ('P5_4_4','P6_2_1','P5_1_6')]
    duration = row['P4_10'].strip()
    if duration not in set('1234589'):
        raise ValueError('P4_10')
    return binary + [duration == '3', duration in ('4','5'), duration in ('8','9')]


def load(year):
    late, factor = FIELDS[year]
    with (ROOT/'data/manifest_enif.csv').open() as f:
        source = next(r for r in csv.DictReader(f) if int(r['edition']) == year)
    path = ROOT/'data/raw/enif'/str(year)/source['file']
    if hashlib.sha256(path.read_bytes()).hexdigest() != source['sha256']:
        raise ValueError('El archivo no coincide con el manifiesto')
    design = defaultdict(set)
    cases = []
    missing = 0
    with zipfile.ZipFile(path) as z, io.TextIOWrapper(z.open('TMODULO.csv'),encoding='utf-8-sig') as f:
        for row in csv.DictReader(f):
            h = row['EST_DIS']
            group = h + ':' + row['UPM_DIS']
            design[h].add(group)
            if row['P6_2_2'].strip() != '1':
                continue
            value = row[late].strip()
            if value in ('8','9',''):
                missing += 1
                continue
            cases.append((features(row), {'1':1,'2':0}[value], int(row[factor]), group, int(row['REGION'])))
    return Survey(*(np.asarray(a) for a in zip(*cases)), design, missing)


def fit(s, ids, x):
    w = s.w[ids] / s.w[ids].mean()
    result = [np.full(len(x), np.average(s.y[ids], weights=w))]
    for model in (LogisticRegression(C=1, solver='lbfgs', max_iter=1000, tol=1e-9),
                  DecisionTreeClassifier(max_depth=2, min_samples_leaf=80, random_state=42)):
        model.fit(s.x[ids],s.y[ids],sample_weight=w)
        result.append(model.predict_proba(x)[:,1])
    return np.array(result)


def cross_validate(s):
    predictions = np.full((3,len(s.y)),np.nan)
    for train,test in GroupKFold(5).split(s.x,groups=s.groups):
        assert not set(s.groups[train]).intersection(s.groups[test])
        predictions[:,test] = fit(s,train,s.x[test])
    assert np.isfinite(predictions).all()
    return predictions


def paired(s, loss):
    avg = np.average(loss, weights=s.w)
    scores = defaultdict(float)
    for group, value in zip(s.groups,s.w*(loss-avg)/s.w.sum()):
        scores[group] += value
    variance = 0.
    for units in s.design.values():
        if len(units)<2:
            raise ValueError('Estrato con una sola UPM')
        variance += len(units)*np.var([scores[u] for u in sorted(units)],ddof=1)
    margin = Z*np.sqrt(variance)
    return dict(delta=avg,lo=avg-margin,hi=avg+margin)


def summary(s,p,mask):
    return dict(n=int(mask.sum()), observed=np.average(s.y[mask],weights=s.w[mask]),
                predicted=np.average(p[mask],weights=s.w[mask]),
                brier=np.average((s.y[mask]-p[mask])**2,weights=s.w[mask]))


def evaluate(s,preds,external):
    result = dict(n=len(s.y), excluded=s.missing, hits=int(s.y.sum()), models={})
    for name,p in zip(MODELS,preds,strict=True):
        row = summary(s,p,np.ones(len(p),bool))
        if external or name != MODELS[0]:
            row['ap'] = average_precision_score(s.y,p,sample_weight=s.w)
            row['roc'] = roc_auc_score(s.y,p,sample_weight=s.w)
        if external and name != MODELS[0]:
            row['contrast'] = paired(s,(p-s.y)**2-(preds[0]-s.y)**2)
        bins = np.minimum((p*10).astype(int),9)
        row['calibration'] = [dict(start=10*i,**summary(s,p,bins==i))
                              for i in range(10) if (bins==i).sum()>=30]
        row['suppressed'] = len(p)-sum(b['n'] for b in row['calibration'])
        result['models'][name] = row
    result['regions'] = {}
    for i,label in enumerate(REGIONS,1):
        mask = s.regions==i
        if mask.sum()>=100 and min(np.bincount(s.y[mask],minlength=2))>=20:
            result['regions'][label] = summary(s,preds[1],mask)
    return result


def run():
    train = load(2021)
    results = {'2021':evaluate(train,cross_validate(train),False)}
    test = load(2024)
    results['2024'] = evaluate(test,fit(train,np.arange(len(train.y)),test.x),True)
    (HERE/'resultados.json').write_text(json.dumps(results,indent=2,ensure_ascii=False,allow_nan=False)+'\n')
    return results


if __name__ == '__main__':
    for year,r in run().items():
        for name,m in r['models'].items():
            print(year,name,m['observed'],m['brier'],m.get('contrast',''))
