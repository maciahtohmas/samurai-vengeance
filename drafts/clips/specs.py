import json,sys
S='/tmp/claude-0/s/330333011339/scratchpad'
END={'secs':2.3,'lines':[['SAMURAI','Bold',120,'cream',640],['VENGEANCE','Bold',120,'cream',770],['Free in your browser','Regular',60,'dim',980],['No download. Phone or PC.','Regular',52,'dim',1060],['samuraivengeance.com','Bold',70,'gold',1220]]}
ONI=[['THE IRON ONI',92,'red'],['every boss ends in a finisher',54,'cream']]
ZOOM=[.42,.6,1.7]   # follow the fight; the finisher plays full screen
PAR=[['PARRY. PUNISH.',96,'gold'],['time it right and they are wide open',52,'cream']]
DZ=[.57,.595,1.33]   # both fighters, close
F3=[['3 BOSSES',96,'red'],['3 finishers',60,'cream']]
CB=[['HOW HIGH CAN YOU COMBO?',78,'gold'],['one crowd, ×50',54,'cream']]
SL=[['EVERY KILL',96,'cream'],['slowed down',60,'dim']]
specs={
 'v10-combo-new':[{'d':'v/cb29','a':8,'b':208,'cap':CB,'y':1400,'fadein':False}],
 'v11-slowmo-new':[{'d':'v/k33-34','a':10,'b':125,'cap':SL,'y':1340,'fadein':False},{'d':'v/k75-34','a':10,'b':140,'cap':SL,'y':1340,'fadein':False}],
 'v9-finishers-new':[{'d':'v/fin40','a':131,'b':150},{'d':'v/fin40','a':163,'b':238,'cap':F3,'y':1440},{'d':'v/fin40','a':238,'b':272},
   {'d':'v/fin60','a':172,'b':252,'cap':F3,'y':1440},{'d':'v/fin60','a':252,'b':284},
   {'d':'v/fin80','a':172,'b':252,'cap':F3,'y':1440},{'d':'v/fin80','a':252,'b':277}],
 'v8-parry-new':[{'d':'v/duel10','a':6,'b':92,'cap':PAR,'crop':DZ,'y':1330,'fadein':False},{'d':'v/duel20','a':12,'b':92,'cap':PAR,'crop':DZ,'y':1330,'fadein':False},{'d':'v/duel30','a':12,'b':102,'cap':PAR,'crop':DZ,'y':1330,'fadein':False}],
 'v7-iron-oni-new':[{'d':'v/onA','a':53,'b':64,'cap':ONI,'crop':ZOOM,'fadein':False},{'d':'v/onA','a':64,'b':88,'cap':ONI,'fadein':False},{'d':'v/onA','a':89,'b':135,'cap':ONI,'crop':ZOOM,'fadein':False},
   {'d':'v/onA','a':136,'b':152},{'d':'v/onA','a':166,'b':326}],
 'v1-iron-oni':[{'d':'v/boss10','a':75,'b':300,'cap':[['THE IRON ONI','92','red'],['every boss ends in a finisher','54','cream']]}],
 'v2-parry':[{'d':'v/parry2','a':8,'b':82,'cap':[['PARRY. PUNISH.','92','blue'],['time it right and they are wide open','50','cream']]},{'d':'v/parry','a':10,'b':84,'cap':[['PARRY. PUNISH.','92','blue'],['time it right and they are wide open','50','cream']],'fadein':False}],
 'v3-combo':[{'d':'v/combo','a':0,'b':142,'cap':[['HOW HIGH CAN YOU COMBO?','78','gold'],['×25 in one stage','54','cream']]}],
 'v4-finishers':[{'d':'v/boss20','a':222,'b':312,'cap':[['3 BOSSES','92','red'],['3 finishers','60','cream']]},
                 {'d':'v/boss30','a':222,'b':312,'cap':[['3 BOSSES','92','red'],['3 finishers','60','cream']],'fadein':False},
                 {'d':'v/boss40','a':222,'b':312,'cap':[['3 BOSSES','92','red'],['3 finishers','60','cream']],'fadein':False}],
 'v5-slowmo':[{'d':'v/slow','a':30,'b':250,'cap':[['EVERY KILL','92','cream'],['slowed down','60','dim']]}],
}
name=sys.argv[1];segs=specs[name]
for sg in segs:sg['cap']=[[t,int(z),c] for t,z,c in sg.get('cap',[])]
if name.startswith(('v7','v8','v9','v10','v11')):END={'secs':2.6,'lines':[['SAMURAI','Bold',120,'cream',600],['VENGEANCE','Bold',120,'cream',730],['New look coming in January','Bold',62,'red',940],['Play free now in your browser','Regular',56,'dim',1060],['samuraivengeance.com','Bold',70,'gold',1220]]}
json.dump({'root':S,'out':S+'/out/'+name,'segs':segs,'end':END},open(S+'/out/'+name+'.json','w'))
