"""Mapeo de TMODULO por edición. No publica resultados ni estima intervalos."""
import csv
from pathlib import Path

FIELDS = {2021: ('P6_4_2', 'FAC_ELE'), 2024: ('P6_3_2', 'FAC_PER')}

def normalize(rows, year):
    late, weight = FIELDS[year]
    for row in rows:
        if weight not in row or late not in row or 'P6_2_2' not in row:
            raise ValueError(f'Esquema incompatible con ENIF {year}')
        card = row['P6_2_2'].strip()
        if card != '1':
            if card not in ('2','8',''):
                raise ValueError('Revisar código de tenencia')
            continue
        answer = row[late].strip()
        if answer not in ('1','2','8'):
            raise ValueError('Revisar código de atraso')
        yield dict(tarjeta='1', atraso={'1':'1','2':'0','8':''}[answer], peso=row[weight].strip())

def read_module(path, year, encoding='utf-8-sig'):
    with Path(path).open(encoding=encoding,newline='') as f:
        yield from normalize(csv.DictReader(f), year)
