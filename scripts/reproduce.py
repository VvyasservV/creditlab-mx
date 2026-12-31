"""Rebuild the published aggregates in isolation. Never stage microdata."""
import csv
import hashlib
import json
import math
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
RESULTS = ['apps/web/mexico.json','research/resultados.json','apps/web/lab02.json','apps/web/lab03.json','apps/web/lab04.json','apps/web/lab05.json']


def match(a,b,key):
    if type(a) is not type(b):
        raise ValueError(key)
    if isinstance(a,dict):
        if a.keys()!=b.keys():
            raise ValueError(key)
        for k in a:
            match(a[k],b[k],key+'.'+k)
    elif isinstance(a,list):
        if len(a)!=len(b):
            raise ValueError(key)
        for n,(left,right) in enumerate(zip(a,b)):
            match(left,right,f'{key}[{n}]')
    elif isinstance(a,float):
        if not math.isclose(a,b,abs_tol=1e-7,rel_tol=1e-7):
            raise ValueError(f'{key}: {a} vs {b}')
    elif a!=b:
        raise ValueError(key)


def rebuild(tmp):
    for folder in ('research','data_pipeline','tests'):
        shutil.copytree(ROOT/folder,tmp/folder,ignore=shutil.ignore_patterns('__pycache__'))
    (tmp/'apps/web').mkdir(parents=True)
    (tmp/'data').mkdir()
    manifest=tmp/'data/manifest_enif.csv'
    shutil.copy(ROOT/'data/manifest_enif.csv',manifest)
    with manifest.open() as f:
        for entry in csv.DictReader(f):
            year=entry['edition']
            name=f'enif_{year}_bd_csv.zip'
            if year not in ('2021','2024') or name!=entry['file']:
                raise ValueError('Invalid manifest entry')
            target=tmp/'data/raw/enif'/year/name
            target.parent.mkdir(parents=True,exist_ok=True)
            local=ROOT/target.relative_to(tmp)
            if local.exists():
                shutil.copy(local,target)
            else:
                url=f'https://www.inegi.org.mx/contenidos/programas/enif/{year}/microdatos/{name}'
                if url!=entry['source']:
                    raise ValueError('Unexpected source')
                with urllib.request.urlopen(url,timeout=90) as source:
                    target.write_bytes(source.read(int(entry['bytes'])+1))
            if hashlib.sha256(target.read_bytes()).hexdigest()!=entry['sha256']:
                raise ValueError(f'Revisar la versión de la ENIF {year}')
    for year,name in [(2022,'22.zip'),(2024,'h.zip')]:
        target=tmp/'data/raw/enigh'/name
        target.parent.mkdir(parents=True,exist_ok=True)
        local=ROOT/target.relative_to(tmp)
        if local.exists():
            shutil.copy(local,target)
        else:
            url=f'https://www.inegi.org.mx/contenidos/programas/enigh/nc/{year}/microdatos/enigh{year}_ns_concentradohogar_csv.zip'
            with urllib.request.urlopen(url,timeout=120) as source:
                target.write_bytes(source.read(64*1024*1024))
    def run(*args):
        subprocess.run([sys.executable,*args],cwd=tmp,check=True,
                       env={**os.environ,'OPENBLAS_NUM_THREADS':'1','OMP_NUM_THREADS':'1'})
    if '--all' in sys.argv:
        for module in ('hogares','perfiles','temporal'):
            run('data_pipeline/'+module+'.py')
        run('-m','research.lab06')
        run('-m','research.check_ops')
        for file in ('households','profiles','temporal','lab06'):
            path='apps/web/'+file+'.json'
            match(json.loads((ROOT/path).read_text()),json.loads((tmp/path).read_text()),path)
            print('Verificado',path,flush=True)
    run('-m','data_pipeline.mexico')
    run('research/check_mexico.py')
    for module in ('lab','lab02','lab03','lab04','lab05'):
        run('-m','research.'+module)
    run('-m','unittest','research.test_lab','research.test_lab02','research.test_lab03','research.test_lab04','research.test_lab05')
    for path in RESULTS:
        match(json.loads((ROOT/path).read_text()),json.loads((tmp/path).read_text()),path)
        print('Verificado',path)


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as directory:
        rebuild(Path(directory))
