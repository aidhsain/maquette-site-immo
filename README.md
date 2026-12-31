# Maquette : site d'agence immobilière

Site statique, sans installation. `index.html` réunit la vue client (`site.html`) et la vue agent (`agent.html`).

Tout est en démonstration : agence, biens, prix, plans et rendez-vous sont des exemples. La conversation WhatsApp du site et la page « Mes biens » sont simulées, et le formulaire n'envoie rien.

Certains liens ouvrent le vrai WhatsApp : « Essayer dans mon vrai WhatsApp » et « Écrire sur WhatsApp » (vue agent). Pour les clients fictifs, WhatsApp demande à qui écrire. Un numéro saisi dans le formulaire ouvre une conversation avec ce numéro. Rien ne part tant que la personne n'appuie pas sur Envoyer.

Photos : Pexels, auteurs crédités dans la page. 3D : three.js (licence MIT, `three-LICENSE.txt`).

`messagerie/` contient une maquette à part, qui ne montre que la messagerie WhatsApp : téléphone du client et écran de l’agence. Tout y est simulé, aucun message ne part.

`robot/` contient une maquette à part du robot WhatsApp à boutons : conversation du client, fiche, agenda et email de l’agence. Tout y est simulé.
