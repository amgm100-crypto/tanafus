s=open('c0.js').read()
def R(a,b):
    global s
    assert a in s,a; s=s.replace(a,b,1)
R("if(!e.alive||e.me&&winner===e)return;","if(!e.alive||winner===e)return;")
open('c.js','w').write(s)
