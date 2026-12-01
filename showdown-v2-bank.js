// One line per card: prompt | answer | distractors. Levels are grouped 1, 2, 3.
const groups = {
'Langue française': [
`Quel est le pluriel de « travail » au sens d’activité ?|Travaux|Travails|Travail|Travau
Quel mot signifie le contraire de « fragile » ?|Solide|Frêle|Délicat|Cassant
Quelle lettre commence le mot « écureuil » ?|É|U|C|I
Quel est le féminin de « acteur » ?|Actrice|Acteuse|Acteure|Actreuse
Quel mot est un verbe ?|Courir|Rapide|Course|Vitesse
Quel est le pluriel de « nez » ?|Nez|Nezs|Nezes|Nés
Comment appelle-t-on un mot de sens contraire ?|Un antonyme|Un synonyme|Un acronyme|Un diminutif
Quel nom désigne un groupe de poissons ?|Un banc|Une meute|Un essaim|Une volée`,
`Quel participe complète « Les lettres que j’ai… » ?|Écrites|Écrit|Écrite|Écrits
Quel mot est synonyme de « succinct » ?|Concis|Confus|Verbeux|Solennel
Quel mot désigne un air frais au sens courant ?|Une brise|Une braise|Une brèche|Une brime
Quelle expression signifie « renoncer à deviner » ?|Donner sa langue au chat|Poser un lapin|Chercher midi à quatorze heures|Prendre la mouche
Quelle figure associe deux termes opposés comme « obscure clarté » ?|Oxymore|Anaphore|Métaphore|Euphémisme
Quel mot complète « Je n’ai vu … bateau » ?|Aucun|Aucuns|Auqu’un|Auquin
Quel mot désigne une peur de la foule ?|Ochlophobie|Hydrophobie|Claustrophobie|Acrophobie
Quel féminin correspond à « vengeur » ?|Vengeresse|Vengeure|Vengatrice|Vengeuse`,
`Que désigne « une litote » ?|Dire moins pour suggérer davantage|Répéter le même son|Inventer un mot|Poser une question sans réponse
Dans « auxquelles », quels mots sont contractés ?|À et lesquelles|Au et quelles|Aux et elles|À et quelles
Que signifie « sibyllin » ?|Énigmatique|Très sonore|Sans saveur|Très rapide
Quel nom désigne deux mots proches par la forme mais différents par le sens ?|Paronymes|Antonymes|Synonymes|Acronymes
Quel terme désigne la répétition de voyelles dans un vers ?|Assonance|Allitération|Ellipse|Césure
Quel est le sens de « péremptoire » ?|Catégorique|Hésitant|Bienveillant|Éphémère`],
'Géographie': [
`Quel pays a pour capitale Tokyo ?|Japon|Chine|Corée du Sud|Vietnam
Sur quel continent se situe le Kenya ?|Afrique|Asie|Europe|Amérique du Sud
Quelle mer borde la Côte d’Azur ?|Méditerranée|Baltique|Mer du Nord|Mer Rouge
Quelle chaîne montagneuse sépare la France et l’Italie dans une partie de leur frontière ?|Alpes|Pyrénées|Vosges|Massif central
Dans quel pays se trouve Los Angeles ?|États-Unis|Canada|Mexique|Australie
Quel océan longe la côte ouest de l’Australie ?|Indien|Atlantique|Arctique|Méditerranée
Quel fleuve traverse Lyon avec la Saône ?|Rhône|Loire|Seine|Rhin
Sur quel continent se trouve le Chili ?|Amérique du Sud|Afrique|Asie|Europe`,
`Quelle est la capitale de la Croatie ?|Zagreb|Split|Dubrovnik|Rijeka
Quelle île française se trouve entre Madagascar et Maurice ?|La Réunion|La Martinique|La Corse|La Guadeloupe
Dans quel pays se trouve le site de Pétra ?|Jordanie|Liban|Grèce|Égypte
Dans quel pays se trouve la ville de Bilbao ?|Espagne|Portugal|Italie|France
Quelle est la capitale de l’Islande ?|Reykjavík|Oslo|Dublin|Helsinki
Quel pays entoure entièrement le Lesotho ?|Afrique du Sud|Namibie|Kenya|Botswana
Quelle est la capitale du Sénégal ?|Dakar|Bamako|Conakry|Abidjan
Quel pays a pour capitale Lima ?|Pérou|Chili|Bolivie|Équateur`,
`Dans quel pays se trouve la ville de Brno ?|Tchéquie|Slovaquie|Hongrie|Pologne
Dans quel pays se trouve la ville de Gênes ?|Italie|Espagne|Croatie|Slovénie
Quel pays a pour capitale Thimphou ?|Bhoutan|Népal|Mongolie|Kirghizistan
De quel pays Tallinn est-elle la capitale ?|Estonie|Lettonie|Lituanie|Finlande
Dans quel pays se trouve la ville de Samarcande ?|Ouzbékistan|Tadjikistan|Kazakhstan|Turkménistan
Quel détroit sépare l’Espagne du Maroc ?|Gibraltar|Bosphore|Béring|Ormuz`],
'Science et nature': [
`Quel animal est le petit de la chèvre ?|Chevreau|Agneau|Veau|Poulain
Que mesure un thermomètre ?|La température|La masse|La vitesse|La longueur
Quel organe sert principalement à voir ?|L’œil|Le foie|Le cœur|Le rein
Quel animal possède une trompe et de grandes oreilles ?|Éléphant|Rhinocéros|Girafe|Hippopotame
Quelle planète porte le nom de notre lieu de vie ?|Terre|Mars|Neptune|Vénus
Quel insecte fabrique le miel ?|Abeille|Libellule|Coccinelle|Fourmi
Quel instrument rapproche visuellement des objets lointains ?|Télescope|Stéthoscope|Thermostat|Balance
Quel animal produit de la laine couramment utilisée pour les pulls ?|Mouton|Poulet|Cheval|Canard`,
`Quel pigment explique la couleur verte de nombreuses feuilles ?|Chlorophylle|Mélanine|Kératine|Hémoglobine
Quel gaz les humains expirent en quantité plus élevée qu’ils n’en inspirent ?|Dioxyde de carbone|Oxygène|Hélium|Argon
Quel os se trouve entre la hanche et le genou ?|Fémur|Humérus|Radius|Cubitus
Quel élément a pour symbole Fe ?|Fer|Fluor|Francium|Fermium
Combien de phases montre un passage de la glace à l’eau liquide ?|Deux|Une|Trois|Quatre
Quel type de roche vient du refroidissement d’un magma ?|Magmatique|Sédimentaire|Organique|Évaporitique
Quel mammifère est capable de vol battu ?|Chauve-souris|Écureuil volant|Lémurien|Ornithorynque
Quel organe filtre le sang pour produire l’urine ?|Rein|Estomac|Poumon|Pancréas`,
`Quel élément a le numéro atomique 6 ?|Carbone|Oxygène|Azote|Hélium
Comment appelle-t-on le passage direct du solide au gaz ?|Sublimation|Fusion|Solidification|Liquéfaction
Quel type de cellules transporte l’oxygène dans le sang ?|Globules rouges|Plaquettes|Neurones|Ostéocytes
Quel nom porte l’unité de fréquence ?|Hertz|Pascal|Joule|Newton
Quelle molécule contient les bases A, T, C et G ?|ADN|ATP|Glucose|Eau
Quel type d’ondes les chauves-souris utilisent-elles pour leur écholocation ?|Ultrasons|Infrarouges|Ultraviolets|Rayons X`],
'Gastronomie': [
`De quelle couleur est le chocolat noir ?|Brun foncé|Vert|Blanc|Bleu
Quel fruit est séché pour obtenir un pruneau ?|Prune|Abricot|Pêche|Poire
Quel fruit donne sa couleur au ketchup classique ?|Tomate|Carotte|Courge|Poivron vert
Quelle boisson résulte du pressage d’oranges ?|Jus d’orange|Café|Cidre|Limonade
Quel ingrédient sale généralement l’eau des pâtes ?|Sel|Sucre|Miel|Farine
Quel fruit est à la base d’une compote de pommes ?|Pomme|Banane|Abricot|Fraise
Quel fruit compose un clafoutis traditionnel ?|Cerise|Kiwi|Ananas|Citron
Quel ingrédient fait lever une pâte à pain classique ?|Levure boulangère|Vinaigre|Chapelure|Beurre`,
`Quelle céréale utilise-t-on pour préparer la polenta ?|Maïs|Blé|Riz|Avoine
Quel objet sert à étaler une pâte à tarte ?|Rouleau|Fouet|Écumoire|Louche
Que signifie « al dente » pour les pâtes ?|Encore fermes sous la dent|Très molles|Frites|Servies froides
Quelle pâte japonaise fermentée sert de base à une soupe du même nom ?|Miso|Wasabi|Sriracha|Tahini
Quel ingrédient aromatise une crème anglaise à la vanille ?|Vanille|Cannelle|Poivre|Cumin
Quelle plante donne le thé matcha ?|Théier|Menthe|Sauge|Oranger
Quel ingrédient est torréfié pour fabriquer du café ?|Grains de café|Gousses de vanille|Fèves de soja|Pépins de raisin
Quelle épice donne sa couleur jaune à beaucoup de currys ?|Curcuma|Poivre noir|Paprika|Anis étoilé`,
`Quel condiment coréen est une pâte fermentée au piment ?|Gochujang|Tahini|Wasabi|Harissa
Quelle herbe marque la sauce béarnaise traditionnelle ?|Estragon|Thym|Basilic|Romarin
Quel est le principal constituant d’un roux avec la matière grasse ?|Farine|Sucre|Eau|Fécule de pomme de terre
Quel terme désigne les petites couches créées par le pliage du feuilletage ?|Feuillets|Crépines|Croûtons|Brisures
Quel type de chaleur une cuisson au bain-marie permet-elle ?|Indirecte|Par flamme directe|Par friture|Par fumage
Que sépare un chinois en cuisine ?|Les éléments solides d’un liquide|Le jaune du blanc d’œuf|Les arêtes d’un poisson|La graisse d’un bouillon par refroidissement`],
'Histoire': [
`Dans quel pays européen a débuté la Renaissance italienne ?|Italie|France|Espagne|Allemagne
Quel continent Christophe Colomb atteint-il en 1492 ?|Amérique|Asie|Océanie|Antarctique
À quel pays associe-t-on les pharaons de l’Antiquité ?|Égypte|Italie|Grèce|Espagne
Quel empereur français a épousé Joséphine de Beauharnais ?|Napoléon Ier|Napoléon III|Charlemagne|Louis XIV
Quel monument romain accueillait des combats de gladiateurs ?|Le Colisée|Le Panthéon|Le Forum|La colonne Trajane
Quel peuple de navigateurs est associé aux drakkars ?|Vikings|Aztèques|Romains|Incas
Quel homme a posé le pied sur la Lune en premier ?|Neil Armstrong|Buzz Aldrin|Yuri Gagarine|John Glenn
Quel navire a coulé en 1912 lors de son voyage inaugural ?|Titanic|Lusitania|Queen Mary|Normandie`,
`En quelle année a eu lieu le Débarquement de Normandie ?|1944|1940|1942|1945
Dans quelle ville les États-Unis ont-ils adopté leur Déclaration d’indépendance ?|Philadelphie|Boston|New York|Washington
Qui a succédé à Louis XIV sur le trône de France ?|Louis XV|Louis XIII|Louis XVI|Charles X
Quel empire avait pour capitale Tenochtitlan ?|Aztèque|Inca|Romain|Byzantin
Quel pays a reçu Hong Kong du Royaume-Uni en 1997 ?|Chine|Japon|Vietnam|Inde
Quel homme a rédigé la première version de la Déclaration d’indépendance américaine ?|Thomas Jefferson|George Washington|John Adams|James Madison
Sous quel numéro était connu le roi surnommé Saint Louis ?|IX|VI|XI|XIII
À quelle reine est associé le hameau du Petit Trianon ?|Marie-Antoinette|Anne d’Autriche|Marie de Médicis|Catherine de Médicis`,
`Quel souverain anglais a été vaincu à Hastings en 1066 ?|Harold II|Henri Ier|Richard III|Édouard III
Quel souverain est surnommé le Roi-Chevalier ?|François Ier|Henri IV|Charles VII|Louis XI
Quel pays a perdu la bataille navale de Trafalgar avec l’Espagne ?|France|Royaume-Uni|Portugal|Prusse
Quel surnom porte le roi Louis XI ?|L’Universelle Araigne|Le Bien-Aimé|Le Roi-Soleil|Le Lion
Quel traité a partagé l’Empire carolingien en 843 ?|Verdun|Troyes|Arras|Aix-la-Chapelle
Quelle ville donna son nom au concile réuni de 1545 à 1563 ?|Trente|Florence|Milan|Gênes`],
};
module.exports = Object.entries(groups).flatMap(([category,levels]) => levels.flatMap((rows,i) =>
  rows.split('\n').map(line => {
    const [question,...options] = line.split('|');
    return {category,difficulty:i+1,question,options};
  })
));
const extra = {
'Cinéma': `Qui joue Forrest Gump ?|Tom Hanks|Tom Cruise|Brad Pitt|Mel Gibson
Quel film met en scène un boxeur nommé Rocky Balboa ?|Rocky|Raging Bull|Creed II|Million Dollar Baby
Quel film se déroule principalement sur la planète Pandora ?|Avatar|Gravity|Dune|Seul sur Mars
Qui réalise Le Seigneur des anneaux au cinéma ?|Peter Jackson|Steven Spielberg|Ron Howard|Ridley Scott
Qui a réalisé Inception ?|Christopher Nolan|James Cameron|David Fincher|Wes Anderson
Qui joue Andy dans Le Diable s’habille en Prada ?|Anne Hathaway|Emily Blunt|Emma Stone|Jennifer Lawrence
Dans quel film un jeune garçon est laissé à la maison à Noël ?|Maman, j’ai raté l’avion !|Le Grinch|Love Actually|Le Pôle express
Quel film suit l’histoire du pianiste Władysław Szpilman ?|Le Pianiste|Amadeus|Shine|Whiplash`,
'Pop culture': `Quel personnage vit dans un ananas sous la mer ?|Bob l’éponge|Patrick|Calamard|Garfield
Quel animal est Sonic ?|Un hérisson|Un écureuil|Un raton laveur|Un renard
Quel accessoire porte souvent le personnage Où est Charlie ?|Bonnet rayé|Chapeau melon|Casque de vélo|Béret bleu
Quel jeu fait disparaître des lignes en empilant des pièces ?|Tetris|Pac-Man|Snake|Démineur
Quel jeu de société utilise des rues, des loyers et des gares ?|Monopoly|Cluedo|Risk|Trivial Pursuit
Dans quel jeu incarne-t-on un détective en cherchant un coupable, une arme et un lieu ?|Cluedo|Monopoly|Scrabble|Risk
Quel personnage partage souvent l’affiche avec Robin dans les comics ?|Batman|Superman|Flash|Aquaman
Comment s’appelle la princesse que Mario vient souvent secourir ?|Peach|Daisy|Zelda|Rosalina`,
'Musique': `Quel instrument a des cymbales, une caisse claire et une grosse caisse ?|Batterie|Guitare|Harpe|Accordéon
Qui chante « Allumer le feu » ?|Johnny Hallyday|Michel Sardou|Patrick Bruel|Florent Pagny
Qui interprète « Je veux » ?|Zaz|Angèle|Clara Luciani|Vitaa
Quel groupe interprète « Yesterday » ?|The Beatles|Queen|Oasis|The Kinks
Quel groupe a sorti « Take On Me » ?|a-ha|Toto|Blondie|The Police
Quel instrument est associé à Louis Armstrong ?|Trompette|Violon|Clarinette|Harpe
Quel groupe a chanté « Roxanne » ?|The Police|The Cure|Dire Straits|U2
Quel groupe français a sorti « L’Aventurier » ?|Indochine|Téléphone|Noir Désir|Louise Attaque`,
'Sport': `Dans quel sport Maradona s’est-il illustré ?|Football|Rugby|Hockey|Basket-ball
Quel sport se pratique sur un ring avec des gants ?|Boxe|Escrime|Tennis|Golf
Quelle pièce doit être protégée aux échecs ?|Roi|Cavalier|Tour|Fou
Quel sport associe-t-on au tournoi de Wimbledon ?|Tennis|Golf|Cyclisme|Rugby
Dans quel sport fait-on un strike ?|Bowling|Tennis|Escrime|Handball
Combien de sets faut-il gagner pour remporter un simple dames à Roland-Garros ?|Deux|Un|Trois|Quatre
Quel type de ballon est utilisé au rugby ?|Ovale|Carré|Triangulaire|Parfaitement sphérique
À combien de points vaut un essai au rugby à XV ?|5|2|3|7`,
'Politique & société': `Quelle institution siège au palais Bourbon ?|L’Assemblée nationale|Le Sénat|La Cour des comptes|Le Conseil constitutionnel
Dans une mairie, qui célèbre généralement un mariage civil ?|Un officier d’état civil|Un député|Un préfet|Un notaire
Quel événement permet aux citoyens de choisir leurs représentants ?|Une élection|Un recensement|Un tirage au sort automatique|Une audience
Quel symbole porte Marianne dans la plupart de ses représentations ?|Un bonnet phrygien|Une couronne de laurier|Un casque de pompier|Un béret basque
Comment appelle-t-on un vote direct des citoyens sur une question ?|Un référendum|Une primaire|Une motion|Une investiture
Quel bâtiment accueille le Sénat français ?|Le palais du Luxembourg|Le palais Bourbon|L’Élysée|Matignon
Que signifie le C dans « CESE » ?|Conseil|Cour|Comité|Commission
Quel mandat désigne une période de cinq ans ?|Quinquennat|Septennat|Décennat|Triennat`,
'People': `Quelle actrice a incarné Édith Piaf dans La Môme ?|Marion Cotillard|Audrey Tautou|Juliette Binoche|Sophie Marceau
Qui incarne l’agent Ethan Hunt au cinéma ?|Tom Cruise|Matt Damon|Brad Pitt|Tom Hanks
Qui est le père de la chanteuse et comédienne Charlotte Gainsbourg ?|Serge Gainsbourg|Jacques Dutronc|Michel Berger|Alain Souchon
Quel acteur joue le rôle principal dans Les aventures de Rabbi Jacob ?|Louis de Funès|Bourvil|Fernandel|Pierre Richard
Qui a cofondé Apple avec Steve Wozniak et Ronald Wayne ?|Steve Jobs|Bill Gates|Larry Page|Jeff Bezos
Quelle actrice incarne Mia dans La La Land ?|Emma Stone|Emma Watson|Rachel McAdams|Anne Hathaway
Quel acteur incarne Assane Diop dans la série Lupin ?|Omar Sy|Tahar Rahim|Vincent Cassel|Jean Dujardin
Qui interprète Céline dans la trilogie Before de Richard Linklater ?|Julie Delpy|Sophie Marceau|Isabelle Adjani|Sandrine Bonnaire`,
'WTF': `Quel organe continue de pousser chez les requins par remplacement régulier ?|Les dents|Les paupières|Les nageoires|Le nez
Quel bruit fait-on en dormant en respirant bruyamment ?|Un ronflement|Un hoquet|Un sifflet|Un gargouillement
Quel légume est connu pour faire pleurer lorsqu’on le coupe ?|Oignon|Concombre|Courgette|Pomme de terre
Quel animal se protège en rentrant la tête dans sa carapace ?|Tortue|Hérisson|Castor|Lézard
Que désigne un « œil-de-bœuf » en architecture ?|Une fenêtre ronde ou ovale|Une poignée|Un escalier|Une tuile
À quel animal fait référence le « lait de poule » ?|Poule|Vache|Chèvre|Canard
Quel synonyme familier signifie qu’on a très faim ?|Avoir la dalle|Avoir le seum|Avoir le melon|Avoir la poisse
Quel nom donne-t-on à la peau hérissée par le froid ?|Chair de poule|Peau de mouton|Dos de hérisson|Peau de lézard`,
'Arts et littérature': `Qui a écrit Les Fleurs du mal ?|Charles Baudelaire|Victor Hugo|Arthur Rimbaud|Paul Verlaine
Qui a peint La Jeune Fille à la perle ?|Johannes Vermeer|Claude Monet|Raphaël|Goya
Quel personnage apparaît chez Cervantès ?|Don Quichotte|Robinson Crusoé|Jean Valjean|D’Artagnan
Quel instrument peint-on dans une nature morte de Picasso intitulée Guitare ?|Une guitare|Un violon|Une harpe|Une flute
Quel compositeur a écrit le ballet Le Lac des cygnes ?|Tchaïkovski|Bizet|Debussy|Chopin
Quel peintre a créé le tableau « La Liberté guidant le peuple » ?|Delacroix|Ingres|Courbet|David
Qui a écrit « Le Tour du monde en quatre-vingts jours » ?|Jules Verne|H. G. Wells|Alexandre Dumas|Émile Zola
Quel auteur signe « Le Cid » ?|Pierre Corneille|Jean Racine|Molière|Victor Hugo`,
'Télévision': `Quel jeu télévisé utilise un conseil et des épreuves sur une île ?|Koh-Lanta|Fort Boyard|Intervilles|Questions pour un champion
Dans quel jeu télévisé devine-t-on des mots avant le tirage de boules ?|Motus|Le Juste Prix|Pyramide|N’oubliez pas les paroles
Quel jeu télévisé met en scène le Père Fouras ?|Fort Boyard|Intervilles|Pékin Express|Le Maillon faible
Quelle émission française porte sur la pâtisserie amateur ?|Le Meilleur Pâtissier|Top Chef|Cauchemar en cuisine|Un dîner presque parfait
Quel animateur a présenté « C’est pas sorcier » avec Jamy et Sabine ?|Fred Courant|Nagui|Denis Brogniart|Jean-Luc Reichmann
Quelle série française met en scène le roi Arthur et ses chevaliers ?|Kaamelott|Un gars, une fille|H|Caméra Café
Dans quel jeu l’argent et les paroles de chansons sont-ils au cœur des épreuves ?|N’oubliez pas les paroles|Taratata|Questions pour un champion|Les Z’amours
Quel humoriste a créé et interprété le personnage de Jean-Claude Convenant dans Caméra Café ?|Yvan Le Bolloc’h|Bruno Solo|Alexandre Astier|Éric Judor`,
'Technologie & multimédia': `Sur Windows, quel raccourci annule généralement la dernière action ?|Ctrl+Z|Ctrl+S|Ctrl+F|Ctrl+P
Quel accessoire sert principalement à enregistrer une voix ?|Microphone|Clavier|Imprimante|Projecteur
Que scanne-t-on généralement pour rejoindre le Showdown ?|Un QR code|Un CD|Une puce SIM|Une clé USB
Quel réglage coupe généralement les communications mobiles d’un smartphone ?|Mode avion|Mode sombre|Ne pas déranger|Économie d’énergie
Quel composant d’un appareil photo laisse passer plus ou moins de lumière ?|Diaphragme|Batterie|Écran|Déclencheur
Quel format est couramment utilisé pour de l’audio compressé ?|MP3|PNG|DOCX|CSV
Doubler la hauteur et la largeur d’une image multiplie ses pixels par combien ?|4|2|3|8
Quel nom désigne la mémoire temporaire qui conserve des données réutilisables ?|Cache|Corbeille|Dock|Archive`,
};
for (const [category, rows] of Object.entries(extra)) {
  rows.split('\n').forEach((line,i) => {
    const [question,...options]=line.split('|');
    module.exports.push({category,difficulty:i<4?1:2,question,options});
  });
}
const puzzles = [
  [1,'Quel objet n’était pas sur le plateau ?','Lunettes','Clé','Plume','Tasse','memoire-plateau.png'],
  [3,'Quelle breloque était attachée au câble bleu ?','Coquillage','Ancre','Étoile','Cœur','memoire-cables.png'],
  [1,'Quel nombre vient ensuite si on ajoute 3 à chaque étape ?','15','13','14','18',null,'3 · 6 · 9 · 12 · ?'],
  [1,'Quel nombre est le seul dont les deux chiffres sont différents ?','56','22','44','88'],
  [1,'Quel symbole complète la dernière ligne ?','▲','●','■','◆',null,'▲ ● ▲ / ● ▲ ● / ▲ ● ?'],
  [1,'Tu doubles la personne qui est deuxième. Quelle place occupes-tu ?','Deuxième','Première','Troisième','Quatrième'],
  [1,'Quelle forme apparaît trois fois ?','▲','●','■','◆',null,'▲ ● ▲ ■ ◆ ▲ ●'],
  [1,'Quelle case ne contient aucun cercle ?','B','A','C','D',null,'A ▲●  |  B ▲■  |  C ●■  |  D ●◆'],
  [2,'Deux suites alternent. Quel nombre vient ensuite ?','11','12','10','13',null,'2 · 20 · 5 · 17 · 8 · 14 · ?'],
  [2,'Quel nombre est le seul qui ne soit pas un carré parfait ?','48','25','36','16'],
  [2,'Une montre avance de 5 minutes par heure. À l’heure à midi, que montre-t-elle à 15 h ?','15 h 15','15 h 05','14 h 45','15 h 30'],
  [2,'Quel symbole se trouve dans deux colonnes, mais jamais au milieu ?','◆','▲','●','■',null,'◆ ▲ ● / ▲ ● ■ / ● ■ ◆'],
  [2,'Noé est devant Inès, juste devant Sam. Léa est derrière Sam. Qui est troisième ?','Sam','Léa','Noé','Inès'],
  [2,'Quel est le plus petit entier divisible par 4 et 6, strictement supérieur à 12 ?','24','16','18','20'],
  [2,'Quels symboles prolongent la suite avec un triangle de plus ?','▲▲▲▲●','●▲▲▲▲','▲▲●●','▲▲▲●●',null,'▲● / ▲▲● / ▲▲▲● / ?'],
  [2,'Quel nombre vient juste après le troisième entier impair positif ?','6','5','7','8'],
  [3,'A et B disent « Dans A ». C dit « Dans B ». Une seule inscription est vraie. Où est le diamant ?','Dans B','Dans A','Dans C','Impossible à savoir'],
  [3,'Trois personnes se serrent toutes la main une seule fois par paire. Et si elles sont six ?','15','12','18','30'],
  [3,'Si 3 machines font 3 pièces en 3 minutes, combien de pièces font 6 machines en 6 minutes ?','12','6','9','18'],
  [3,'Quelle est la prochaine lettre dans les initiales de janvier à juin ?','J','S','A','D',null,'J · F · M · A · M · J · ?'],
  [3,'Un dé est numéroté de 1 à 6. Combien de paires de faces distinctes ont une somme de 7 ?','3','2','4','6'],
];
module.exports.push(...puzzles.map(([difficulty,question,...rest])=>{
  const [a,b,c,d,image,visual]=rest;
  return {category:'Énigmes, logique & mémoire',difficulty,question,options:[a,b,c,d],image,visual};
}));
module.exports.push(
  {category:'Bad Buzz luxe',difficulty:1,question:'Quel objet de salle de bain a inspiré une jupe Balenciaga très commentée en 2023 ?',options:['Une serviette','Un rideau de douche','Un tapis de bain','Un peignoir']},
  {category:'Bad Buzz luxe',difficulty:2,question:'Quelle maison a annoncé en 2018 la fin de la destruction de ses invendus après les critiques ?',options:['Burberry','Chanel','Hermès','Giorgio Armani']},
);
const finalExtras = {
'Langue française': `Quel mot désigne une conversation entre deux personnes ?|Dialogue|Monologue|Soliloque|Aparté
Quel signe place-t-on normalement après une question directe ?|Point d’interrogation|Virgule|Deux-points|Point-virgule
Quel mot désigne un terme formé avec des initiales et prononcé comme un mot ?|Acronyme|Antonyme|Homophone|Paronyme
Quel adjectif signifie « qui se produit tous les deux ans » ?|Biennal|Bimestriel|Bihebdomadaire|Bimensuel
Quel animal figure dans l’expression « prendre le taureau par les cornes » ?|Taureau|Bélier|Bouc|Bison
Quel mot désigne une faute de frappe dans un texte imprimé ?|Coquille|Tiret|Césure|Ellipse`,
'Géographie': `Quelle est la capitale de la Belgique ?|Bruxelles|Bruges|Anvers|Gand
Quel est le plus grand État des États-Unis par superficie ?|Alaska|Texas|Californie|Montana
Quel pays a pour capitale Manille ?|Philippines|Indonésie|Malaisie|Singapour
Quel pays a pour capitale Hanoï ?|Vietnam|Cambodge|Laos|Thaïlande
Quel pays a pour capitale La Valette ?|Malte|Chypre|Grèce|Italie
Quelle île est divisée entre Haïti et la République dominicaine ?|Hispaniola|Cuba|Jamaïque|Porto Rico`,
'Science et nature': `Quel métal a pour symbole Cu ?|Cuivre|Cobalt|Chrome|Calcium
Quelle grandeur s’exprime en ampères ?|L’intensité du courant|La tension électrique|La résistance électrique|La puissance électrique
Quel gaz rare sert souvent à faire flotter les ballons de fête ?|Hélium|Azote|Néon|Argon
Quel astre provoque principalement les marées de la Terre ?|La Lune|Mars|Vénus|Polaris
Quel gaz respirable représente environ un cinquième de l’air ?|Oxygène|Azote|Argon|Néon
Quelle propriété d’un matériau se mesure en kilogrammes par mètre cube ?|Masse volumique|Température|Pression|Résistance électrique`,
'Gastronomie': `Dans quelle préparation utilise-t-on classiquement des jaunes, du sucre et du vin au bain-marie ?|Sabayon|Ganache|Meringue|Praliné
Quel légume est utilisé pour préparer les pickles de cornichons ?|Concombre|Fenouil|Radis|Navet
Quel grain est généralement soufflé pour faire du pop-corn ?|Maïs|Blé|Riz|Seigle
Quel poisson est souvent salé et servi en filets sur les pizzas ?|Anchois|Sole|Truite|Saumon
Quel légume est l’ingrédient principal d’un velouté Dubarry classique ?|Chou-fleur|Brocoli|Potiron|Carotte
Quel ingrédient fouette-t-on pour obtenir une chantilly ?|Crème liquide|Lait écrémé|Yaourt|Blanc d’œuf`,
'Histoire': `Quel célèbre général a franchi les Alpes avec des éléphants ?|Hannibal|Jules César|Alexandre le Grand|Spartacus
De quel empire Jules César a-t-il préparé l’avènement par son action à Rome ?|Empire romain|Empire byzantin|Empire perse|Empire ottoman
Qui a laissé le cheval de bois devant Troie dans le récit mythologique ?|Les Grecs|Les Égyptiens|Les Romains|Les Perses
Quel était le nom de famille de l’inventeur de la presse typographique européenne ?|Gutenberg|Edison|Pasteur|Bell
Quel personnage historique était surnommé la Dame de fer ?|Margaret Thatcher|Indira Gandhi|Angela Merkel|Golda Meir
Quel navigateur a donné son nom à un détroit au sud de l’Amérique ?|Magellan|Colomb|Cartier|Cook`,
};
for (const [category, rows] of Object.entries(finalExtras)) {
  for (const line of rows.split('\n')) {
    const [question,...options]=line.split('|');
    module.exports.push({category,difficulty:2,question,options});
  }
}
