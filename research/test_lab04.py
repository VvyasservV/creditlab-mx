import unittest
from itertools import product
import numpy as np
import pandas as pd
from research.lab04 import features,explain,LEVELS,design

class Experiment(unittest.TestCase):
    def test_only_context(self):
        d=pd.DataFrame(dict(tot_integ=[1,8],ocupados=[0,7],tam_loc=[1,4],clase_hog=[1,5]))
        np.testing.assert_array_equal(features(d),[[0,0,0,0],[4,3,3,4]])
        np.testing.assert_array_equal(features(d),features(d.assign(ing_cor=100,gasto_mon=200,sexo_jefe=1,edad_jefe=50)))

    def test_exact_explanation(self):
        grid=np.array(list(product(*(range(k) for k in LEVELS))))
        table=grid[:,:1]/4
        x=np.array([[0,0,0,0],[4,0,0,0]])
        w=np.array([1.,3.])
        np.testing.assert_allclose(explain(grid,table,x,w,x,w),[[.375,0,0,0]],atol=1e-12)

    def test_survey(self):
        d=pd.DataFrame(dict(est_dis=[1,1,2,2],upm=[1,2,1,2]))
        ci=design(d)
        np.testing.assert_allclose(ci(0,np.array([-.1,.1,0,0])),[-.392,.392])
