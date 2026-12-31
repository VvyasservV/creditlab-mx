import unittest
from data_pipeline.mexico import estimate
class Domains(unittest.TestCase):
    def test_empty_units_stay_in_design(self):
        result=estimate({'A':{1,2},'B':{3,4}},{('A',1):(1,1),('B',3):(0,1)},2,1)
        self.assertEqual(result['p'],50)
        self.assertAlmostEqual(result['se'],100*(.125**.5))
    def test_missing(self):
        self.assertIsNone(estimate({}, {},0,0))
    def test_singleton(self):
        with self.assertRaises(ValueError):estimate({'A':{1}},{('A',1):(1,1)},1,1)
    def test_stratification(self):
        r=estimate({1:{1,2},2:{1,2}},{(1,1):(0,1),(1,2):(0,1),(2,1):(1,1),(2,2):(1,1)},4,2)
        self.assertEqual(r['se'],0)

class SampleCounts(unittest.TestCase):
    def test_domains(self):
        import json
        from pathlib import Path
        rows=json.loads((Path(__file__).resolve().parents[1]/'apps/web/mexico.json').read_text())
        self.assertEqual(len(rows),140)
        for r in rows:
            self.assertEqual(r['sample'],r['n']+r['excluded']+r['skipped'])
            self.assertTrue(0<=r['hits']<=r['n'])
            if r['key'] not in ('lateBank','lateStore'):
                self.assertEqual(r['skipped'],0)
            if not r['area']:
                regions=[v for v in rows if v['area'] and v['year']==r['year'] and v['key']==r['key']]
                self.assertEqual(len(regions),6)
                for k in ('sample','excluded','skipped','n','hits','weight','yesWeight'):
                    self.assertEqual(r[k],sum(v[k] for v in regions))

    def test_card_population(self):
        from data_pipeline.mexico import applicable
        row={'P6_2_1':'1','P6_2_2':'2'}
        self.assertFalse(applicable(row,'lateBank'))
        self.assertTrue(applicable(row,'lateStore'))
        self.assertTrue(applicable(row,'month'))

class Contrasts(unittest.TestCase):
    def test_shared_clusters(self):
        from data_pipeline.mexico import paired_se
        design={'a':{1,2}}
        units={('a',1):(1,1),('a',2):(0,1)}
        domain=estimate(design,units,2,1)
        self.assertEqual(paired_se(design,units,units,domain,domain),0)

    def test_published_contrasts(self):
        from pathlib import Path
        import json
        rows=json.loads((Path(__file__).resolve().parents[1]/'apps/web/mexico.json').read_text())
        for year,field,expected in [(2021,'vsCountry',28),(2024,'vsCountry',32),(2024,'vs2021',31)]:
            group=[r[field] for r in rows if r['year']==year and field in r]
            self.assertEqual(len(group),70 if field=='vs2021' else 60)
            self.assertEqual(sum(v['lo']<=0<=v['hi'] for v in group),expected)
        for r in rows:
            if r['area'] and r['year']==2024 and r['key']=='lateBank':
                self.assertFalse(r['vsCountry']['clear'])
