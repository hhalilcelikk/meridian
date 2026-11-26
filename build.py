# Concatenates src/*.js in order into one self-contained index.html
import glob, os, sys
src = ''.join(open(f).read() + '\n' for f in sorted(glob.glob(os.path.join(os.path.dirname(__file__), 'src', '*.js'))))
shell = open(os.path.join(os.path.dirname(__file__), 'shell.html')).read()
out = shell.replace('/*__GAME__*/', '(function(){\n' + src + '\n})();')
root = os.path.dirname(os.path.abspath(__file__))
os.makedirs(os.path.join(root, 'dist'), exist_ok=True)
for dst in (os.path.join(root, 'index.html'), os.path.join(root, 'dist', 'index.html')):  # root copy is what GitHub Pages serves
    open(dst, 'w').write(out)
print('wrote index.html and dist/index.html', len(out.encode()), 'bytes')
