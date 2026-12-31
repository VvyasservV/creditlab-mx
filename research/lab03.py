"""Weighted drift and out-of-fold calibration. Run python -m research.lab03."""
import json
from math import hypot

import numpy as np
from scipy.special import logit
from sklearn.isotonic import IsotonicRegression
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import GroupKFold

from research.lab import ROOT, Z, paired
from research.lab02 import LABELS, NAMES, fit, sample

CATEGORIES = [
    ('No', 'Sí'), ('No', 'Sí'), ('No', 'Sí'),
    ('Menos de un mes', 'De uno a menos de tres meses', 'Tres meses o más', 'Sin dato válido'),
    ('No', 'Sí'), ('No', 'Sí'), ('Ninguno', 'Uno', 'Dos o más'),
]


def shift(a, b, x, y):
    # For a fixed survey variable, paired() gives the design CI of its mean.
    left, right = paired(a, x), paired(b, y)
    d = right['delta'] - left['delta']
    margin = hypot(left['hi']-left['delta'], right['hi']-right['delta'])
    return dict(before=left['delta'], after=right['delta'], delta=d, lo=d-margin, hi=d+margin)


def drift(a, b, x, y):
    output = []
    for j, (label, levels) in enumerate(zip(LABELS, CATEGORIES, strict=True)):
        rows = [dict(name=name, **shift(a, b, x[:,j]==i, y[:,j]==i))
                for i, name in enumerate(levels)]
        distance = sum(abs(row['delta']) for row in rows)/2
        output.append(dict(name=label, distance=distance, rows=rows))
    return sorted(output, key=lambda item: -item['distance'])


def oof(s, x):
    result = np.full((len(x), len(NAMES)), np.nan)
    for train, test in GroupKFold(5).split(x, groups=s.groups):
        assert set(s.groups[train]).isdisjoint(s.groups[test])
        assert np.isnan(result[test]).all()
        result[test] = fit(s, x, train)(x[test])
    assert np.isfinite(result).all()
    return result


def logits(p):
    return logit(np.clip(p, 1e-6, 1-1e-6)).reshape(-1,1)


def calibrators(s, p):
    weights = s.w/s.w.mean()
    logistic = LogisticRegression(C=np.inf, tol=1e-10, max_iter=1000)
    logistic.fit(logits(p), s.y, sample_weight=weights)
    iso = IsotonicRegression(out_of_bounds='clip').fit(p, s.y, sample_weight=weights)
    return [('Logístico', lambda v: logistic.predict_proba(logits(v))[:,1]),
            ('Isotónico', iso.predict)]


def metrics(s, p, original, name):
    assert np.all((0 <= p) & (p <= 1))
    errors = p-s.y
    bins = np.minimum((p*10).astype(int),9)
    ece = abs(np.bincount(bins, weights=errors*s.w)).sum()/s.w.sum()
    return dict(name=name, predicted=np.average(p,weights=s.w),
                gap=np.average(errors,weights=s.w), ece=ece,
                brier=np.average(errors**2,weights=s.w),
                contrast=paired(s,errors**2-(original-s.y)**2))


def run():
    train, x, _, _ = sample(2021)
    folds = oof(train, x)
    methods = [calibrators(train, folds[:,j]) if j else [] for j in range(len(NAMES))]
    predict = fit(train, x, np.arange(len(x)))
    a = predict(x)
    test, y, _, _ = sample(2024)
    b = predict(y)
    models = []
    for j, name in enumerate(NAMES):
        p = b[:,j]
        scores = [metrics(test,p,p,'Original')]
        scores.extend(metrics(test, fn(p), p, label) for label,fn in methods[j])
        models.append(dict(name=name, before=np.average(a[:,j],weights=train.w), scores=scores))
    out = dict(prevalence=shift(train,test,train.y,test.y),
               drift=drift(train,test,x,y), models=models)
    (ROOT/'apps/web/lab03.json').write_text(json.dumps(out,indent=2,ensure_ascii=False,allow_nan=False)+'\n')
    return out


if __name__ == '__main__':
    for model in run()['models']:
        print(model['name'], [round(float(m['brier']),6) for m in model['scores']])
