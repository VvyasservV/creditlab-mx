"""Comparación ENIGH con referencia fija de 2024."""
import hashlib
import json
from pathlib import Path
import pandas as pd
import numpy as np
from scipy.optimize import linear_sum_assignment
from scipy.spatial.distance import cdist
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score, davies_bouldin_score, calinski_harabasz_score, adjusted_rand_score
from threadpoolctl import threadpool_limits
from hogares import SHA, FIELDS

web=Path('apps/web')
ref=np.array([g['center'] for g in json.loads((web/'profiles.json').read_text())['groups']])
def load(file,key):
    path=Path('data/raw/enigh')/file
    if hashlib.sha256(path.read_bytes()).hexdigest()!=key:
        raise ValueError(file)
    d=pd.read_csv(path)
    w=d.factor.to_numpy(float)
    y=d.gasto_mon.to_numpy()
    cat=d[FIELDS[2:]].to_numpy()
    if not (np.all(w>0) and np.allclose(cat.sum(1),y,atol=.12,rtol=0)):
        raise ValueError('Rubros incompatibles')
    good=y>0
    return cat[good]/y[good,None],w[good],np.average(d[FIELDS[1:]].to_numpy(),weights=w,axis=0),len(d)
def fit(x,w,k):
    return KMeans(n_clusters=k,random_state=42,n_init=10,tol=1e-6).fit(x,sample_weight=w)

with threadpool_limits(limits=1):
    x,w,avg,n=load('h.zip',SHA)
    old,v,base,m=load('22.zip','d59914233c4fbac39034c90836c5e490c22f13a075218dc288e052d147fb5965')
    print(n,m,base[0],flush=True)
    # Misma muestra PPS para comparar todas las particiones.
    ids=np.random.default_rng(42).choice(len(x),3000,p=w/w.sum())
    scores=[]
    for k in range(2,9):
        lab=fit(x,w,k).labels_[ids]
        s=x[ids]
        scores.append([k,silhouette_score(s,lab),davies_bouldin_score(s,lab),calinski_harabasz_score(s,lab)])
    ranks=np.argsort(np.argsort(np.array(scores)[:,1:]*[-1,1,-1],axis=0),axis=0)+1
    best=int(np.argmin(ranks.sum(1)))+2
    print(scores,best,flush=True)
    alt=fit(old,v,4)
    perm=linear_sum_assignment(cdist(alt.cluster_centers_,ref))[1]
    def nearest(z):
        return cdist(z,ref).argmin(1)
    def validation(z,weights):
        a,b=nearest(z),perm[alt.predict(z)]
        return [round(adjusted_rand_score(a,b),4),round(np.average(a==b,weights=weights)*100,2)]
    center=np.average(x,weights=w,axis=0)
    _,vec=np.linalg.eigh(np.cov(x.T,aweights=w))
    axes=vec[:,::-1][:,:2]
    axes*=np.sign(axes[np.abs(axes).argmax(0),np.arange(2)])
    def project(z):
        return (z-center)@axes
    def summarize(z,weights,means,total):
        labels=nearest(z)
        xy=project(z)
        groups=[]
        for i in range(len(ref)):
            mask=labels==i
            points=xy[mask]
            mass=weights[mask]
            hist,*_=np.histogram2d(*points.T,bins=24,range=[[-1.5,1.5]]*2,weights=mass)
            groups.append(dict(share=round(mass.sum()/weights.sum()*100,2),n=int(mask.sum()),
                pos=np.average(points,weights=mass,axis=0).round(5).tolist(),
                cells=[[int(a),int(b),round(hist[a,b]/mass.sum()*100,3)] for a,b in zip(*np.where(hist>0))]))
        return dict(groups=groups,means=(means/3).round(2).tolist(),n=total,zero=total-len(z),validation=validation(z,weights))
    ratio=44166/base[0]
    out=dict(scores=np.array(scores).round(5).tolist(),best=best,ranks=ranks.sum(1).tolist(),
        ratio=ratio,
        years=[summarize(old,v,base*ratio,m),summarize(x,w,avg,n)])
    eigen=np.linalg.eigvalsh(np.cov(x.T,aweights=w))
    out['variance']=round(100*eigen[-2:].sum()/eigen.sum(),2)
    ref=fit(x,w,best).cluster_centers_
    alt=fit(old,v,best)
    perm=linear_sum_assignment(cdist(alt.cluster_centers_,ref))[1]
    out["centers"]=ref.round(6).tolist()
    out["simple"]=[summarize(old,v,base*ratio,m),summarize(x,w,avg,n)]
    out["axes"]=axes.round(5).tolist()
    print(out['variance'],[t['validation'] for t in out['years']])
    (web/'temporal.json').write_text(json.dumps(out,allow_nan=False,separators=(',',':'))+'\n')
