import unittest
from data_pipeline.enif import normalize
from data_pipeline.indicador import estimar
class Mapping(unittest.TestCase):
    def test_2021_one_card_not_late(self):
        self.assertEqual(estimar(normalize([dict(P6_2_2='1',P6_3_2='1',P6_4_2='2',FAC_ELE='5')],2021)),0)
    def test_2024_count_is_not_binary(self):
        rows=[dict(P6_2_2='1',P6_3_2=answer,P6_4_2='3' if answer=='1' else '',FAC_PER=w) for answer,w in [('1','2'),('2','3'),('8','1')]]
        self.assertEqual(estimar(normalize(rows,2024)),0.4)
        with self.assertRaises(ValueError):
            estimar(normalize(rows,2021))
    def test_empty(self):
        self.assertIsNone(estimar([]))
