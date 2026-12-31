import json
import unittest
import numpy as np
from research.lab02 import ROOT, profile, explain, sample, domain, paired


class Experiment02(unittest.TestCase):
    def test_only_financial_variables(self):
        row = dict(P5_4_4='1',P6_2_1='2',P5_1_6='1',P4_10='4',P5_4_1='2',
                   P5_1_5='1',P6_2_3='1',P6_2_4='1',P6_2_5='2',P6_2_6='1')
        self.assertEqual(profile(row),[1,0,1,2,0,1,2])
        self.assertEqual(profile(row),profile(dict(row,SEXO='1',EDAD_V='75',P6_3_2='2',P6_4_2='1')))

    def test_shap_known_model(self):
        # 75% of background cases have feature zero equal to 1. Test case has 0.
        x = np.zeros((2,7),dtype=int)
        x[1,0]=1
        phi = explain(x,np.array([1,3]),x[:1],np.ones(1),lambda a:a[:,:1]*0.4+0.2)
        np.testing.assert_allclose(phi,[[.3,0,0,0,0,0,0]],atol=1e-12)

    def test_domain_matches_full_sample(self):
        s,_,_,_=sample(2024)
        mean,z=domain(s,s.y,np.ones(len(s.y),bool))
        ci=paired(s,z)
        self.assertAlmostEqual(mean+ci['lo'],paired(s,s.y)['lo'])

    def test_report(self):
        results=json.loads((ROOT/'apps/web/lab02.json').read_text())
        old=json.loads((ROOT/'research/resultados.json').read_text())
        self.assertEqual(len(results),5)
        for i,name in enumerate(('Constante','Logística')):
            self.assertAlmostEqual(results[i]['test']['brier'],old['2024']['models'][name]['brier'])
        for m in results:
            self.assertEqual(m['omitted']+sum(r['n'] for r in m['calibration']),2193)
            for g in m['audit'].values():
                self.assertEqual(sum(r['n'] for r in g['rows']),2193)
                for r in g['rows']:
                    self.assertAlmostEqual(r['gap'],r['predicted']-r['observed'])
                    self.assertLessEqual(r['lo'],r['gap'])
                    self.assertLessEqual(r['gap'],r['hi'])
