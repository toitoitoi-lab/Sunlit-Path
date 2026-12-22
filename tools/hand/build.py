R=lambda f:open('/home/claude/hwx/'+f,encoding='utf-8').read()
open('/home/claude/hwx/hw_built.js','w',encoding='utf-8').write(R('hw.js').replace('/*CORE*/',R('core.js')).replace('/*MODEL*/',R('model.js')))
