python3 - <<'P'
e=open('e.js').read().replace('/*NETHERE*/',open('f.js').read())
open('index.html','w').write(open('a.html').read()+'<script>{\n"use strict";\n'+open('b.js').read()+open('c.js').read()+open('d.js').read()+e+'}</script></body></html>\n')
P
