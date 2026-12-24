from scripts.import_lists import parse,compact
import unittest
class Directory(unittest.TestCase):
    def test_copies(self):
        x=b'=== cut to this line ===\n'+b''.join(n+b'.topic example\n' for n in b'comp humanities misc news rec sci soc talk'.split())+b'=== cut from this line ===\n'
        self.assertEqual(len(parse(x+x)),8)
        with self.assertRaises(ValueError):parse(x+x.replace(b'soc.topic',b'soc.second'))
        self.assertEqual(compact([{'a'},{'a','b'},set()]),[['a',[0,2]],['b',[1,2]]])
