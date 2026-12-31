"""Experiment 02. Run python -m research.lab02 from the project root."""
import csv
import io
import json
import math
import zipfile
from itertools import product

import numpy as np
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, roc_auc_score
from sklearn.model_selection import GroupKFold

from research.lab import ROOT, FIELDS, Z, features, load, paired, summary

LABELS = ['Cuenta de ahorro', 'Tarjeta de tienda', 'Ahorro en casa',
          'Duración de los ahorros', 'Cuenta de nómina', 'Tanda', 'Otros tipos de crédito']
NAMES = ['Referencia', 'Logística original', 'Logística ampliada', 'Random Forest', 'Gradient Boosting']
LEVELS = (2, 2, 2, 4, 2, 2, 3)


def profile(row):
    base = features(row)
    def yes(k):
        return {'1': 1, '2': 0}[row[k].strip()]
    duration = sum(i*v for i,v in enumerate(base[3:],1))
    diversity = sum(yes(f'P6_2_{i}') for i in range(3,7))
    return base[:3] + [duration, yes('P5_4_1'), yes('P5_1_5'), min(2, diversity)]


def encode(x):
    return np.column_stack([x[:,:3], np.eye(4)[x[:,3],1:], x[:,4:]])


def sample(year):
    s = load(year)  # Verifies source hash and retains all PSUs for variance.
    profiles, ages, sex = [], [], []
    path = ROOT/f'data/raw/enif/{year}/enif_{year}_bd_csv.zip'
    with zipfile.ZipFile(path) as z, io.TextIOWrapper(z.open('TMODULO.csv'),encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            answer = r[FIELDS[year][0]].strip()
            if r['P6_2_2'].strip() != '1' or answer not in ('1','2'):
                continue
            i = len(profiles)
            assert s.groups[i] == r['EST_DIS']+':'+r['UPM_DIS'] and s.y[i] == (answer=='1')
            profiles.append(profile(r))
            if year == 2024:
                ages.append(int(r['EDAD_V']))
                sex.append(int(r['SEXO']))
    x = np.asarray(profiles)
    np.testing.assert_array_equal(encode(x)[:,:6], s.x)
    return s,x,np.asarray(ages),np.asarray(sex)


def fit(s,x,ids):
    w = s.w[ids]/s.w[ids].mean()
    train = encode(x[ids])
    models = [LogisticRegression(tol=1e-9,max_iter=1000) for _ in range(2)]
    models += [RandomForestClassifier(n_estimators=250,max_depth=5,min_samples_leaf=35,random_state=42),
               GradientBoostingClassifier(n_estimators=80,learning_rate=.04,max_depth=2,
                                          min_samples_leaf=35,random_state=42)]
    for j,m in enumerate(models):
        m.fit(train if j else train[:,:6],s.y[ids],sample_weight=w)

    def predict(profiles):
        a = encode(profiles)
        p = [np.full(len(a),np.average(s.y[ids],weights=w))]
        for j,m in enumerate(models):
            p.append(m.predict_proba(a if j else a[:,:6])[:,1])
        return np.column_stack(p)
    return predict


def explain(train,w,x,test_w,predict):
    # Integer codes allow all hybrid profiles to share one prediction table.
    grid = np.asarray(list(product(*(range(n) for n in LEVELS))))
    lookup = predict(grid)
    step = np.array([math.prod(LEVELS[j+1:]) for j in range(len(LEVELS))])
    bg,idx = np.unique(train,axis=0,return_inverse=True)
    mass = np.bincount(idx,weights=w)/w.sum()
    cases,idx = np.unique(x,axis=0,return_inverse=True)
    weights = np.bincount(idx,weights=test_w)/test_w.sum()
    d = len(step)
    v = np.empty((2**d,len(cases),lookup.shape[1]))
    for mask in range(2**d):
        selected = step*((mask >> np.arange(d)) & 1)
        codes = (cases@selected)[:,None] + bg@(step-selected)
        v[mask] = np.einsum('ijk,j->ik',lookup[codes],mass)
    phi = np.zeros((d,*v[0].shape))
    for j in range(d):
        for mask in range(2**d):
            if not (mask & (1<<j)):
                phi[j] += (v[mask | (1<<j)]-v[mask])/(d*math.comb(d-1,mask.bit_count()))
    np.testing.assert_allclose(v[0]+phi.sum(axis=0),predict(cases),atol=1e-10)
    return np.einsum('ijk,j->ki',abs(phi),weights)


def permutation(s,x,predict,p):
    rng = np.random.default_rng(42)
    changes = []
    for j in range(x.shape[1]):
        batch = np.tile(x,(30,1))
        batch[:,j] = rng.choice(x[:,j],size=len(batch),p=s.w/s.w.sum())
        shuffled = predict(batch).reshape(30,*p.shape)
        losses = (shuffled-s.y[:,None])**2-(p-s.y[:,None])**2
        changes.append(np.average(losses.mean(axis=0),weights=s.w,axis=0))
    return np.array(changes).T


def domain(s,error,mask):
    value = np.average(error[mask],weights=s.w[mask])
    influence = mask*(error-value)*s.w.sum()/s.w[mask].sum()
    return value,influence


def audit(s,p,groups):
    output = {}
    for title,masks in groups.items():
        rows,contrasts = [],[]
        first = None
        for label,mask in masks.items():
            if mask.sum()<100 or min(np.bincount(s.y[mask],minlength=2))<20:
                continue
            mean,z = domain(s,p-s.y,mask)
            ci = paired(s,z)
            rows.append(dict(label=label,**summary(s,p,mask),gap=mean,
                             lo=mean+ci['lo'],hi=mean+ci['hi']))
            if first is None:
                first = (label,mean,z)
            else:
                delta = mean-first[1]
                ci = paired(s,z-first[2])
                contrasts.append(dict(label=label+' − '+first[0],gap=delta,
                                      lo=delta+ci['lo'],hi=delta+ci['hi']))
        output[title] = dict(rows=rows,contrasts=contrasts,omitted=len(masks)-len(rows))
    return output


def score(s,p,rank=True):
    r = summary(s,p,np.ones(len(p),bool))
    if rank:
        r.update(roc=roc_auc_score(s.y,p,sample_weight=s.w),
                 ap=average_precision_score(s.y,p,sample_weight=s.w))
    return r


def run():
    train,x,_,_ = sample(2021)
    cv = np.full((len(x),len(NAMES)),np.nan)
    for ids,val in GroupKFold(5).split(x,groups=train.groups):
        assert not set(train.groups[ids]).intersection(train.groups[val])
        cv[val] = fit(train,x,ids)(x[val])
    predict = fit(train,x,np.arange(len(x)))
    s,test,age,sex = sample(2024)
    assert set(sex)=={1,2} and age.min()>=18 and age.max()<=98
    groups = {'Sexo':{'Hombres':sex==1,'Mujeres':sex==2},
              'Edad':{'18–34 años':age<35,'35–54 años':(age>=35)&(age<55),'55 años o más':age>=55}}
    pred = predict(test)
    shap = explain(x,train.w,test,s.w,predict)
    perm = permutation(s,test,predict,pred)
    results = []
    for j,name in enumerate(NAMES):
        p = pred[:,j]
        bins = np.minimum((p*10).astype(int),9)
        calibration = [dict(start=i*10,**summary(s,p,bins==i))
                       for i in range(10) if (bins==i).sum()>=30]
        comparisons = [dict(name=NAMES[k],**paired(s,(p-s.y)**2-(pred[:,k]-s.y)**2))
                       for k in (0,1) if k!=j]
        results.append(dict(name=name,cv=score(train,cv[:,j],j!=0),test=score(s,p),
                            calibration=calibration,omitted=len(p)-sum(b['n'] for b in calibration),
                            comparisons=comparisons,audit=audit(s,p,groups),
                            factors=[dict(name=k,shap=a,perm=b) for k,a,b in
                                     zip(LABELS,shap[j],perm[j],strict=True)][:0 if j==0 else 4 if j==1 else 7]))
    out = ROOT/'apps/web/lab02.json'
    out.write_text(json.dumps(results,indent=2,ensure_ascii=False,allow_nan=False)+'\n')
    return results


if __name__=='__main__':
    for m in run():
        print(m['name'],m['test'],m['comparisons'][0])
