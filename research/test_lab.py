import unittest
import numpy as np
from research.lab import features,load,fit,paired,cross_validate

class Lab(unittest.TestCase):
    def test_allowlist(self):
        row=dict(P5_4_4='2',P6_2_1='1',P5_1_6='2',P4_10='9')
        self.assertEqual(features(row),[0,1,0,0,0,1])
        self.assertEqual(features(row),features(dict(row,P6_4_2='1',P6_3_2='2',REGION='5')))

    def test_design(self):
        for year,n,miss,p in [(2021,1442,0,19.15),(2024,2193,3,16.51)]:
            s=load(year)
            self.assertEqual((len(s.y),s.missing),(n,miss))
            self.assertEqual(round(np.average(s.y,weights=s.w)*100,2),p)
            self.assertEqual(paired(s,np.zeros(n)),dict(delta=0,lo=0,hi=0))

    def test_training(self):
        s=load(2021)
        pred=cross_validate(s)
        self.assertTrue(((pred>=0)&(pred<=1)).all())
        fixed=fit(s,np.arange(len(s.y)),s.x)
        self.assertTrue(np.allclose(fixed[0],np.average(s.y,weights=s.w)))
