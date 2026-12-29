"""Gera app/alim.js a partir da TACO 4ª edição (NEPA/UNICAMP; reprodução permitida com citação da fonte).

    python3 ferramentas/alim.py [saida.js]

Dados em dados/taco/. A lista abaixo escolhe os alimentos e a medida caseira."""
import csv,json,sys
from caminhos import APP,TACO,grava
abre=lambda f:csv.DictReader(open(TACO/f,encoding='utf-8'))
F={r['id']:r['name'].strip() for r in abre('food.csv')}
N={r['foodId']:r for r in abre('nutrients.csv')}
n=lambda i,k: float(N[str(i)][k] or 0)
# id, nome, medida, gramas, taco, grupo, tem (restrições), origem animal
L=[
('arroz','Arroz branco','4 colheres de sopa',100,3,'carb','',''),
('arroz_int','Arroz integral','4 colheres de sopa',100,1,'carb','',''),
('macarrao','Macarrão (peso cru)','1 prato raso',80,40,'carb','gluten ovo',''),
('batata','Batata cozida','1 média',140,91,'carb','',''),
('batata_doce','Batata-doce cozida','1 média',150,88,'carb','',''),
('mandioca','Mandioca cozida','1 pedaço grande',100,129,'carb','',''),
('cuscuz','Cuscuz de milho','1 fatia',130,533,'carb','',''),
('pao_frances','Pão francês','1 unidade',50,53,'carb','gluten',''),
('pao_int','Pão integral de forma','2 fatias',50,52,'carb','gluten',''),
('tapioca','Tapioca com manteiga','1 unidade',70,551,'carb','leite','l'),
('aveia','Aveia em flocos','3 colheres de sopa',30,7,'carb','gluten',''),
('milho','Milho em conserva','4 colheres de sopa',80,45,'carb','',''),
('pao_queijo','Pão de queijo','1 médio',50,140,'carb','leite ovo','l'),
('farinha','Farinha de mandioca','2 colheres de sopa',30,122,'carb','',''),
('feijao','Feijão carioca','1 concha',100,561,'leg','',''),
('feijao_preto','Feijão preto','1 concha',100,567,'leg','',''),
('lentilha','Lentilha cozida','1 concha',100,577,'leg','',''),
('ervilha','Ervilha em conserva','4 colheres de sopa',80,560,'leg','',''),
('feijoada','Feijoada','1 concha cheia',180,540,'leg','porco boi','c'),
('frango','Peito de frango grelhado','1 filé médio',120,410,'prot','','c'),
('coxa','Coxa de frango cozida, sem pele','2 unidades',100,398,'prot','','c'),
('patinho','Bife de patinho grelhado','1 bife médio',100,377,'prot','boi','c'),
('moida','Carne moída (acém)','4 colheres de sopa',100,326,'prot','boi','c'),
('musculo','Carne de panela (músculo)','2 pedaços',100,371,'prot','boi','c'),
('lombo','Lombo de porco assado','1 fatia grossa',100,432,'prot','porco','c'),
('ovo','Ovo cozido','1 unidade',50,488,'prot','ovo','o'),
('ovo_frito','Ovo frito','1 unidade',50,490,'prot','ovo','o'),
('atum','Atum em lata','1 lata escorrida',120,277,'prot','peixe','c'),
('sardinha','Sardinha em lata','1 lata escorrida',84,319,'prot','peixe','c'),
('merluza','Filé de merluza assado','1 filé médio',120,301,'prot','peixe','c'),
('salmao','Salmão grelhado','1 filé pequeno',100,317,'prot','peixe','c'),
('peru','Peru assado','3 fatias',90,425,'prot','','c'),
('tofu','Tofu','2 fatias grossas',120,584,'prot','soja',''),
('iogurte','Iogurte natural','1 pote',170,448,'lat','leite','l'),
('iogurte_desn','Iogurte natural desnatado','1 pote',170,449,'lat','leite','l'),
('queijo_minas','Queijo minas frescal','1 fatia grossa',40,461,'lat','leite','l'),
('mozarela','Mozarela','2 fatias',30,463,'lat','leite','l'),
('ricota','Ricota','2 fatias',60,469,'lat','leite','l'),
('leite_soja','Bebida de soja natural','1 copo',200,582,'lat','soja',''),
('banana','Banana prata','1 unidade',70,182,'fruta','',''),
('maca','Maçã','1 unidade',130,222,'fruta','',''),
('mamao','Mamão formosa','1 fatia',170,225,'fruta','',''),
('laranja','Laranja-pera','1 unidade',150,214,'fruta','',''),
('tangerina','Tangerina','1 unidade',130,251,'fruta','',''),
('manga','Manga','1 metade',140,231,'fruta','',''),
('melancia','Melancia','1 fatia',200,235,'fruta','',''),
('abacaxi','Abacaxi','2 fatias',150,164,'fruta','',''),
('morango','Morango','10 unidades',120,239,'fruta','',''),
('uva','Uva','1 cacho pequeno',120,257,'fruta','',''),
('goiaba','Goiaba','1 unidade',130,200,'fruta','',''),
('abacate','Abacate','4 colheres de sopa',120,163,'fruta','',''),
('acai','Açaí, polpa pura','1 pacote',100,168,'fruta','',''),
('alface','Alface','1 prato de sobremesa',40,78,'veg','',''),
('tomate','Tomate','4 fatias',80,157,'veg','',''),
('brocolis','Brócolis cozido','4 ramos',80,100,'veg','',''),
('couve','Couve refogada','3 colheres de sopa',60,116,'veg','',''),
('cenoura','Cenoura crua ralada','3 colheres de sopa',50,110,'veg','',''),
('abobrinha','Abobrinha refogada','3 colheres de sopa',90,72,'veg','',''),
('beterraba','Beterraba cozida','4 fatias',70,97,'veg','',''),
('repolho','Repolho cru','3 colheres de sopa',50,149,'veg','',''),
('abobora','Abóbora cozida','3 colheres de sopa',100,64,'veg','',''),
('espinafre','Espinafre refogado','3 colheres de sopa',70,120,'veg','',''),
('pepino','Pepino','6 fatias',60,142,'veg','',''),
('azeite','Azeite de oliva','1 colher de sopa',8,260,'gord','',''),
('caju','Castanha-de-caju','10 unidades',25,588,'gord','nozes',''),
('para','Castanha-do-pará','2 unidades',8,589,'gord','nozes',''),
('amendoim','Amendoim torrado','1 punhado',30,558,'gord','nozes',''),
('manteiga','Manteiga','1 ponta de faca',5,261,'gord','leite','l'),
('mel','Mel','1 colher de sopa',15,507,'extra','','l'),
('hamburguer','Hambúrguer industrializado','1 unidade',80,417,'ultra','boi soja','c'),
('coxinha','Coxinha','1 unidade',100,386,'ultra','gluten leite ovo','c'),
('pastel','Pastel de carne frito','1 unidade',90,56,'ultra','gluten boi ovo','c'),
('lasanha_m','Massa de lasanha cozida','1 pedaço',150,37,'carb','gluten ovo',''),
('biscoito','Biscoito recheado','5 unidades',65,9,'ultra','gluten leite soja','l'),
('cracker','Biscoito de água e sal','5 unidades',30,13,'ultra','gluten soja',''),
('bolo','Bolo pronto','1 fatia',60,17,'ultra','gluten leite ovo soja','l'),
('instantaneo','Macarrão instantâneo','1 pacote',80,39,'ultra','gluten soja',''),
('chocolate','Chocolate ao leite','1 barrinha',25,495,'ultra','leite soja nozes','l'),
('refri','Refrigerante de cola','1 lata',350,480,'ultra','',''),
('cerveja','Cerveja','1 lata',350,474,'ultra','gluten',''),
]
o=[]
for id,nome,med,g,t,gr,tem,an in L:
    k=g/100; o.append(dict(id=id,n=nome,m=med,g=g,t=t,gr=gr,tem=tem.split(),an=an,k=round(n(t,'kcal')*k),p=round(n(t,'protein')*k,1),c=round(n(t,'carbohydrates')*k,1),l=round(n(t,'lipids')*k,1),f=round(n(t,'dietaryFiber')*k,1)))
# leite integral líquido está em reavaliação na TACO: calculado com 26 g do leite em pó integral (id 459) em 200 ml
k=.26; o.insert(33,dict(id='leite',n='Leite integral',m='1 copo',g=200,t=459,gr='lat',tem=['leite'],an='l',k=round(n(459,'kcal')*k),p=round(n(459,'protein')*k,1),c=round(n(459,'carbohydrates')*k,1),l=round(n(459,'lipids')*k,1),f=0))
# fora da TACO: valores típicos de rótulo
o.insert(33,dict(id='pts',n='Soja texturizada (peso seco)',m='1 xícara',g=40,t=0,gr='prot',tem=['soja'],an='',k=136,p=20.8,c=13.0,l=.4,f=6.0))
o.insert(34,dict(id='whey',n='Whey protein',m='1 dose',g=30,t=0,gr='prot',tem=['leite','soja'],an='l',k=120,p=24.0,c=3.0,l=1.5,f=0))
grava(sys.argv[1] if len(sys.argv)>1 else APP/'alim.js','/* Alimentos: Tabela Brasileira de Composição de Alimentos (TACO), 4ª edição, NEPA/UNICAMP, 2011. Gerado por build/alim.py.\n   k = kcal, p = proteína, c = carboidrato, l = gordura, f = fibra, por medida caseira (aproximada). t = número na TACO; 0 = valor típico de rótulo. */\nwindow.ALIM='+json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{')+';\nwindow.ALI={};ALIM.forEach(a=>ALI[a.id]=a);\n')
for a in o: 0 and print(a['id'],a['m'],a['k'],a['p'],a['c'],a['l'],a['f'],'|',F.get(str(a['t']),'rótulo'))
