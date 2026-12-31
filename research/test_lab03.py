import json
import unittest
from types import SimpleNamespace
import numpy as np
from research.lab03 import ROOT, metrics, calibrators, oof, sample


class Experiment03(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        folder = ROOT/'apps/web'
        cls.data = json.loads((folder/'lab03.json').read_text())
        cls.previous = json.loads((folder/'lab02.json').read_text())

    def test_distributions(self):
        self.assertEqual(len(self.data['drift']),7)
        for d in self.data['drift']:
            for column in ('before','after'):
                self.assertAlmostEqual(sum(r[column] for r in d['rows']),1)
            self.assertAlmostEqual(d['distance'],sum(max(0,r['delta']) for r in d['rows']))
            for r in d['rows']:
                self.assertAlmostEqual(r['delta'],r['after']-r['before'])
                self.assertLessEqual(r['lo'],r['delta'])
                self.assertLessEqual(r['delta'],r['hi'])

    def test_matching_baselines_and_contrasts(self):
        for j,(m,old) in enumerate(zip(self.data['models'],self.previous,strict=True)):
            self.assertEqual(m['name'],old['name'])
            self.assertEqual(len(m['scores']),3 if j else 1)
            base = m['scores'][0]
            for k in ('predicted','brier'):
                self.assertAlmostEqual(base[k],old['test'][k])
            for r in m['scores']:
                self.assertAlmostEqual(r['contrast']['delta'],r['brier']-base['brier'])
                self.assertAlmostEqual(r['predicted']-r['gap'],self.data['prevalence']['after'])
                self.assertLessEqual(abs(r['gap']),r['ece']+1e-12)

    def test_calibration_bins(self):
        s = SimpleNamespace(y=np.array([0,1,0,1]),w=np.array([1,2,3,4]),
                            groups=['a','a','b','b'],design={1:{'a','b'}})
        p = np.array([0.,0.,1.,1.])
        r = metrics(s,p,p,'example')
        self.assertAlmostEqual(r['ece'],0.5)
        self.assertAlmostEqual(r['brier'],0.5)
        self.assertAlmostEqual(r['gap'],0.1)

    def test_grouped_calibration(self):
        s,x,_,_ = sample(2021)
        folds = oof(s,x)
        for value in np.unique(folds[:,0]):
            others = folds[:,0]!=value
            self.assertAlmostEqual(value,np.average(s.y[others],weights=s.w[others]))
        for _,adjust in calibrators(s,folds[:,3]):
            out = adjust(np.linspace(0,1,101))
            self.assertTrue(np.all((0<=out)&(out<=1)))
            self.assertTrue(np.all(np.diff(out)>=0))
