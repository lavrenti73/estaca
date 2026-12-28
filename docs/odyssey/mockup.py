# python3 patch.py index56.html game.html && python3 mockup.py game.html docs/mockup.html
import sys, re, os
s = open(sys.argv[1]).read(); d = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'demo.js')).read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (a, s.count(a)); s = s.replace(a, b)
sub('<title>Estaca</title>', '<title>Estaca mock-up</title>')
s = re.sub(r'(<meta name="claude:search" content=")[^"]*', r'\1A mock-up for a tile-laying game set in Greece. It shows the first island of the Odyssey, the Labyrinth: one player saves three princesses before the tiles are gone.', s)
sub('new Controls(page).askWhoPlays();\n', 'const controls = new Controls(page);\ncontrols.askWhoPlays();\n' + d)
open(sys.argv[2], 'w').write(s)
