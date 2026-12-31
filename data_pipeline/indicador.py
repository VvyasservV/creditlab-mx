"""Ejemplo didáctico con categorías ya normalizadas, no códigos de ENIF."""
import csv
from pathlib import Path

def estimar(filas):
    num = den = 0
    for f in filas:
        if f['tarjeta'] != '1' or f['atraso'] == '':
            continue
        peso = int(f['peso'])
        if peso <= 0 or f['atraso'] not in ('0','1'):
            raise ValueError('Revisar categorías o ponderadores')
        den += peso
        num += peso * int(f['atraso'])
    return num / den if den else None

if __name__ == '__main__':
    with (Path(__file__).resolve().parents[1]/'tests/fixtures/ejemplo.csv').open() as archivo:
        resultado = estimar(csv.DictReader(archivo))
    assert resultado == 0.4 and estimar([]) is None
    print(f'Ejemplo ficticio: {resultado:.0%}')
