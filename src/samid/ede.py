s=open('e.js').read()
def R(a,b):
    global s
    assert a in s,a; s=s.replace(a,b,1)
R("addEventListener('resize',size);","/* تدوير الجوال وقت الإيقاف كان يسوّد الشاشة: نعيد الرسم */addEventListener('resize',()=>{size();if(state=='pause'&&PB_.ready)draw(0)});$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();manual=true;$('hud').classList.remove('hide');$('msg').textContent='انقطع كرت الرسم، نعيد فتح اللعبة';$('msg').style.opacity=1;setTimeout(()=>location.reload(),1500)});")
R("if(slow>3&&view.q>.55){","if(slow>3&&DK>.5){DK=DK>.7?.65:.42;slow=0;view0.t=0}else if(slow>3&&view.q>.55){")
open('e.js','w').write(s)
