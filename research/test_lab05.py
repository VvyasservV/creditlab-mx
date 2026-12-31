import unittest
import numpy as np
import pandas as pd
from research.lab05 import splits, matrix, logit, GRID

class GroupedExperiment(unittest.TestCase):
    def test_group_integrity(self):
        ids=np.repeat(np.arange(17),np.arange(1,18))
        seen=[]
        for train,test in splits(ids):
            self.assertFalse(set(ids[train]) & set(ids[test]))
            seen.extend(test)
        self.assertEqual(sorted(seen),list(range(len(ids))))

    def test_no_amounts(self):
        d=pd.DataFrame(dict(tot_integ=[1,5],ocupados=[0,2],tam_loc=[1,3],
                            clase_hog=[2,3],menores=[0,2],p65mas=[1,0],educa_jefe=[1,11]))
        a=matrix(d)
        np.testing.assert_array_equal(a,matrix(d.assign(ing_cor=50,gasto_mon=100,sexo_jefe=1,edad_jefe=35)))
        np.testing.assert_allclose(a[:,14:17],[[0,0,1],[.4,.4,0]])
        self.assertEqual(a.shape,(2,27))

    def test_calibration_boundaries(self):
        scores=logit(np.array([0,.3,.9,1]))
        self.assertTrue(np.isfinite(scores).all())
        self.assertTrue((np.diff(scores[:,0])>0).all())
        self.assertEqual(sum(map(len,GRID)),12)
