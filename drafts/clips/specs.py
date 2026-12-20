import json,sys
S='/tmp/claude-0/s/330333011339/scratchpad'
END={'secs':2.3,'lines':[['SAMURAI','Bold',120,'cream',640],['VENGEANCE','Bold',120,'cream',770],['Free in your browser','Regular',60,'dim',980],['No download. Phone or PC.','Regular',52,'dim',1060],['samuraivengeance.com','Bold',70,'gold',1220]]}
specs={
 'v1-iron-oni':[{'d':'v/boss10','a':75,'b':300,'cap':[['THE IRON ONI','92','red'],['every boss ends in a finisher','54','cream']]}],
 'v2-parry':[{'d':'v/parry2','a':8,'b':82,'cap':[['PARRY. PUNISH.','92','blue'],['time it right and they are wide open','50','cream']]},{'d':'v/parry','a':10,'b':84,'cap':[['PARRY. PUNISH.','92','blue'],['time it right and they are wide open','50','cream']],'fadein':False}],
 'v3-combo':[{'d':'v/combo','a':0,'b':142,'cap':[['HOW HIGH CAN YOU COMBO?','78','gold'],['×25 in one stage','54','cream']]}],
 'v4-finishers':[{'d':'v/boss20','a':222,'b':312,'cap':[['3 BOSSES','92','red'],['3 finishers','60','cream']]},
                 {'d':'v/boss30','a':222,'b':312,'cap':[['3 BOSSES','92','red'],['3 finishers','60','cream']],'fadein':False},
                 {'d':'v/boss40','a':222,'b':312,'cap':[['3 BOSSES','92','red'],['3 finishers','60','cream']],'fadein':False}],
 'v5-slowmo':[{'d':'v/slow','a':30,'b':250,'cap':[['EVERY KILL','92','cream'],['slowed down','60','dim']]}],
}
name=sys.argv[1];segs=specs[name]
for sg in segs:sg['cap']=[[t,int(z),c] for t,z,c in sg['cap']]
json.dump({'root':S,'out':S+'/out/'+name,'segs':segs,'end':END},open(S+'/out/'+name+'.json','w'))
