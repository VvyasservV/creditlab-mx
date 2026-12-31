"""Perfiles descriptivos y medias de dominio con diseño complejo."""
import hashlib
import json
from pathlib import Path
import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.metrics import adjusted_rand_score
from threadpoolctl import threadpool_limits
from hogares import FIELDS, SHA

path = Path('data/raw/enigh/h.zip')
if hashlib.sha256(path.read_bytes()).hexdigest()!=SHA:
    raise ValueError('Revisar versión de ENIGH')
d = pd.read_csv(path)
w = d.factor.to_numpy(float)
y = d.gasto_mon.to_numpy()/3
size = d.tot_integ.to_numpy()
dep = size-d.percep_ing.to_numpy()
assert (dep>=0).all()
psu = d.groupby(['est_dis','upm']).ngroup().to_numpy()
stratum = np.empty(psu.max()+1,int)
stratum[psu] = d.groupby('est_dis').ngroup()
counts = np.bincount(stratum)
assert counts.min()>1

def estimate(mask):
    """Linealización de razón, con ceros fuera del dominio."""
    u = psu[mask]
    if len(u)<100 or len(np.unique(u))<30:
        return None
    weights = w[mask]
    obs = y[mask]
    mean = np.average(obs,weights=weights)
    z = np.bincount(u,weights*(obs-mean)/weights.sum(),minlength=len(stratum))
    centers = np.bincount(stratum,z)/counts
    m = counts[stratum]
    se = np.sqrt(np.sum((z-centers[stratum])**2*m/(m-1)))
    return dict(n=len(u),upm=len(np.unique(u)),mean=round(mean,2),
                low=round(max(0,mean-1.96*se),2),high=round(mean+1.96*se,2),
                per=round(np.average(obs/size[mask],weights=weights),2))

valid = y>0
x = d[FIELDS[2:]].to_numpy()[valid]/(3*y[valid,None])
weights = w[valid]
with threadpool_limits(limits=1):
    def fit(seed):
        return KMeans(n_clusters=4,n_init=10,random_state=seed,tol=1e-6).fit(x,sample_weight=weights)
    model = fit(42)
    stability = [round(adjusted_rand_score(model.labels_,fit(s).labels_),4) for s in (7,31,91)]
centers = model.cluster_centers_
groups = []
for j in range(4):
    mask = model.labels_==j
    groups.append(dict(center=centers[j].round(7).tolist(),n=int(mask.sum()),
                       share=round(100*weights[mask].sum()/weights.sum(),2)))
state = d.ubica_geo.to_numpy()//1000
band = np.searchsorted([45000,90000],d.ing_cor.to_numpy(),side='right')+1
geo = {f'{s}-{b}':estimate(((s==0)|(state==s))&((b==0)|(band==b))) for s in range(33) for b in range(4)}
homes = {}
for i in range(6):
    for j in range(5):
        mask = ((i==0)|(np.minimum(size,5)==i)) & ((j==0)|(np.minimum(dep,3)==j-1))
        result = estimate(mask)
        if result:
            use = mask[valid]
            result['mix'] = (100*np.bincount(model.labels_[use],weights[use],minlength=4)/weights[use].sum()).round(2).tolist()
            homes[f'{i}-{j}'] = result
out = dict(groups=groups,stability=stability,excluded=int((~valid).sum()),geo=geo,homes=homes)
print(groups,stability,out['excluded'],geo['0-0'],homes.keys())
Path('apps/web/profiles.json').write_text(json.dumps(out,separators=(',',':'),allow_nan=False)+'\n')
