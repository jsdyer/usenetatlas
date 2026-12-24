from scripts.ballots import extract
import unittest

class Ballots(unittest.TestCase):
    def test_result_not_discussion(self):
        notice='Subject: RESULT: rec.games.example fails 112:16\nDate: 15 Aug 2000 20:25:34 GMT\n\ndiscard me'
        self.assertEqual(extract('rec.games.example',notice),[('2000-08-15','rec.games.example',112,16,False,'rec.games.example')])
        self.assertEqual(extract('rec.games.example',notice.replace('RESULT:','RFD:')),[])
        with self.assertRaises(ValueError):
            extract('rec.games.example',notice.replace('fails','passes'))
